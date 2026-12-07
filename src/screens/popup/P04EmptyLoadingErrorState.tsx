import { Clock3Icon, HouseIcon, InboxIcon, LoaderCircleIcon, LogInIcon, PartyPopperIcon, PlusIcon, RefreshCwIcon, SearchXIcon, ServerCrashIcon, ShieldAlertIcon, TriangleAlertIcon, XIcon } from "lucide-react";

/**
 * P-04 · Empty, Loading & Error State
 * Sumber: design-mockup-dssp.pen › 05 Pop-up (node T9WwRO), 1500x1275 px.
 * Dihasilkan otomatis dari export pen.dev - bebas direfactor (pecah jadi komponen, sambungkan ke data/API).
 */
export default function P04EmptyLoadingErrorState() {
  return (
    <div className="w-[1500px] h-fit flex flex-col gap-[32px] p-[48px] items-start bg-canvas rounded-[24px] min-h-screen">
      {/* Section Head */}
      <div className="w-full h-fit shrink-0 flex flex-col gap-[6px] items-start">
        <div className="text-[28px] text-ink font-bold whitespace-nowrap">{"Empty, Loading & Error State"}</div>
        <div className="text-[15px] leading-[23px] w-full text-ink-2 font-normal">Setiap daftar/halaman punya state kosong, memuat, dan gagal yang konsisten.</div>
      </div>
      {/* Row 1 */}
      <div className="w-full h-fit shrink-0 flex gap-[32px] items-start">
        {/* Empty – Belum ada tiket */}
        <div className="flex-1 h-[380px] flex flex-col gap-[12px] p-[32px] justify-center items-center bg-surface outline outline-line outline-offset-[-0.5px] rounded-[16px]">
          <div className="size-[88px] shrink-0 flex justify-center items-center bg-line-2 rounded-full">
            <InboxIcon className="size-[38px] shrink-0 text-ink-3" />
          </div>
          <div className="text-[17px] text-ink font-bold whitespace-nowrap">Belum ada tiket</div>
          <div className="text-[13px] leading-[20px] w-[300px] text-ink-2 font-normal text-center">Laporkan kendala atau ajukan perubahan aplikasi. Tim Citius siap membantu.</div>
          <button type="button" className="w-fit h-fit shrink-0 flex gap-[8px] py-[10px] px-[16px] justify-center items-center bg-primary rounded-[10px] text-left">
            <PlusIcon className="size-[16px] shrink-0 text-white" />
            <div className="text-[14px] text-white font-semibold whitespace-nowrap">Buat Tiket</div>
          </button>
        </div>
        {/* Empty – Pencarian */}
        <div className="flex-1 h-[380px] flex flex-col gap-[12px] p-[32px] justify-center items-center bg-surface outline outline-line outline-offset-[-0.5px] rounded-[16px]">
          <div className="size-[88px] shrink-0 flex justify-center items-center bg-line-2 rounded-full">
            <SearchXIcon className="size-[38px] shrink-0 text-ink-3" />
          </div>
          <div className="text-[17px] text-ink font-bold whitespace-nowrap">Tidak ditemukan</div>
          <div className="text-[13px] leading-[20px] w-[300px] text-ink-2 font-normal text-center">Tidak ada hasil untuk "vegetarian; C-2612/0099". Coba kata kunci lain atau hapus filter.</div>
          <button type="button" className="w-fit h-fit shrink-0 flex gap-[8px] py-[10px] px-[16px] justify-center items-center bg-surface outline outline-line outline-offset-[-0.5px] rounded-[10px] text-left">
            <XIcon className="size-[16px] shrink-0 text-ink" />
            <div className="text-[14px] text-ink font-semibold whitespace-nowrap">Hapus Filter</div>
          </button>
        </div>
        {/* Empty – Semua beres */}
        <div className="flex-1 h-[380px] flex flex-col gap-[12px] p-[32px] justify-center items-center bg-surface outline outline-line outline-offset-[-0.5px] rounded-[16px]">
          <div className="size-[88px] shrink-0 flex justify-center items-center bg-success-tint rounded-full">
            <PartyPopperIcon className="size-[38px] shrink-0 text-success-dark" />
          </div>
          <div className="text-[17px] text-ink font-bold whitespace-nowrap">Semua tugas beres!</div>
          <div className="text-[13px] leading-[20px] w-[300px] text-ink-2 font-normal text-center">Tidak ada kartu yang ditugaskan ke Anda hari ini.</div>
        </div>
      </div>
      {/* Row 2 */}
      <div className="w-full h-fit shrink-0 flex gap-[32px] items-start">
        {/* Loading – Skeleton Tabel */}
        <div className="flex-1 h-[380px] flex flex-col gap-[14px] p-[24px] items-start bg-surface outline outline-line outline-offset-[-0.5px] rounded-[16px]">
          <div className="w-full h-fit shrink-0 flex gap-[8px] items-start">
            <div className="w-[70px] shrink-0 h-[30px] flex items-start bg-line-2 rounded-[8px]" />
            <div className="w-[60px] shrink-0 h-[30px] flex items-start bg-line-2 rounded-[8px]" />
            <div className="w-[50px] shrink-0 h-[30px] flex items-start bg-line-2 rounded-[8px]" />
            <div className="w-[90px] shrink-0 h-[30px] flex items-start bg-line-2 rounded-[8px]" />
          </div>
          <div className="w-full h-fit shrink-0 flex gap-[12px] items-center">
            <div className="w-[90px] shrink-0 h-[12px] flex items-start bg-line-2 rounded-[6px]" />
            <div className="flex-1 h-[12px] flex items-start bg-line-2 rounded-[6px]" />
            <div className="w-[70px] shrink-0 h-[20px] flex items-start bg-line-2 rounded-full" />
          </div>
          <div className="w-full h-fit shrink-0 flex gap-[12px] items-center">
            <div className="w-[90px] shrink-0 h-[12px] flex items-start bg-line-2 rounded-[6px]" />
            <div className="flex-1 h-[12px] flex items-start bg-line-2 rounded-[6px]" />
            <div className="w-[70px] shrink-0 h-[20px] flex items-start bg-line-2 rounded-full" />
          </div>
          <div className="w-full h-fit shrink-0 flex gap-[12px] items-center">
            <div className="w-[90px] shrink-0 h-[12px] flex items-start bg-line-2 rounded-[6px]" />
            <div className="flex-1 h-[12px] flex items-start bg-line-2 rounded-[6px]" />
            <div className="w-[70px] shrink-0 h-[20px] flex items-start bg-line-2 rounded-full" />
          </div>
          <div className="w-full h-fit shrink-0 flex gap-[12px] items-center">
            <div className="w-[90px] shrink-0 h-[12px] flex items-start bg-line-2 rounded-[6px]" />
            <div className="flex-1 h-[12px] flex items-start bg-line-2 rounded-[6px]" />
            <div className="w-[70px] shrink-0 h-[20px] flex items-start bg-line-2 rounded-full" />
          </div>
          <div className="w-full h-fit shrink-0 flex gap-[12px] items-center">
            <div className="w-[90px] shrink-0 h-[12px] flex items-start bg-line-2 rounded-[6px]" />
            <div className="flex-1 h-[12px] flex items-start bg-line-2 rounded-[6px]" />
            <div className="w-[70px] shrink-0 h-[20px] flex items-start bg-line-2 rounded-full" />
          </div>
          <div className="w-full h-fit shrink-0 flex gap-[12px] items-center">
            <div className="w-[90px] shrink-0 h-[12px] flex items-start bg-line-2 rounded-[6px]" />
            <div className="flex-1 h-[12px] flex items-start bg-line-2 rounded-[6px]" />
            <div className="w-[70px] shrink-0 h-[20px] flex items-start bg-line-2 rounded-full" />
          </div>
          <div className="w-full h-fit shrink-0 flex gap-[8px] justify-center items-center">
            <LoaderCircleIcon className="size-[16px] shrink-0 text-primary" />
            <div className="text-[12px] text-ink-2 font-normal whitespace-nowrap">Memuat data…</div>
          </div>
        </div>
        {/* Error – Gagal memuat */}
        <div className="flex-1 h-[380px] flex flex-col gap-[12px] p-[32px] justify-center items-center bg-surface outline outline-line outline-offset-[-0.5px] rounded-[16px]">
          <div className="size-[88px] shrink-0 flex justify-center items-center bg-primary-tint rounded-full">
            <ServerCrashIcon className="size-[38px] shrink-0 text-danger-dark" />
          </div>
          <div className="text-[17px] text-ink font-bold whitespace-nowrap">Gagal memuat data</div>
          <div className="text-[13px] leading-[20px] w-[300px] text-ink-2 font-normal text-center">Terjadi kesalahan di server (500). Tim kami sudah diberi tahu.</div>
          <div className="w-fit h-fit shrink-0 flex gap-[8px] items-start">
            <button type="button" className="w-fit shrink-0 h-fit flex gap-[8px] py-[10px] px-[16px] justify-center items-center bg-primary rounded-[10px] text-left">
              <RefreshCwIcon className="size-[16px] shrink-0 text-white" />
              <div className="text-[14px] text-white font-semibold whitespace-nowrap">Coba Lagi</div>
            </button>
            <button type="button" className="w-fit shrink-0 h-fit flex gap-[8px] py-[10px] px-[16px] justify-center items-center bg-surface outline outline-line outline-offset-[-0.5px] rounded-[10px] text-left">
              <div className="text-[14px] text-ink font-semibold whitespace-nowrap">Laporkan</div>
            </button>
          </div>
        </div>
        {/* Error – Akses ditolak */}
        <div className="flex-1 h-[380px] flex flex-col gap-[12px] p-[32px] justify-center items-center bg-surface outline outline-line outline-offset-[-0.5px] rounded-[16px]">
          <div className="size-[88px] shrink-0 flex justify-center items-center bg-warning-tint rounded-full">
            <ShieldAlertIcon className="size-[38px] shrink-0 text-warning-dark" />
          </div>
          <div className="text-[17px] text-ink font-bold whitespace-nowrap">Akses ditolak (403)</div>
          <div className="text-[13px] leading-[20px] w-[300px] text-ink-2 font-normal text-center">Halaman ini hanya untuk Approver. Hubungi admin perusahaan Anda.</div>
          <button type="button" className="w-fit h-fit shrink-0 flex gap-[8px] py-[10px] px-[16px] justify-center items-center bg-surface outline outline-line outline-offset-[-0.5px] rounded-[10px] text-left">
            <HouseIcon className="size-[16px] shrink-0 text-ink" />
            <div className="text-[14px] text-ink font-semibold whitespace-nowrap">Kembali ke Beranda</div>
          </button>
        </div>
      </div>
      {/* Row 3 */}
      <div className="w-full h-fit shrink-0 flex gap-[32px] items-start">
        {/* Dialog Sesi Berakhir */}
        <div className="w-[420px] shrink-0 h-fit shadow-[0px_20px_50px_#11182733] flex flex-col gap-[20px] p-[24px] items-start bg-surface rounded-[16px]">
          <div className="w-full h-fit shrink-0 flex gap-[14px] items-start">
            <div className="size-[44px] shrink-0 flex justify-center items-center bg-info-tint rounded-full">
              <Clock3Icon className="size-[22px] shrink-0 text-info-dark" />
            </div>
            <div className="flex-1 h-fit flex flex-col gap-[6px] items-start">
              <div className="text-[17px] leading-[23px] w-full text-ink font-bold">Sesi Anda berakhir</div>
              <div className="text-[14px] leading-[21px] w-full text-ink-2 font-normal">Sesi login dicabut atau tidak dipakai lebih dari 90 hari. Silakan masuk lagi — draft tiket tetap tersimpan.</div>
            </div>
          </div>
          <div className="w-full h-fit shrink-0 flex gap-[10px] justify-end items-start">
            <button type="button" className="w-fit shrink-0 h-fit flex gap-[8px] py-[10px] px-[16px] justify-center items-center bg-primary rounded-[10px] text-left">
              <LogInIcon className="size-[16px] shrink-0 text-white" />
              <div className="text-[14px] text-white font-semibold whitespace-nowrap">Login Ulang</div>
            </button>
          </div>
        </div>
        {/* Dialog Perubahan Belum Disimpan */}
        <div className="w-[420px] shrink-0 h-fit shadow-[0px_20px_50px_#11182733] flex flex-col gap-[20px] p-[24px] items-start bg-surface rounded-[16px]">
          <div className="w-full h-fit shrink-0 flex gap-[14px] items-start">
            <div className="size-[44px] shrink-0 flex justify-center items-center bg-warning-tint rounded-full">
              <TriangleAlertIcon className="size-[22px] shrink-0 text-warning-dark" />
            </div>
            <div className="flex-1 h-fit flex flex-col gap-[6px] items-start">
              <div className="text-[17px] leading-[23px] w-full text-ink font-bold">Tinggalkan halaman?</div>
              <div className="text-[14px] leading-[21px] w-full text-ink-2 font-normal">Perubahan pada ruang lingkup belum disimpan dan akan hilang.</div>
            </div>
          </div>
          <div className="w-full h-fit shrink-0 flex gap-[10px] justify-end items-start">
            <button type="button" className="w-fit shrink-0 h-fit flex gap-[8px] py-[10px] px-[16px] justify-center items-center bg-surface outline outline-line outline-offset-[-0.5px] rounded-[10px] text-left">
              <div className="text-[14px] text-ink font-semibold whitespace-nowrap">Tetap di Sini</div>
            </button>
            <button type="button" className="w-fit shrink-0 h-fit flex gap-[8px] py-[10px] px-[16px] justify-center items-center bg-primary-tint rounded-[10px] text-left">
              <div className="text-[14px] text-danger-dark font-semibold whitespace-nowrap">Tinggalkan</div>
            </button>
          </div>
        </div>
        {/* 404 – Tidak ditemukan */}
        <div className="flex-1 h-[260px] flex flex-col gap-[12px] p-[32px] justify-center items-center bg-surface outline outline-line outline-offset-[-0.5px] rounded-[16px]">
          <div className="text-[44px] text-primary font-extrabold whitespace-nowrap">404</div>
          <div className="text-[16px] text-ink font-bold whitespace-nowrap">Halaman tidak ditemukan</div>
          <div className="text-[13px] leading-[20px] w-[280px] text-ink-2 font-normal text-center">Link mungkin sudah kedaluwarsa atau tiket telah dihapus.</div>
        </div>
      </div>
    </div>
  );
}
