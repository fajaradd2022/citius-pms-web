import { useTranslations } from "next-intl";
import { ListIcon } from "lucide-react";
import { DesktopTopbar } from "@/components/layout/DesktopTopbar";
import { ImportWizard } from "@/components/customer/ImportWizard";
import { Button } from "@/components/ui/button";

/**
 * C-D10 · Import Tiket – Pratinjau & Validasi
 * Sumber: design-mockup-dssp.pen › 01 Desktop Customer (node IKEZc), 1680x982 px.
 * Wizard 4 langkah (PRD §7.8) di `ImportWizard` - semua validasi & commit lewat `/api/import`.
 */
export default function CD10ImportTiketPratinjauValidasi({ canCreate }: { canCreate: boolean }) {
  const t = useTranslations("CD10");
  return (
    <>
      <DesktopTopbar
        breadcrumb={t("breadcrumb")}
        title={t("title")}
        actions={
          <Button href="/c-d03" variant="ghost" size="sm" icon={ListIcon}>
            {t("ticketList")}
          </Button>
        }
      />
      <ImportWizard listHref="/c-d03" canCreate={canCreate} />
    </>
  );
}
