import type { Route } from "./+types/landing";

import { LandingFeatures } from "~/features/landing/components/landing-features";
import { LandingFooter } from "~/features/landing/components/landing-footer";
import { LandingHeader } from "~/features/landing/components/landing-header";
import { LandingHero } from "~/features/landing/components/landing-hero";
import { getOptionalUser } from "~/lib/auth.server";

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

export async function loader({ request }: Route.LoaderArgs) {
  const ctx = await getOptionalUser(request);
  return {
    userHomePath: ctx?.defaultHomePath ?? null,
  };
}

export default function LandingPage({ loaderData }: Route.ComponentProps) {
  return (
    <div className="flex min-h-svh flex-col bg-background text-foreground">
      <LandingHeader userHomePath={loaderData.userHomePath} />
      <main className="flex-1">
        <LandingHero userHomePath={loaderData.userHomePath} />
        <LandingFeatures />
      </main>
      <LandingFooter />
    </div>
  );
}
