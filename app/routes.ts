import { type RouteConfig, index, route } from "@react-router/dev/routes";

export default [
  index("features/landing/routes/landing.tsx"),
  route("login", "features/auth/routes/login.tsx"),
] satisfies RouteConfig;
