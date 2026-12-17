import type { LucideIcon } from "lucide-react";
import { Activity, ShieldCheck, Ticket } from "lucide-react";

import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "~/components/ui/card";

interface FeatureItem {
  title: string;
  description: string;
  detail: string;
  icon: LucideIcon;
}

const FEATURES: FeatureItem[] = [
  {
    title: "Pelaporan Terstruktur",
    description: "Catat kendala teknis dan permintaan layanan dalam satu portal.",
    detail:
      "Setiap tiket memiliki kategori, prioritas, dan riwayat penanganan yang jelas sejak laporan dibuat hingga selesai.",
    icon: Ticket,
  },
  {
    title: "Pemantauan Real-Time",
    description: "Pantau status penyelesaian tiket secara langsung dan transparan.",
    detail:
      "Tim terkait dapat melihat progres pengerjaan, eskalasi, serta estimasi waktu penyelesaian tanpa perlu konfirmasi manual.",
    icon: Activity,
  },
  {
    title: "Koordinasi Tim Terpadu",
    description: "Hubungkan unit pelapor dan tim teknis dalam alur kerja yang rapi.",
    detail:
      "Mempermudah kolaborasi lintas divisi untuk mendukung target digitalisasi di lingkungan PLN 2 secara konsisten.",
    icon: ShieldCheck,
  },
];

export function LandingFeatures() {
  return (
    <section id="fitur" className="mx-auto flex w-full max-w-6xl flex-col gap-10 px-4 py-16 sm:px-6">
      <div className="flex flex-col gap-2 text-center">
        <h2 className="text-2xl font-semibold tracking-tight sm:text-3xl">
          Dirancang untuk Operasional yang Responsif
        </h2>
        <p className="mx-auto max-w-2xl text-sm text-muted-foreground sm:text-base">
          Tiga kapabilitas utama untuk mempercepat penanganan tiket dan menjaga keandalan proses
          digitalisasi.
        </p>
      </div>

      <div className="grid gap-6 md:grid-cols-3">
        {FEATURES.map(({ title, description, detail, icon: Icon }) => (
          <Card key={title}>
            <CardHeader>
              <div className="mb-2 flex size-10 items-center justify-center rounded-xl bg-primary/10 text-primary">
                <Icon className="size-5" />
              </div>
              <CardTitle>{title}</CardTitle>
              <CardDescription>{description}</CardDescription>
            </CardHeader>
            <CardContent>
              <p className="text-sm leading-relaxed text-muted-foreground">{detail}</p>
            </CardContent>
          </Card>
        ))}
      </div>
    </section>
  );
}
