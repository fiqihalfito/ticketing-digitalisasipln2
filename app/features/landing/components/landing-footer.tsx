import { Link } from "react-router";

import { Button } from "~/components/ui/button";
import { Separator } from "~/components/ui/separator";

export function LandingFooter() {
  return (
    <footer className="mt-auto">
      <Separator />
      <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-4 px-4 py-8 text-sm text-muted-foreground sm:flex-row sm:px-6">
        <p>&copy; 2026 Ticketing Digitalisasi PLN 2</p>
        <Button variant="link" size="sm" render={<Link to="/login" />} nativeButton={false}>
          Masuk
        </Button>
      </div>
    </footer>
  );
}
