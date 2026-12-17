import { Zap } from "lucide-react";
import { data, Link } from "react-router";

import type { Route } from "./+types/login";

import { LoginForm } from "~/features/auth/components/login-form";

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function meta({}: Route.MetaArgs) {
  return [
    { title: "Masuk — Ticketing Digitalisasi PLN 2" },
    {
      name: "description",
      content: "Halaman masuk untuk aplikasi Ticketing Digitalisasi PLN 2.",
    },
  ];
}

export async function action({ request }: Route.ActionArgs) {
  const formData = await request.formData();
  const email = String(formData.get("email") ?? "").trim();
  const password = String(formData.get("password") ?? "");

  const errors: { email?: string; password?: string } = {};

  if (!email) {
    errors.email = "Email wajib diisi.";
  } else if (!EMAIL_REGEX.test(email)) {
    errors.email = "Format email tidak valid.";
  }

  if (!password) {
    errors.password = "Password wajib diisi.";
  }

  if (errors.email || errors.password) {
    return data(
      {
        ok: false as const,
        errors,
        values: { email },
      },
      { status: 400 }
    );
  }

  return data({
    ok: true as const,
    message:
      "Form login valid. Integrasi database autentikasi akan ditambahkan pada tahap berikutnya.",
    values: { email },
  });
}

export default function LoginPage({ actionData }: Route.ComponentProps) {
  return (
    <main className="flex min-h-svh flex-col items-center justify-center gap-6 bg-muted/40 p-4 sm:p-6">
      <Link to="/" className="flex items-center gap-3 font-semibold tracking-tight">
        <span className="flex size-9 items-center justify-center rounded-xl bg-primary text-primary-foreground">
          <Zap className="size-4" />
        </span>
        <span className="text-base">Ticketing Digitalisasi PLN 2</span>
      </Link>

      <LoginForm actionData={actionData} />
    </main>
  );
}
