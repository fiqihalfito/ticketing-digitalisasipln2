import * as React from "react";
import { asc, eq } from "drizzle-orm";
import { ArrowLeft, Info, Paperclip, Send, ShieldCheck, X } from "lucide-react";
import { data, Form, Link, redirect, useNavigation } from "react-router";
import { z } from "zod";
import type { Route } from "./+types/new-ticket";
import { TiptapEditor } from "~/components/rich-text/tiptap-editor";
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
  FieldDescription,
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
import { Spinner } from "~/components/ui/spinner";
import { ToggleGroup, ToggleGroupItem } from "~/components/ui/toggle-group";
import { db } from "~/db";
import {
  catalogApplicationServicesTable,
  catalogHelpTopicsTable,
  orgSubTeamsTable,
  orgTeamsTable,
} from "~/db/schema";
import { requireUser } from "~/lib/auth.server";
import { formatFileSize } from "~/lib/format";
import { createTicket } from "~/lib/tickets.server";
import { isTiptapEmpty, parseTiptapJson } from "~/lib/tiptap";

export function meta({}: Route.MetaArgs) {
  return [{ title: "Buat Tiket Baru — Portal Layanan PLN 2" }];
}

const createTicketSchema = z.object({
  serviceId: z.string().uuid("Pilih layanan aplikasi."),
  helpTopicId: z.string().uuid("Pilih topik bantuan."),
  title: z
    .string()
    .trim()
    .min(5, "Judul minimal 5 karakter.")
    .max(200, "Judul maksimal 200 karakter."),
  priority: z.enum(["low", "medium", "high"]),
});

export async function loader({ request }: Route.LoaderArgs) {
  await requireUser(request);

  const [services, topics] = await Promise.all([
    db
      .select({
        catalogApplicationServiceId:
          catalogApplicationServicesTable.catalogApplicationServiceId,
        name: catalogApplicationServicesTable.name,
        description: catalogApplicationServicesTable.description,
      })
      .from(catalogApplicationServicesTable)
      .orderBy(asc(catalogApplicationServicesTable.name)),

    db
      .select({
        catalogHelpTopicId: catalogHelpTopicsTable.catalogHelpTopicId,
        catalogApplicationServiceId:
          catalogHelpTopicsTable.catalogApplicationServiceId,
        title: catalogHelpTopicsTable.title,
        description: catalogHelpTopicsTable.description,
        requiresApproval: catalogHelpTopicsTable.requiresApproval,
        teamName: orgTeamsTable.name,
        subTeamName: orgSubTeamsTable.name,
      })
      .from(catalogHelpTopicsTable)
      .innerJoin(
        orgTeamsTable,
        eq(catalogHelpTopicsTable.orgTeamId, orgTeamsTable.orgTeamId)
      )
      .leftJoin(
        orgSubTeamsTable,
        eq(catalogHelpTopicsTable.orgSubTeamId, orgSubTeamsTable.orgSubTeamId)
      )
      .orderBy(asc(catalogHelpTopicsTable.title)),
  ]);

  return { services, topics };
}

export async function action({ request }: Route.ActionArgs) {
  const ctx = await requireUser(request);
  const formData = await request.formData();

  const serviceId = String(formData.get("serviceId") ?? "");
  const helpTopicId = String(formData.get("helpTopicId") ?? "");
  const title = String(formData.get("title") ?? "");
  const priority = String(formData.get("priority") ?? "medium");
  const rawDescription = formData.get("description");

  const parsed = createTicketSchema.safeParse({
    serviceId,
    helpTopicId,
    title,
    priority,
  });

  const descriptionDoc = parseTiptapJson(rawDescription);
  const descriptionEmpty = !descriptionDoc || isTiptapEmpty(descriptionDoc);

  if (!parsed.success || descriptionEmpty) {
    const flat = parsed.success ? {} : parsed.error.flatten().fieldErrors;
    return data(
      {
        ok: false as const,
        errors: {
          serviceId: flat.serviceId?.[0],
          helpTopicId: flat.helpTopicId?.[0],
          title: flat.title?.[0],
          priority: flat.priority?.[0],
          description: descriptionEmpty
            ? "Deskripsi permasalahan atau permintaan wajib diisi."
            : undefined,
          form: undefined as string | undefined,
        },
        values: { serviceId, helpTopicId, title, priority },
      },
      { status: 400 }
    );
  }

  const files = formData
    .getAll("attachments")
    .filter((f): f is File => f instanceof File && f.size > 0);

  try {
    const created = await createTicket(ctx, {
      helpTopicId: parsed.data.helpTopicId,
      title: parsed.data.title,
      priority: parsed.data.priority,
      description: descriptionDoc,
      files,
    });

    return redirect(`/portal/tickets/${created.ticketId}`);
  } catch (err) {
    if (
      err instanceof Response ||
      (typeof err === "object" &&
        err !== null &&
        "type" in err &&
        (err as { type?: unknown }).type === "DataWithResponseInit")
    ) {
      throw err;
    }
    const message =
      err instanceof Error ? err.message : "Gagal membuat tiket.";
    return data(
      {
        ok: false as const,
        errors: {
          serviceId: undefined,
          helpTopicId: undefined,
          title: undefined,
          priority: undefined,
          description: undefined,
          form: message,
        },
        values: { serviceId, helpTopicId, title, priority },
      },
      { status: 400 }
    );
  }
}

export default function NewTicketPage({
  loaderData,
  actionData,
}: Route.ComponentProps) {
  const navigation = useNavigation();
  const isSubmitting = navigation.state === "submitting";
  const errors = actionData && !actionData.ok ? actionData.errors : undefined;

  const [serviceId, setServiceId] = React.useState<string | null>(
    actionData?.values?.serviceId || null
  );
  const [helpTopicId, setHelpTopicId] = React.useState<string | null>(
    actionData?.values?.helpTopicId || null
  );
  const [priority, setPriority] = React.useState<string>(
    actionData?.values?.priority || "medium"
  );
  const [selectedFiles, setSelectedFiles] = React.useState<File[]>([]);
  const fileInputRef = React.useRef<HTMLInputElement>(null);

  const serviceItems = React.useMemo(
    () => [
      { label: "Pilih layanan aplikasi...", value: null },
      ...loaderData.services.map((s) => ({
        label: s.name,
        value: s.catalogApplicationServiceId,
      })),
    ],
    [loaderData.services]
  );

  const filteredTopics = React.useMemo(
    () =>
      loaderData.topics.filter(
        (t) => t.catalogApplicationServiceId === serviceId
      ),
    [loaderData.topics, serviceId]
  );

  const topicItems = React.useMemo(
    () => [
      {
        label: serviceId
          ? "Pilih topik bantuan..."
          : "Pilih layanan terlebih dahulu",
        value: null,
      },
      ...filteredTopics.map((t) => ({
        label: t.title,
        value: t.catalogHelpTopicId,
      })),
    ],
    [filteredTopics, serviceId]
  );

  const selectedTopic = React.useMemo(
    () => filteredTopics.find((t) => t.catalogHelpTopicId === helpTopicId),
    [filteredTopics, helpTopicId]
  );

  function handleServiceChange(nextServiceId: string | null) {
    setServiceId(nextServiceId);
    setHelpTopicId(null);
  }

  return (
    <div className="mx-auto flex w-full max-w-3xl flex-col gap-6">
      <div className="flex items-center justify-between gap-4">
        <Button
          variant="ghost"
          size="sm"
          render={<Link to="/portal" />}
          nativeButton={false}
        >
          <ArrowLeft data-icon="inline-start" />
          Kembali ke Tiket Saya
        </Button>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="text-xl">Buat Tiket Layanan Baru</CardTitle>
          <CardDescription>
            Pilih layanan aplikasi dan topik bantuan agar tiket otomatis diteruskan ke tim yang tepat.
          </CardDescription>
        </CardHeader>

        <CardContent>
          <Form
            method="post"
            encType="multipart/form-data"
            className="flex flex-col gap-6"
          >
            <input type="hidden" name="serviceId" value={serviceId ?? ""} />
            <input type="hidden" name="helpTopicId" value={helpTopicId ?? ""} />
            <input type="hidden" name="priority" value={priority} />

            {errors?.form ? (
              <Alert variant="destructive">
                <AlertTitle>Gagal Mengirim Tiket</AlertTitle>
                <AlertDescription>{errors.form}</AlertDescription>
              </Alert>
            ) : null}

            <FieldGroup>
              <div className="grid gap-4 sm:grid-cols-2">
                <Field data-invalid={Boolean(errors?.serviceId) || undefined}>
                  <FieldLabel>Nama Layanan</FieldLabel>
                  <Select
                    items={serviceItems}
                    value={serviceId}
                    onValueChange={handleServiceChange}
                  >
                    <SelectTrigger
                      className="w-full"
                      aria-invalid={Boolean(errors?.serviceId) || undefined}
                    >
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent alignItemWithTrigger={false}>
                      <SelectGroup>
                        {serviceItems.map((item) => (
                          <SelectItem
                            key={item.value ?? "empty"}
                            value={item.value}
                          >
                            {item.label}
                          </SelectItem>
                        ))}
                      </SelectGroup>
                    </SelectContent>
                  </Select>
                  {errors?.serviceId ? (
                    <FieldError>{errors.serviceId}</FieldError>
                  ) : null}
                </Field>

                <Field
                  data-invalid={Boolean(errors?.helpTopicId) || undefined}
                  data-disabled={!serviceId || undefined}
                >
                  <FieldLabel>Help Topic</FieldLabel>
                  <Select
                    items={topicItems}
                    value={helpTopicId}
                    onValueChange={setHelpTopicId}
                    disabled={!serviceId}
                  >
                    <SelectTrigger
                      className="w-full"
                      aria-invalid={Boolean(errors?.helpTopicId) || undefined}
                    >
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent alignItemWithTrigger={false}>
                      <SelectGroup>
                        {topicItems.map((item) => (
                          <SelectItem
                            key={item.value ?? "empty"}
                            value={item.value}
                          >
                            {item.label}
                          </SelectItem>
                        ))}
                      </SelectGroup>
                    </SelectContent>
                  </Select>
                  {errors?.helpTopicId ? (
                    <FieldError>{errors.helpTopicId}</FieldError>
                  ) : null}
                </Field>
              </div>

              {selectedTopic ? (
                <Alert>
                  {selectedTopic.requiresApproval ? <ShieldCheck /> : <Info />}
                  <AlertTitle>
                    Tujuan: {selectedTopic.teamName}
                    {selectedTopic.subTeamName
                      ? ` (${selectedTopic.subTeamName})`
                      : ""}
                  </AlertTitle>
                  <AlertDescription>
                    {selectedTopic.description ? `${selectedTopic.description} — ` : ""}
                    {selectedTopic.requiresApproval
                      ? "Topik ini memerlukan persetujuan atasan Anda sebelum masuk ke antrean tim operasional."
                      : "Tiket akan langsung masuk ke antrean tim operasional tanpa menunggu persetujuan."}
                  </AlertDescription>
                </Alert>
              ) : null}

              <Field data-invalid={Boolean(errors?.title) || undefined}>
                <FieldLabel htmlFor="title">Judul Tiket</FieldLabel>
                <Input
                  id="title"
                  name="title"
                  placeholder="Contoh: Koreksi data user unit distribusi Jawa Barat"
                  defaultValue={actionData?.values?.title ?? ""}
                  aria-invalid={Boolean(errors?.title) || undefined}
                  required
                />
                {errors?.title ? (
                  <FieldError>{errors.title}</FieldError>
                ) : null}
              </Field>

              <Field>
                <FieldLabel>Prioritas</FieldLabel>
                <ToggleGroup
                  value={[priority]}
                  onValueChange={(vals) => {
                    if (vals[0]) {
                      setPriority(vals[0]);
                    }
                  }}
                  spacing={2}
                >
                  <ToggleGroupItem value="low">Rendah</ToggleGroupItem>
                  <ToggleGroupItem value="medium">Sedang</ToggleGroupItem>
                  <ToggleGroupItem value="high">Tinggi</ToggleGroupItem>
                </ToggleGroup>
                <FieldDescription>
                  Pilih tingkat urgensi sesuai dampak terhadap operasional.
                </FieldDescription>
              </Field>

              <Field data-invalid={Boolean(errors?.description) || undefined}>
                <FieldLabel>Detail Permintaan / Kendala</FieldLabel>
                <TiptapEditor
                  name="description"
                  minHeightClass="min-h-40"
                  placeholder="Jelaskan kronologi, detail data yang perlu diubah, atau langkah reproduksi error..."
                  ariaInvalid={Boolean(errors?.description)}
                />
                {errors?.description ? (
                  <FieldError>{errors.description}</FieldError>
                ) : null}
              </Field>

              <Field>
                <FieldLabel htmlFor="ticket-files">
                  Lampiran Pendukung (Opsional)
                </FieldLabel>
                <div className="flex flex-col gap-2">
                  <input
                    ref={fileInputRef}
                    id="ticket-files"
                    type="file"
                    name="attachments"
                    multiple
                    onChange={(e) =>
                      setSelectedFiles(Array.from(e.target.files ?? []))
                    }
                    className="hidden"
                  />
                  <div className="flex flex-wrap items-center gap-2">
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={() => fileInputRef.current?.click()}
                    >
                      <Paperclip data-icon="inline-start" />
                      Pilih File
                    </Button>
                    {selectedFiles.length > 0 ? (
                      <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        onClick={() => {
                          setSelectedFiles([]);
                          if (fileInputRef.current) {
                            fileInputRef.current.value = "";
                          }
                        }}
                      >
                        <X data-icon="inline-start" />
                        Hapus Semua
                      </Button>
                    ) : null}
                  </div>
                  {selectedFiles.length > 0 ? (
                    <div className="flex flex-wrap gap-2">
                      {selectedFiles.map((f, idx) => (
                        <Badge key={`${f.name}-${idx}`} variant="secondary">
                          {f.name} ({formatFileSize(f.size)})
                        </Badge>
                      ))}
                    </div>
                  ) : null}
                </div>
                <FieldDescription>
                  Maksimal 10MB per file (PNG, JPG, PDF, CSV, Excel, Word, TXT, ZIP).
                </FieldDescription>
              </Field>
            </FieldGroup>

            <div className="flex items-center justify-end gap-3">
              <Button
                type="button"
                variant="outline"
                render={<Link to="/portal" />}
                nativeButton={false}
              >
                Batal
              </Button>
              <Button type="submit" disabled={isSubmitting}>
                {isSubmitting ? (
                  <Spinner data-icon="inline-start" />
                ) : (
                  <Send data-icon="inline-start" />
                )}
                {isSubmitting ? "Mengirim..." : "Kirim Tiket"}
              </Button>
            </div>
          </Form>
        </CardContent>
      </Card>
    </div>
  );
}
