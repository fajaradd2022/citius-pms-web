import { StatusBar } from "@/components/layout/StatusBar";
import { CreateTicketMobileChat } from "@/components/create-ticket/CreateTicketMobile";
import type { CreateTicketSetup } from "@/server/services/create-ticket-extra";

/**
 * C-M03 · Buat Tiket – Chat
 * Sumber: design-mockup-dssp.pen › 03 Mobile Customer (node FIdtN), 390x844 px.
 * Data: modul aktif, draft (PRD §8.5 no. 5), CR lama bila `?ganti=` (PRD §11.5). Setelah langkah lampiran → C-M04.
 */
export default function CM03BuatTiketChat({ setup }: { setup: CreateTicketSetup }) {
  return (
    <div className="w-full min-h-full h-fit flex flex-col items-start bg-canvas overflow-clip relative">
      <StatusBar />
      <CreateTicketMobileChat key={setup.replace?.number ?? "baru"} modules={setup.modules} draft={setup.draft} replace={setup.replace} replaceError={setup.replaceError} />
    </div>
  );
}
