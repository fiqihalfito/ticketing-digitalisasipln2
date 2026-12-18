import * as React from "react";
import { asc, eq } from "drizzle-orm";
import { FolderCog, Plus, Trash2 } from "lucide-react";
import { data, useFetcher } from "react-router";
import type { Route } from "./+types/catalog";
import { Alert, AlertDescription, AlertTitle } from "~/components/ui/alert";
import { Badge } from "~/components/ui/badge";
import { Button } from "~/components/ui/button";
import {
  Card,
  CardContent,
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
import { Switch } from "~/components/ui/switch";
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
  catalogApplicationServicesTable,
  catalogHelpTopicsTable,
  orgSubDepartmentsTable,
  orgSubTeamsTable,
  orgTeamsTable,
} from "~/db/schema";
import { requireAdmin } from "~/lib/auth.server";

export function meta({}: Route.MetaArgs) {
  return [{ title: "Katalog Layanan & Help Topics — Admin PLN 2 Desk" }];
}

export async function loader({ request }: Route.LoaderArgs) {
  await requireAdmin(request);

  const [services, topics, subDepts, teams, subTeams] = await Promise.all([
    db
      .select({
        catalogApplicationServiceId:
          catalogApplicationServicesTable.catalogApplicationServiceId,
        name: catalogApplicationServicesTable.name,
        description: catalogApplicationServicesTable.description,
        subDepartmentName: orgSubDepartmentsTable.name,
      })
      .from(catalogApplicationServicesTable)
      .innerJoin(
        orgSubDepartmentsTable,
        eq(
          catalogApplicationServicesTable.orgSubDepartmentId,
          orgSubDepartmentsTable.orgSubDepartmentId
        )
      )
      .orderBy(asc(catalogApplicationServicesTable.name)),
    db
      .select({
        catalogHelpTopicId: catalogHelpTopicsTable.catalogHelpTopicId,
        title: catalogHelpTopicsTable.title,
        description: catalogHelpTopicsTable.description,
        requiresApproval: catalogHelpTopicsTable.requiresApproval,
        serviceName: catalogApplicationServicesTable.name,
        teamName: orgTeamsTable.name,
        subTeamName: orgSubTeamsTable.name,
      })
      .from(catalogHelpTopicsTable)
      .innerJoin(
        catalogApplicationServicesTable,
        eq(
          catalogHelpTopicsTable.catalogApplicationServiceId,
          catalogApplicationServicesTable.catalogApplicationServiceId
        )
      )
      .innerJoin(
        orgTeamsTable,
        eq(catalogHelpTopicsTable.orgTeamId, orgTeamsTable.orgTeamId)
      )
      .leftJoin(
        orgSubTeamsTable,
        eq(catalogHelpTopicsTable.orgSubTeamId, orgSubTeamsTable.orgSubTeamId)
      )
      .orderBy(
        asc(catalogApplicationServicesTable.name),
        asc(catalogHelpTopicsTable.title)
      ),
    db
      .select({
        id: orgSubDepartmentsTable.orgSubDepartmentId,
        name: orgSubDepartmentsTable.name,
      })
      .from(orgSubDepartmentsTable)
      .orderBy(asc(orgSubDepartmentsTable.name)),
    db
      .select({
        id: orgTeamsTable.orgTeamId,
        name: orgTeamsTable.name,
      })
      .from(orgTeamsTable)
      .orderBy(asc(orgTeamsTable.name)),
    db
      .select({
        id: orgSubTeamsTable.orgSubTeamId,
        name: orgSubTeamsTable.name,
        orgTeamId: orgSubTeamsTable.orgTeamId,
      })
      .from(orgSubTeamsTable)
      .orderBy(asc(orgSubTeamsTable.name)),
  ]);

  return { services, topics, subDepts, teams, subTeams };
}

export async function action({ request }: Route.ActionArgs) {
  await requireAdmin(request);
  const formData = await request.formData();
  const intent = String(formData.get("intent") ?? "");

  try {
    if (intent === "create_service") {
      const name = String(formData.get("name") ?? "").trim();
      const description = String(formData.get("description") ?? "").trim() || null;
      const orgSubDepartmentId = String(formData.get("orgSubDepartmentId") ?? "");
      if (!name || !orgSubDepartmentId) {
        return data(
          { ok: false, error: "Nama layanan dan sub-departemen wajib diisi." },
          { status: 400 }
        );
      }
      const [created] = await db
        .insert(catalogApplicationServicesTable)
        .values({ name, description, orgSubDepartmentId })
        .returning();
      return data({ ok: true, id: created.catalogApplicationServiceId });
    }

    if (intent === "delete_service") {
      const id = String(formData.get("id") ?? "");
      await db
        .delete(catalogApplicationServicesTable)
        .where(eq(catalogApplicationServicesTable.catalogApplicationServiceId, id));
      return data({ ok: true });
    }

    if (intent === "create_topic") {
      const title = String(formData.get("title") ?? "").trim();
      const description = String(formData.get("description") ?? "").trim() || null;
      const catalogApplicationServiceId = String(
        formData.get("catalogApplicationServiceId") ?? ""
      );
      const orgTeamId = String(formData.get("orgTeamId") ?? "");
      const orgSubTeamId = String(formData.get("orgSubTeamId") ?? "") || null;
      const requiresApproval =
        String(formData.get("requiresApproval") ?? "false") === "true";

      if (!title || !catalogApplicationServiceId || !orgTeamId) {
        return data(
          { ok: false, error: "Judul, layanan, dan tim tujuan wajib diisi." },
          { status: 400 }
        );
      }
      const [created] = await db
        .insert(catalogHelpTopicsTable)
        .values({
          title,
          description,
          catalogApplicationServiceId,
          orgTeamId,
          orgSubTeamId,
          requiresApproval,
        })
        .returning();
      return data({ ok: true, id: created.catalogHelpTopicId });
    }

    if (intent === "toggle_approval") {
      const id = String(formData.get("id") ?? "");
      const current = String(formData.get("current") ?? "false") === "true";
      await db
        .update(catalogHelpTopicsTable)
        .set({ requiresApproval: !current })
        .where(eq(catalogHelpTopicsTable.catalogHelpTopicId, id));
      return data({ ok: true });
    }

    if (intent === "delete_topic") {
      const id = String(formData.get("id") ?? "");
      await db
        .delete(catalogHelpTopicsTable)
        .where(eq(catalogHelpTopicsTable.catalogHelpTopicId, id));
      return data({ ok: true });
    }

    return data({ ok: false, error: "Aksi tidak valid." }, { status: 400 });
  } catch {
    return data(
      {
        ok: false,
        error: "Operasi gagal. Pastikan item tidak sedang dipakai oleh topik atau tiket.",
      },
      { status: 400 }
    );
  }
}

export default function AdminCatalogPage({ loaderData }: Route.ComponentProps) {
  const fetcher = useFetcher<{ ok?: boolean; error?: string }>();

  const [subDeptId, setSubDeptId] = React.useState<string | null>(null);
  const [serviceId, setServiceId] = React.useState<string | null>(null);
  const [teamId, setTeamId] = React.useState<string | null>(null);
  const [subTeamId, setSubTeamId] = React.useState<string | null>(null);
  const [requiresApproval, setRequiresApproval] = React.useState(true);

  const subDeptItems = [
    { label: "Pilih Sub-Departemen...", value: null },
    ...loaderData.subDepts.map((s) => ({ label: s.name, value: s.id })),
  ];
  const serviceItems = [
    { label: "Pilih Layanan...", value: null },
    ...loaderData.services.map((s) => ({
      label: s.name,
      value: s.catalogApplicationServiceId,
    })),
  ];
  const teamItems = [
    { label: "Pilih Tim Tujuan...", value: null },
    ...loaderData.teams.map((t) => ({ label: t.name, value: t.id })),
  ];
  const filteredSubTeamItems = [
    { label: "Semua / Tanpa Sub-Tim", value: null },
    ...loaderData.subTeams
      .filter((st) => !teamId || st.orgTeamId === teamId)
      .map((st) => ({ label: st.name, value: st.id })),
  ];

  return (
    <div className="flex flex-col gap-6">
      <div className="flex items-center gap-3">
        <FolderCog className="size-6 text-primary" />
        <div className="flex flex-col gap-0.5">
          <h1 className="text-2xl font-bold tracking-tight">
            Katalog Layanan & Help Topics
          </h1>
          <p className="text-sm text-muted-foreground">
            Atur layanan aplikasi, routing topik ke tim/sub-tim operasional, serta kebutuhan persetujuan atasan.
          </p>
        </div>
      </div>

      {fetcher.data?.error ? (
        <Alert variant="destructive">
          <AlertTitle>Operasi Gagal</AlertTitle>
          <AlertDescription>{fetcher.data.error}</AlertDescription>
        </Alert>
      ) : null}

      <Tabs defaultValue="topics">
        <TabsList>
          <TabsTrigger value="topics">
            Help Topics ({loaderData.topics.length})
          </TabsTrigger>
          <TabsTrigger value="services">
            Layanan Aplikasi ({loaderData.services.length})
          </TabsTrigger>
        </TabsList>

        <TabsContent value="topics" className="mt-4 flex flex-col gap-4">
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Tambah Help Topic</CardTitle>
            </CardHeader>
            <CardContent>
              <fetcher.Form method="post" className="flex flex-col gap-4">
                <input type="hidden" name="intent" value="create_topic" />
                <input
                  type="hidden"
                  name="catalogApplicationServiceId"
                  value={serviceId ?? ""}
                />
                <input type="hidden" name="orgTeamId" value={teamId ?? ""} />
                <input
                  type="hidden"
                  name="orgSubTeamId"
                  value={subTeamId ?? ""}
                />
                <input
                  type="hidden"
                  name="requiresApproval"
                  value={requiresApproval ? "true" : "false"}
                />

                <FieldGroup className="grid gap-3 sm:grid-cols-2">
                  <Field>
                    <FieldLabel htmlFor="topic-title">Nama Help Topic</FieldLabel>
                    <Input
                      id="topic-title"
                      name="title"
                      placeholder="Contoh: Perubahan Data / Deployment"
                      required
                    />
                  </Field>
                  <Field>
                    <FieldLabel>Layanan Aplikasi</FieldLabel>
                    <Select
                      items={serviceItems}
                      value={serviceId}
                      onValueChange={setServiceId}
                    >
                      <SelectTrigger className="w-full">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent alignItemWithTrigger={false}>
                        <SelectGroup>
                          {serviceItems.map((i) => (
                            <SelectItem key={i.value ?? "e"} value={i.value}>
                              {i.label}
                            </SelectItem>
                          ))}
                        </SelectGroup>
                      </SelectContent>
                    </Select>
                  </Field>
                  <Field>
                    <FieldLabel>Tim Penanggung Jawab</FieldLabel>
                    <Select
                      items={teamItems}
                      value={teamId}
                      onValueChange={(v) => {
                        setTeamId(v);
                        setSubTeamId(null);
                      }}
                    >
                      <SelectTrigger className="w-full">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent alignItemWithTrigger={false}>
                        <SelectGroup>
                          {teamItems.map((i) => (
                            <SelectItem key={i.value ?? "e"} value={i.value}>
                              {i.label}
                            </SelectItem>
                          ))}
                        </SelectGroup>
                      </SelectContent>
                    </Select>
                  </Field>
                  <Field>
                    <FieldLabel>Sub-Tim (Opsional)</FieldLabel>
                    <Select
                      items={filteredSubTeamItems}
                      value={subTeamId}
                      onValueChange={setSubTeamId}
                    >
                      <SelectTrigger className="w-full">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent alignItemWithTrigger={false}>
                        <SelectGroup>
                          {filteredSubTeamItems.map((i) => (
                            <SelectItem key={i.value ?? "n"} value={i.value}>
                              {i.label}
                            </SelectItem>
                          ))}
                        </SelectGroup>
                      </SelectContent>
                    </Select>
                  </Field>
                </FieldGroup>

                <Field>
                  <FieldLabel htmlFor="topic-desc">
                    Deskripsi Singkat (Opsional)
                  </FieldLabel>
                  <Input
                    id="topic-desc"
                    name="description"
                    placeholder="Penjelasan kapan pemohon memilih topik ini..."
                  />
                </Field>

                <div className="flex flex-wrap items-center justify-between gap-3">
                  <Field orientation="horizontal" className="w-auto">
                    <Switch
                      id="topic-approval"
                      checked={requiresApproval}
                      onCheckedChange={setRequiresApproval}
                    />
                    <FieldLabel htmlFor="topic-approval">
                      Wajib Persetujuan Atasan Pemohon
                    </FieldLabel>
                  </Field>

                  <Button type="submit" disabled={fetcher.state !== "idle"}>
                    <Plus data-icon="inline-start" />
                    Tambah Help Topic
                  </Button>
                </div>
              </fetcher.Form>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-0">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Layanan</TableHead>
                    <TableHead>Help Topic</TableHead>
                    <TableHead>Routing Tim</TableHead>
                    <TableHead>Approval Atasan</TableHead>
                    <TableHead className="text-right">Aksi</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {loaderData.topics.map((t) => (
                    <TableRow key={t.catalogHelpTopicId}>
                      <TableCell>
                        <Badge variant="outline">{t.serviceName}</Badge>
                      </TableCell>
                      <TableCell className="font-medium">{t.title}</TableCell>
                      <TableCell className="text-xs">
                        {t.teamName}
                        {t.subTeamName ? ` — ${t.subTeamName}` : ""}
                      </TableCell>
                      <TableCell>
                        <fetcher.Form method="post">
                          <input
                            type="hidden"
                            name="intent"
                            value="toggle_approval"
                          />
                          <input
                            type="hidden"
                            name="id"
                            value={t.catalogHelpTopicId}
                          />
                          <input
                            type="hidden"
                            name="current"
                            value={String(t.requiresApproval)}
                          />
                          <Button type="submit" variant="ghost" size="xs">
                            <Badge
                              variant={
                                t.requiresApproval ? "default" : "secondary"
                              }
                            >
                              {t.requiresApproval
                                ? "Wajib Approval"
                                : "Tanpa Approval"}
                            </Badge>
                          </Button>
                        </fetcher.Form>
                      </TableCell>
                      <TableCell className="text-right">
                        <fetcher.Form method="post">
                          <input
                            type="hidden"
                            name="intent"
                            value="delete_topic"
                          />
                          <input
                            type="hidden"
                            name="id"
                            value={t.catalogHelpTopicId}
                          />
                          <Button type="submit" variant="ghost" size="icon-xs">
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

        <TabsContent value="services" className="mt-4 flex flex-col gap-4">
          <Card>
            <CardHeader>
              <CardTitle className="text-base">
                Tambah Layanan Aplikasi
              </CardTitle>
            </CardHeader>
            <CardContent>
              <fetcher.Form
                method="post"
                className="grid gap-3 sm:grid-cols-4 sm:items-end"
              >
                <input type="hidden" name="intent" value="create_service" />
                <input
                  type="hidden"
                  name="orgSubDepartmentId"
                  value={subDeptId ?? ""}
                />
                <Field>
                  <FieldLabel htmlFor="service-name">Nama Layanan</FieldLabel>
                  <Input
                    id="service-name"
                    name="name"
                    placeholder="Contoh: E-Procurement"
                    required
                  />
                </Field>
                <Field>
                  <FieldLabel htmlFor="service-desc">Deskripsi</FieldLabel>
                  <Input
                    id="service-desc"
                    name="description"
                    placeholder="Keterangan singkat..."
                  />
                </Field>
                <Field>
                  <FieldLabel>Sub-Departemen Pengampu</FieldLabel>
                  <Select
                    items={subDeptItems}
                    value={subDeptId}
                    onValueChange={setSubDeptId}
                  >
                    <SelectTrigger className="w-full">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent alignItemWithTrigger={false}>
                      <SelectGroup>
                        {subDeptItems.map((i) => (
                          <SelectItem key={i.value ?? "e"} value={i.value}>
                            {i.label}
                          </SelectItem>
                        ))}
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
                    <TableHead>Nama Layanan</TableHead>
                    <TableHead>Sub-Departemen</TableHead>
                    <TableHead>Deskripsi</TableHead>
                    <TableHead className="text-right">Aksi</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {loaderData.services.map((s) => (
                    <TableRow key={s.catalogApplicationServiceId}>
                      <TableCell className="font-medium">{s.name}</TableCell>
                      <TableCell className="text-xs">
                        {s.subDepartmentName}
                      </TableCell>
                      <TableCell className="text-xs text-muted-foreground">
                        {s.description || "-"}
                      </TableCell>
                      <TableCell className="text-right">
                        <fetcher.Form method="post">
                          <input
                            type="hidden"
                            name="intent"
                            value="delete_service"
                          />
                          <input
                            type="hidden"
                            name="id"
                            value={s.catalogApplicationServiceId}
                          />
                          <Button type="submit" variant="ghost" size="icon-xs">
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
      </Tabs>
    </div>
  );
}
