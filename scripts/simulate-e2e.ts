interface AssertHelper {
  equal<T>(actual: T, expected: T, message?: string): void;
  ok(value: unknown, message?: string): asserts value;
}

const assert: AssertHelper = {
  equal<T>(actual: T, expected: T, message?: string): void {
    if (!Object.is(actual, expected)) {
      throw new Error(
        message ?? `Expected ${String(expected)}, got ${String(actual)}`
      );
    }
  },
  ok(value: unknown, message?: string): asserts value {
    if (!value) {
      throw new Error(message ?? `Expected truthy value, got ${String(value)}`);
    }
  },
};
import { eq, inArray } from "drizzle-orm";
import { db } from "../app/db";
import {
  authUsersTable,
  catalogApplicationServicesTable,
  catalogHelpTopicsTable,
  notificationsTable,
  orgTeamMembersTable,
  ticketActivitiesTable,
  ticketAssignmentsTable,
  ticketChatAttachmentsTable,
  ticketChatsTable,
  ticketsTable,
} from "../app/db/schema";

const BASE_URL = process.env.E2E_BASE_URL || "http://127.0.0.1:4100";

function makeTiptapDoc(text: string) {
  return JSON.stringify({
    type: "doc",
    content: [{ type: "paragraph", content: [{ type: "text", text }] }],
  });
}

class CookieClient {
  public name: string;
  private cookies = new Map<string, string>();

  constructor(name: string) {
    this.name = name;
  }

  private updateCookies(res: Response) {
    const setCookies =
      typeof res.headers.getSetCookie === "function"
        ? res.headers.getSetCookie()
        : [];
    for (const raw of setCookies) {
      const firstPart = raw.split(";")[0];
      const eqIdx = firstPart.indexOf("=");
      if (eqIdx === -1) continue;
      const key = firstPart.slice(0, eqIdx).trim();
      const val = firstPart.slice(eqIdx + 1).trim();
      if (!val || raw.toLowerCase().includes("max-age=0")) {
        this.cookies.delete(key);
      } else {
        this.cookies.set(key, val);
      }
    }
  }

  public cookieHeader(): string {
    return Array.from(this.cookies.entries())
      .map(([k, v]) => `${k}=${v}`)
      .join("; ");
  }

  async fetch(
    path: string,
    init: RequestInit = {},
    followRedirects = false
  ): Promise<Response> {
    const headers = new Headers(init.headers);
    const cookieStr = this.cookieHeader();
    if (cookieStr) {
      headers.set("Cookie", cookieStr);
    }

    let currentUrl = path.startsWith("http") ? path : `${BASE_URL}${path}`;
    let res = await fetch(currentUrl, {
      ...init,
      headers,
      redirect: "manual",
    });
    this.updateCookies(res);

    let hops = 0;
    while (
      followRedirects &&
      res.status >= 300 &&
      res.status < 400 &&
      res.headers.get("location") &&
      hops < 6
    ) {
      const loc = res.headers.get("location")!;
      currentUrl = loc.startsWith("http") ? loc : `${BASE_URL}${loc}`;
      const nextHeaders = new Headers();
      const nextCookieStr = this.cookieHeader();
      if (nextCookieStr) nextHeaders.set("Cookie", nextCookieStr);
      res = await fetch(currentUrl, {
        method: "GET",
        headers: nextHeaders,
        redirect: "manual",
      });
      this.updateCookies(res);
      hops++;
    }

    return res;
  }

  async postForm(
    path: string,
    fields: Record<string, string | string[]>,
    followRedirects = false
  ): Promise<Response> {
    const form = new FormData();
    for (const [k, v] of Object.entries(fields)) {
      if (Array.isArray(v)) {
        for (const item of v) form.append(k, item);
      } else {
        form.append(k, v);
      }
    }
    return this.fetch(path, { method: "POST", body: form }, followRedirects);
  }

  async login(email: string, password = "password123"): Promise<Response> {
    return this.postForm("/login", { email, password }, false);
  }
}

function logStep(label: string) {
  console.log(`✓ ${label}`);
}

async function main() {
  console.log(`Starting E2E multi-role simulation against ${BASE_URL}...`);

  const createdTicketIds: string[] = [];
  const createdTopicIds: string[] = [];
  const createdUserIds: string[] = [];

  try {
    // 1. Guest / Unauthenticated checks
    const guest = new CookieClient("guest");
    const homeRes = await guest.fetch("/");
    assert.equal(homeRes.status, 200, "Landing page should return 200");
    logStep("Guest: Landing page returns 200");

    for (const protectedPath of [
      "/portal",
      "/desk",
      "/desk/admin/users",
    ]) {
      const r = await guest.fetch(protectedPath);
      assert.equal(r.status, 302, `${protectedPath} should redirect guest to /login`);
      assert.ok(
        r.headers.get("location")?.startsWith("/login"),
        `${protectedPath} redirect location should be /login`
      );
    }
    const guestEvents = await guest.fetch("/api/events");
    assert.equal(guestEvents.status, 401, "/api/events should reject unauthenticated with 401");
    logStep("Guest: Protected routes redirect to /login and /api/events returns 401");

    // Load catalog IDs from DB for realistic form submissions
    const services = await db.select().from(catalogApplicationServicesTable);
    const topics = await db.select().from(catalogHelpTopicsTable);
    const ams = services.find((s) => s.name === "AMS")!;
    const esppd = services.find((s) => s.name === "ESPPD")!;
    const plnDaily = services.find((s) => s.name === "PLN Daily")!;

    const amsPerubahanData = topics.find(
      (t) =>
        t.catalogApplicationServiceId === ams.catalogApplicationServiceId &&
        t.title === "Perubahan Data"
    )!;
    const esppdKendala = topics.find(
      (t) =>
        t.catalogApplicationServiceId === esppd.catalogApplicationServiceId &&
        t.title === "Kendala Operasional"
    )!;
    const plnDailyPenambahan = topics.find(
      (t) =>
        t.catalogApplicationServiceId === plnDaily.catalogApplicationServiceId &&
        t.title === "Penambahan User"
    )!;

    // 2. Requester (aaa.support) login & RBAC checks
    const requester = new CookieClient("aaa.support");
    const reqLogin = await requester.login("aaa.support@iconpln.co.id");
    assert.equal(reqLogin.status, 302);
    assert.equal(reqLogin.headers.get("location"), "/portal");
    logStep("Requester (aaa.support): Login redirects to /portal");

    const reqPortal = await requester.fetch("/portal");
    assert.equal(reqPortal.status, 200);
    const reqDeskBlocked = await requester.fetch("/desk");
    assert.equal(reqDeskBlocked.status, 403, "Requester must be blocked (403) from /desk");
    const reqAdminBlocked = await requester.fetch("/desk/admin/users");
    assert.equal(reqAdminBlocked.status, 403, "Requester must be blocked (403) from /desk/admin/users");
    const reqApprovalsBlocked = await requester.fetch("/portal/approvals");
    assert.equal(reqApprovalsBlocked.status, 403, "Requester must be blocked (403) from /portal/approvals");
    logStep("Requester (aaa.support): Blocked (403) from /desk, /desk/admin/*, and /portal/approvals");

    // Create Ticket A (requiresApproval = true -> pending_approval) with file attachment
    const fdA = new FormData();
    fdA.append("serviceId", ams.catalogApplicationServiceId);
    fdA.append("helpTopicId", amsPerubahanData.catalogHelpTopicId);
    fdA.append("title", "[E2E] Perubahan Data Unit Jabar");
    fdA.append("priority", "high");
    fdA.append("description", makeTiptapDoc("Tolong update data unit induk Jawa Barat."));
    fdA.append(
      "attachments",
      new File(["lampiran-data-jabar"], "data-jabar.txt", { type: "text/plain" })
    );
    const createARes = await requester.fetch("/portal/new", { method: "POST", body: fdA });
    assert.equal(createARes.status, 302, "Ticket A creation should redirect to ticket detail");
    const ticketALoc = createARes.headers.get("location")!;
    const ticketAId = ticketALoc.split("/").pop()!;
    createdTicketIds.push(ticketAId);

    const [ticketARow] = await db
      .select()
      .from(ticketsTable)
      .where(eq(ticketsTable.ticketId, ticketAId));
    assert.equal(ticketARow.status, "pending_approval");
    assert.ok(ticketARow.ticketNumber.startsWith("TKT-"));

    const [attA] = await db
      .select()
      .from(ticketChatAttachmentsTable)
      .where(eq(ticketChatAttachmentsTable.ticketId, ticketAId));
    assert.ok(attA, "Attachment A should be saved in DB");
    const attDownloadRes = await requester.fetch(
      `/api/attachments/${attA.ticketChatAttachmentId}`
    );
    assert.equal(attDownloadRes.status, 200);
    assert.equal(await attDownloadRes.text(), "lampiran-data-jabar");
    logStep(`Requester: Created Ticket A (${ticketARow.ticketNumber}) in pending_approval + attachment download 200`);

    // Create Ticket B (requiresApproval = false -> open immediately)
    const createBRes = await requester.postForm("/portal/new", {
      serviceId: esppd.catalogApplicationServiceId,
      helpTopicId: esppdKendala.catalogHelpTopicId,
      title: "[E2E] Kendala Timeout ESPPD",
      priority: "medium",
      description: makeTiptapDoc("Endpoint sinkronisasi timeout saat peak hour."),
    });
    assert.equal(createBRes.status, 302);
    const ticketBId = createBRes.headers.get("location")!.split("/").pop()!;
    createdTicketIds.push(ticketBId);
    const [ticketBRow] = await db
      .select()
      .from(ticketsTable)
      .where(eq(ticketsTable.ticketId, ticketBId));
    assert.equal(ticketBRow.status, "open", "Ticket B should start directly as open");
    logStep(`Requester: Created Ticket B (${ticketBRow.ticketNumber}) directly as open (DEVOPS)`);

    // Create Ticket C (for rejection flow)
    const createCRes = await requester.postForm("/portal/new", {
      serviceId: plnDaily.catalogApplicationServiceId,
      helpTopicId: plnDailyPenambahan.catalogHelpTopicId,
      title: "[E2E] Penambahan User Sementara",
      priority: "low",
      description: makeTiptapDoc("Permintaan akun temporary vendor."),
    });
    assert.equal(createCRes.status, 302);
    const ticketCId = createCRes.headers.get("location")!.split("/").pop()!;
    createdTicketIds.push(ticketCId);
    logStep("Requester: Created Ticket C in pending_approval for rejection test");

    // 3. Approver (qonita.support) flow
    const approver = new CookieClient("qonita.support");
    const appLogin = await approver.login("qonita.support@iconpln.co.id");
    assert.equal(appLogin.status, 302);
    assert.equal(appLogin.headers.get("location"), "/portal");

    const approvalsPage = await approver.fetch("/portal/approvals");
    assert.equal(approvalsPage.status, 200);
    const approvalsHtml = await approvalsPage.text();
    assert.ok(approvalsHtml.includes(ticketARow.ticketNumber), "Ticket A should appear in approvals");
    assert.equal((await approver.fetch("/desk")).status, 403, "Requester-side Team Leader should not access /desk");

    // Approve Ticket A
    const approveARes = await approver.postForm("/portal/approvals", {
      intent: "approve",
      ticketId: ticketAId,
    });
    assert.equal(approveARes.status, 200);
    const [ticketAAfterApprove] = await db
      .select()
      .from(ticketsTable)
      .where(eq(ticketsTable.ticketId, ticketAId));
    assert.equal(ticketAAfterApprove.status, "open");
    assert.ok(ticketAAfterApprove.approvedByUserId);

    // Reject Ticket C
    const rejectCRes = await approver.postForm("/portal/approvals", {
      intent: "reject",
      ticketId: ticketCId,
      reason: "Akses vendor memerlukan surat tugas resmi.",
    });
    assert.equal(rejectCRes.status, 200);
    const [ticketCAfterReject] = await db
      .select()
      .from(ticketsTable)
      .where(eq(ticketsTable.ticketId, ticketCId));
    assert.equal(ticketCAfterReject.status, "rejected");
    assert.equal(
      ticketCAfterReject.rejectionReason,
      "Akses vendor memerlukan surat tugas resmi."
    );
    logStep("Approver (qonita.support): Approved Ticket A (-> open) & Rejected Ticket C (-> rejected)");

    // 4. Operational Team Leader (fiqih.alfito) flow + SSE check
    const leader = new CookieClient("fiqih.alfito");
    const leaderLogin = await leader.login("fiqih.alfito@iconpln.co.id");
    assert.equal(leaderLogin.status, 302);
    assert.equal(leaderLogin.headers.get("location"), "/desk");

    const leaderDash = await leader.fetch("/desk");
    assert.equal(leaderDash.status, 200);
    const leaderQueue = await leader.fetch("/desk/tickets?tab=team");
    assert.equal(leaderQueue.status, 200);
    const queueHtml = await leaderQueue.text();
    assert.ok(queueHtml.includes(ticketARow.ticketNumber));
    assert.ok(queueHtml.includes(ticketBRow.ticketNumber));

    // Find DBA AAA K1 and DBA BBB K1 memberIds
    const dbaMembers = await db
      .select({
        memberId: orgTeamMembersTable.orgTeamMemberId,
        email: authUsersTable.email,
      })
      .from(orgTeamMembersTable)
      .innerJoin(authUsersTable, eq(orgTeamMembersTable.authUserId, authUsersTable.id))
      .where(
        inArray(authUsersTable.email, [
          "dba.aaa.k1@iconpln.co.id",
          "dba.bbb.k1@iconpln.co.id",
        ])
      );
    assert.equal(dbaMembers.length, 2);

    // Assign both DBA members to Ticket A
    for (const m of dbaMembers) {
      const assignRes = await leader.postForm(`/desk/tickets/${ticketAId}`, {
        intent: "add_assignee",
        assigneeMemberId: m.memberId,
      });
      assert.equal(assignRes.status, 200);
    }

    // Leader writes an Internal Note on Ticket A
    const internalSecretText = "INTERNAL_SECRET_DBA_QUERY_CHECK_991";
    const internalRes = await leader.postForm(`/desk/tickets/${ticketAId}`, {
      intent: "send_chat",
      isInternal: "true",
      bodyChat: makeTiptapDoc(internalSecretText),
    });
    assert.equal(internalRes.status, 200);

    // Security check: Requester must NOT see internal note AND cannot post internal note
    const reqTicketAHtml = await (
      await requester.fetch(`/portal/tickets/${ticketAId}`)
    ).text();
    assert.ok(
      !reqTicketAHtml.includes(internalSecretText),
      "Internal note MUST NOT leak into requester portal HTML"
    );
    const reqAttemptInternal = await requester.postForm(
      `/portal/tickets/${ticketAId}`,
      {
        intent: "send_chat",
        isInternal: "true",
        bodyChat: makeTiptapDoc("Hacker attempt"),
      }
    );
    assert.equal(reqAttemptInternal.status, 403, "Requester posting internal note must return 403");
    logStep("Operational Leader (fiqih.alfito): Multi-assigned Ticket A & posted Internal Note (verified hidden/403 for requester)");

    // 5. Executioner DBA (dba.aaa.k1) & DEVOPS (devops.aaa.k1) flows
    const dbaExec = new CookieClient("dba.aaa.k1");
    assert.equal((await dbaExec.login("dba.aaa.k1@iconpln.co.id")).status, 302);

    const dbaMineHtml = await (
      await dbaExec.fetch("/desk/tickets?tab=mine")
    ).text();
    assert.ok(dbaMineHtml.includes(ticketARow.ticketNumber));

    const dbaDetailHtml = await (
      await dbaExec.fetch(`/desk/tickets/${ticketAId}`)
    ).text();
    assert.ok(
      dbaDetailHtml.includes(internalSecretText),
      "DBA executioner MUST see Internal Note"
    );

    // DBA cannot approve or access admin
    assert.equal((await dbaExec.fetch("/desk/admin/users")).status, 403);
    assert.equal(
      (
        await dbaExec.postForm(`/desk/tickets/${ticketAId}`, {
          intent: "approve",
        })
      ).status,
      403
    );

    // DBA moves Ticket A -> in_progress -> posts public reply + attachment -> resolved
    assert.equal(
      (
        await dbaExec.postForm(`/desk/tickets/${ticketAId}`, {
          intent: "update_status",
          status: "in_progress",
        })
      ).status,
      200
    );

    const replyFd = new FormData();
    replyFd.append("intent", "send_chat");
    replyFd.append("isInternal", "false");
    replyFd.append(
      "bodyChat",
      makeTiptapDoc("Data unit Jawa Barat sudah diperbaiki dan diverifikasi.")
    );
    replyFd.append(
      "attachments",
      new File(["bukti-query-ok"], "bukti-fix.txt", { type: "text/plain" })
    );
    assert.equal(
      (
        await dbaExec.fetch(`/desk/tickets/${ticketAId}`, {
          method: "POST",
          body: replyFd,
        })
      ).status,
      200
    );

    assert.equal(
      (
        await dbaExec.postForm(`/desk/tickets/${ticketAId}`, {
          intent: "update_status",
          status: "resolved",
        })
      ).status,
      200
    );
    logStep("Executioner DBA (dba.aaa.k1): Viewed internal note, worked Ticket A -> in_progress -> replied -> resolved");

    // DEVOPS executioner self-assigns Ticket B
    const devopsExec = new CookieClient("devops.aaa.k1");
    assert.equal((await devopsExec.login("devops.aaa.k1@iconpln.co.id")).status, 302);
    const selfAssignRes = await devopsExec.postForm("/desk/tickets", {
      intent: "self_assign",
      ticketId: ticketBId,
    });
    assert.equal(selfAssignRes.status, 200);
    const devopsMineHtml = await (
      await devopsExec.fetch("/desk/tickets?tab=mine")
    ).text();
    assert.ok(devopsMineHtml.includes(ticketBRow.ticketNumber));
    logStep("Executioner DEVOPS (devops.aaa.k1): Self-assigned Ticket B from queue");

    // 6. Requester Reopen -> DBA Re-resolve -> Requester Confirm Close
    assert.equal(
      (
        await requester.postForm(`/portal/tickets/${ticketAId}`, {
          intent: "reopen",
          note: "Masih ada 1 record belum ter-update.",
        })
      ).status,
      200
    );
    let [tAState] = await db
      .select()
      .from(ticketsTable)
      .where(eq(ticketsTable.ticketId, ticketAId));
    assert.equal(tAState.status, "in_progress");

    assert.equal(
      (
        await dbaExec.postForm(`/desk/tickets/${ticketAId}`, {
          intent: "update_status",
          status: "resolved",
        })
      ).status,
      200
    );
    assert.equal(
      (
        await requester.postForm(`/portal/tickets/${ticketAId}`, {
          intent: "confirm_close",
        })
      ).status,
      200
    );
    [tAState] = await db
      .select()
      .from(ticketsTable)
      .where(eq(ticketsTable.ticketId, ticketAId));
    assert.equal(tAState.status, "closed");
    assert.ok(tAState.closedAt);

    const activities = await db
      .select()
      .from(ticketActivitiesTable)
      .where(eq(ticketActivitiesTable.ticketId, ticketAId));
    assert.ok(activities.length >= 6, "Ticket A should have full activity timeline");
    logStep("Lifecycle: Requester reopened -> DBA re-resolved -> Requester confirmed close (closed)");

    // 7. Sub-Dept Head & Dept Head monitoring access + forbidden from Admin
    for (const headEmail of [
      "christland.p.simatupang@iconpln.co.id",
      "hermawan.asmoko@iconpln.co.id",
    ]) {
      const headClient = new CookieClient(headEmail);
      const hLogin = await headClient.login(headEmail);
      assert.equal(hLogin.status, 302);
      assert.equal(hLogin.headers.get("location"), "/desk");
      assert.equal((await headClient.fetch("/desk")).status, 200);
      assert.equal((await headClient.fetch("/desk/tickets")).status, 200);
      assert.equal((await headClient.fetch("/desk/admin/users")).status, 403);
    }
    logStep("Heads (Sub-Dept & Dept): /desk & monitoring 200, /desk/admin/users 403");

    // 8. Cross-requester isolation + SSE live event + notification mark-read check
    const otherRequester = new CookieClient("bbb.support");
    await otherRequester.login("bbb.support@iconpln.co.id");
    assert.equal(
      (await otherRequester.fetch(`/portal/tickets/${ticketBId}`)).status,
      403,
      "Another requester (bbb.support) must be blocked (403) from viewing aaa.support's Ticket B"
    );
    logStep("Cross-Requester Isolation: bbb.support blocked (403) from aaa.support's Ticket B");

    const sseController = new AbortController();
    const sseRes = await fetch(`${BASE_URL}/api/events?ticketId=${ticketBId}`, {
      headers: { Cookie: devopsExec.cookieHeader() },
      signal: sseController.signal,
    });
    assert.equal(sseRes.status, 200);
    assert.ok(sseRes.headers.get("content-type")?.includes("text/event-stream"));
    const reader = sseRes.body!.getReader();
    const decoder = new TextDecoder();
    const firstChunk = await reader.read();
    const firstText = decoder.decode(firstChunk.value);
    assert.ok(firstText.includes('"type":"ping"'), "SSE should send initial ping");

    // Trigger chat from Ticket B owner (aaa.support) to verify live SSE delivery to devopsExec
    const bChatRes = await requester.postForm(`/portal/tickets/${ticketBId}`, {
      intent: "send_chat",
      isInternal: "false",
      bodyChat: makeTiptapDoc("Mohon info update tiket ESPPD ya."),
    });
    assert.equal(bChatRes.status, 200, "Ticket B owner should be able to send public chat");

    const secondChunk = await Promise.race([
      reader.read(),
      new Promise<{ value?: Uint8Array; done: boolean }>((_, reject) =>
        setTimeout(() => reject(new Error("SSE timeout")), 3000)
      ),
    ]);
    const secondText = decoder.decode(secondChunk.value);
    assert.ok(
      secondText.includes("chat_created") || secondText.includes("notification"),
      "SSE should push chat_created or notification event live"
    );
    sseController.abort();

    const markAllRes = await devopsExec.postForm("/api/notifications", {
      intent: "mark_all_read",
    });
    assert.equal(markAllRes.status, 200);
    logStep("Realtime: SSE stream delivered live event and mark_all_read succeeded");

    // 9. Super Admin CRUD + User Ban/Unban
    const admin = new CookieClient("admin");
    assert.equal((await admin.login("admin@iconpln.co.id")).status, 302);
    assert.equal((await admin.fetch("/desk/admin/organization")).status, 200);
    assert.equal((await admin.fetch("/desk/admin/catalog")).status, 200);
    assert.equal((await admin.fetch("/desk/admin/users")).status, 200);

    // Create temp Help Topic & delete it
    const createTopicRes = await admin.postForm("/desk/admin/catalog", {
      intent: "create_topic",
      title: "[E2E] Topik Sementara",
      catalogApplicationServiceId: ams.catalogApplicationServiceId,
      orgTeamId: amsPerubahanData.orgTeamId,
      orgSubTeamId: amsPerubahanData.orgSubTeamId ?? "",
      requiresApproval: "true",
    });
    assert.equal(createTopicRes.status, 200);
    const [tempTopic] = await db
      .select()
      .from(catalogHelpTopicsTable)
      .where(eq(catalogHelpTopicsTable.title, "[E2E] Topik Sementara"));
    assert.ok(tempTopic);
    createdTopicIds.push(tempTopic.catalogHelpTopicId);

    const delTopicRes = await admin.postForm("/desk/admin/catalog", {
      intent: "delete_topic",
      id: tempTopic.catalogHelpTopicId,
    });
    assert.equal(delTopicRes.status, 200);
    createdTopicIds.pop();

    // Create temp user, login, ban, verify login rejected, unban
    const tempEmail = "e2e.temp.user@iconpln.co.id";
    const createUserRes = await admin.postForm("/desk/admin/users", {
      intent: "create_user",
      name: "E2E Temp User",
      email: tempEmail,
      password: "password123",
      role: "user",
    });
    assert.equal(createUserRes.status, 200);
    const [tempUser] = await db
      .select()
      .from(authUsersTable)
      .where(eq(authUsersTable.email, tempEmail));
    assert.ok(tempUser);
    createdUserIds.push(tempUser.id);

    const tempClient = new CookieClient("tempUser");
    assert.equal((await tempClient.login(tempEmail)).status, 302);

    assert.equal(
      (
        await admin.postForm("/desk/admin/users", {
          intent: "ban_user",
          userId: tempUser.id,
          banReason: "Uji blokir E2E",
        })
      ).status,
      200
    );
    assert.equal(
      (await tempClient.fetch("/portal")).status,
      302,
      "Banned user existing session should be invalidated"
    );
    assert.equal(
      (await tempClient.login(tempEmail)).status,
      400,
      "Banned user login must fail with 400"
    );

    assert.equal(
      (
        await admin.postForm("/desk/admin/users", {
          intent: "unban_user",
          userId: tempUser.id,
        })
      ).status,
      200
    );
    assert.equal((await tempClient.login(tempEmail)).status, 302);
    logStep("Super Admin: CRUD catalog, create user, ban (session invalidated + login blocked), unban");

    // 10. Logout verification
    const logoutRes = await requester.postForm("/logout", {});
    assert.equal(logoutRes.status, 302);
    assert.equal(logoutRes.headers.get("location"), "/login");
    assert.equal((await requester.fetch("/portal")).status, 302);
    logStep("Logout: Clears session cookie and revokes access");

    console.log("\nALL E2E MULTI-ROLE CHECKS PASSED SUCCESSFULLY!");
  } finally {
    // Cleanup temporary E2E records so database returns to clean seeded state
    if (createdTicketIds.length > 0) {
      await db
        .delete(notificationsTable)
        .where(inArray(notificationsTable.ticketId, createdTicketIds));
      await db
        .delete(ticketChatAttachmentsTable)
        .where(inArray(ticketChatAttachmentsTable.ticketId, createdTicketIds));
      await db
        .delete(ticketChatsTable)
        .where(inArray(ticketChatsTable.ticketId, createdTicketIds));
      await db
        .delete(ticketAssignmentsTable)
        .where(inArray(ticketAssignmentsTable.ticketId, createdTicketIds));
      await db
        .delete(ticketActivitiesTable)
        .where(inArray(ticketActivitiesTable.ticketId, createdTicketIds));
      await db
        .delete(ticketsTable)
        .where(inArray(ticketsTable.ticketId, createdTicketIds));
    }
    if (createdTopicIds.length > 0) {
      await db
        .delete(catalogHelpTopicsTable)
        .where(inArray(catalogHelpTopicsTable.catalogHelpTopicId, createdTopicIds));
    }
    if (createdUserIds.length > 0) {
      await db
        .delete(authUsersTable)
        .where(inArray(authUsersTable.id, createdUserIds));
    }
  }
}

main()
  .then(() => process.exit(0))
  .catch((err) => {
    console.error("E2E SIMULATION FAILED:", err);
    process.exit(1);
  });
