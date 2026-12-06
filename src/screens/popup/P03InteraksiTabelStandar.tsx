import { CheckIcon, Columns3Icon, CopyIcon, EllipsisIcon, ExternalLinkIcon, GripVerticalIcon, InfoIcon, ListIcon, MessageCircleIcon, PencilIcon, SearchIcon, Trash2Icon, XIcon } from "lucide-react";
import { Checkbox } from "@/components/ui/controls";

/**
 * P-03 · Interaksi Tabel Standar
 * Sumber: design-mockup-dssp.pen › 05 Pop-up (node Xjd65), 1900x578 px.
 * Dihasilkan otomatis dari export pen.dev - bebas direfactor (pecah jadi komponen, sambungkan ke data/API).
 */
export default function P03InteraksiTabelStandar() {
  return (
    <div className="w-[1900px] h-fit flex flex-col gap-[32px] p-[48px] items-start bg-canvas rounded-[24px] min-h-screen">
      {/* Section Head */}
      <div className="w-full h-fit shrink-0 flex flex-col gap-[6px] items-start">
        <div className="text-[28px] text-ink font-bold whitespace-nowrap">Interaksi Tabel Standar</div>
        <div className="text-[15px] leading-[23px] w-full text-ink-2 font-normal">Dropdown Kolom, Show rows, multi-search dengan pemisah titik koma (;), dan menu aksi baris. Klik baris / ikon mata → halaman detail.</div>
      </div>
      {/* Row A */}
      <div className="w-full h-fit shrink-0 flex gap-[32px] items-start">
        {/* Kolom Group */}
        <div className="w-fit shrink-0 h-fit flex flex-col gap-[10px] items-start">
          <button type="button" className="w-fit h-fit shrink-0 flex gap-[8px] py-[6px] px-[12px] justify-center items-center bg-primary-tint rounded-[10px] text-left">
            <Columns3Icon className="size-[14px] shrink-0 text-primary-hover" />
            <div className="text-[13px] text-primary-hover font-semibold whitespace-nowrap">Kolom</div>
          </button>
          <div className="w-[260px] h-fit shrink-0 shadow-[0px_12px_28px_#11182724] flex flex-col gap-[2px] p-[8px] items-start bg-surface outline outline-line outline-offset-[-0.5px] rounded-[12px]">
            <div className="w-full h-fit shrink-0 flex py-[6px] px-[8px] justify-between items-start">
              <div className="text-[12px] text-ink-2 font-bold whitespace-nowrap">Tampilkan kolom</div>
              <div className="text-[12px] text-primary font-semibold whitespace-nowrap">Reset</div>
            </div>
            <div className="w-full h-fit shrink-0 flex gap-[10px] py-[7px] px-[8px] items-center rounded-[8px]">
              <GripVerticalIcon className="size-[14px] shrink-0 text-ink-3" />
              <Checkbox defaultChecked size={18} label="Reset" />
              <div className="text-[13px] text-ink font-normal whitespace-nowrap">No. Tiket</div>
            </div>
            <div className="w-full h-fit shrink-0 flex gap-[10px] py-[7px] px-[8px] items-center rounded-[8px]">
              <GripVerticalIcon className="size-[14px] shrink-0 text-ink-3" />
              <Checkbox defaultChecked size={18} label="No. Tiket" />
              <div className="text-[13px] text-ink font-normal whitespace-nowrap">Modul</div>
            </div>
            <div className="w-full h-fit shrink-0 flex gap-[10px] py-[7px] px-[8px] items-center rounded-[8px]">
              <GripVerticalIcon className="size-[14px] shrink-0 text-ink-3" />
              <Checkbox defaultChecked size={18} label="Modul" />
              <div className="text-[13px] text-ink font-normal whitespace-nowrap">Judul</div>
            </div>
            <div className="w-full h-fit shrink-0 flex gap-[10px] py-[7px] px-[8px] items-center rounded-[8px]">
              <GripVerticalIcon className="size-[14px] shrink-0 text-ink-3" />
              <Checkbox defaultChecked size={18} label="Judul" />
              <div className="text-[13px] text-ink font-normal whitespace-nowrap">Jenis</div>
            </div>
            <div className="w-full h-fit shrink-0 flex gap-[10px] py-[7px] px-[8px] items-center rounded-[8px]">
              <GripVerticalIcon className="size-[14px] shrink-0 text-ink-3" />
              <Checkbox defaultChecked size={18} label="Jenis" />
              <div className="text-[13px] text-ink font-normal whitespace-nowrap">Status</div>
            </div>
            <div className="w-full h-fit shrink-0 flex gap-[10px] py-[7px] px-[8px] items-center rounded-[8px]">
              <GripVerticalIcon className="size-[14px] shrink-0 text-ink-3" />
              <Checkbox size={18} label="Status" />
              <div className="text-[13px] text-ink font-normal whitespace-nowrap">Pelapor</div>
            </div>
            <div className="w-full h-fit shrink-0 flex gap-[10px] py-[7px] px-[8px] items-center rounded-[8px]">
              <GripVerticalIcon className="size-[14px] shrink-0 text-ink-3" />
              <Checkbox defaultChecked size={18} label="Pelapor" />
              <div className="text-[13px] text-ink font-normal whitespace-nowrap">Tgl Lapor</div>
            </div>
            <div className="w-full h-fit shrink-0 flex gap-[10px] py-[7px] px-[8px] items-center rounded-[8px]">
              <GripVerticalIcon className="size-[14px] shrink-0 text-ink-3" />
              <Checkbox size={18} label="Tgl Lapor" />
              <div className="text-[13px] text-ink font-normal whitespace-nowrap">PIC</div>
            </div>
            <div className="w-full h-fit shrink-0 flex gap-[10px] py-[7px] px-[8px] items-center rounded-[8px]">
              <GripVerticalIcon className="size-[14px] shrink-0 text-ink-3" />
              <Checkbox defaultChecked size={18} label="PIC" />
              <div className="text-[13px] text-ink font-normal whitespace-nowrap">Prioritas</div>
            </div>
          </div>
        </div>
        {/* Rows Group */}
        <div className="w-fit shrink-0 h-fit flex flex-col gap-[10px] items-start">
          <button type="button" className="w-fit h-fit shrink-0 flex gap-[8px] py-[6px] px-[12px] justify-center items-center bg-primary-tint rounded-[10px] text-left">
            <ListIcon className="size-[14px] shrink-0 text-primary-hover" />
            <div className="text-[13px] text-primary-hover font-semibold whitespace-nowrap">Show 10 rows</div>
          </button>
          <div className="w-[180px] h-fit shrink-0 shadow-[0px_12px_28px_#11182724] flex flex-col gap-[2px] p-[8px] items-start bg-surface outline outline-line outline-offset-[-0.5px] rounded-[12px]">
            <div className="w-full h-fit shrink-0 flex py-[8px] px-[10px] justify-between items-center bg-primary-tint rounded-[8px]">
              <div className="text-[13px] text-primary font-semibold whitespace-nowrap">10 baris</div>
              <CheckIcon className="size-[14px] shrink-0 text-primary" />
            </div>
            <div className="w-full h-fit shrink-0 flex py-[8px] px-[10px] justify-between items-center rounded-[8px]">
              <div className="text-[13px] text-ink font-normal whitespace-nowrap">25 baris</div>
            </div>
            <div className="w-full h-fit shrink-0 flex py-[8px] px-[10px] justify-between items-center rounded-[8px]">
              <div className="text-[13px] text-ink font-normal whitespace-nowrap">50 baris</div>
            </div>
            <div className="w-full h-fit shrink-0 flex py-[8px] px-[10px] justify-between items-center rounded-[8px]">
              <div className="text-[13px] text-ink font-normal whitespace-nowrap">100 baris</div>
            </div>
            <div className="w-full h-fit shrink-0 flex py-[8px] px-[10px] justify-between items-center rounded-[8px]">
              <div className="text-[13px] text-ink font-normal whitespace-nowrap">Semua</div>
            </div>
          </div>
        </div>
        {/* Row Menu Group */}
        <div className="w-fit shrink-0 h-fit flex flex-col gap-[10px] items-start">
          <button type="button" aria-label="Menu lainnya" className="size-[32px] shrink-0 flex justify-center items-center rounded-[8px] text-left">
            <EllipsisIcon className="size-[18px] shrink-0 text-ink-2" />
          </button>
          <button type="button" className="w-[220px] h-fit shrink-0 shadow-[0px_12px_28px_#11182724] flex flex-col gap-[2px] p-[8px] items-start bg-surface outline outline-line outline-offset-[-0.5px] rounded-[12px] text-left">
            <div className="w-full h-fit shrink-0 flex gap-[10px] py-[8px] px-[10px] items-center rounded-[8px]">
              <ExternalLinkIcon className="size-[15px] shrink-0 text-ink-2" />
              <div className="text-[13px] text-ink font-normal whitespace-nowrap">Buka detail</div>
            </div>
            <div className="w-full h-fit shrink-0 flex gap-[10px] py-[8px] px-[10px] items-center rounded-[8px]">
              <PencilIcon className="size-[15px] shrink-0 text-ink-2" />
              <div className="text-[13px] text-ink font-normal whitespace-nowrap">Edit</div>
            </div>
            <div className="w-full h-fit shrink-0 flex gap-[10px] py-[8px] px-[10px] items-center rounded-[8px]">
              <CopyIcon className="size-[15px] shrink-0 text-ink-2" />
              <div className="text-[13px] text-ink font-normal whitespace-nowrap">Salin no. tiket</div>
            </div>
            <div className="w-full h-fit shrink-0 flex gap-[10px] py-[8px] px-[10px] items-center rounded-[8px]">
              <MessageCircleIcon className="size-[15px] shrink-0 text-ink-2" />
              <div className="text-[13px] text-ink font-normal whitespace-nowrap">Kirim ulang WA</div>
            </div>
            <div className="w-[204px] h-[32.5px] shrink-0 flex gap-[10px] py-[8px] px-[10px] items-center border-t border-line-2 -mt-[0.5px] rounded-[8px]">
              <Trash2Icon className="size-[15px] shrink-0 text-primary" />
              <div className="text-[13px] text-primary font-normal whitespace-nowrap">Hapus</div>
            </div>
          </button>
        </div>
        {/* Multi Search Group */}
        <div className="flex-1 h-fit flex flex-col gap-[12px] items-start">
          <div className="text-[14px] text-ink font-bold whitespace-nowrap">Multi-search (;)</div>
          <div className="w-full h-fit shrink-0 flex flex-col gap-[6px] items-start">
            <div className="w-full h-[44px] shrink-0 flex gap-[8px] px-[12px] items-center bg-surface outline-[2px] outline-primary outline-offset-[-1px] rounded-[10px]">
              <SearchIcon className="size-[16px] shrink-0 text-ink-3" />
              <div className="text-[14px] text-ink font-normal whitespace-nowrap">C-2612/0014; C-2612/0020; 0031</div>
              <div className="flex-1 h-[1px] flex items-start" />
              <XIcon className="size-[16px] shrink-0 text-ink-3" />
            </div>
          </div>
          <div className="w-full h-fit shrink-0 flex gap-[10px] py-[10px] px-[14px] items-center bg-info-tint rounded-[10px]">
            <InfoIcon className="size-[16px] shrink-0 text-info-dark" />
            <div className="text-[13px] leading-[20px] flex-1 text-info-dark font-semibold">Mencari 3 tiket · 2 ditemukan · Tidak ditemukan: C-2612/0020</div>
          </div>
          <div className="w-fit h-fit shrink-0 flex gap-[6px] items-start">
            <div className="w-fit shrink-0 h-fit flex gap-[6px] pt-[4px] pr-[8px] pb-[4px] pl-[12px] items-center bg-success-tint rounded-full">
              <div className="text-[12px] text-success-dark font-semibold whitespace-nowrap">C-2612/0014</div>
              <XIcon className="size-[12px] shrink-0 text-success-dark" />
            </div>
            <div className="w-fit shrink-0 h-fit flex gap-[6px] pt-[4px] pr-[8px] pb-[4px] pl-[12px] items-center bg-primary-tint rounded-full">
              <div className="text-[12px] text-danger-dark font-semibold whitespace-nowrap">C-2612/0020</div>
              <XIcon className="size-[12px] shrink-0 text-danger-dark" />
            </div>
            <div className="w-fit shrink-0 h-fit flex gap-[6px] pt-[4px] pr-[8px] pb-[4px] pl-[12px] items-center bg-success-tint rounded-full">
              <div className="text-[12px] text-success-dark font-semibold whitespace-nowrap">0031</div>
              <XIcon className="size-[12px] shrink-0 text-success-dark" />
            </div>
          </div>
          <div className="w-full h-fit shrink-0 flex flex-col gap-[6px] items-start">
            <div className="w-full h-[44px] shrink-0 flex gap-[8px] px-[12px] items-center bg-surface outline-[2px] outline-primary outline-offset-[-1px] rounded-[10px]">
              <SearchIcon className="size-[16px] shrink-0 text-ink-3" />
              <div className="text-[14px] text-ink font-normal whitespace-nowrap">ap</div>
            </div>
            <div className="text-[12px] text-primary font-normal whitespace-nowrap">Ketik minimal 3 karakter untuk mencari</div>
          </div>
        </div>
      </div>
    </div>
  );
}
