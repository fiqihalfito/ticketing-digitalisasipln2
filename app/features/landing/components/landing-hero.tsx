import { ArrowRight } from "lucide-react";
import { Link } from "react-router";

import { Badge } from "~/components/ui/badge";
import { Button } from "~/components/ui/button";

export function LandingHero({
  userHomePath,
}: {
  userHomePath?: string | null;
}) {
  return (
    <section className="py-20 sm:py-28">
      <div className="mx-auto flex max-w-4xl flex-col items-center gap-6 px-4 text-center sm:px-6">
        <Badge variant="secondary">Sistem Layanan &amp; Monitoring Tiket</Badge>

        <h1 className="text-4xl font-bold tracking-tight sm:text-5xl">
          Ticketing Digitalisasi PLN 2
        </h1>

        <p className="max-w-2xl text-base text-muted-foreground sm:text-lg">
          Platform terpusat untuk pelaporan gangguan, permintaan layanan, dan pemantauan progres
          digitalisasi secara cepat, terstruktur, dan transparan bagi seluruh tim operasional.
        </p>

        <div className="flex flex-wrap items-center justify-center gap-3">
          <Button
            size="lg"
            render={<Link to={userHomePath || "/login"} />}
            nativeButton={false}
          >
            {userHomePath ? "Buka Workspace" : "Masuk ke Aplikasi"}
            <ArrowRight data-icon="inline-end" />
          </Button>
          <Button size="lg" variant="outline" render={<a href="#fitur" />} nativeButton={false}>
            Lihat Fitur
          </Button>
        </div>
      </div>
    </section>
  );
}
