import Link from "next/link";
import { ArrowUpDownIcon, DownloadIcon, EyeIcon, FileTextIcon, InfoIcon, PaperclipIcon, PencilIcon, PlusIcon, UploadIcon, type LucideIcon } from "lucide-react";
import { CustomerSidebar } from "@/components/layout/CustomerSidebar";
import { DesktopTopbar } from "@/components/layout/DesktopTopbar";
import { TableToolbar } from "@/components/data-table/TableToolbar";
import { TablePagination } from "@/components/data-table/TablePagination";
import { TicketStatusBadge } from "@/components/TicketStatusBadge";
import { compareTicketsDefault, reporterCanEdit, TICKET_STATUS, type TicketStatus } from "@/lib/ticket-status";
import { ChoiceGroup } from "@/components/ui/controls";
import { ToastButton } from "@/components/ui/toast";

/**
 * C-D03 · Daftar Tiket (Tabel Standar)
 * Sumber: design-mockup-dssp.pen › 01 Desktop Customer (node m5w6Y), 1680x1006 px.
 * Dihasilkan otomatis dari export pen.dev - bebas direfactor (pecah jadi komponen, sambungkan ke data/API).
 */
export default function CD03DaftarTiketTabelStandar() {
  return (
    <div className="w-full h-fit flex items-start bg-canvas overflow-clip min-h-screen">
      <CustomerSidebar active="Tiket" />
      {/* Main */}
      <div className="flex-1 min-w-0 h-fit flex flex-col items-start">
        <DesktopTopbar title="Tiket" subtitle="Semua tiket PT DSSP Power Sumsel" />
        {/* Content */}
        <div className="w-full h-fit shrink-0 flex flex-col gap-[20px] p-[24px] items-start">
          <ChoiceGroup defaultIndex={0} className="w-full h-fit shrink-0 flex gap-[8px] items-center overflow-x-auto no-scrollbar max-w-full min-w-0 flex-wrap">
            <button type="button" data-choice className="w-fit shrink-0 h-fit flex gap-[8px] py-[8px] px-[14px] items-center bg-surface outline outline-line outline-offset-[-0.5px] rounded-full text-left aria-pressed:bg-ink aria-pressed:outline-transparent group">
              <div className="text-[13px] text-ink font-semibold whitespace-nowrap group-aria-pressed:text-white">Aktif</div>
              <div className="text-[12px] text-ink-3 font-normal whitespace-nowrap">9</div>
            </button>
            <button type="button" data-choice className="w-fit shrink-0 h-fit flex gap-[8px] py-[8px] px-[14px] items-center bg-surface outline outline-line outline-offset-[-0.5px] rounded-full text-left aria-pressed:bg-ink aria-pressed:outline-transparent group">
              <div className="text-[13px] text-ink font-semibold whitespace-nowrap group-aria-pressed:text-white">Butuh tindakan Anda</div>
              <div className="text-[12px] text-ink-3 font-normal whitespace-nowrap">4</div>
            </button>
            <button type="button" data-choice className="w-fit shrink-0 h-fit flex gap-[8px] py-[8px] px-[14px] items-center bg-surface outline outline-line outline-offset-[-0.5px] rounded-full text-left aria-pressed:bg-ink aria-pressed:outline-transparent group">
              <div className="text-[13px] text-ink font-semibold whitespace-nowrap group-aria-pressed:text-white">Selesai</div>
              <div className="text-[12px] text-ink-3 font-normal whitespace-nowrap">236</div>
            </button>
            <button type="button" data-choice className="w-fit shrink-0 h-fit flex gap-[8px] py-[8px] px-[14px] items-center bg-surface outline outline-line outline-offset-[-0.5px] rounded-full text-left aria-pressed:bg-ink aria-pressed:outline-transparent group">
              <div className="text-[13px] text-ink font-semibold whitespace-nowrap group-aria-pressed:text-white">Dibatalkan</div>
              <div className="text-[12px] text-ink-3 font-normal whitespace-nowrap">4</div>
            </button>
            <button type="button" data-choice className="w-fit shrink-0 h-fit flex gap-[8px] py-[8px] px-[14px] items-center bg-surface outline outline-line outline-offset-[-0.5px] rounded-full text-left aria-pressed:bg-ink aria-pressed:outline-transparent group">
              <div className="text-[13px] text-ink font-semibold whitespace-nowrap group-aria-pressed:text-white">Semua</div>
              <div className="text-[12px] text-ink-3 font-normal whitespace-nowrap">245</div>
            </button>
            <div className="flex-1 h-[1px] flex items-start" />
            <ToastButton message={"Mengunduh template-import-tiket.xlsx"} className="w-fit shrink-0 h-fit flex gap-[8px] py-[6px] px-[12px] justify-center items-center rounded-[10px] text-left">
              <DownloadIcon className="size-[14px] shrink-0 text-ink-2" />
              <div className="text-[13px] text-ink-2 font-semibold whitespace-nowrap">Unduh Template</div>
            </ToastButton>
            <Link href="/c-d10" className="w-fit shrink-0 h-fit flex gap-[8px] py-[10px] px-[16px] justify-center items-center bg-surface outline outline-line outline-offset-[-0.5px] rounded-[10px]">
              <UploadIcon className="size-[16px] shrink-0 text-ink" />
              <div className="text-[14px] text-ink font-semibold whitespace-nowrap">Import</div>
            </Link>
            <Link href="/c-d02" className="w-fit shrink-0 h-fit flex gap-[8px] py-[10px] px-[16px] justify-center items-center bg-primary rounded-[10px]">
              <PlusIcon className="size-[16px] shrink-0 text-white" />
              <div className="text-[14px] text-white font-semibold whitespace-nowrap">Buat Tiket</div>
            </Link>
          </ChoiceGroup>
          <div className="w-full h-fit shrink-0 flex flex-col items-start bg-surface outline outline-line outline-offset-[-0.5px] rounded-[12px] overflow-hidden">
            <TableToolbar updatedAt="Diperbarui 14:30" />
            <div className="w-full overflow-x-auto">
              <div role="table" aria-label="Daftar tiket" className="w-max min-w-full">
                <div role="row" className="-my-[0.5px] flex h-[41px] border-y border-line bg-canvas">
                  {COLUMNS.map((col) => (
                    <div
                      key={col.key}
                      role="columnheader"
                      style={{ width: col.width }}
                      className={`flex h-full shrink-0 items-center gap-[4px] px-[12px] ${col.key === "aksi" ? STICKY_RIGHT + " bg-canvas" : ""}`}
                    >
                      <span className="text-[11px] font-bold uppercase tracking-[0.4px] text-ink-2">{col.label}</span>
                      {col.sortable && <ArrowUpDownIcon className="size-[11px] shrink-0 text-ink-3" />}
                    </div>
                  ))}
                </div>
                {rows.map((t, i) => {
                  const highlight = TICKET_STATUS[t.status].awaitsCustomer;
                  const rowBg = highlight ? "bg-[#FFF7F7]" : i % 2 ? "bg-[#FCFCFD]" : "bg-surface";
                  return (
                    <Link
                      key={t.no}
                      href="/c-d04"
                      role="row"
                      className={`group -mb-[0.5px] flex h-[64.5px] border-b border-line-2 hover:bg-canvas ${rowBg}`}
                    >
                      {COLUMNS.map((col) => (
                        <div
                          key={col.key}
                          role="cell"
                          style={{ width: col.width }}
                          className={`flex h-full shrink-0 flex-col justify-center gap-[2px] px-[12px] ${
                            col.key === "aksi" ? `${STICKY_RIGHT} ${rowBg} group-hover:bg-canvas` : ""
                          }`}
                        >
                          {col.render(t)}
                        </div>
                      ))}
                    </Link>
                  );
                })}
              </div>
            </div>
            <TablePagination summary="Menampilkan 1–10 dari 245 data" pageCount={25} />
          </div>
          <div className="w-fit h-fit shrink-0 flex gap-[8px] items-center max-w-full">
            <InfoIcon className="size-[14px] shrink-0 text-ink-3" />
            <div className="text-[12px] text-ink-2 font-normal">Kolom opsional (Urgensi, No. MoU, No. Release, Mandays, No. Tiket Lama) bisa ditampilkan lewat tombol Kolom. Kolom Aksi tetap menempel di kanan saat tabel digeser.</div>
          </div>
        </div>
      </div>
    </div>
  );
}

// ---------------------------------------------------------------------------
// Data contoh. TODO: ganti dengan `GET /api/tickets?q=&page=&size=&sort=&dir=` (PRD §12.6g).
// ---------------------------------------------------------------------------

type Classification = "Pertanyaan" | "Data Master" | "Bug" | "CR";

type CustomerTicketRow = {
  no: string;
  /** ISO lokal WIB - dasar urutan default & SLA. */
  reportedAt: string;
  module: string;
  title: string;
  description: string;
  expected: string;
  baselineRef?: string;
  attachments: number;
  status: TicketStatus;
  followUp: string;
  updated: string;
  classification: Classification;
  classificationFinal: boolean;
};

const TICKETS: CustomerTicketRow[] = [
  { no: "C-2612/0018", reportedAt: "2026-12-05T10:12", module: "Overtime", title: "Tambah kolom NIK di laporan Overtime", description: "Laporan Overtime belum ada NIK, HR perlu untuk payroll.", expected: "Kolom NIK tampil di laporan & export Excel.", baselineRef: "CR MOU-2612-0007", attachments: 2, status: "MOU_WAITING_SIGN", followUp: "MoU siap ditinjau, mohon tanda tangan", updated: "05-12-2026 14:10 · Sari", classification: "CR", classificationFinal: true },
  { no: "C-2612/0027", reportedAt: "2026-12-05T09:40", module: "Medical", title: "Cara input klaim kacamata di modul Medical", description: "Menu input klaim kacamata tidak ketemu.", expected: "Panduan langkah input klaim.", attachments: 1, status: "NEED_INFO", followUp: "Mohon kirim screenshot form klaim", updated: "05-12-2026 11:30 · Reza", classification: "Pertanyaan", classificationFinal: false },
  { no: "C-2612/0025", reportedAt: "2026-12-04T15:22", module: "Car Request", title: "Tombol Submit tidak bisa diklik di form Car Request", description: "Tombol Submit mati saat field opsional dikosongkan.", expected: "Pengajuan bisa disubmit.", baselineRef: "Baseline v1.0 – Car Req §2.1", attachments: 3, status: "UAT", followUp: "Sudah di server UAT, silakan dicek", updated: "05-12-2026 13:40 · Reza", classification: "Bug", classificationFinal: true },
  { no: "C-2612/0014", reportedAt: "2026-12-03T08:51", module: "SLP", title: "SLP – Ubah flow approval SLP", description: "Approval SLP langsung ke HR tanpa atasan & Dept Head.", expected: "Atasan langsung → Dept Head → HR.", baselineRef: "Baseline v1.0 – SLP §3.2", attachments: 0, status: "IN_DEVELOPMENT", followUp: "Sedang dikerjakan developer", updated: "05-12-2026 17:28 · Reza", classification: "CR", classificationFinal: true },
  { no: "C-2612/0029", reportedAt: "2026-12-05T13:05", module: "Training", title: "Error saat export sertifikat Training ke PDF", description: "Export sertifikat error 500 setelah loading lama.", expected: "Sertifikat bisa diunduh dalam format PDF.", baselineRef: "Baseline v1.0 – Training §4", attachments: 1, status: "TRIAGE", followUp: "Sedang dicek tim, update maks. sore ini", updated: "05-12-2026 13:20 · Reza", classification: "Bug", classificationFinal: false },
  { no: "C-2612/0031", reportedAt: "2026-12-05T14:30", module: "Canteen", title: "Tambah menu vegetarian di master Canteen", description: "Menu vegetarian belum ada di pilihan.", expected: "Menu vegetarian tersedia di form pesanan.", attachments: 0, status: "NEW", followUp: "Tiket diterima, menunggu ditinjau", updated: "05-12-2026 14:30 · Sistem", classification: "Data Master", classificationFinal: false },
  { no: "C-2612/0022", reportedAt: "2026-12-02T11:18", module: "Leave Permit", title: "Ubah aturan saldo Leave Permit", description: "Saldo Leave Permit belum pro-rata untuk karyawan baru.", expected: "Saldo dihitung pro-rata per bulan masuk kerja.", baselineRef: "CR MOU-2612-0007", attachments: 0, status: "MOU_WAITING_SIGN", followUp: "MoU siap ditinjau, mohon tanda tangan", updated: "05-12-2026 14:10 · Sari", classification: "CR", classificationFinal: true },
  { no: "C-2612/0009", reportedAt: "2026-12-01T16:02", module: "Helpdesk IT", title: "Notifikasi email Helpdesk tidak terkirim", description: "Email notifikasi tiket Helpdesk tidak terkirim ke requester.", expected: "Email terkirim ke requester.", baselineRef: "Baseline v1.0 – Helpdesk §5", attachments: 2, status: "READY_RELEASE", followUp: "Lolos UAT, masuk rilis berikutnya", updated: "03-12-2026 10:00 · Dimas", classification: "Bug", classificationFinal: true },
  { no: "C-2612/0004", reportedAt: "2026-12-01T09:15", module: "Website", title: "Update banner halaman beranda", description: "Banner beranda perlu diganti untuk pengumuman HR.", expected: "Banner baru + link pengumuman.", baselineRef: "CR MOU-2611-0003", attachments: 1, status: "CLOSED", followUp: "Sudah rilis di Baseline v1.1", updated: "28-11-2026 16:30 · Sari", classification: "CR", classificationFinal: true },
  { no: "C-2612/0002", reportedAt: "2026-12-01T08:20", module: "ATK", title: "Stok ATK tidak berkurang setelah approval", description: "Stok tidak terpotong setelah pengajuan ATK disetujui.", expected: "Stok terpotong otomatis saat approval.", baselineRef: "Baseline v1.0 – ATK §2", attachments: 0, status: "CLOSED", followUp: "Sudah rilis di Baseline v1.1", updated: "28-11-2026 16:30 · Sari", classification: "Bug", classificationFinal: true },
];

const rows = [...TICKETS].sort(compareTicketsDefault);

// ---------------------------------------------------------------------------
// Kolom tabel tiket - tampilan customer (PRD §7.7): kolom 1–9 & 11–14,
// tanpa Status Respon (10) & Analisis Developer (15) yang khusus Tim.
// ---------------------------------------------------------------------------

const STICKY_RIGHT = "sticky right-0 z-1 shadow-[-1px_0_0_var(--color-line)]";

const fmtDate = (iso: string) => iso.slice(0, 10).split("-").reverse().join("-");
const fmtTime = (iso: string) => `${iso.slice(11, 16)} WIB`;

function Clamp({ children, strong }: { children: string; strong?: boolean }) {
  return (
    <span title={children} className={`line-clamp-2 text-[12px] leading-[17px] ${strong ? "text-[13px] font-medium text-ink" : "text-ink-2"}`}>
      {children}
    </span>
  );
}

function ActionIcon({ icon: Icon, label, className }: { icon: LucideIcon; label: string; className: string }) {
  return (
    <span title={label} aria-label={label} className={`flex size-[28px] shrink-0 items-center justify-center rounded-[6px] ${className}`}>
      <Icon className="size-[14px] shrink-0" />
    </span>
  );
}

type Column = {
  key: string;
  label: string;
  width: number;
  sortable?: boolean;
  render: (t: CustomerTicketRow) => React.ReactNode;
};

const COLUMNS: Column[] = [
  { key: "no", label: "No. Tiket", width: 112, sortable: true, render: (t) => <span className="text-[13px] font-semibold text-primary">{t.no}</span> },
  {
    key: "lapor",
    label: "Tgl / Jam Lapor",
    width: 108,
    sortable: true,
    render: (t) => (
      <>
        <span className="text-[13px] font-medium text-ink">{fmtDate(t.reportedAt)}</span>
        <span className="text-[11px] text-ink-2">{fmtTime(t.reportedAt)}</span>
      </>
    ),
  },
  { key: "modul", label: "Modul", width: 110, sortable: true, render: (t) => <span className="text-[13px] text-ink">{t.module}</span> },
  { key: "judul", label: "Judul Tiket", width: 250, sortable: true, render: (t) => <Clamp strong>{t.title}</Clamp> },
  { key: "deskripsi", label: "Deskripsi Masalah", width: 220, render: (t) => <Clamp>{t.description}</Clamp> },
  { key: "harapan", label: "Hasil Diharapkan", width: 200, render: (t) => <Clamp>{t.expected}</Clamp> },
  { key: "acuan", label: "Acuan Baseline / CR", width: 180, render: (t) => <Clamp>{t.baselineRef ?? "—"}</Clamp> },
  {
    key: "lampiran",
    label: "Lamp.",
    width: 64,
    render: (t) => (
      <span className="flex items-center gap-[6px] text-[13px] text-ink">
        <PaperclipIcon className="size-[14px] shrink-0 text-ink-2" />
        {t.attachments}
      </span>
    ),
  },
  { key: "status", label: "Status Tiket", width: 200, sortable: true, render: (t) => <TicketStatusBadge status={t.status} audience="customer" /> },
  { key: "catatan", label: "Catatan Tindak Lanjut", width: 190, render: (t) => <Clamp>{t.followUp}</Clamp> },
  { key: "update", label: "Update Terakhir", width: 170, sortable: true, render: (t) => <Clamp>{t.updated}</Clamp> },
  {
    key: "klasifikasi",
    label: "Klasifikasi",
    width: 120,
    render: (t) => (
      <>
        <span className="text-[13px] font-medium text-ink">{t.classification}</span>
        <span className="text-[11px] text-ink-2">{t.classificationFinal ? "final" : "awal"}</span>
      </>
    ),
  },
  {
    key: "aksi",
    label: "Aksi",
    width: 124,
    render: (t) => (
      <span className="flex items-center gap-[4px]">
        <ActionIcon icon={EyeIcon} label="Detail" className="bg-success-tint text-[#15803D]" />
        {reporterCanEdit(t.status) && <ActionIcon icon={PencilIcon} label="Edit" className="bg-info-tint text-[#1D4ED8]" />}
        <ActionIcon icon={FileTextIcon} label="Dokumen" className="bg-line-2 text-ink-soft" />
      </span>
    ),
  },
];
