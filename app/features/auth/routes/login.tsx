import { Zap } from "lucide-react";
import { data, Link, redirect } from "react-router";
import { z } from "zod";

import type { Route } from "./+types/login";

import { LoginForm } from "~/features/auth/components/login-form";
import {
  authenticateUser,
  getOptionalUser,
  getUserContext,
} from "~/lib/auth.server";
import { createUserSession } from "~/lib/session.server";

const loginSchema = z.object({
  email: z
    .string()
    .trim()
    .min(1, "Email wajib diisi.")
    .email("Format email tidak valid."),
  password: z.string().min(1, "Password wajib diisi."),
  redirectTo: z.string().optional(),
});

function getSafeRedirect(target: string | null | undefined): string | null {
  if (!target) {
    return null;
  }
  if (target.startsWith("/") && !target.startsWith("//") && target !== "/login") {
    return target;
  }
  return null;
}

export function meta({}: Route.MetaArgs) {
  return [
    { title: "Masuk — Ticketing Digitalisasi PLN 2" },
    {
      name: "description",
      content: "Halaman masuk untuk aplikasi Ticketing Digitalisasi PLN 2.",
    },
  ];
}

export async function loader({ request }: Route.LoaderArgs) {
  const ctx = await getOptionalUser(request);
  const url = new URL(request.url);
  const redirectTo = getSafeRedirect(url.searchParams.get("redirectTo"));
  if (ctx) {
    return redirect(redirectTo || ctx.defaultHomePath);
  }
  return { redirectTo: redirectTo ?? undefined };
}

export async function action({ request }: Route.ActionArgs) {
  const formData = await request.formData();
  const rawEmail = String(formData.get("email") ?? "");
  const rawPassword = String(formData.get("password") ?? "");
  const rawRedirectTo = formData.get("redirectTo");

  const parsed = loginSchema.safeParse({
    email: rawEmail,
    password: rawPassword,
    redirectTo: typeof rawRedirectTo === "string" ? rawRedirectTo : undefined,
  });

  if (!parsed.success) {
    const flat = parsed.error.flatten().fieldErrors;
    return data(
      {
        ok: false as const,
        errors: {
          email: flat.email?.[0],
          password: flat.password?.[0],
        },
        values: { email: rawEmail.trim() },
      },
      { status: 400 }
    );
  }

  const auth = await authenticateUser(parsed.data.email, parsed.data.password);
  if (!auth.ok) {
    return data(
      {
        ok: false as const,
        errors: {
          form: auth.error,
        },
        values: { email: parsed.data.email },
      },
      { status: 400 }
    );
  }

  const ctx = await getUserContext(auth.userId);
  const cookieHeader = await createUserSession(auth.userId, request);
  const safeRedirect = getSafeRedirect(parsed.data.redirectTo);
  const destination = safeRedirect || ctx?.defaultHomePath || "/portal";

  return redirect(destination, {
    headers: {
      "Set-Cookie": cookieHeader,
    },
  });
}

export default function LoginPage({
  loaderData,
  actionData,
}: Route.ComponentProps) {
  return (
    <main className="flex min-h-svh flex-col items-center justify-center gap-6 bg-muted/40 p-4 sm:p-6">
      <Link to="/" className="flex items-center gap-3 font-semibold tracking-tight">
        <span className="flex size-9 items-center justify-center rounded-xl bg-primary text-primary-foreground">
          <Zap className="size-4" />
        </span>
        <span className="text-base">Ticketing Digitalisasi PLN 2</span>
      </Link>

      <LoginForm
        actionData={actionData}
        redirectTo={loaderData.redirectTo}
      />
    </main>
  );
}
