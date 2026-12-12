import { createFileRoute } from "@tanstack/react-router";
import { pageHead } from "@/lib/seo";
import { LegalPage } from "@/components/legal-page";

export const Route = createFileRoute("/impressum")({
  head: () =>
    pageHead("/impressum", "Impressum · NAMENLOS", "Anbieterkennzeichnung gemäß § 5 DDG."),
  component: () => <LegalPage id="imprint" />,
});
