import { useTranslations } from "next-intl";
import { DesktopTopbar } from "@/components/layout/DesktopTopbar";
import { DraftIndicator } from "@/components/create-ticket/ChatParts";
import { CreateTicketDesktop } from "@/components/create-ticket/CreateTicketDesktop";
import type { CreateTicketSetup } from "@/server/services/create-ticket-extra";

/**
 * C-D02 · Buat Tiket (Chat + Kartu Ringkasan)
 * Sumber: design-mockup-dssp.pen › 01 Desktop Customer (node nkKdR), 1440x1187 px.
 * Data: modul aktif, draft tersimpan (PRD §8.5 no. 5), CR lama untuk Ubah Permintaan (`?ganti=`, PRD §11.5).
 * Alur percakapan & kartu ringkasan: `components/create-ticket/*`.
 */
export default function CD02BuatTiketChatKartuRingkasan({ setup }: { setup: CreateTicketSetup }) {
  const t = useTranslations("CD02");
  return (
    <>
      <DesktopTopbar
        breadcrumb={setup.replace ? t("breadcrumbReplace") : t("breadcrumb")}
        title={setup.replace ? t("titleReplace", { number: setup.replace.number }) : t("title")}
        actions={setup.replace ? undefined : <DraftIndicator />}
      />
      <CreateTicketDesktop
        key={setup.replace?.number ?? "baru"}
        modules={setup.modules}
        draft={setup.draft}
        replace={setup.replace}
        replaceError={setup.replaceError}
      />
    </>
  );
}
