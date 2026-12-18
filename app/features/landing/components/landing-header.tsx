import { ArrowRight, Zap } from "lucide-react";
import { Link } from "react-router";

import { Button } from "~/components/ui/button";

export function LandingHeader({
  userHomePath,
}: {
  userHomePath?: string | null;
}) {
  return (
    <header className="sticky top-0 z-10 border-b border-border bg-background/95 backdrop-blur">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6">
        <Link to="/" className="flex items-center gap-3 font-semibold tracking-tight">
          <span className="flex size-9 items-center justify-center rounded-xl bg-primary text-primary-foreground">
            <Zap className="size-4" />
          </span>
          <span className="text-sm sm:text-base">Ticketing Digitalisasi PLN 2</span>
        </Link>

        <Button
          render={<Link to={userHomePath || "/login"} />}
          nativeButton={false}
        >
          {userHomePath ? "Buka Aplikasi" : "Masuk"}
          <ArrowRight data-icon="inline-end" />
        </Button>
      </div>
    </header>
  );
}
