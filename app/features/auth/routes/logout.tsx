import { redirect } from "react-router";
import type { Route } from "./+types/logout";
import { destroyUserSession } from "~/lib/session.server";

export async function loader() {
  return redirect("/");
}

export async function action({ request }: Route.ActionArgs) {
  const cookieHeader = await destroyUserSession(request);
  return redirect("/login", {
    headers: {
      "Set-Cookie": cookieHeader,
    },
  });
}
