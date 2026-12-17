import type { Route } from "./+types/landing";

import { LandingFeatures } from "~/features/landing/components/landing-features";
import { LandingFooter } from "~/features/landing/components/landing-footer";
import { LandingHeader } from "~/features/landing/components/landing-header";
import { LandingHero } from "~/features/landing/components/landing-hero";

export function meta({}: Route.MetaArgs) {
  return [
    { title: "Ticketing Digitalisasi PLN 2" },
    {
      name: "description",
      content:
        "Platform terpusat untuk pelaporan gangguan, permintaan layanan, dan pemantauan progres digitalisasi PLN 2.",
    },
  ];
}

export default function LandingPage() {
  return (
    <div className="flex min-h-svh flex-col bg-background text-foreground">
      <LandingHeader />
      <main className="flex-1">
        <LandingHero />
        <LandingFeatures />
      </main>
      <LandingFooter />
    </div>
  );
}
