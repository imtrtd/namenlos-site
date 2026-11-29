import { createFileRoute } from "@tanstack/react-router";
import { pageHead } from "@/lib/seo";
import { LegalPage } from "@/components/legal-page";

export const Route = createFileRoute("/hygiene")({
  head: () =>
    pageHead(
      "/hygiene",
      "Hygiene & safety · NAMENLOS",
      "Hygiene and safety standards at NAMENLOS tattoo, Nuremberg.",
    ),
  component: () => <LegalPage id="hygiene" />,
});
