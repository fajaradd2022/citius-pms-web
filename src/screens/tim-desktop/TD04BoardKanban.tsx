import Link from "next/link";
import { CalendarIcon, ChevronDownIcon, InfoIcon, KanbanIcon, ListIcon, LockIcon, MessageCircleIcon, PlusIcon, SearchIcon, SquareCheckIcon, TicketIcon, TimerIcon } from "lucide-react";
import { TimSidebar } from "@/components/layout/TimSidebar";
import { DesktopTopbar } from "@/components/layout/DesktopTopbar";
import { ChoiceGroup } from "@/components/ui/controls";

/**
 * T-D04 · Board Kanban
 * Sumber: design-mockup-dssp.pen › 02 Desktop Tim (node SukZm), 1920x854 px.
 * Dihasilkan otomatis dari export pen.dev - bebas direfactor (pecah jadi komponen, sambungkan ke data/API).
 */
export default function TD04BoardKanban() {
  return (
    <div className="w-full h-fit flex items-start bg-canvas overflow-clip min-h-screen">
      <TimSidebar active="Board" />
      {/* Main */}
      <div className="flex-1 min-w-0 h-fit flex flex-col items-start">
        <DesktopTopbar title="Board · M&E Intraweb DSSP" subtitle="18 kartu · tersinkron dengan tiket" />
        {/* Board Toolbar */}
        <ChoiceGroup defaultIndex={0} className="w-full h-fit shrink-0 flex gap-[8px] py-[16px] px-[24px] items-center overflow-x-auto no-scrollbar max-w-full min-w-0 flex-wrap">
          <div className="w-fit shrink-0 h-fit flex gap-[2px] p-[3px] items-start bg-line-2 rounded-[9px]">
            <div className="w-fit shrink-0 h-fit flex gap-[6px] py-[6px] px-[12px] items-center bg-surface rounded-[7px]">
              <KanbanIcon className="size-[14px] shrink-0 text-ink" />
              <div className="text-[12px] text-ink font-semibold whitespace-nowrap">Board</div>
            </div>
            <div className="w-fit shrink-0 h-fit flex gap-[6px] py-[6px] px-[12px] items-center rounded-[7px]">
              <ListIcon className="size-[14px] shrink-0 text-ink-3" />
              <div className="text-[12px] text-ink-3 font-semibold whitespace-nowrap">List</div>
            </div>
          </div>
          <button type="button" data-choice className="w-fit shrink-0 h-fit flex gap-[6px] py-[6px] px-[12px] items-center bg-surface outline outline-line outline-offset-[-0.5px] rounded-full text-left aria-pressed:bg-primary-tint aria-pressed:outline-primary group">
            <div className="text-[13px] text-primary-hover font-medium whitespace-nowrap">Saya</div>
          </button>
          <button type="button" data-choice className="w-fit shrink-0 h-fit flex gap-[6px] py-[6px] px-[12px] items-center bg-surface outline outline-line outline-offset-[-0.5px] rounded-full text-left aria-pressed:bg-primary-tint aria-pressed:outline-primary group">
            <div className="text-[13px] text-ink font-medium whitespace-nowrap">Assignee</div>
            <ChevronDownIcon className="size-[12px] shrink-0 text-ink-3" />
          </button>
          <button type="button" data-choice className="w-fit shrink-0 h-fit flex gap-[6px] py-[6px] px-[12px] items-center bg-surface outline outline-line outline-offset-[-0.5px] rounded-full text-left aria-pressed:bg-primary-tint aria-pressed:outline-primary group">
            <div className="text-[13px] text-ink font-medium whitespace-nowrap">Label</div>
            <ChevronDownIcon className="size-[12px] shrink-0 text-ink-3" />
          </button>
          <button type="button" data-choice className="w-fit shrink-0 h-fit flex gap-[6px] py-[6px] px-[12px] items-center bg-surface outline outline-line outline-offset-[-0.5px] rounded-full text-left aria-pressed:bg-primary-tint aria-pressed:outline-primary group">
            <div className="text-[13px] text-ink font-medium whitespace-nowrap">Prioritas</div>
            <ChevronDownIcon className="size-[12px] shrink-0 text-ink-3" />
          </button>
          <button type="button" data-choice className="w-fit shrink-0 h-fit flex gap-[6px] py-[6px] px-[12px] items-center bg-surface outline outline-line outline-offset-[-0.5px] rounded-full text-left aria-pressed:bg-primary-tint aria-pressed:outline-primary group">
            <div className="text-[13px] text-ink font-medium whitespace-nowrap">Modul</div>
            <ChevronDownIcon className="size-[12px] shrink-0 text-ink-3" />
          </button>
          <div className="w-fit shrink-0 h-fit flex gap-[-6px] px-[8px] items-start">
            <div className="size-[28px] shrink-0 flex justify-center items-center bg-purple rounded-full">
              <div className="text-[11px] text-white font-semibold whitespace-nowrap">DM</div>
            </div>
            <div className="size-[28px] shrink-0 flex justify-center items-center bg-[#0891B2] rounded-full">
              <div className="text-[11px] text-white font-semibold whitespace-nowrap">FJ</div>
            </div>
            <div className="size-[28px] shrink-0 flex justify-center items-center bg-[#D97706] rounded-full">
              <div className="text-[11px] text-white font-semibold whitespace-nowrap">NN</div>
            </div>
            <div className="size-[28px] shrink-0 flex justify-center items-center bg-primary rounded-full">
              <div className="text-[11px] text-white font-semibold whitespace-nowrap">SR</div>
            </div>
          </div>
          <div className="flex-1 h-[1px] flex items-start" />
          <label className="w-[240px] shrink-0 h-[36px] flex gap-[8px] px-[10px] items-center bg-surface outline outline-line outline-offset-[-0.5px] rounded-[8px] focus-within:outline-primary focus-within:outline-[1.5px] cursor-text">
            <SearchIcon className="size-[14px] shrink-0 text-ink-3" />
            <input type="text" placeholder={"Cari judul / no. tiket"} aria-label={"Cari judul / no. tiket"} className="text-[12px] min-w-0 flex-1 bg-transparent text-ink outline-none placeholder:text-ink-3" />
          </label>
          <div className="text-[11px] text-ink-3 font-normal whitespace-nowrap">Auto-refresh 15 dtk</div>
          <button type="button" className="w-fit shrink-0 h-fit flex gap-[8px] py-[6px] px-[12px] justify-center items-center bg-primary rounded-[10px] text-left">
            <PlusIcon className="size-[14px] shrink-0 text-white" />
            <div className="text-[13px] text-white font-semibold whitespace-nowrap">Kartu Internal</div>
          </button>
        </ChoiceGroup>
        {/* Board Columns */}
        <div className="w-full h-fit shrink-0 flex gap-[14px] px-[24px] pb-[24px] items-start overflow-x-auto max-w-full min-w-0">
          <div className="w-[300px] shrink-0 h-fit flex flex-col gap-[10px] p-[10px] items-start bg-line-2 rounded-[12px] max-w-full">
            <div className="w-full h-fit shrink-0 flex gap-[8px] p-[4px] items-center flex-wrap">
              <div className="size-[8px] shrink-0 bg-ink-3 rounded-[50%]" />
              <div className="text-[13px] text-ink font-bold whitespace-nowrap">To Do</div>
              <div className="w-fit shrink-0 h-fit flex py-[1px] px-[7px] items-start bg-surface rounded-full">
                <div className="text-[11px] text-ink-2 font-bold whitespace-nowrap">4</div>
              </div>
              <div className="flex-1 h-[1px] flex items-start" />
              <PlusIcon className="size-[14px] shrink-0 text-ink-3" />
            </div>
            <Link href="/t-d05" className="w-full h-fit shrink-0 shadow-[0px_1px_2px_#1118270D] flex flex-col items-start bg-surface outline outline-line outline-offset-[-0.5px] rounded-[10px] overflow-hidden">
              <div className="w-[282px] h-[157px] shrink-0 flex flex-col gap-[10px] py-[12px] px-[14px] items-start border-l-[4px] border-line-strong -ml-[2px]">
                <div className="w-full h-fit shrink-0 flex gap-[6px] items-center">
                  <div className="w-fit shrink-0 h-fit flex gap-[6px] py-[2px] px-[8px] items-center bg-info-tint rounded-full">
                    <div className="text-[11px] text-info-dark font-semibold whitespace-nowrap">CR</div>
                  </div>
                  <div className="w-fit shrink-0 h-fit flex gap-[6px] py-[2px] px-[8px] items-center bg-line-2 rounded-full">
                    <div className="text-[11px] text-ink-soft font-semibold whitespace-nowrap">Overtime</div>
                  </div>
                  <div className="flex-1 h-[1px] flex items-start" />
                </div>
                <div className="text-[13px] leading-[18px] w-full text-ink font-semibold">Tambah kolom NIK di laporan Overtime</div>
                <div className="w-fit h-fit shrink-0 flex gap-[6px] items-center">
                  <TicketIcon className="size-[12px] shrink-0 text-ink-3" />
                  <div className="text-[11px] text-ink-2 font-semibold whitespace-nowrap">C-2612/0018</div>
                  <div className="text-[11px] text-ink-2 font-normal whitespace-nowrap">· 1 md</div>
                </div>
                <div className="w-full h-fit shrink-0 flex flex-col gap-[4px] items-start">
                  <div className="w-full h-fit shrink-0 flex gap-[6px] items-center">
                    <SquareCheckIcon className="size-[12px] shrink-0 text-ink-3" />
                    <div className="text-[11px] text-ink-2 font-normal whitespace-nowrap">0/3</div>
                  </div>
                  <div className="w-full h-[4px] shrink-0 flex items-start bg-line-2 rounded-full">
                    <div className="w-0 shrink-0 h-[4px] bg-info rounded-full" />
                  </div>
                </div>
                <div className="w-full h-fit shrink-0 flex gap-[8px] items-center">
                  <div className="w-fit shrink-0 h-fit flex gap-[-6px] items-start">
                    <div className="size-[24px] shrink-0 flex justify-center items-center bg-[#0891B2] rounded-full">
                      <div className="text-[9px] text-white font-semibold whitespace-nowrap">FJ</div>
                    </div>
                  </div>
                  <div className="flex-1 h-[1px] flex items-start" />
                  <div className="w-fit shrink-0 h-fit flex gap-[4px] py-[2px] px-[6px] items-center rounded-[6px]">
                    <CalendarIcon className="size-[12px] shrink-0 text-ink-3" />
                    <div className="text-[11px] text-ink-2 font-semibold whitespace-nowrap">12 Des</div>
                  </div>
                </div>
              </div>
            </Link>
            <Link href="/t-d05" className="w-full h-fit shrink-0 shadow-[0px_1px_2px_#1118270D] flex flex-col items-start bg-surface outline outline-line outline-offset-[-0.5px] rounded-[10px] overflow-hidden">
              <div className="w-[282px] h-[144px] shrink-0 flex flex-col gap-[10px] py-[12px] px-[14px] items-start border-l-[4px] border-[#F97316] -ml-[2px]">
                <div className="w-full h-fit shrink-0 flex gap-[6px] items-center flex-wrap">
                  <div className="w-fit shrink-0 h-fit flex gap-[6px] py-[2px] px-[8px] items-center bg-primary-tint rounded-full">
                    <div className="text-[11px] text-danger-dark font-semibold whitespace-nowrap">Bug</div>
                  </div>
                  <div className="w-fit shrink-0 h-fit flex gap-[6px] py-[2px] px-[8px] items-center bg-line-2 rounded-full">
                    <div className="text-[11px] text-ink-soft font-semibold whitespace-nowrap">Car Request</div>
                  </div>
                  <div className="flex-1 h-[1px] flex items-start" />
                  <div className="w-fit shrink-0 h-fit flex gap-[6px] py-[2px] px-[8px] items-center bg-warning-tint rounded-full">
                    <TimerIcon className="size-[12px] shrink-0 text-warning-dark" />
                    <div className="text-[11px] text-warning-dark font-semibold whitespace-nowrap">20%</div>
                  </div>
                </div>
                <div className="text-[13px] leading-[18px] w-full text-ink font-semibold">Tombol Submit tidak bisa diklik (UAT gagal: masih error di Edge)</div>
                <div className="w-fit h-fit shrink-0 flex gap-[6px] items-center">
                  <TicketIcon className="size-[12px] shrink-0 text-ink-3" />
                  <div className="text-[11px] text-ink-2 font-semibold whitespace-nowrap">C-2612/0025</div>
                </div>
                <div className="w-full h-fit shrink-0 flex gap-[8px] items-center flex-wrap">
                  <div className="w-fit shrink-0 h-fit flex gap-[-6px] items-start">
                    <div className="size-[24px] shrink-0 flex justify-center items-center bg-[#D97706] rounded-full">
                      <div className="text-[9px] text-white font-semibold whitespace-nowrap">NN</div>
                    </div>
                  </div>
                  <div className="flex-1 h-[1px] flex items-start" />
                  <div className="w-fit shrink-0 h-fit flex gap-[4px] items-center">
                    <MessageCircleIcon className="size-[12px] shrink-0 text-ink-3" />
                    <div className="text-[11px] text-ink-3 font-normal whitespace-nowrap">3</div>
                  </div>
                  <div className="w-fit shrink-0 h-fit flex gap-[4px] py-[2px] px-[6px] items-center rounded-[6px]">
                    <CalendarIcon className="size-[12px] shrink-0 text-ink-3" />
                    <div className="text-[11px] text-ink-2 font-semibold whitespace-nowrap">8 Des</div>
                  </div>
                </div>
              </div>
            </Link>
            <div className="w-full h-fit shrink-0 shadow-[0px_1px_2px_#1118270D] flex flex-col items-start bg-surface outline outline-line outline-offset-[-0.5px] rounded-[10px] overflow-hidden">
              <div className="w-[282px] h-[134px] shrink-0 flex flex-col gap-[10px] py-[12px] px-[14px] items-start border-l-[4px] border-line-strong -ml-[2px]">
                <div className="w-full h-fit shrink-0 flex gap-[6px] items-center">
                  <div className="w-fit shrink-0 h-fit flex gap-[6px] py-[2px] px-[8px] items-center bg-line-2 rounded-full">
                    <div className="text-[11px] text-ink-soft font-semibold whitespace-nowrap">Internal</div>
                  </div>
                  <div className="w-fit shrink-0 h-fit flex gap-[6px] py-[2px] px-[8px] items-center bg-line-2 rounded-full">
                    <div className="text-[11px] text-ink-soft font-semibold whitespace-nowrap">Server</div>
                  </div>
                  <div className="flex-1 h-[1px] flex items-start" />
                </div>
                <div className="text-[13px] leading-[18px] w-full text-ink font-semibold">Backup bulanan database Intraweb</div>
                <div className="w-full h-fit shrink-0 flex flex-col gap-[4px] items-start">
                  <div className="w-full h-fit shrink-0 flex gap-[6px] items-center">
                    <SquareCheckIcon className="size-[12px] shrink-0 text-ink-3" />
                    <div className="text-[11px] text-ink-2 font-normal whitespace-nowrap">1/4</div>
                  </div>
                  <div className="w-full h-[4px] shrink-0 flex items-start bg-line-2 rounded-full">
                    <div className="w-[50px] shrink-0 h-[4px] bg-info rounded-full" />
                  </div>
                </div>
                <div className="w-full h-fit shrink-0 flex gap-[8px] items-center">
                  <div className="w-fit shrink-0 h-fit flex gap-[-6px] items-start">
                    <div className="size-[24px] shrink-0 flex justify-center items-center bg-primary rounded-full">
                      <div className="text-[9px] text-white font-semibold whitespace-nowrap">SR</div>
                    </div>
                  </div>
                  <div className="flex-1 h-[1px] flex items-start" />
                  <div className="w-fit shrink-0 h-fit flex gap-[4px] py-[2px] px-[6px] items-center rounded-[6px]">
                    <CalendarIcon className="size-[12px] shrink-0 text-ink-3" />
                    <div className="text-[11px] text-ink-2 font-semibold whitespace-nowrap">31 Des</div>
                  </div>
                </div>
              </div>
            </div>
            <Link href="/t-d05" className="w-full h-fit shrink-0 shadow-[0px_1px_2px_#1118270D] flex flex-col items-start bg-surface outline outline-line outline-offset-[-0.5px] rounded-[10px] overflow-hidden">
              <div className="w-[282px] h-[175px] shrink-0 flex flex-col gap-[10px] py-[12px] px-[14px] items-start border-l-[4px] border-line-strong -ml-[2px]">
                <div className="w-full h-fit shrink-0 flex gap-[6px] items-center">
                  <div className="w-fit shrink-0 h-fit flex gap-[6px] py-[2px] px-[8px] items-center bg-info-tint rounded-full">
                    <div className="text-[11px] text-info-dark font-semibold whitespace-nowrap">CR</div>
                  </div>
                  <div className="w-fit shrink-0 h-fit flex gap-[6px] py-[2px] px-[8px] items-center bg-line-2 rounded-full">
                    <div className="text-[11px] text-ink-soft font-semibold whitespace-nowrap">Leave Permit</div>
                  </div>
                  <div className="flex-1 h-[1px] flex items-start" />
                </div>
                <div className="text-[13px] leading-[18px] w-full text-ink font-semibold">Ubah aturan saldo Leave Permit (pro-rata)</div>
                <div className="w-fit h-fit shrink-0 flex gap-[6px] items-center">
                  <TicketIcon className="size-[12px] shrink-0 text-ink-3" />
                  <div className="text-[11px] text-ink-2 font-semibold whitespace-nowrap">C-2612/0022</div>
                  <div className="text-[11px] text-ink-2 font-normal whitespace-nowrap">· 3 md</div>
                </div>
                <div className="w-full h-fit shrink-0 flex flex-col gap-[4px] items-start">
                  <div className="w-full h-fit shrink-0 flex gap-[6px] items-center">
                    <SquareCheckIcon className="size-[12px] shrink-0 text-ink-3" />
                    <div className="text-[11px] text-ink-2 font-normal whitespace-nowrap">0/5</div>
                  </div>
                  <div className="w-full h-[4px] shrink-0 flex items-start bg-line-2 rounded-full">
                    <div className="w-0 shrink-0 h-[4px] bg-info rounded-full" />
                  </div>
                </div>
                <div className="w-full h-fit shrink-0 flex gap-[8px] items-center">
                  <div className="w-fit shrink-0 h-fit flex gap-[-6px] items-start">
                    <div className="size-[24px] shrink-0 flex justify-center items-center bg-purple rounded-full">
                      <div className="text-[9px] text-white font-semibold whitespace-nowrap">DM</div>
                    </div>
                  </div>
                  <div className="flex-1 h-[1px] flex items-start" />
                  <div className="w-fit shrink-0 h-fit flex gap-[4px] py-[2px] px-[6px] items-center rounded-[6px]">
                    <CalendarIcon className="size-[12px] shrink-0 text-ink-3" />
                    <div className="text-[11px] text-ink-2 font-semibold whitespace-nowrap">15 Des</div>
                  </div>
                </div>
              </div>
            </Link>
          </div>
          <div className="w-[300px] shrink-0 h-fit flex flex-col gap-[10px] p-[10px] items-start bg-line-2 rounded-[12px] max-w-full">
            <div className="w-full h-fit shrink-0 flex gap-[8px] p-[4px] items-center flex-wrap">
              <div className="size-[8px] shrink-0 bg-info rounded-[50%]" />
              <div className="text-[13px] text-ink font-bold whitespace-nowrap">In Progress</div>
              <div className="w-fit shrink-0 h-fit flex py-[1px] px-[7px] items-start bg-surface rounded-full">
                <div className="text-[11px] text-ink-2 font-bold whitespace-nowrap">3</div>
              </div>
              <div className="flex-1 h-[1px] flex items-start" />
              <PlusIcon className="size-[14px] shrink-0 text-ink-3" />
            </div>
            <Link href="/t-d05" className="w-full h-fit shrink-0 shadow-[0px_1px_2px_#1118270D] flex flex-col items-start bg-surface outline outline-line outline-offset-[-0.5px] rounded-[10px] overflow-hidden">
              <div className="w-[282px] h-[157px] shrink-0 flex flex-col gap-[10px] py-[12px] px-[14px] items-start border-l-[4px] border-line-strong -ml-[2px]">
                <div className="w-full h-fit shrink-0 flex gap-[6px] items-center">
                  <div className="w-fit shrink-0 h-fit flex gap-[6px] py-[2px] px-[8px] items-center bg-info-tint rounded-full">
                    <div className="text-[11px] text-info-dark font-semibold whitespace-nowrap">CR</div>
                  </div>
                  <div className="w-fit shrink-0 h-fit flex gap-[6px] py-[2px] px-[8px] items-center bg-line-2 rounded-full">
                    <div className="text-[11px] text-ink-soft font-semibold whitespace-nowrap">SLP</div>
                  </div>
                  <div className="flex-1 h-[1px] flex items-start" />
                </div>
                <div className="text-[13px] leading-[18px] w-full text-ink font-semibold">SLP – Ubah flow approval SLP</div>
                <div className="w-fit h-fit shrink-0 flex gap-[6px] items-center">
                  <TicketIcon className="size-[12px] shrink-0 text-ink-3" />
                  <div className="text-[11px] text-ink-2 font-semibold whitespace-nowrap">C-2612/0014</div>
                  <div className="text-[11px] text-ink-2 font-normal whitespace-nowrap">· 2 md</div>
                </div>
                <div className="w-full h-fit shrink-0 flex flex-col gap-[4px] items-start">
                  <div className="w-full h-fit shrink-0 flex gap-[6px] items-center">
                    <SquareCheckIcon className="size-[12px] shrink-0 text-ink-3" />
                    <div className="text-[11px] text-ink-2 font-normal whitespace-nowrap">3/5</div>
                  </div>
                  <div className="w-full h-[4px] shrink-0 flex items-start bg-line-2 rounded-full">
                    <div className="w-[120px] shrink-0 h-[4px] bg-info rounded-full" />
                  </div>
                </div>
                <div className="w-full h-fit shrink-0 flex gap-[8px] items-center flex-wrap">
                  <div className="w-fit shrink-0 h-fit flex gap-[-6px] items-start">
                    <div className="size-[24px] shrink-0 flex justify-center items-center bg-purple rounded-full">
                      <div className="text-[9px] text-white font-semibold whitespace-nowrap">DM</div>
                    </div>
                    <div className="size-[24px] shrink-0 flex justify-center items-center bg-[#0891B2] rounded-full">
                      <div className="text-[9px] text-white font-semibold whitespace-nowrap">FJ</div>
                    </div>
                  </div>
                  <div className="flex-1 h-[1px] flex items-start" />
                  <div className="w-fit shrink-0 h-fit flex gap-[4px] items-center">
                    <MessageCircleIcon className="size-[12px] shrink-0 text-ink-3" />
                    <div className="text-[11px] text-ink-3 font-normal whitespace-nowrap">4</div>
                  </div>
                  <div className="w-fit shrink-0 h-fit flex gap-[4px] py-[2px] px-[6px] items-center rounded-[6px]">
                    <CalendarIcon className="size-[12px] shrink-0 text-ink-3" />
                    <div className="text-[11px] text-ink-2 font-semibold whitespace-nowrap">11 Des</div>
                  </div>
                </div>
              </div>
            </Link>
            <Link href="/t-d05" className="w-full h-fit shrink-0 shadow-[0px_1px_2px_#1118270D] flex flex-col items-start bg-surface outline outline-line outline-offset-[-0.5px] rounded-[10px] overflow-hidden">
              <div className="w-[282px] h-[157px] shrink-0 flex flex-col gap-[10px] py-[12px] px-[14px] items-start border-l-[4px] border-primary -ml-[2px]">
                <div className="w-full h-fit shrink-0 flex gap-[6px] items-center flex-wrap">
                  <div className="w-fit shrink-0 h-fit flex gap-[6px] py-[2px] px-[8px] items-center bg-primary-tint rounded-full">
                    <div className="text-[11px] text-danger-dark font-semibold whitespace-nowrap">Bug</div>
                  </div>
                  <div className="w-fit shrink-0 h-fit flex gap-[6px] py-[2px] px-[8px] items-center bg-line-2 rounded-full">
                    <div className="text-[11px] text-ink-soft font-semibold whitespace-nowrap">Training</div>
                  </div>
                  <div className="flex-1 h-[1px] flex items-start" />
                  <div className="w-fit shrink-0 h-fit flex gap-[6px] py-[2px] px-[8px] items-center bg-primary-tint rounded-full">
                    <TimerIcon className="size-[12px] shrink-0 text-danger-dark" />
                    <div className="text-[11px] text-danger-dark font-semibold whitespace-nowrap">Lewat</div>
                  </div>
                </div>
                <div className="text-[13px] leading-[18px] w-full text-ink font-semibold">Error export sertifikat Training ke PDF</div>
                <div className="w-fit h-fit shrink-0 flex gap-[6px] items-center">
                  <TicketIcon className="size-[12px] shrink-0 text-ink-3" />
                  <div className="text-[11px] text-ink-2 font-semibold whitespace-nowrap">C-2612/0029</div>
                </div>
                <div className="w-full h-fit shrink-0 flex flex-col gap-[4px] items-start">
                  <div className="w-full h-fit shrink-0 flex gap-[6px] items-center">
                    <SquareCheckIcon className="size-[12px] shrink-0 text-ink-3" />
                    <div className="text-[11px] text-ink-2 font-normal whitespace-nowrap">1/3</div>
                  </div>
                  <div className="w-full h-[4px] shrink-0 flex items-start bg-line-2 rounded-full">
                    <div className="w-[67px] shrink-0 h-[4px] bg-info rounded-full" />
                  </div>
                </div>
                <div className="w-full h-fit shrink-0 flex gap-[8px] items-center">
                  <div className="w-fit shrink-0 h-fit flex gap-[-6px] items-start">
                    <div className="size-[24px] shrink-0 flex justify-center items-center bg-[#D97706] rounded-full">
                      <div className="text-[9px] text-white font-semibold whitespace-nowrap">NN</div>
                    </div>
                  </div>
                  <div className="flex-1 h-[1px] flex items-start" />
                  <div className="w-fit shrink-0 h-fit flex gap-[4px] py-[2px] px-[6px] items-center bg-primary-tint rounded-[6px]">
                    <CalendarIcon className="size-[12px] shrink-0 text-primary" />
                    <div className="text-[11px] text-primary font-semibold whitespace-nowrap">6 Des</div>
                  </div>
                </div>
              </div>
            </Link>
            <div className="w-full h-fit shrink-0 shadow-[0px_1px_2px_#1118270D] flex flex-col items-start bg-surface outline outline-line outline-offset-[-0.5px] rounded-[10px] overflow-hidden">
              <div className="w-[282px] h-[152px] shrink-0 flex flex-col gap-[10px] py-[12px] px-[14px] items-start border-l-[4px] border-line-strong -ml-[2px]">
                <div className="w-full h-fit shrink-0 flex gap-[6px] items-center">
                  <div className="w-fit shrink-0 h-fit flex gap-[6px] py-[2px] px-[8px] items-center bg-line-2 rounded-full">
                    <div className="text-[11px] text-ink-soft font-semibold whitespace-nowrap">Internal</div>
                  </div>
                  <div className="w-fit shrink-0 h-fit flex gap-[6px] py-[2px] px-[8px] items-center bg-line-2 rounded-full">
                    <div className="text-[11px] text-ink-soft font-semibold whitespace-nowrap">Library</div>
                  </div>
                  <div className="flex-1 h-[1px] flex items-start" />
                </div>
                <div className="text-[13px] leading-[18px] w-full text-ink font-semibold">{"Upgrade Next.js & dependency keamanan"}</div>
                <div className="w-full h-fit shrink-0 flex flex-col gap-[4px] items-start">
                  <div className="w-full h-fit shrink-0 flex gap-[6px] items-center">
                    <SquareCheckIcon className="size-[12px] shrink-0 text-ink-3" />
                    <div className="text-[11px] text-ink-2 font-normal whitespace-nowrap">2/6</div>
                  </div>
                  <div className="w-full h-[4px] shrink-0 flex items-start bg-line-2 rounded-full">
                    <div className="w-[67px] shrink-0 h-[4px] bg-info rounded-full" />
                  </div>
                </div>
                <div className="w-full h-fit shrink-0 flex gap-[8px] items-center">
                  <div className="w-fit shrink-0 h-fit flex gap-[-6px] items-start">
                    <div className="size-[24px] shrink-0 flex justify-center items-center bg-[#0891B2] rounded-full">
                      <div className="text-[9px] text-white font-semibold whitespace-nowrap">FJ</div>
                    </div>
                  </div>
                  <div className="flex-1 h-[1px] flex items-start" />
                  <div className="w-fit shrink-0 h-fit flex gap-[4px] py-[2px] px-[6px] items-center rounded-[6px]">
                    <CalendarIcon className="size-[12px] shrink-0 text-ink-3" />
                    <div className="text-[11px] text-ink-2 font-semibold whitespace-nowrap">20 Des</div>
                  </div>
                </div>
              </div>
            </div>
          </div>
          <div className="w-[300px] shrink-0 h-fit flex flex-col gap-[10px] p-[10px] items-start bg-line-2 rounded-[12px] max-w-full">
            <div className="w-full h-fit shrink-0 flex gap-[8px] p-[4px] items-center flex-wrap">
              <div className="size-[8px] shrink-0 bg-purple rounded-[50%]" />
              <div className="text-[13px] text-ink font-bold whitespace-nowrap">Review / Testing</div>
              <div className="w-fit shrink-0 h-fit flex py-[1px] px-[7px] items-start bg-surface rounded-full">
                <div className="text-[11px] text-ink-2 font-bold whitespace-nowrap">2</div>
              </div>
              <div className="flex-1 h-[1px] flex items-start" />
              <PlusIcon className="size-[14px] shrink-0 text-ink-3" />
            </div>
            <Link href="/t-d05" className="w-full h-fit shrink-0 shadow-[0px_1px_2px_#1118270D] flex flex-col items-start bg-surface outline outline-line outline-offset-[-0.5px] rounded-[10px] overflow-hidden">
              <div className="w-[282px] h-[157px] shrink-0 flex flex-col gap-[10px] py-[12px] px-[14px] items-start border-l-[4px] border-[#F97316] -ml-[2px]">
                <div className="w-full h-fit shrink-0 flex gap-[6px] items-center flex-wrap">
                  <div className="w-fit shrink-0 h-fit flex gap-[6px] py-[2px] px-[8px] items-center bg-primary-tint rounded-full">
                    <div className="text-[11px] text-danger-dark font-semibold whitespace-nowrap">Bug</div>
                  </div>
                  <div className="w-fit shrink-0 h-fit flex gap-[6px] py-[2px] px-[8px] items-center bg-line-2 rounded-full">
                    <div className="text-[11px] text-ink-soft font-semibold whitespace-nowrap">Overtime</div>
                  </div>
                  <div className="flex-1 h-[1px] flex items-start" />
                  <div className="w-fit shrink-0 h-fit flex gap-[6px] py-[2px] px-[8px] items-center bg-success-tint rounded-full">
                    <TimerIcon className="size-[12px] shrink-0 text-success-dark" />
                    <div className="text-[11px] text-success-dark font-semibold whitespace-nowrap">45%</div>
                  </div>
                </div>
                <div className="text-[13px] leading-[18px] w-full text-ink font-semibold">Total jam lembur salah dibulatkan</div>
                <div className="w-fit h-fit shrink-0 flex gap-[6px] items-center">
                  <TicketIcon className="size-[12px] shrink-0 text-ink-3" />
                  <div className="text-[11px] text-ink-2 font-semibold whitespace-nowrap">C-2612/0011</div>
                </div>
                <div className="w-full h-fit shrink-0 flex flex-col gap-[4px] items-start">
                  <div className="w-full h-fit shrink-0 flex gap-[6px] items-center">
                    <SquareCheckIcon className="size-[12px] shrink-0 text-ink-3" />
                    <div className="text-[11px] text-ink-2 font-normal whitespace-nowrap">4/4</div>
                  </div>
                  <div className="w-full h-[4px] shrink-0 flex items-start bg-line-2 rounded-full">
                    <div className="w-[200px] shrink-0 h-[4px] bg-success rounded-full" />
                  </div>
                </div>
                <div className="w-full h-fit shrink-0 flex gap-[8px] items-center">
                  <div className="w-fit shrink-0 h-fit flex gap-[-6px] items-start">
                    <div className="size-[24px] shrink-0 flex justify-center items-center bg-purple rounded-full">
                      <div className="text-[9px] text-white font-semibold whitespace-nowrap">DM</div>
                    </div>
                  </div>
                  <div className="flex-1 h-[1px] flex items-start" />
                  <div className="w-fit shrink-0 h-fit flex gap-[4px] py-[2px] px-[6px] items-center rounded-[6px]">
                    <CalendarIcon className="size-[12px] shrink-0 text-ink-3" />
                    <div className="text-[11px] text-ink-2 font-semibold whitespace-nowrap">9 Des</div>
                  </div>
                </div>
              </div>
            </Link>
            <div className="w-full h-[96px] shrink-0 flex justify-center items-center bg-[#EFF6FF] outline-[2px] outline-dashed outline-info outline-offset-[-1px] rounded-[10px]">
              <div className="text-[12px] text-info font-semibold whitespace-nowrap">Lepaskan di sini</div>
            </div>
            <div className="w-full h-fit shrink-0 flex pl-[24px] items-start">
              <div className="relative w-[261.951px] h-[183.828px] shrink-0">
                <Link href="/t-d05" className="w-[256px] h-fit [transform:rotate(-2deg)] [transform-origin:top_left] shadow-[0px_16px_30px_#1118272E] absolute left-0 top-[8.934px] flex flex-col items-start bg-surface outline outline-line outline-offset-[-0.5px] rounded-[10px] overflow-hidden">
                  <div className="w-[258px] h-[175px] shrink-0 flex flex-col gap-[10px] py-[12px] px-[14px] items-start border-l-[4px] border-line-strong -ml-[2px]">
                    <div className="w-full h-fit shrink-0 flex gap-[6px] items-center">
                      <div className="w-fit shrink-0 h-fit flex gap-[6px] py-[2px] px-[8px] items-center bg-primary-tint rounded-full">
                        <div className="text-[11px] text-danger-dark font-semibold whitespace-nowrap">Bug</div>
                      </div>
                      <div className="w-fit shrink-0 h-fit flex gap-[6px] py-[2px] px-[8px] items-center bg-line-2 rounded-full">
                        <div className="text-[11px] text-ink-soft font-semibold whitespace-nowrap">Medical</div>
                      </div>
                      <div className="flex-1 h-[1px] flex items-start" />
                    </div>
                    <div className="text-[13px] leading-[18px] w-full text-ink font-semibold">Nominal klaim tidak tersimpan desimal</div>
                    <div className="w-fit h-fit shrink-0 flex gap-[6px] items-center">
                      <TicketIcon className="size-[12px] shrink-0 text-ink-3" />
                      <div className="text-[11px] text-ink-2 font-semibold whitespace-nowrap">C-2612/0016</div>
                    </div>
                    <div className="w-full h-fit shrink-0 flex flex-col gap-[4px] items-start">
                      <div className="w-full h-fit shrink-0 flex gap-[6px] items-center">
                        <SquareCheckIcon className="size-[12px] shrink-0 text-ink-3" />
                        <div className="text-[11px] text-ink-2 font-normal whitespace-nowrap">2/2</div>
                      </div>
                      <div className="w-full h-[4px] shrink-0 flex items-start bg-line-2 rounded-full">
                        <div className="w-[200px] shrink-0 h-[4px] bg-success rounded-full" />
                      </div>
                    </div>
                    <div className="w-full h-fit shrink-0 flex gap-[8px] items-center">
                      <div className="w-fit shrink-0 h-fit flex gap-[-6px] items-start">
                        <div className="size-[24px] shrink-0 flex justify-center items-center bg-[#0891B2] rounded-full">
                          <div className="text-[9px] text-white font-semibold whitespace-nowrap">FJ</div>
                        </div>
                      </div>
                      <div className="flex-1 h-[1px] flex items-start" />
                      <div className="w-fit shrink-0 h-fit flex gap-[4px] py-[2px] px-[6px] items-center rounded-[6px]">
                        <CalendarIcon className="size-[12px] shrink-0 text-ink-3" />
                        <div className="text-[11px] text-ink-2 font-semibold whitespace-nowrap">10 Des</div>
                      </div>
                    </div>
                  </div>
                </Link>
              </div>
            </div>
          </div>
          <div className="w-[300px] shrink-0 h-fit flex flex-col gap-[10px] p-[10px] items-start bg-[#FFFBEB] rounded-[12px] max-w-full">
            <div className="w-full h-fit shrink-0 flex gap-[8px] p-[4px] items-center flex-wrap">
              <div className="size-[8px] shrink-0 bg-warning rounded-[50%]" />
              <div className="text-[13px] text-ink font-bold whitespace-nowrap">Siap UAT</div>
              <div className="w-fit shrink-0 h-fit flex py-[1px] px-[7px] items-start bg-surface rounded-full">
                <div className="text-[11px] text-ink-2 font-bold whitespace-nowrap">2</div>
              </div>
              <LockIcon className="size-[12px] shrink-0 text-ink-3" />
              <div className="flex-1 h-[1px] flex items-start" />
              <InfoIcon className="size-[14px] shrink-0 text-ink-3" />
            </div>
            <Link href="/t-d05" className="w-full h-fit shrink-0 shadow-[0px_1px_2px_#1118270D] flex flex-col items-start bg-surface outline outline-line outline-offset-[-0.5px] rounded-[10px] overflow-hidden">
              <div className="w-[282px] h-[157px] shrink-0 flex flex-col gap-[10px] py-[12px] px-[14px] items-start border-l-[4px] border-line-strong -ml-[2px]">
                <div className="w-full h-fit shrink-0 flex gap-[6px] items-center">
                  <div className="w-fit shrink-0 h-fit flex gap-[6px] py-[2px] px-[8px] items-center bg-primary-tint rounded-full">
                    <div className="text-[11px] text-danger-dark font-semibold whitespace-nowrap">Bug</div>
                  </div>
                  <div className="w-fit shrink-0 h-fit flex gap-[6px] py-[2px] px-[8px] items-center bg-line-2 rounded-full">
                    <div className="text-[11px] text-ink-soft font-semibold whitespace-nowrap">Car Request</div>
                  </div>
                  <div className="flex-1 h-[1px] flex items-start" />
                </div>
                <div className="text-[13px] leading-[18px] w-full text-ink font-semibold">Driver tidak muncul di pilihan</div>
                <div className="w-fit h-fit shrink-0 flex gap-[6px] items-center">
                  <TicketIcon className="size-[12px] shrink-0 text-ink-3" />
                  <div className="text-[11px] text-ink-2 font-semibold whitespace-nowrap">C-2612/0019</div>
                </div>
                <div className="w-full h-fit shrink-0 flex flex-col gap-[4px] items-start">
                  <div className="w-full h-fit shrink-0 flex gap-[6px] items-center">
                    <SquareCheckIcon className="size-[12px] shrink-0 text-ink-3" />
                    <div className="text-[11px] text-ink-2 font-normal whitespace-nowrap">3/3</div>
                  </div>
                  <div className="w-full h-[4px] shrink-0 flex items-start bg-line-2 rounded-full">
                    <div className="w-[200px] shrink-0 h-[4px] bg-success rounded-full" />
                  </div>
                </div>
                <div className="w-full h-fit shrink-0 flex gap-[8px] items-center">
                  <div className="w-fit shrink-0 h-fit flex gap-[-6px] items-start">
                    <div className="size-[24px] shrink-0 flex justify-center items-center bg-[#D97706] rounded-full">
                      <div className="text-[9px] text-white font-semibold whitespace-nowrap">NN</div>
                    </div>
                  </div>
                  <div className="flex-1 h-[1px] flex items-start" />
                  <div className="w-fit shrink-0 h-fit flex gap-[4px] py-[2px] px-[6px] items-center rounded-[6px]">
                    <CalendarIcon className="size-[12px] shrink-0 text-ink-3" />
                    <div className="text-[11px] text-ink-2 font-semibold whitespace-nowrap">UAT s/d 11 Des</div>
                  </div>
                </div>
              </div>
            </Link>
            <Link href="/t-d05" className="w-full h-fit shrink-0 shadow-[0px_1px_2px_#1118270D] flex flex-col items-start bg-surface outline outline-line outline-offset-[-0.5px] rounded-[10px] overflow-hidden">
              <div className="w-[282px] h-[157px] shrink-0 flex flex-col gap-[10px] py-[12px] px-[14px] items-start border-l-[4px] border-line-strong -ml-[2px]">
                <div className="w-full h-fit shrink-0 flex gap-[6px] items-center">
                  <div className="w-fit shrink-0 h-fit flex gap-[6px] py-[2px] px-[8px] items-center bg-info-tint rounded-full">
                    <div className="text-[11px] text-info-dark font-semibold whitespace-nowrap">CR</div>
                  </div>
                  <div className="w-fit shrink-0 h-fit flex gap-[6px] py-[2px] px-[8px] items-center bg-line-2 rounded-full">
                    <div className="text-[11px] text-ink-soft font-semibold whitespace-nowrap">Website</div>
                  </div>
                  <div className="flex-1 h-[1px] flex items-start" />
                </div>
                <div className="text-[13px] leading-[18px] w-full text-ink font-semibold">Tambah halaman pengumuman HR</div>
                <div className="w-fit h-fit shrink-0 flex gap-[6px] items-center">
                  <TicketIcon className="size-[12px] shrink-0 text-ink-3" />
                  <div className="text-[11px] text-ink-2 font-semibold whitespace-nowrap">C-2612/0006</div>
                  <div className="text-[11px] text-ink-2 font-normal whitespace-nowrap">· 2 md</div>
                </div>
                <div className="w-full h-fit shrink-0 flex flex-col gap-[4px] items-start">
                  <div className="w-full h-fit shrink-0 flex gap-[6px] items-center">
                    <SquareCheckIcon className="size-[12px] shrink-0 text-ink-3" />
                    <div className="text-[11px] text-ink-2 font-normal whitespace-nowrap">4/4</div>
                  </div>
                  <div className="w-full h-[4px] shrink-0 flex items-start bg-line-2 rounded-full">
                    <div className="w-[200px] shrink-0 h-[4px] bg-success rounded-full" />
                  </div>
                </div>
                <div className="w-full h-fit shrink-0 flex gap-[8px] items-center">
                  <div className="w-fit shrink-0 h-fit flex gap-[-6px] items-start">
                    <div className="size-[24px] shrink-0 flex justify-center items-center bg-[#0891B2] rounded-full">
                      <div className="text-[9px] text-white font-semibold whitespace-nowrap">FJ</div>
                    </div>
                  </div>
                  <div className="flex-1 h-[1px] flex items-start" />
                  <div className="w-fit shrink-0 h-fit flex gap-[4px] py-[2px] px-[6px] items-center rounded-[6px]">
                    <CalendarIcon className="size-[12px] shrink-0 text-ink-3" />
                    <div className="text-[11px] text-ink-2 font-semibold whitespace-nowrap">UAT s/d 10 Des</div>
                  </div>
                </div>
              </div>
            </Link>
            <div className="w-full h-fit shrink-0 flex gap-[8px] p-[10px] items-start bg-warning-tint rounded-[8px]">
              <InfoIcon className="size-[14px] shrink-0 text-warning-dark" />
              <div className="text-[11px] leading-[15px] flex-1 text-warning-dark font-normal">{"Pindah ke kolom ini wajib isi Catatan UAT & otomatis WA ke pelapor."}</div>
            </div>
          </div>
          <div className="w-[300px] shrink-0 h-fit flex flex-col gap-[10px] p-[10px] items-start bg-[#F0FDF4] rounded-[12px] max-w-full">
            <div className="w-full h-fit shrink-0 flex gap-[8px] p-[4px] items-center flex-wrap">
              <div className="size-[8px] shrink-0 bg-success rounded-[50%]" />
              <div className="text-[13px] text-ink font-bold whitespace-nowrap">Done</div>
              <div className="w-fit shrink-0 h-fit flex py-[1px] px-[7px] items-start bg-surface rounded-full">
                <div className="text-[11px] text-ink-2 font-bold whitespace-nowrap">7</div>
              </div>
              <LockIcon className="size-[12px] shrink-0 text-ink-3" />
              <div className="flex-1 h-[1px] flex items-start" />
              <InfoIcon className="size-[14px] shrink-0 text-ink-3" />
            </div>
            <Link href="/t-d05" className="w-full h-fit shrink-0 shadow-[0px_1px_2px_#1118270D] flex flex-col items-start bg-surface outline outline-line outline-offset-[-0.5px] rounded-[10px] overflow-hidden">
              <div className="w-[282px] h-[157px] shrink-0 flex flex-col gap-[10px] py-[12px] px-[14px] items-start border-l-[4px] border-line-strong -ml-[2px]">
                <div className="w-full h-fit shrink-0 flex gap-[6px] items-center">
                  <div className="w-fit shrink-0 h-fit flex gap-[6px] py-[2px] px-[8px] items-center bg-primary-tint rounded-full">
                    <div className="text-[11px] text-danger-dark font-semibold whitespace-nowrap">Bug</div>
                  </div>
                  <div className="w-fit shrink-0 h-fit flex gap-[6px] py-[2px] px-[8px] items-center bg-line-2 rounded-full">
                    <div className="text-[11px] text-ink-soft font-semibold whitespace-nowrap">Helpdesk IT</div>
                  </div>
                  <div className="flex-1 h-[1px] flex items-start" />
                </div>
                <div className="text-[13px] leading-[18px] w-full text-ink font-semibold">Notifikasi email Helpdesk tidak terkirim</div>
                <div className="w-fit h-fit shrink-0 flex gap-[6px] items-center">
                  <TicketIcon className="size-[12px] shrink-0 text-ink-3" />
                  <div className="text-[11px] text-ink-2 font-semibold whitespace-nowrap">C-2612/0009</div>
                </div>
                <div className="w-full h-fit shrink-0 flex flex-col gap-[4px] items-start">
                  <div className="w-full h-fit shrink-0 flex gap-[6px] items-center">
                    <SquareCheckIcon className="size-[12px] shrink-0 text-ink-3" />
                    <div className="text-[11px] text-ink-2 font-normal whitespace-nowrap">3/3</div>
                  </div>
                  <div className="w-full h-[4px] shrink-0 flex items-start bg-line-2 rounded-full">
                    <div className="w-[200px] shrink-0 h-[4px] bg-success rounded-full" />
                  </div>
                </div>
                <div className="w-full h-fit shrink-0 flex gap-[8px] items-center">
                  <div className="w-fit shrink-0 h-fit flex gap-[-6px] items-start">
                    <div className="size-[24px] shrink-0 flex justify-center items-center bg-purple rounded-full">
                      <div className="text-[9px] text-white font-semibold whitespace-nowrap">DM</div>
                    </div>
                  </div>
                  <div className="flex-1 h-[1px] flex items-start" />
                  <div className="w-fit shrink-0 h-fit flex gap-[4px] py-[2px] px-[6px] items-center rounded-[6px]">
                    <CalendarIcon className="size-[12px] shrink-0 text-ink-3" />
                    <div className="text-[11px] text-ink-2 font-semibold whitespace-nowrap">Menunggu rilis</div>
                  </div>
                </div>
              </div>
            </Link>
            <Link href="/t-d05" className="w-full h-fit shrink-0 shadow-[0px_1px_2px_#1118270D] flex flex-col items-start bg-surface outline outline-line outline-offset-[-0.5px] rounded-[10px] overflow-hidden">
              <div className="w-[282px] h-[126px] shrink-0 flex flex-col gap-[10px] py-[12px] px-[14px] items-start border-l-[4px] border-line-strong -ml-[2px]">
                <div className="w-full h-fit shrink-0 flex gap-[6px] items-center flex-wrap">
                  <div className="w-fit shrink-0 h-fit flex gap-[6px] py-[2px] px-[8px] items-center bg-info-tint rounded-full">
                    <div className="text-[11px] text-info-dark font-semibold whitespace-nowrap">CR</div>
                  </div>
                  <div className="w-fit shrink-0 h-fit flex gap-[6px] py-[2px] px-[8px] items-center bg-line-2 rounded-full">
                    <div className="text-[11px] text-ink-soft font-semibold whitespace-nowrap">ATK</div>
                  </div>
                  <div className="w-fit shrink-0 h-fit flex gap-[6px] py-[2px] px-[8px] items-center bg-primary-tint rounded-full">
                    <div className="text-[11px] text-danger-dark font-semibold whitespace-nowrap">Dihentikan</div>
                  </div>
                  <div className="flex-1 h-[1px] flex items-start" />
                </div>
                <div className="text-[13px] leading-[18px] w-full text-ink font-semibold">Laporan stok ATK per divisi</div>
                <div className="w-fit h-fit shrink-0 flex gap-[6px] items-center">
                  <TicketIcon className="size-[12px] shrink-0 text-ink-3" />
                  <div className="text-[11px] text-ink-2 font-semibold whitespace-nowrap">C-2611/0058</div>
                  <div className="text-[11px] text-ink-2 font-normal whitespace-nowrap">· 2 md</div>
                </div>
                <div className="w-full h-fit shrink-0 flex gap-[8px] items-center">
                  <div className="w-fit shrink-0 h-fit flex gap-[-6px] items-start">
                    <div className="size-[24px] shrink-0 flex justify-center items-center bg-[#0891B2] rounded-full">
                      <div className="text-[9px] text-white font-semibold whitespace-nowrap">FJ</div>
                    </div>
                  </div>
                  <div className="flex-1 h-[1px] flex items-start" />
                  <div className="w-fit shrink-0 h-fit flex gap-[4px] py-[2px] px-[6px] items-center rounded-[6px]">
                    <CalendarIcon className="size-[12px] shrink-0 text-ink-3" />
                    <div className="text-[11px] text-ink-2 font-semibold whitespace-nowrap">Ditutup 2 Des</div>
                  </div>
                </div>
              </div>
            </Link>
            <div className="text-[12px] text-ink-2 font-semibold whitespace-nowrap">+ 5 kartu lainnya</div>
          </div>
        </div>
      </div>
    </div>
  );
}
