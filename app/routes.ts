import {
  type RouteConfig,
  index,
  route,
} from "@react-router/dev/routes";

export default [
  index("features/landing/routes/landing.tsx"),
  route("login", "features/auth/routes/login.tsx"),
  route("logout", "features/auth/routes/logout.tsx"),

  route("api/events", "features/realtime/routes/events.ts"),
  route("api/notifications", "features/realtime/routes/notifications.ts"),
  route(
    "api/attachments/:attachmentId",
    "features/tickets/routes/attachment-download.ts"
  ),

  route("portal", "features/portal/routes/layout.tsx", [
    index("features/portal/routes/index.tsx"),
    route("new", "features/portal/routes/new-ticket.tsx"),
    route("approvals", "features/portal/routes/approvals.tsx"),
    route("tickets/:ticketId", "features/portal/routes/ticket-detail.tsx"),
  ]),

  route("desk", "features/desk/routes/layout.tsx", [
    index("features/desk/routes/dashboard.tsx"),
    route("tickets", "features/desk/routes/tickets.tsx"),
    route("tickets/:ticketId", "features/desk/routes/ticket-detail.tsx"),
    route("admin/organization", "features/admin/routes/organization.tsx"),
    route("admin/catalog", "features/admin/routes/catalog.tsx"),
    route("admin/users", "features/admin/routes/users.tsx"),
  ]),
] satisfies RouteConfig;
