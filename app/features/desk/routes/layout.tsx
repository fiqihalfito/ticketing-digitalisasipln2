import { and, count, desc, eq, ne } from "drizzle-orm";
import {
  Building2,
  FolderCog,
  Inbox,
  LayoutDashboard,
  LogOut,
  Ticket,
  Users,
  Zap,
} from "lucide-react";
import {
  Form,
  isRouteErrorResponse,
  Link,
  Outlet,
  useLocation,
  useRouteError,
} from "react-router";
import type { Route } from "./+types/layout";
import { Alert, AlertDescription, AlertTitle } from "~/components/ui/alert";
import { Avatar, AvatarFallback } from "~/components/ui/avatar";
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "~/components/ui/breadcrumb";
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
import { Separator } from "~/components/ui/separator";
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarInset,
  SidebarMenu,
  SidebarMenuBadge,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarProvider,
  SidebarRail,
  SidebarTrigger,
} from "~/components/ui/sidebar";
import { db } from "~/db";
import { notificationsTable, ticketsTable } from "~/db/schema";
import { NotificationBell } from "~/features/realtime/components/notification-bell";
import { useLiveEvents } from "~/features/realtime/components/use-live-events";
import { requireDeskAccess } from "~/lib/auth.server";
import { getDeskScopeCondition } from "~/lib/desk-scope.server";
import { getInitials } from "~/lib/format";

export async function loader({ request }: Route.LoaderArgs) {
  const ctx = await requireDeskAccess(request);
  const scope = await getDeskScopeCondition(ctx);

  const [notifications, unreadRes, openQueueRes] = await Promise.all([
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
    db
      .select({ total: count() })
      .from(ticketsTable)
      .where(
        scope
          ? and(
              scope,
              eq(ticketsTable.status, "open"),
              ne(ticketsTable.status, "pending_approval")
            )
          : eq(ticketsTable.status, "open")
      ),
  ]);

  return {
    user: ctx.user,
    isAdmin: ctx.isAdmin,
    openQueueCount: Number(openQueueRes[0]?.total ?? 0),
    notifications,
    unreadCount: Number(unreadRes[0]?.total ?? 0),
  };
}

function getPageLabel(pathname: string): string {
  if (pathname === "/desk") return "Dashboard";
  if (pathname.startsWith("/desk/tickets/")) return "Detail Tiket";
  if (pathname.startsWith("/desk/tickets")) return "Antrean Tiket";
  if (pathname.startsWith("/desk/admin/organization")) return "Organisasi & Tim";
  if (pathname.startsWith("/desk/admin/catalog")) return "Katalog Layanan";
  if (pathname.startsWith("/desk/admin/users")) return "Manajemen Pengguna";
  return "Workspace";
}

export default function DeskLayout({ loaderData }: Route.ComponentProps) {
  useLiveEvents();
  const location = useLocation();
  const pathname = location.pathname;

  return (
    <SidebarProvider>
      <Sidebar collapsible="icon">
        <SidebarHeader>
          <SidebarMenu>
            <SidebarMenuItem>
              <SidebarMenuButton
                size="lg"
                render={<Link to="/desk" />}
              >
                <span className="flex size-8 shrink-0 items-center justify-center rounded-xl bg-primary text-primary-foreground">
                  <Zap className="size-4" />
                </span>
                <div className="flex min-w-0 flex-col leading-tight">
                  <span className="truncate text-sm font-semibold">
                    PLN 2 Desk
                  </span>
                  <span className="truncate text-xs text-muted-foreground">
                    Operasional & Layanan
                  </span>
                </div>
              </SidebarMenuButton>
            </SidebarMenuItem>
          </SidebarMenu>
        </SidebarHeader>

        <SidebarContent>
          <SidebarGroup>
            <SidebarGroupLabel>Operasional</SidebarGroupLabel>
            <SidebarGroupContent>
              <SidebarMenu>
                <SidebarMenuItem>
                  <SidebarMenuButton
                    isActive={pathname === "/desk"}
                    tooltip="Dashboard"
                    render={<Link to="/desk" />}
                  >
                    <LayoutDashboard />
                    <span>Dashboard</span>
                  </SidebarMenuButton>
                </SidebarMenuItem>

                <SidebarMenuItem>
                  <SidebarMenuButton
                    isActive={pathname.startsWith("/desk/tickets")}
                    tooltip="Antrean Tiket"
                    render={<Link to="/desk/tickets" />}
                  >
                    <Inbox />
                    <span>Antrean Tiket</span>
                  </SidebarMenuButton>
                  {loaderData.openQueueCount > 0 ? (
                    <SidebarMenuBadge>
                      {loaderData.openQueueCount}
                    </SidebarMenuBadge>
                  ) : null}
                </SidebarMenuItem>

                <SidebarMenuItem>
                  <SidebarMenuButton
                    tooltip="Portal Pemohon"
                    render={<Link to="/portal" />}
                  >
                    <Ticket />
                    <span>Portal Pemohon</span>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              </SidebarMenu>
            </SidebarGroupContent>
          </SidebarGroup>

          {loaderData.isAdmin ? (
            <SidebarGroup>
              <SidebarGroupLabel>Master Data Admin</SidebarGroupLabel>
              <SidebarGroupContent>
                <SidebarMenu>
                  <SidebarMenuItem>
                    <SidebarMenuButton
                      isActive={pathname.startsWith("/desk/admin/organization")}
                      tooltip="Organisasi & Tim"
                      render={<Link to="/desk/admin/organization" />}
                    >
                      <Building2 />
                      <span>Organisasi & Tim</span>
                    </SidebarMenuButton>
                  </SidebarMenuItem>

                  <SidebarMenuItem>
                    <SidebarMenuButton
                      isActive={pathname.startsWith("/desk/admin/catalog")}
                      tooltip="Katalog Layanan"
                      render={<Link to="/desk/admin/catalog" />}
                    >
                      <FolderCog />
                      <span>Katalog Layanan</span>
                    </SidebarMenuButton>
                  </SidebarMenuItem>

                  <SidebarMenuItem>
                    <SidebarMenuButton
                      isActive={pathname.startsWith("/desk/admin/users")}
                      tooltip="Manajemen Pengguna"
                      render={<Link to="/desk/admin/users" />}
                    >
                      <Users />
                      <span>Pengguna</span>
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                </SidebarMenu>
              </SidebarGroupContent>
            </SidebarGroup>
          ) : null}
        </SidebarContent>

        <SidebarFooter>
          <SidebarMenu>
            <SidebarMenuItem>
              <DropdownMenu>
                <DropdownMenuTrigger
                  render={
                    <SidebarMenuButton size="lg" className="justify-between" />
                  }
                >
                  <div className="flex min-w-0 items-center gap-2">
                    <Avatar className="size-7 shrink-0">
                      <AvatarFallback>
                        {getInitials(loaderData.user.name)}
                      </AvatarFallback>
                    </Avatar>
                    <div className="flex min-w-0 flex-col text-left leading-tight">
                      <span className="truncate text-xs font-medium">
                        {loaderData.user.name}
                      </span>
                      <span className="truncate text-[11px] text-muted-foreground">
                        {loaderData.user.email}
                      </span>
                    </div>
                  </div>
                </DropdownMenuTrigger>

                <DropdownMenuContent side="top" align="start" className="w-56">
                  <DropdownMenuGroup>
                    <DropdownMenuLabel>
                      {loaderData.user.name}
                    </DropdownMenuLabel>
                  </DropdownMenuGroup>
                  <DropdownMenuSeparator />
                  <DropdownMenuGroup>
                    <DropdownMenuItem render={<Link to="/portal" />}>
                      <Ticket />
                      <span>Buka Portal Pemohon</span>
                    </DropdownMenuItem>
                  </DropdownMenuGroup>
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
            </SidebarMenuItem>
          </SidebarMenu>
        </SidebarFooter>
        <SidebarRail />
      </Sidebar>

      <SidebarInset className="min-w-0">
        <header className="sticky top-0 z-10 flex h-14 shrink-0 items-center justify-between gap-4 border-b border-border bg-background/95 px-4 backdrop-blur">
          <div className="flex items-center gap-2">
            <SidebarTrigger />
            <Separator orientation="vertical" className="mr-2 h-4" />
            <Breadcrumb>
              <BreadcrumbList>
                <BreadcrumbItem className="hidden sm:inline-flex">
                  <BreadcrumbLink render={<Link to="/desk" />}>
                    Workspace
                  </BreadcrumbLink>
                </BreadcrumbItem>
                <BreadcrumbSeparator className="hidden sm:inline-flex" />
                <BreadcrumbItem>
                  <BreadcrumbPage>{getPageLabel(pathname)}</BreadcrumbPage>
                </BreadcrumbItem>
              </BreadcrumbList>
            </Breadcrumb>
          </div>

          <div className="flex items-center gap-2">
            <NotificationBell
              notifications={loaderData.notifications}
              unreadCount={loaderData.unreadCount}
            />
          </div>
        </header>

        <div className="flex flex-1 flex-col gap-6 p-4 sm:p-6">
          <Outlet />
        </div>
      </SidebarInset>
    </SidebarProvider>
  );
}

export function ErrorBoundary() {
  const error = useRouteError();
  let title = "Terjadi Kesalahan";
  let description = "Gagal memuat workspace eksekutor.";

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
      <div className="flex items-center gap-2">
        <Button
          variant="outline"
          render={<Link to="/portal" />}
          nativeButton={false}
        >
          Ke Portal Pemohon
        </Button>
        <Button render={<Link to="/" />} nativeButton={false}>
          Beranda
        </Button>
      </div>
    </div>
  );
}
