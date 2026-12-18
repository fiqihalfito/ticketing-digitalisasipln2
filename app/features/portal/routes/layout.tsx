import { and, count, desc, eq, inArray } from "drizzle-orm";
import {
  CheckSquare,
  ChevronDown,
  LayoutDashboard,
  LogOut,
  Plus,
  Ticket,
  Zap,
} from "lucide-react";
import {
  Form,
  isRouteErrorResponse,
  Link,
  NavLink,
  Outlet,
  useRouteError,
} from "react-router";
import type { Route } from "./+types/layout";
import { Alert, AlertDescription, AlertTitle } from "~/components/ui/alert";
import { Avatar, AvatarFallback } from "~/components/ui/avatar";
import { Badge } from "~/components/ui/badge";
import { Button } from "~/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "~/components/ui/dropdown-menu";
import { db } from "~/db";
import {
  notificationsTable,
  orgTeamMembersTable,
  ticketsTable,
} from "~/db/schema";
import { NotificationBell } from "~/features/realtime/components/notification-bell";
import { useLiveEvents } from "~/features/realtime/components/use-live-events";
import { requireUser } from "~/lib/auth.server";
import { getInitials } from "~/lib/format";
import { cn } from "~/lib/utils";

export async function loader({ request }: Route.LoaderArgs) {
  const ctx = await requireUser(request);

  const [notifications, unreadRes] = await Promise.all([
    db
      .select()
      .from(notificationsTable)
      .where(eq(notificationsTable.userId, ctx.user.id))
      .orderBy(desc(notificationsTable.createdAt))
      .limit(15),
    db
      .select({ total: count() })
      .from(notificationsTable)
      .where(
        and(
          eq(notificationsTable.userId, ctx.user.id),
          eq(notificationsTable.isRead, false)
        )
      ),
  ]);

  let pendingApprovalsCount = 0;
  if (ctx.isAdmin) {
    const res = await db
      .select({ total: count() })
      .from(ticketsTable)
      .where(eq(ticketsTable.status, "pending_approval"));
    pendingApprovalsCount = Number(res[0]?.total ?? 0);
  } else if (ctx.isRequesterApprover && ctx.leaderTeamIds.length > 0) {
    const teamUsers = await db
      .select({ authUserId: orgTeamMembersTable.authUserId })
      .from(orgTeamMembersTable)
      .where(inArray(orgTeamMembersTable.orgTeamId, ctx.leaderTeamIds));
    const userIds = Array.from(new Set(teamUsers.map((u) => u.authUserId)));
    if (userIds.length > 0) {
      const res = await db
        .select({ total: count() })
        .from(ticketsTable)
        .where(
          and(
            eq(ticketsTable.status, "pending_approval"),
            inArray(ticketsTable.requesterUserId, userIds)
          )
        );
      pendingApprovalsCount = Number(res[0]?.total ?? 0);
    }
  }

  return {
    user: ctx.user,
    canAccessDesk: ctx.canAccessDesk,
    showApprovals: ctx.isRequesterApprover || ctx.isAdmin,
    pendingApprovalsCount,
    notifications,
    unreadCount: Number(unreadRes[0]?.total ?? 0),
  };
}

export default function PortalLayout({ loaderData }: Route.ComponentProps) {
  useLiveEvents();

  return (
    <div className="flex min-h-svh flex-col bg-muted/30 text-foreground">
      <header className="sticky top-0 z-20 border-b border-border bg-background/95 backdrop-blur">
        <div className="mx-auto flex h-16 max-w-5xl items-center justify-between gap-4 px-4 sm:px-6">
          <div className="flex items-center gap-6">
            <Link
              to="/portal"
              className="flex items-center gap-2.5 font-semibold tracking-tight"
            >
              <span className="flex size-8 items-center justify-center rounded-xl bg-primary text-primary-foreground">
                <Zap className="size-4" />
              </span>
              <span className="hidden text-sm sm:inline">
                Portal Layanan PLN 2
              </span>
            </Link>

            <nav className="flex items-center gap-1">
              <NavLink
                to="/portal"
                end
                className={({ isActive }) =>
                  cn(
                    "flex items-center gap-1.5 rounded-full px-3 py-1.5 text-sm font-medium transition-colors",
                    isActive
                      ? "bg-primary/10 text-primary"
                      : "text-muted-foreground hover:bg-muted hover:text-foreground"
                  )
                }
              >
                <Ticket className="size-4" />
                <span>Tiket Saya</span>
              </NavLink>

              <NavLink
                to="/portal/new"
                className={({ isActive }) =>
                  cn(
                    "flex items-center gap-1.5 rounded-full px-3 py-1.5 text-sm font-medium transition-colors",
                    isActive
                      ? "bg-primary/10 text-primary"
                      : "text-muted-foreground hover:bg-muted hover:text-foreground"
                  )
                }
              >
                <Plus className="size-4" />
                <span>Buat Tiket</span>
              </NavLink>

              {loaderData.showApprovals ? (
                <NavLink
                  to="/portal/approvals"
                  className={({ isActive }) =>
                    cn(
                      "flex items-center gap-1.5 rounded-full px-3 py-1.5 text-sm font-medium transition-colors",
                      isActive
                        ? "bg-primary/10 text-primary"
                        : "text-muted-foreground hover:bg-muted hover:text-foreground"
                    )
                  }
                >
                  <CheckSquare className="size-4" />
                  <span>Persetujuan</span>
                  {loaderData.pendingApprovalsCount > 0 ? (
                    <Badge variant="destructive">
                      {loaderData.pendingApprovalsCount}
                    </Badge>
                  ) : null}
                </NavLink>
              ) : null}
            </nav>
          </div>

          <div className="flex items-center gap-2">
            <NotificationBell
              notifications={loaderData.notifications}
              unreadCount={loaderData.unreadCount}
            />

            <DropdownMenu>
              <DropdownMenuTrigger
                render={
                  <Button variant="ghost" size="sm" className="gap-2 pl-1.5" />
                }
              >
                <Avatar className="size-7">
                  <AvatarFallback>
                    {getInitials(loaderData.user.name)}
                  </AvatarFallback>
                </Avatar>
                <span className="hidden max-w-32 truncate text-sm sm:inline">
                  {loaderData.user.name}
                </span>
                <ChevronDown />
              </DropdownMenuTrigger>

              <DropdownMenuContent align="end" className="w-56">
                <DropdownMenuGroup>
                  <DropdownMenuLabel className="flex flex-col gap-0.5">
                    <span className="truncate font-medium text-foreground">
                      {loaderData.user.name}
                    </span>
                    <span className="truncate text-xs font-normal text-muted-foreground">
                      {loaderData.user.email}
                    </span>
                  </DropdownMenuLabel>
                </DropdownMenuGroup>

                {loaderData.canAccessDesk ? (
                  <>
                    <DropdownMenuSeparator />
                    <DropdownMenuGroup>
                      <DropdownMenuItem render={<Link to="/desk" />}>
                        <LayoutDashboard />
                        <span>Workspace Eksekutor</span>
                      </DropdownMenuItem>
                    </DropdownMenuGroup>
                  </>
                ) : null}

                <DropdownMenuSeparator />
                <DropdownMenuGroup>
                  <Form method="post" action="/logout">
                    <DropdownMenuItem
                      render={
                        <button type="submit" className="w-full text-left" />
                      }
                    >
                      <LogOut />
                      <span>Keluar</span>
                    </DropdownMenuItem>
                  </Form>
                </DropdownMenuGroup>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </div>
      </header>

      <main className="mx-auto flex w-full max-w-5xl flex-1 flex-col gap-6 px-4 py-6 sm:px-6 sm:py-8">
        <Outlet />
      </main>
    </div>
  );
}

export function ErrorBoundary() {
  const error = useRouteError();
  let title = "Terjadi Kesalahan";
  let description = "Gagal memuat halaman portal.";

  if (isRouteErrorResponse(error)) {
    title = error.status === 403 ? "Akses Ditolak" : `Error ${error.status}`;
    description =
      typeof error.data === "string" ? error.data : error.statusText;
  } else if (error instanceof Error) {
    description = error.message;
  }

  return (
    <div className="mx-auto flex min-h-svh max-w-lg flex-col items-center justify-center gap-4 p-6">
      <Alert variant="destructive">
        <AlertTitle>{title}</AlertTitle>
        <AlertDescription>{description}</AlertDescription>
      </Alert>
      <Button render={<Link to="/portal" />} nativeButton={false}>
        Kembali ke Tiket Saya
      </Button>
    </div>
  );
}
