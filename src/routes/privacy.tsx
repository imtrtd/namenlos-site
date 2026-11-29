import { createFileRoute } from "@tanstack/react-router";
import { pageHead } from "@/lib/seo";
import { LegalPage } from "@/components/legal-page";

export const Route = createFileRoute("/privacy")({
  head: () =>
    pageHead(
      "/privacy",
      "Privacy policy · NAMENLOS",
      "How NAMENLOS handles the data you send through the booking form.",
    ),
  component: () => <LegalPage id="privacy" />,
});
