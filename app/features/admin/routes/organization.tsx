import * as React from "react";
import { asc, eq } from "drizzle-orm";
import { Building2, Plus, Trash2 } from "lucide-react";
import { data, useFetcher } from "react-router";
import type { Route } from "./+types/organization";
import { Alert, AlertDescription, AlertTitle } from "~/components/ui/alert";
import { Badge } from "~/components/ui/badge";
import { Button } from "~/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "~/components/ui/card";
import {
  Field,
  FieldGroup,
  FieldLabel,
} from "~/components/ui/field";
import { Input } from "~/components/ui/input";
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "~/components/ui/select";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "~/components/ui/table";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "~/components/ui/tabs";
import { db } from "~/db";
import {
  authUsersTable,
  orgDepartementsTable,
  orgOrganizationsTable,
  orgSubDepartmentsTable,
  orgSubTeamsTable,
  orgTeamLeadersTable,
  orgTeamMembersTable,
  orgTeamsTable,
} from "~/db/schema";
import { requireAdmin } from "~/lib/auth.server";

export function meta({}: Route.MetaArgs) {
  return [{ title: "Organisasi & Tim — Admin PLN 2 Desk" }];
}

export async function loader({ request }: Route.LoaderArgs) {
  await requireAdmin(request);

  const [
    orgs,
    depts,
    subDepts,
    teams,
    subTeams,
    leaders,
    members,
    users,
  ] = await Promise.all([
    db
      .select()
      .from(orgOrganizationsTable)
      .orderBy(asc(orgOrganizationsTable.name)),
    db
      .select({
        orgDepartementId: orgDepartementsTable.orgDepartementId,
        name: orgDepartementsTable.name,
        orgOrganizationId: orgDepartementsTable.orgOrganizationId,
        organizationName: orgOrganizationsTable.name,
        headName: authUsersTable.name,
      })
      .from(orgDepartementsTable)
      .innerJoin(
        orgOrganizationsTable,
        eq(
          orgDepartementsTable.orgOrganizationId,
          orgOrganizationsTable.orgOrganizationId
        )
      )
      .innerJoin(
        authUsersTable,
        eq(orgDepartementsTable.authUserId, authUsersTable.id)
      )
      .orderBy(asc(orgDepartementsTable.name)),
    db
      .select({
        orgSubDepartmentId: orgSubDepartmentsTable.orgSubDepartmentId,
        name: orgSubDepartmentsTable.name,
        departmentName: orgDepartementsTable.name,
        headName: authUsersTable.name,
      })
      .from(orgSubDepartmentsTable)
      .innerJoin(
        orgDepartementsTable,
        eq(
          orgSubDepartmentsTable.orgDepartementId,
          orgDepartementsTable.orgDepartementId
        )
      )
      .innerJoin(
        authUsersTable,
        eq(orgSubDepartmentsTable.authUserId, authUsersTable.id)
      )
      .orderBy(asc(orgSubDepartmentsTable.name)),
    db
      .select({
        orgTeamId: orgTeamsTable.orgTeamId,
        name: orgTeamsTable.name,
        subDepartmentName: orgSubDepartmentsTable.name,
      })
      .from(orgTeamsTable)
      .innerJoin(
        orgSubDepartmentsTable,
        eq(
          orgTeamsTable.orgSubDepartmentId,
          orgSubDepartmentsTable.orgSubDepartmentId
        )
      )
      .orderBy(asc(orgTeamsTable.name)),
    db
      .select({
        orgSubTeamId: orgSubTeamsTable.orgSubTeamId,
        name: orgSubTeamsTable.name,
        orgTeamId: orgSubTeamsTable.orgTeamId,
        teamName: orgTeamsTable.name,
      })
      .from(orgSubTeamsTable)
      .innerJoin(
        orgTeamsTable,
        eq(orgSubTeamsTable.orgTeamId, orgTeamsTable.orgTeamId)
      )
      .orderBy(asc(orgTeamsTable.name), asc(orgSubTeamsTable.name)),
    db
      .select({
        orgTeamLeaderId: orgTeamLeadersTable.orgTeamLeaderId,
        userName: authUsersTable.name,
        userEmail: authUsersTable.email,
        teamName: orgTeamsTable.name,
      })
      .from(orgTeamLeadersTable)
      .innerJoin(
        authUsersTable,
        eq(orgTeamLeadersTable.authUserId, authUsersTable.id)
      )
      .innerJoin(
        orgTeamsTable,
        eq(orgTeamLeadersTable.orgTeamId, orgTeamsTable.orgTeamId)
      )
      .orderBy(asc(orgTeamsTable.name), asc(authUsersTable.name)),
    db
      .select({
        orgTeamMemberId: orgTeamMembersTable.orgTeamMemberId,
        userName: authUsersTable.name,
        teamName: orgTeamsTable.name,
        subTeamName: orgSubTeamsTable.name,
        roleMember: orgTeamMembersTable.roleMember,
      })
      .from(orgTeamMembersTable)
      .innerJoin(
        authUsersTable,
        eq(orgTeamMembersTable.authUserId, authUsersTable.id)
      )
      .innerJoin(
        orgTeamsTable,
        eq(orgTeamMembersTable.orgTeamId, orgTeamsTable.orgTeamId)
      )
      .leftJoin(
        orgSubTeamsTable,
        eq(orgTeamMembersTable.orgSubTeamId, orgSubTeamsTable.orgSubTeamId)
      )
      .orderBy(asc(orgTeamsTable.name), asc(authUsersTable.name)),
    db
      .select({
        id: authUsersTable.id,
        name: authUsersTable.name,
        email: authUsersTable.email,
      })
      .from(authUsersTable)
      .orderBy(asc(authUsersTable.name)),
  ]);

  return { orgs, depts, subDepts, teams, subTeams, leaders, members, users };
}

export async function action({ request }: Route.ActionArgs) {
  await requireAdmin(request);
  const formData = await request.formData();
  const intent = String(formData.get("intent") ?? "");

  try {
    switch (intent) {
      case "create_org": {
        const name = String(formData.get("name") ?? "").trim();
        if (!name) return data({ ok: false, error: "Nama organisasi wajib diisi." }, { status: 400 });
        await db.insert(orgOrganizationsTable).values({ name });
        return data({ ok: true });
      }
      case "delete_org": {
        const id = String(formData.get("id") ?? "");
        await db.delete(orgOrganizationsTable).where(eq(orgOrganizationsTable.orgOrganizationId, id));
        return data({ ok: true });
      }
      case "create_dept": {
        const name = String(formData.get("name") ?? "").trim();
        const orgOrganizationId = String(formData.get("orgOrganizationId") ?? "");
        const authUserId = String(formData.get("authUserId") ?? "");
        if (!name || !orgOrganizationId || !authUserId) {
          return data({ ok: false, error: "Semua field departemen wajib diisi." }, { status: 400 });
        }
        await db.insert(orgDepartementsTable).values({ name, orgOrganizationId, authUserId });
        return data({ ok: true });
      }
      case "delete_dept": {
        const id = String(formData.get("id") ?? "");
        await db.delete(orgDepartementsTable).where(eq(orgDepartementsTable.orgDepartementId, id));
        return data({ ok: true });
      }
      case "create_sub_dept": {
        const name = String(formData.get("name") ?? "").trim();
        const orgDepartementId = String(formData.get("orgDepartementId") ?? "");
        const authUserId = String(formData.get("authUserId") ?? "");
        if (!name || !orgDepartementId || !authUserId) {
          return data({ ok: false, error: "Semua field sub-departemen wajib diisi." }, { status: 400 });
        }
        await db.insert(orgSubDepartmentsTable).values({ name, orgDepartementId, authUserId });
        return data({ ok: true });
      }
      case "delete_sub_dept": {
        const id = String(formData.get("id") ?? "");
        await db.delete(orgSubDepartmentsTable).where(eq(orgSubDepartmentsTable.orgSubDepartmentId, id));
        return data({ ok: true });
      }
      case "create_team": {
        const name = String(formData.get("name") ?? "").trim();
        const orgSubDepartmentId = String(formData.get("orgSubDepartmentId") ?? "");
        if (!name || !orgSubDepartmentId) {
          return data({ ok: false, error: "Nama tim dan sub-departemen wajib diisi." }, { status: 400 });
        }
        await db.insert(orgTeamsTable).values({ name, orgSubDepartmentId });
        return data({ ok: true });
      }
      case "delete_team": {
        const id = String(formData.get("id") ?? "");
        await db.delete(orgTeamsTable).where(eq(orgTeamsTable.orgTeamId, id));
        return data({ ok: true });
      }
      case "create_sub_team": {
        const name = String(formData.get("name") ?? "").trim();
        const orgTeamId = String(formData.get("orgTeamId") ?? "");
        if (!name || !orgTeamId) {
          return data({ ok: false, error: "Nama sub-tim dan tim induk wajib diisi." }, { status: 400 });
        }
        await db.insert(orgSubTeamsTable).values({ name, orgTeamId });
        return data({ ok: true });
      }
      case "delete_sub_team": {
        const id = String(formData.get("id") ?? "");
        await db.delete(orgSubTeamsTable).where(eq(orgSubTeamsTable.orgSubTeamId, id));
        return data({ ok: true });
      }
      case "add_leader": {
        const authUserId = String(formData.get("authUserId") ?? "");
        const orgTeamId = String(formData.get("orgTeamId") ?? "");
        if (!authUserId || !orgTeamId) {
          return data({ ok: false, error: "Pilih pengguna dan tim." }, { status: 400 });
        }
        await db.insert(orgTeamLeadersTable).values({ authUserId, orgTeamId }).onConflictDoNothing();
        return data({ ok: true });
      }
      case "delete_leader": {
        const id = String(formData.get("id") ?? "");
        await db.delete(orgTeamLeadersTable).where(eq(orgTeamLeadersTable.orgTeamLeaderId, id));
        return data({ ok: true });
      }
      case "add_member": {
        const authUserId = String(formData.get("authUserId") ?? "");
        const orgTeamId = String(formData.get("orgTeamId") ?? "");
        const orgSubTeamId = String(formData.get("orgSubTeamId") ?? "") || null;
        const roleMember = String(formData.get("roleMember") ?? "");
        if (!authUserId || !orgTeamId || !["requester", "executioner"].includes(roleMember)) {
          return data({ ok: false, error: "Lengkapi pengguna, tim, dan peran anggota." }, { status: 400 });
        }
        await db.insert(orgTeamMembersTable).values({
          authUserId,
          orgTeamId,
          orgSubTeamId,
          roleMember: roleMember as "requester" | "executioner",
        });
        return data({ ok: true });
      }
      case "delete_member": {
        const id = String(formData.get("id") ?? "");
        await db.delete(orgTeamMembersTable).where(eq(orgTeamMembersTable.orgTeamMemberId, id));
        return data({ ok: true });
      }
      default:
        return data({ ok: false, error: "Aksi tidak dikenali." }, { status: 400 });
    }
  } catch {
    return data(
      {
        ok: false,
        error: "Operasi gagal. Pastikan item tidak sedang digunakan oleh data lain atau tiket aktif.",
      },
      { status: 400 }
    );
  }
}

export default function AdminOrganizationPage({
  loaderData,
}: Route.ComponentProps) {
  const fetcher = useFetcher<{ ok?: boolean; error?: string }>();

  const [deptOrgId, setDeptOrgId] = React.useState<string | null>(null);
  const [deptUserId, setDeptUserId] = React.useState<string | null>(null);
  const [subDeptParentId, setSubDeptParentId] = React.useState<string | null>(null);
  const [subDeptUserId, setSubDeptUserId] = React.useState<string | null>(null);
  const [teamSubDeptId, setTeamSubDeptId] = React.useState<string | null>(null);
  const [subTeamParentId, setSubTeamParentId] = React.useState<string | null>(null);
  const [leaderUserId, setLeaderUserId] = React.useState<string | null>(null);
  const [leaderTeamId, setLeaderTeamId] = React.useState<string | null>(null);
  const [memberUserId, setMemberUserId] = React.useState<string | null>(null);
  const [memberTeamId, setMemberTeamId] = React.useState<string | null>(null);
  const [memberSubTeamId, setMemberSubTeamId] = React.useState<string | null>(null);
  const [memberRole, setMemberRole] = React.useState<string | null>("executioner");

  const orgItems = [
    { label: "Pilih Organisasi...", value: null },
    ...loaderData.orgs.map((o) => ({ label: o.name, value: o.orgOrganizationId })),
  ];
  const deptItems = [
    { label: "Pilih Departemen...", value: null },
    ...loaderData.depts.map((d) => ({ label: d.name, value: d.orgDepartementId })),
  ];
  const subDeptItems = [
    { label: "Pilih Sub-Departemen...", value: null },
    ...loaderData.subDepts.map((s) => ({ label: s.name, value: s.orgSubDepartmentId })),
  ];
  const teamItems = [
    { label: "Pilih Tim...", value: null },
    ...loaderData.teams.map((t) => ({ label: t.name, value: t.orgTeamId })),
  ];
  const filteredSubTeamItems = [
    { label: "Tanpa Sub-Tim", value: null },
    ...loaderData.subTeams
      .filter((st) => !memberTeamId || st.orgTeamId === memberTeamId)
      .map((st) => ({ label: st.name, value: st.orgSubTeamId })),
  ];
  const userItems = [
    { label: "Pilih Pengguna...", value: null },
    ...loaderData.users.map((u) => ({ label: u.name, value: u.id })),
  ];
  const roleItems = [
    { label: "Executioner", value: "executioner" },
    { label: "Requester", value: "requester" },
  ];

  return (
    <div className="flex flex-col gap-6">
      <div className="flex items-center gap-3">
        <Building2 className="size-6 text-primary" />
        <div className="flex flex-col gap-0.5">
          <h1 className="text-2xl font-bold tracking-tight">
            Organisasi & Struktur Tim
          </h1>
          <p className="text-sm text-muted-foreground">
            Kelola hierarki organisasi, departemen, sub-departemen, tim, leader, dan anggota.
          </p>
        </div>
      </div>

      {fetcher.data?.error ? (
        <Alert variant="destructive">
          <AlertTitle>Operasi Gagal</AlertTitle>
          <AlertDescription>{fetcher.data.error}</AlertDescription>
        </Alert>
      ) : null}

      <Tabs defaultValue="orgs">
        <TabsList className="flex-wrap">
          <TabsTrigger value="orgs">Organisasi ({loaderData.orgs.length})</TabsTrigger>
          <TabsTrigger value="depts">Departemen ({loaderData.depts.length})</TabsTrigger>
          <TabsTrigger value="subdepts">Sub-Dept ({loaderData.subDepts.length})</TabsTrigger>
          <TabsTrigger value="teams">Tim & Sub-Tim ({loaderData.teams.length})</TabsTrigger>
          <TabsTrigger value="members">Leader & Anggota</TabsTrigger>
        </TabsList>

        <TabsContent value="orgs" className="mt-4 flex flex-col gap-4">
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Tambah Organisasi</CardTitle>
            </CardHeader>
            <CardContent>
              <fetcher.Form method="post" className="flex flex-wrap items-end gap-3">
                <input type="hidden" name="intent" value="create_org" />
                <FieldGroup className="flex-1">
                  <Field>
                    <FieldLabel htmlFor="org-name">Nama Organisasi</FieldLabel>
                    <Input id="org-name" name="name" placeholder="Contoh: PLN Icon Plus" required />
                  </Field>
                </FieldGroup>
                <Button type="submit" disabled={fetcher.state !== "idle"}>
                  <Plus data-icon="inline-start" />
                  Tambah
                </Button>
              </fetcher.Form>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-0">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Nama Organisasi</TableHead>
                    <TableHead className="text-right">Aksi</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {loaderData.orgs.map((o) => (
                    <TableRow key={o.orgOrganizationId}>
                      <TableCell className="font-medium">{o.name}</TableCell>
                      <TableCell className="text-right">
                        <fetcher.Form method="post">
                          <input type="hidden" name="intent" value="delete_org" />
                          <input type="hidden" name="id" value={o.orgOrganizationId} />
                          <Button type="submit" variant="ghost" size="icon-xs" aria-label="Hapus">
                            <Trash2 />
                          </Button>
                        </fetcher.Form>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="depts" className="mt-4 flex flex-col gap-4">
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Tambah Departemen</CardTitle>
            </CardHeader>
            <CardContent>
              <fetcher.Form method="post" className="grid gap-3 sm:grid-cols-4 sm:items-end">
                <input type="hidden" name="intent" value="create_dept" />
                <input type="hidden" name="orgOrganizationId" value={deptOrgId ?? ""} />
                <input type="hidden" name="authUserId" value={deptUserId ?? ""} />
                <Field>
                  <FieldLabel htmlFor="dept-name">Nama Departemen</FieldLabel>
                  <Input id="dept-name" name="name" placeholder="Digitalisasi PLN..." required />
                </Field>
                <Field>
                  <FieldLabel>Organisasi</FieldLabel>
                  <Select items={orgItems} value={deptOrgId} onValueChange={setDeptOrgId}>
                    <SelectTrigger className="w-full"><SelectValue /></SelectTrigger>
                    <SelectContent alignItemWithTrigger={false}>
                      <SelectGroup>
                        {orgItems.map((i) => <SelectItem key={i.value ?? "e"} value={i.value}>{i.label}</SelectItem>)}
                      </SelectGroup>
                    </SelectContent>
                  </Select>
                </Field>
                <Field>
                  <FieldLabel>Kepala Departemen</FieldLabel>
                  <Select items={userItems} value={deptUserId} onValueChange={setDeptUserId}>
                    <SelectTrigger className="w-full"><SelectValue /></SelectTrigger>
                    <SelectContent alignItemWithTrigger={false}>
                      <SelectGroup>
                        {userItems.map((i) => <SelectItem key={i.value ?? "e"} value={i.value}>{i.label}</SelectItem>)}
                      </SelectGroup>
                    </SelectContent>
                  </Select>
                </Field>
                <Button type="submit" disabled={fetcher.state !== "idle"}>
                  <Plus data-icon="inline-start" />
                  Tambah
                </Button>
              </fetcher.Form>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-0">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Departemen</TableHead>
                    <TableHead>Organisasi</TableHead>
                    <TableHead>Kepala (VP)</TableHead>
                    <TableHead className="text-right">Aksi</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {loaderData.depts.map((d) => (
                    <TableRow key={d.orgDepartementId}>
                      <TableCell className="font-medium">{d.name}</TableCell>
                      <TableCell>{d.organizationName}</TableCell>
                      <TableCell>{d.headName}</TableCell>
                      <TableCell className="text-right">
                        <fetcher.Form method="post">
                          <input type="hidden" name="intent" value="delete_dept" />
                          <input type="hidden" name="id" value={d.orgDepartementId} />
                          <Button type="submit" variant="ghost" size="icon-xs"><Trash2 /></Button>
                        </fetcher.Form>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="subdepts" className="mt-4 flex flex-col gap-4">
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Tambah Sub-Departemen</CardTitle>
            </CardHeader>
            <CardContent>
              <fetcher.Form method="post" className="grid gap-3 sm:grid-cols-4 sm:items-end">
                <input type="hidden" name="intent" value="create_sub_dept" />
                <input type="hidden" name="orgDepartementId" value={subDeptParentId ?? ""} />
                <input type="hidden" name="authUserId" value={subDeptUserId ?? ""} />
                <Field>
                  <FieldLabel htmlFor="subdept-name">Nama Sub-Dept</FieldLabel>
                  <Input id="subdept-name" name="name" placeholder="Nama sub-departemen" required />
                </Field>
                <Field>
                  <FieldLabel>Departemen</FieldLabel>
                  <Select items={deptItems} value={subDeptParentId} onValueChange={setSubDeptParentId}>
                    <SelectTrigger className="w-full"><SelectValue /></SelectTrigger>
                    <SelectContent alignItemWithTrigger={false}>
                      <SelectGroup>
                        {deptItems.map((i) => <SelectItem key={i.value ?? "e"} value={i.value}>{i.label}</SelectItem>)}
                      </SelectGroup>
                    </SelectContent>
                  </Select>
                </Field>
                <Field>
                  <FieldLabel>Kepala Sub-Dept</FieldLabel>
                  <Select items={userItems} value={subDeptUserId} onValueChange={setSubDeptUserId}>
                    <SelectTrigger className="w-full"><SelectValue /></SelectTrigger>
                    <SelectContent alignItemWithTrigger={false}>
                      <SelectGroup>
                        {userItems.map((i) => <SelectItem key={i.value ?? "e"} value={i.value}>{i.label}</SelectItem>)}
                      </SelectGroup>
                    </SelectContent>
                  </Select>
                </Field>
                <Button type="submit" disabled={fetcher.state !== "idle"}>
                  <Plus data-icon="inline-start" />
                  Tambah
                </Button>
              </fetcher.Form>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-0">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Sub-Departemen</TableHead>
                    <TableHead>Departemen</TableHead>
                    <TableHead>Kepala</TableHead>
                    <TableHead className="text-right">Aksi</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {loaderData.subDepts.map((s) => (
                    <TableRow key={s.orgSubDepartmentId}>
                      <TableCell className="font-medium">{s.name}</TableCell>
                      <TableCell>{s.departmentName}</TableCell>
                      <TableCell>{s.headName}</TableCell>
                      <TableCell className="text-right">
                        <fetcher.Form method="post">
                          <input type="hidden" name="intent" value="delete_sub_dept" />
                          <input type="hidden" name="id" value={s.orgSubDepartmentId} />
                          <Button type="submit" variant="ghost" size="icon-xs"><Trash2 /></Button>
                        </fetcher.Form>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="teams" className="mt-4 flex flex-col gap-6">
          <div className="grid gap-6 lg:grid-cols-2">
            <Card>
              <CardHeader>
                <CardTitle className="text-base">Tim</CardTitle>
                <CardDescription>Unit kerja operasional atau pemohon.</CardDescription>
              </CardHeader>
              <CardContent className="flex flex-col gap-4">
                <fetcher.Form method="post" className="grid gap-3 sm:grid-cols-3 sm:items-end">
                  <input type="hidden" name="intent" value="create_team" />
                  <input type="hidden" name="orgSubDepartmentId" value={teamSubDeptId ?? ""} />
                  <Field>
                    <FieldLabel htmlFor="team-name">Nama Tim</FieldLabel>
                    <Input id="team-name" name="name" placeholder="Seksi..." required />
                  </Field>
                  <Field>
                    <FieldLabel>Sub-Dept</FieldLabel>
                    <Select items={subDeptItems} value={teamSubDeptId} onValueChange={setTeamSubDeptId}>
                      <SelectTrigger className="w-full"><SelectValue /></SelectTrigger>
                      <SelectContent alignItemWithTrigger={false}>
                        <SelectGroup>
                          {subDeptItems.map((i) => <SelectItem key={i.value ?? "e"} value={i.value}>{i.label}</SelectItem>)}
                        </SelectGroup>
                      </SelectContent>
                    </Select>
                  </Field>
                  <Button type="submit" size="sm" disabled={fetcher.state !== "idle"}>
                    <Plus data-icon="inline-start" />
                    Tambah
                  </Button>
                </fetcher.Form>

                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Nama Tim</TableHead>
                      <TableHead>Sub-Dept</TableHead>
                      <TableHead className="text-right">Aksi</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {loaderData.teams.map((t) => (
                      <TableRow key={t.orgTeamId}>
                        <TableCell className="font-medium">{t.name}</TableCell>
                        <TableCell className="text-xs">{t.subDepartmentName}</TableCell>
                        <TableCell className="text-right">
                          <fetcher.Form method="post">
                            <input type="hidden" name="intent" value="delete_team" />
                            <input type="hidden" name="id" value={t.orgTeamId} />
                            <Button type="submit" variant="ghost" size="icon-xs"><Trash2 /></Button>
                          </fetcher.Form>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="text-base">Sub-Tim</CardTitle>
                <CardDescription>Spesialisasi teknis (mis. DBA, DEVOPS).</CardDescription>
              </CardHeader>
              <CardContent className="flex flex-col gap-4">
                <fetcher.Form method="post" className="grid gap-3 sm:grid-cols-3 sm:items-end">
                  <input type="hidden" name="intent" value="create_sub_team" />
                  <input type="hidden" name="orgTeamId" value={subTeamParentId ?? ""} />
                  <Field>
                    <FieldLabel htmlFor="subteam-name">Nama Sub-Tim</FieldLabel>
                    <Input id="subteam-name" name="name" placeholder="DBA / DEVOPS" required />
                  </Field>
                  <Field>
                    <FieldLabel>Tim Induk</FieldLabel>
                    <Select items={teamItems} value={subTeamParentId} onValueChange={setSubTeamParentId}>
                      <SelectTrigger className="w-full"><SelectValue /></SelectTrigger>
                      <SelectContent alignItemWithTrigger={false}>
                        <SelectGroup>
                          {teamItems.map((i) => <SelectItem key={i.value ?? "e"} value={i.value}>{i.label}</SelectItem>)}
                        </SelectGroup>
                      </SelectContent>
                    </Select>
                  </Field>
                  <Button type="submit" size="sm" disabled={fetcher.state !== "idle"}>
                    <Plus data-icon="inline-start" />
                    Tambah
                  </Button>
                </fetcher.Form>

                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Sub-Tim</TableHead>
                      <TableHead>Tim</TableHead>
                      <TableHead className="text-right">Aksi</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {loaderData.subTeams.map((st) => (
                      <TableRow key={st.orgSubTeamId}>
                        <TableCell className="font-medium">{st.name}</TableCell>
                        <TableCell className="text-xs">{st.teamName}</TableCell>
                        <TableCell className="text-right">
                          <fetcher.Form method="post">
                            <input type="hidden" name="intent" value="delete_sub_team" />
                            <input type="hidden" name="id" value={st.orgSubTeamId} />
                            <Button type="submit" variant="ghost" size="icon-xs"><Trash2 /></Button>
                          </fetcher.Form>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="members" className="mt-4 flex flex-col gap-6">
          <div className="grid gap-6 lg:grid-cols-2">
            <Card>
              <CardHeader>
                <CardTitle className="text-base">Team Leaders</CardTitle>
                <CardDescription>Approver pemohon maupun koordinator operasional.</CardDescription>
              </CardHeader>
              <CardContent className="flex flex-col gap-4">
                <fetcher.Form method="post" className="grid gap-3 sm:grid-cols-3 sm:items-end">
                  <input type="hidden" name="intent" value="add_leader" />
                  <input type="hidden" name="authUserId" value={leaderUserId ?? ""} />
                  <input type="hidden" name="orgTeamId" value={leaderTeamId ?? ""} />
                  <Field>
                    <FieldLabel>Pengguna</FieldLabel>
                    <Select items={userItems} value={leaderUserId} onValueChange={setLeaderUserId}>
                      <SelectTrigger className="w-full"><SelectValue /></SelectTrigger>
                      <SelectContent alignItemWithTrigger={false}>
                        <SelectGroup>
                          {userItems.map((i) => <SelectItem key={i.value ?? "e"} value={i.value}>{i.label}</SelectItem>)}
                        </SelectGroup>
                      </SelectContent>
                    </Select>
                  </Field>
                  <Field>
                    <FieldLabel>Tim</FieldLabel>
                    <Select items={teamItems} value={leaderTeamId} onValueChange={setLeaderTeamId}>
                      <SelectTrigger className="w-full"><SelectValue /></SelectTrigger>
                      <SelectContent alignItemWithTrigger={false}>
                        <SelectGroup>
                          {teamItems.map((i) => <SelectItem key={i.value ?? "e"} value={i.value}>{i.label}</SelectItem>)}
                        </SelectGroup>
                      </SelectContent>
                    </Select>
                  </Field>
                  <Button type="submit" size="sm" disabled={fetcher.state !== "idle"}>
                    <Plus data-icon="inline-start" />
                    Tambah
                  </Button>
                </fetcher.Form>

                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Nama</TableHead>
                      <TableHead>Tim</TableHead>
                      <TableHead className="text-right">Aksi</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {loaderData.leaders.map((l) => (
                      <TableRow key={l.orgTeamLeaderId}>
                        <TableCell className="font-medium">{l.userName}</TableCell>
                        <TableCell className="text-xs">{l.teamName}</TableCell>
                        <TableCell className="text-right">
                          <fetcher.Form method="post">
                            <input type="hidden" name="intent" value="delete_leader" />
                            <input type="hidden" name="id" value={l.orgTeamLeaderId} />
                            <Button type="submit" variant="ghost" size="icon-xs"><Trash2 /></Button>
                          </fetcher.Form>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="text-base">Anggota Tim (Member)</CardTitle>
                <CardDescription>Penetapan peran Requester atau Executioner.</CardDescription>
              </CardHeader>
              <CardContent className="flex flex-col gap-4">
                <fetcher.Form method="post" className="grid gap-3 sm:grid-cols-2 sm:items-end">
                  <input type="hidden" name="intent" value="add_member" />
                  <input type="hidden" name="authUserId" value={memberUserId ?? ""} />
                  <input type="hidden" name="orgTeamId" value={memberTeamId ?? ""} />
                  <input type="hidden" name="orgSubTeamId" value={memberSubTeamId ?? ""} />
                  <input type="hidden" name="roleMember" value={memberRole ?? "executioner"} />
                  <Field>
                    <FieldLabel>Pengguna</FieldLabel>
                    <Select items={userItems} value={memberUserId} onValueChange={setMemberUserId}>
                      <SelectTrigger className="w-full"><SelectValue /></SelectTrigger>
                      <SelectContent alignItemWithTrigger={false}>
                        <SelectGroup>
                          {userItems.map((i) => <SelectItem key={i.value ?? "e"} value={i.value}>{i.label}</SelectItem>)}
                        </SelectGroup>
                      </SelectContent>
                    </Select>
                  </Field>
                  <Field>
                    <FieldLabel>Tim</FieldLabel>
                    <Select items={teamItems} value={memberTeamId} onValueChange={(v) => { setMemberTeamId(v); setMemberSubTeamId(null); }}>
                      <SelectTrigger className="w-full"><SelectValue /></SelectTrigger>
                      <SelectContent alignItemWithTrigger={false}>
                        <SelectGroup>
                          {teamItems.map((i) => <SelectItem key={i.value ?? "e"} value={i.value}>{i.label}</SelectItem>)}
                        </SelectGroup>
                      </SelectContent>
                    </Select>
                  </Field>
                  <Field>
                    <FieldLabel>Sub-Tim</FieldLabel>
                    <Select items={filteredSubTeamItems} value={memberSubTeamId} onValueChange={setMemberSubTeamId}>
                      <SelectTrigger className="w-full"><SelectValue /></SelectTrigger>
                      <SelectContent alignItemWithTrigger={false}>
                        <SelectGroup>
                          {filteredSubTeamItems.map((i) => <SelectItem key={i.value ?? "none"} value={i.value}>{i.label}</SelectItem>)}
                        </SelectGroup>
                      </SelectContent>
                    </Select>
                  </Field>
                  <Field>
                    <FieldLabel>Peran</FieldLabel>
                    <div className="flex gap-2">
                      <Select items={roleItems} value={memberRole} onValueChange={setMemberRole}>
                        <SelectTrigger className="w-full"><SelectValue /></SelectTrigger>
                        <SelectContent alignItemWithTrigger={false}>
                          <SelectGroup>
                            {roleItems.map((i) => <SelectItem key={i.value} value={i.value}>{i.label}</SelectItem>)}
                          </SelectGroup>
                        </SelectContent>
                      </Select>
                      <Button type="submit" disabled={fetcher.state !== "idle"}>
                        <Plus data-icon="inline-start" />
                        Simpan
                      </Button>
                    </div>
                  </Field>
                </fetcher.Form>

                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Nama</TableHead>
                      <TableHead>Tim / Sub-Tim</TableHead>
                      <TableHead>Peran</TableHead>
                      <TableHead className="text-right">Aksi</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {loaderData.members.map((m) => (
                      <TableRow key={m.orgTeamMemberId}>
                        <TableCell className="font-medium">{m.userName}</TableCell>
                        <TableCell className="text-xs">
                          {m.teamName}{m.subTeamName ? ` (${m.subTeamName})` : ""}
                        </TableCell>
                        <TableCell>
                          <Badge variant={m.roleMember === "executioner" ? "default" : "secondary"}>
                            {m.roleMember}
                          </Badge>
                        </TableCell>
                        <TableCell className="text-right">
                          <fetcher.Form method="post">
                            <input type="hidden" name="intent" value="delete_member" />
                            <input type="hidden" name="id" value={m.orgTeamMemberId} />
                            <Button type="submit" variant="ghost" size="icon-xs"><Trash2 /></Button>
                          </fetcher.Form>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </CardContent>
            </Card>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}
