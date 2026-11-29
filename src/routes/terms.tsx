import { createFileRoute } from "@tanstack/react-router";
import { pageHead } from "@/lib/seo";
import { LegalPage } from "@/components/legal-page";

export const Route = createFileRoute("/terms")({
  head: () =>
    pageHead(
      "/terms",
      "Terms · NAMENLOS",
      "Booking terms for tattoo sessions with NAMENLOS.",
    ),
  component: () => <LegalPage id="terms" />,
});
