import { StatusBar } from "@/components/layout/StatusBar";
import { CreateTicketMobileSummary } from "@/components/create-ticket/CreateTicketMobile";
import type { CreateTicketSetup } from "@/server/services/create-ticket-extra";

/**
 * C-M04 · Buat Tiket – Kartu Ringkasan
 * Sumber: design-mockup-dssp.pen › 03 Mobile Customer (node naqn9), 390x791 px.
 * Jawaban dari C-M03 (sessionStorage / draft server); Konfirmasi & Kirim membuat tiket → C-M05.
 */
export default function CM04BuatTiketKartuRingkasan({ setup }: { setup: CreateTicketSetup }) {
  return (
    <div className="w-full min-h-full h-fit flex flex-col items-start bg-canvas overflow-clip relative">
      <StatusBar />
      <CreateTicketMobileSummary key={setup.replace?.number ?? "baru"} modules={setup.modules} draft={setup.draft} replace={setup.replace} replaceError={setup.replaceError} />
    </div>
  );
}
