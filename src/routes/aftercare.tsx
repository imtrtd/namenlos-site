import { createFileRoute } from "@tanstack/react-router";
import { pageHead } from "@/lib/seo";
import { LegalPage } from "@/components/legal-page";

export const Route = createFileRoute("/aftercare")({
  head: () =>
    pageHead(
      "/aftercare",
      "Tattoo aftercare · NAMENLOS",
      "How to look after a fresh tattoo: the first days, healing and what to avoid.",
    ),
  component: () => <LegalPage id="aftercare" />,
});
