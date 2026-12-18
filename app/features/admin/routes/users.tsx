import * as React from "react";
import { and, asc, eq } from "drizzle-orm";
import { Ban, CheckCircle2, KeyRound, Plus, Search, Shield, Users } from "lucide-react";
import { data, Form, useFetcher } from "react-router";
import type { Route } from "./+types/users";
import { Alert, AlertDescription, AlertTitle } from "~/components/ui/alert";
import { Badge } from "~/components/ui/badge";
import { Button } from "~/components/ui/button";
import { Card, CardContent } from "~/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "~/components/ui/dialog";
import {
  Field,
  FieldError,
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
import { Textarea } from "~/components/ui/textarea";
import { db } from "~/db";
import {
  authAccountsTable,
  authSessionsTable,
  authUsersTable,
} from "~/db/schema";
import { requireAdmin } from "~/lib/auth.server";
import { hashPassword } from "~/lib/password.server";

export function meta({}: Route.MetaArgs) {
  return [{ title: "Manajemen Pengguna — Admin PLN 2 Desk" }];
}

export async function loader({ request }: Route.LoaderArgs) {
  await requireAdmin(request);
  const url = new URL(request.url);
  const q = (url.searchParams.get("q") ?? "").trim().toLowerCase();

  const allUsers = await db
    .select({
      id: authUsersTable.id,
      name: authUsersTable.name,
      email: authUsersTable.email,
      role: authUsersTable.role,
      banned: authUsersTable.banned,
      banReason: authUsersTable.banReason,
      createdAt: authUsersTable.createdAt,
    })
    .from(authUsersTable)
    .orderBy(asc(authUsersTable.name));

  const users = q
    ? allUsers.filter(
        (u) =>
          u.name.toLowerCase().includes(q) ||
          u.email.toLowerCase().includes(q)
      )
    : allUsers;

  return {
    q: url.searchParams.get("q") ?? "",
    users,
  };
}

export async function action({ request }: Route.ActionArgs) {
  const ctx = await requireAdmin(request);
  const formData = await request.formData();
  const intent = String(formData.get("intent") ?? "");

  if (intent === "create_user") {
    const name = String(formData.get("name") ?? "").trim();
    const email = String(formData.get("email") ?? "").trim().toLowerCase();
    const password = String(formData.get("password") ?? "");
    const role = String(formData.get("role") ?? "user");

    if (!name || !email || password.length < 6) {
      return data(
        {
          ok: false,
          error: "Nama, email valid, dan password minimal 6 karakter wajib diisi.",
        },
        { status: 400 }
      );
    }

    const existing = await db
      .select({ id: authUsersTable.id })
      .from(authUsersTable)
      .where(eq(authUsersTable.email, email))
      .limit(1);

    if (existing.length > 0) {
      return data(
        { ok: false, error: "Email sudah terdaftar." },
        { status: 400 }
      );
    }

    const createdUser = await db.transaction(async (tx) => {
      const [u] = await tx
        .insert(authUsersTable)
        .values({
          name,
          email,
          emailVerified: true,
          role: role === "admin" ? "admin" : "user",
          banned: false,
        })
        .returning();

      await tx.insert(authAccountsTable).values({
        authUserId: u.id,
        providerId: "credential",
        providerAccountId: u.id,
        password: hashPassword(password),
      });

      return u;
    });

    return data({ ok: true, userId: createdUser.id });
  }

  if (intent === "toggle_role") {
    const userId = String(formData.get("userId") ?? "");
    const currentRole = String(formData.get("currentRole") ?? "user");
    if (userId === ctx.user.id) {
      return data(
        { ok: false, error: "Tidak dapat mengubah role akun Anda sendiri." },
        { status: 400 }
      );
    }
    await db
      .update(authUsersTable)
      .set({ role: currentRole === "admin" ? "user" : "admin" })
      .where(eq(authUsersTable.id, userId));
    return data({ ok: true });
  }

  if (intent === "ban_user") {
    const userId = String(formData.get("userId") ?? "");
    const reason = String(formData.get("banReason") ?? "").trim();
    if (userId === ctx.user.id) {
      return data(
        { ok: false, error: "Tidak dapat memblokir akun Anda sendiri." },
        { status: 400 }
      );
    }
    await db.transaction(async (tx) => {
      await tx
        .update(authUsersTable)
        .set({ banned: true, banReason: reason || "Dinonaktifkan oleh Admin" })
        .where(eq(authUsersTable.id, userId));
      await tx
        .delete(authSessionsTable)
        .where(eq(authSessionsTable.authUserId, userId));
    });
    return data({ ok: true });
  }

  if (intent === "unban_user") {
    const userId = String(formData.get("userId") ?? "");
    await db
      .update(authUsersTable)
      .set({ banned: false, banReason: null })
      .where(eq(authUsersTable.id, userId));
    return data({ ok: true });
  }

  if (intent === "reset_password") {
    const userId = String(formData.get("userId") ?? "");
    const newPassword = String(formData.get("password") ?? "");
    if (newPassword.length < 6) {
      return data(
        { ok: false, error: "Password baru minimal 6 karakter." },
        { status: 400 }
      );
    }
    await db
      .update(authAccountsTable)
      .set({ password: hashPassword(newPassword) })
      .where(
        and(
          eq(authAccountsTable.authUserId, userId),
          eq(authAccountsTable.providerId, "credential")
        )
      );
    return data({ ok: true });
  }

  return data({ ok: false, error: "Aksi tidak valid." }, { status: 400 });
}

export default function AdminUsersPage({ loaderData }: Route.ComponentProps) {
  const fetcher = useFetcher<{ ok?: boolean; error?: string }>();
  const [createOpen, setCreateOpen] = React.useState(false);
  const [newRole, setNewRole] = React.useState<string>("user");
  const [banTarget, setBanTarget] = React.useState<{
    id: string;
    name: string;
  } | null>(null);
  const [resetTarget, setResetTarget] = React.useState<{
    id: string;
    name: string;
  } | null>(null);

  React.useEffect(() => {
    if (fetcher.state === "idle" && fetcher.data?.ok) {
      setCreateOpen(false);
      setBanTarget(null);
      setResetTarget(null);
    }
  }, [fetcher.state, fetcher.data]);

  const roleItems = [
    { label: "User Biasa", value: "user" },
    { label: "Administrator", value: "admin" },
  ];

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <Users className="size-6 text-primary" />
          <div className="flex flex-col gap-0.5">
            <h1 className="text-2xl font-bold tracking-tight">
              Manajemen Pengguna
            </h1>
            <p className="text-sm text-muted-foreground">
              Kelola akun pengguna, hak akses Administrator, reset kata sandi, dan status blokir.
            </p>
          </div>
        </div>

        <Button onClick={() => setCreateOpen(true)}>
          <Plus data-icon="inline-start" />
          Tambah Pengguna
        </Button>
      </div>

      {fetcher.data?.error ? (
        <Alert variant="destructive">
          <AlertTitle>Operasi Gagal</AlertTitle>
          <AlertDescription>{fetcher.data.error}</AlertDescription>
        </Alert>
      ) : null}

      <Form method="get" className="flex items-center gap-2">
        <Input
          name="q"
          defaultValue={loaderData.q}
          placeholder="Cari nama atau email pengguna..."
          className="max-w-sm"
        />
        <Button type="submit" variant="secondary">
          <Search data-icon="inline-start" />
          Cari
        </Button>
      </Form>

      <Card>
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Nama</TableHead>
                <TableHead>Email</TableHead>
                <TableHead>Role</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="text-right">Aksi</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {loaderData.users.map((u) => (
                <TableRow key={u.id}>
                  <TableCell className="font-medium">{u.name}</TableCell>
                  <TableCell className="text-xs text-muted-foreground">
                    {u.email}
                  </TableCell>
                  <TableCell>
                    <fetcher.Form method="post">
                      <input type="hidden" name="intent" value="toggle_role" />
                      <input type="hidden" name="userId" value={u.id} />
                      <input
                        type="hidden"
                        name="currentRole"
                        value={u.role ?? "user"}
                      />
                      <Button type="submit" variant="ghost" size="xs">
                        <Badge
                          variant={u.role === "admin" ? "default" : "outline"}
                        >
                          <Shield data-icon="inline-start" />
                          {u.role === "admin" ? "Admin" : "User"}
                        </Badge>
                      </Button>
                    </fetcher.Form>
                  </TableCell>
                  <TableCell>
                    {u.banned ? (
                      <Badge variant="destructive">
                        Diblokir{u.banReason ? `: ${u.banReason}` : ""}
                      </Badge>
                    ) : (
                      <Badge variant="secondary">Aktif</Badge>
                    )}
                  </TableCell>
                  <TableCell className="text-right">
                    <div className="flex items-center justify-end gap-1">
                      <Button
                        type="button"
                        variant="ghost"
                        size="xs"
                        onClick={() => setResetTarget({ id: u.id, name: u.name })}
                      >
                        <KeyRound data-icon="inline-start" />
                        Password
                      </Button>

                      {u.banned ? (
                        <fetcher.Form method="post">
                          <input
                            type="hidden"
                            name="intent"
                            value="unban_user"
                          />
                          <input type="hidden" name="userId" value={u.id} />
                          <Button type="submit" variant="outline" size="xs">
                            <CheckCircle2 data-icon="inline-start" />
                            Aktifkan
                          </Button>
                        </fetcher.Form>
                      ) : (
                        <Button
                          type="button"
                          variant="ghost"
                          size="xs"
                          onClick={() =>
                            setBanTarget({ id: u.id, name: u.name })
                          }
                        >
                          <Ban data-icon="inline-start" />
                          Blokir
                        </Button>
                      )}
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      <Dialog open={createOpen} onOpenChange={setCreateOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Tambah Pengguna Baru</DialogTitle>
            <DialogDescription>
              Buat akun baru agar pengguna dapat masuk ke aplikasi ticketing.
            </DialogDescription>
          </DialogHeader>
          <fetcher.Form method="post" className="flex flex-col gap-4">
            <input type="hidden" name="intent" value="create_user" />
            <input type="hidden" name="role" value={newRole} />
            <FieldGroup>
              <Field>
                <FieldLabel htmlFor="new-user-name">Nama Lengkap</FieldLabel>
                <Input id="new-user-name" name="name" required />
              </Field>
              <Field>
                <FieldLabel htmlFor="new-user-email">Email</FieldLabel>
                <Input id="new-user-email" name="email" type="email" required />
              </Field>
              <Field>
                <FieldLabel htmlFor="new-user-password">Password</FieldLabel>
                <Input
                  id="new-user-password"
                  name="password"
                  type="password"
                  minLength={6}
                  required
                />
              </Field>
              <Field>
                <FieldLabel>Role</FieldLabel>
                <Select
                  items={roleItems}
                  value={newRole}
                  onValueChange={(v) => v && setNewRole(v)}
                >
                  <SelectTrigger className="w-full">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent alignItemWithTrigger={false}>
                    <SelectGroup>
                      {roleItems.map((i) => (
                        <SelectItem key={i.value} value={i.value}>
                          {i.label}
                        </SelectItem>
                      ))}
                    </SelectGroup>
                  </SelectContent>
                </Select>
              </Field>
              {fetcher.data?.error ? (
                <FieldError>{fetcher.data.error}</FieldError>
              ) : null}
            </FieldGroup>
            <DialogFooter>
              <Button
                type="button"
                variant="outline"
                onClick={() => setCreateOpen(false)}
              >
                Batal
              </Button>
              <Button type="submit" disabled={fetcher.state !== "idle"}>
                Simpan Pengguna
              </Button>
            </DialogFooter>
          </fetcher.Form>
        </DialogContent>
      </Dialog>

      <Dialog
        open={Boolean(banTarget)}
        onOpenChange={(open) => !open && setBanTarget(null)}
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Blokir {banTarget?.name}</DialogTitle>
            <DialogDescription>
              Pengguna akan langsung logout dan tidak dapat masuk kembali.
            </DialogDescription>
          </DialogHeader>
          <fetcher.Form method="post" className="flex flex-col gap-4">
            <input type="hidden" name="intent" value="ban_user" />
            <input type="hidden" name="userId" value={banTarget?.id ?? ""} />
            <FieldGroup>
              <Field>
                <FieldLabel htmlFor="ban-reason">Alasan Blokir</FieldLabel>
                <Textarea
                  id="ban-reason"
                  name="banReason"
                  placeholder="Contoh: Pegawai sudah mutasi / nonaktif"
                  rows={3}
                />
              </Field>
            </FieldGroup>
            <DialogFooter>
              <Button
                type="button"
                variant="outline"
                onClick={() => setBanTarget(null)}
              >
                Batal
              </Button>
              <Button
                type="submit"
                variant="destructive"
                disabled={fetcher.state !== "idle"}
              >
                Blokir Akun
              </Button>
            </DialogFooter>
          </fetcher.Form>
        </DialogContent>
      </Dialog>

      <Dialog
        open={Boolean(resetTarget)}
        onOpenChange={(open) => !open && setResetTarget(null)}
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Reset Password {resetTarget?.name}</DialogTitle>
            <DialogDescription>
              Masukkan password baru minimal 6 karakter.
            </DialogDescription>
          </DialogHeader>
          <fetcher.Form method="post" className="flex flex-col gap-4">
            <input type="hidden" name="intent" value="reset_password" />
            <input type="hidden" name="userId" value={resetTarget?.id ?? ""} />
            <FieldGroup>
              <Field>
                <FieldLabel htmlFor="reset-pw">Password Baru</FieldLabel>
                <Input
                  id="reset-pw"
                  name="password"
                  type="password"
                  minLength={6}
                  required
                />
              </Field>
            </FieldGroup>
            <DialogFooter>
              <Button
                type="button"
                variant="outline"
                onClick={() => setResetTarget(null)}
              >
                Batal
              </Button>
              <Button type="submit" disabled={fetcher.state !== "idle"}>
                Simpan Password
              </Button>
            </DialogFooter>
          </fetcher.Form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
