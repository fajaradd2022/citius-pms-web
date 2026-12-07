import { BellIcon, CircleCheckIcon, CircleXIcon, ClipboardCheckIcon, InfoIcon, MessageSquareIcon, RocketIcon, SignatureIcon, TriangleAlertIcon, UserRoundIcon, UsersIcon, XIcon } from "lucide-react";

/**
 * P-02 · Toast, Notifikasi & Pesan WhatsApp
 * Sumber: design-mockup-dssp.pen › 05 Pop-up (node w7lgL), 1640x622 px.
 * Dihasilkan otomatis dari export pen.dev - bebas direfactor (pecah jadi komponen, sambungkan ke data/API).
 */
export default function P02ToastNotifikasiPesanWhatsApp() {
  return (
    <div className="w-[1640px] h-fit flex flex-col gap-[32px] p-[48px] items-start bg-canvas rounded-[24px] min-h-screen">
      {/* Section Head */}
      <div className="w-full h-fit shrink-0 flex flex-col gap-[6px] items-start">
        <div className="text-[28px] text-ink font-bold whitespace-nowrap">{"Toast, Notifikasi In-App & Pesan WhatsApp"}</div>
        <div className="text-[15px] leading-[23px] w-full text-ink-2 font-normal">Toast muncul kanan-atas (desktop) / atas layar (mobile), hilang otomatis 4 detik. WhatsApp hanya notifikasi + link (via WAHA).</div>
      </div>
      {/* Row Top */}
      <div className="w-full h-fit shrink-0 flex gap-[32px] items-start">
        {/* Toasts */}
        <div className="w-[400px] shrink-0 h-fit flex flex-col gap-[14px] items-start">
          <div className="text-[16px] text-ink font-bold whitespace-nowrap">Toast</div>
          <div className="w-[380px] h-fit shrink-0 shadow-[0px_8px_24px_#1118271F] flex gap-[12px] p-[16px] items-start bg-surface outline outline-line outline-offset-[-0.5px] rounded-[12px]">
            <CircleCheckIcon className="size-[20px] shrink-0 text-success" />
            <div className="flex-1 h-fit flex flex-col gap-[4px] items-start">
              <div className="text-[14px] leading-[19px] w-full text-ink font-semibold">Tiket C-2612/0031 berhasil dibuat</div>
              <div className="text-[13px] leading-[18px] w-full text-ink-2 font-normal">Tim Citius merespon maks. 1 jam kerja.</div>
            </div>
            <XIcon className="size-[16px] shrink-0 text-ink-3" />
          </div>
          <div className="w-[380px] h-fit shrink-0 shadow-[0px_8px_24px_#1118271F] flex gap-[12px] p-[16px] items-start bg-surface outline outline-line outline-offset-[-0.5px] rounded-[12px]">
            <CircleXIcon className="size-[20px] shrink-0 text-primary" />
            <div className="flex-1 h-fit flex flex-col gap-[4px] items-start">
              <div className="text-[14px] leading-[19px] w-full text-ink font-semibold">Gagal menyimpan</div>
              <div className="text-[13px] leading-[18px] w-full text-ink-2 font-normal">Koneksi terputus. Draft disimpan, coba lagi.</div>
            </div>
            <XIcon className="size-[16px] shrink-0 text-ink-3" />
          </div>
          <div className="w-[380px] h-fit shrink-0 shadow-[0px_8px_24px_#1118271F] flex gap-[12px] p-[16px] items-start bg-surface outline outline-line outline-offset-[-0.5px] rounded-[12px]">
            <TriangleAlertIcon className="size-[20px] shrink-0 text-warning" />
            <div className="flex-1 h-fit flex flex-col gap-[4px] items-start">
              <div className="text-[14px] leading-[19px] w-full text-ink font-semibold">Saldo kredit menipis</div>
              <div className="text-[13px] leading-[18px] w-full text-ink-2 font-normal">Sisa 4 md. Hubungi Citius untuk top-up.</div>
            </div>
            <XIcon className="size-[16px] shrink-0 text-ink-3" />
          </div>
          <div className="w-[380px] h-fit shrink-0 shadow-[0px_8px_24px_#1118271F] flex gap-[12px] p-[16px] items-start bg-surface outline outline-line outline-offset-[-0.5px] rounded-[12px]">
            <InfoIcon className="size-[20px] shrink-0 text-info" />
            <div className="flex-1 h-fit flex flex-col gap-[4px] items-start">
              <div className="text-[14px] leading-[19px] w-full text-ink font-semibold">Pencarian minimal 3 karakter</div>
            </div>
            <XIcon className="size-[16px] shrink-0 text-ink-3" />
          </div>
          <div className="w-[380px] h-fit shrink-0 shadow-[0px_8px_24px_#1118271F] flex gap-[12px] p-[16px] items-start bg-ink rounded-[12px]">
            <CircleCheckIcon className="size-[20px] shrink-0 text-success" />
            <div className="flex-1 h-fit flex flex-col gap-[4px] items-start">
              <div className="text-[14px] leading-[19px] w-full text-white font-semibold">3 tiket dihapus</div>
              <div className="text-[13px] text-[#FCA5A5] font-semibold whitespace-nowrap">Urungkan</div>
            </div>
            <XIcon className="size-[16px] shrink-0 text-ink-3" />
          </div>
        </div>
        {/* Bell Dropdown */}
        <div className="w-[420px] shrink-0 h-fit flex flex-col gap-[14px] items-start">
          <div className="text-[16px] text-ink font-bold whitespace-nowrap">Dropdown Notifikasi (desktop)</div>
          <div className="w-full h-fit shrink-0 flex justify-end items-start">
            <div className="size-[40px] shrink-0 flex justify-center items-center bg-surface outline outline-line outline-offset-[-0.5px] rounded-[10px] relative">
              <BellIcon className="size-[18px] shrink-0 relative z-0 text-ink" />
              <div className="w-fit h-fit absolute left-[24px] top-[-4px] flex py-[1px] px-[5px] items-start bg-primary rounded-full z-1">
                <div className="text-[10px] text-white font-bold whitespace-nowrap">3</div>
              </div>
            </div>
          </div>
          <div className="w-full h-fit shrink-0 shadow-[0px_12px_32px_#11182724] flex flex-col items-start bg-surface outline outline-line outline-offset-[-0.5px] rounded-[14px] overflow-hidden">
            <div className="w-[420px] h-[46.5px] shrink-0 flex py-[14px] px-[16px] justify-between items-center border-b border-line -mb-[0.5px]">
              <div className="text-[15px] text-ink font-bold whitespace-nowrap">Notifikasi</div>
              <div className="text-[12px] text-primary font-semibold whitespace-nowrap">Tandai semua dibaca</div>
            </div>
            <button type="button" className="w-[420px] h-[57.5px] shrink-0 flex gap-[12px] py-[12px] px-[16px] items-start bg-[#FFF7F7] border-b border-line-2 -mb-[0.5px] text-left">
              <div className="size-[32px] shrink-0 flex justify-center items-center bg-purple-tint rounded-[8px]">
                <SignatureIcon className="size-[16px] shrink-0 text-[#5B21B6]" />
              </div>
              <div className="flex-1 h-fit flex flex-col gap-[2px] items-start">
                <div className="text-[13px] text-ink font-semibold whitespace-nowrap">Ruang lingkup CR menunggu persetujuan</div>
                <div className="text-[12px] text-ink-2 font-normal whitespace-nowrap">C-2612/0014 · Ubah flow approval SLP</div>
              </div>
              <div className="w-fit shrink-0 h-fit flex flex-col gap-[6px] items-end">
                <div className="text-[11px] text-ink-3 font-normal whitespace-nowrap">5 mnt</div>
                <div className="size-[8px] shrink-0 bg-primary rounded-[50%]" />
              </div>
            </button>
            <button type="button" className="w-[420px] h-[57.5px] shrink-0 flex gap-[12px] py-[12px] px-[16px] items-start bg-[#FFF7F7] border-b border-line-2 -mb-[0.5px] text-left">
              <div className="size-[32px] shrink-0 flex justify-center items-center bg-warning-tint rounded-[8px]">
                <ClipboardCheckIcon className="size-[16px] shrink-0 text-warning-dark" />
              </div>
              <div className="flex-1 h-fit flex flex-col gap-[2px] items-start">
                <div className="text-[13px] text-ink font-semibold whitespace-nowrap">Siap dicek (UAT)</div>
                <div className="text-[12px] text-ink-2 font-normal whitespace-nowrap">C-2612/0011 · HR Export</div>
              </div>
              <div className="w-fit shrink-0 h-fit flex flex-col gap-[6px] items-end">
                <div className="text-[11px] text-ink-3 font-normal whitespace-nowrap">1 jam</div>
                <div className="size-[8px] shrink-0 bg-primary rounded-[50%]" />
              </div>
            </button>
            <button type="button" className="w-[420px] h-[57.5px] shrink-0 flex gap-[12px] py-[12px] px-[16px] items-start bg-[#FFF7F7] border-b border-line-2 -mb-[0.5px] text-left">
              <div className="size-[32px] shrink-0 flex justify-center items-center bg-info-tint rounded-[8px]">
                <MessageSquareIcon className="size-[16px] shrink-0 text-info-dark" />
              </div>
              <div className="flex-1 h-fit flex flex-col gap-[2px] items-start">
                <div className="text-[13px] text-ink font-semibold whitespace-nowrap">Balasan baru</div>
                <div className="text-[12px] text-ink-2 font-normal whitespace-nowrap">C-2612/0014 · Reza (Tim Citius)</div>
              </div>
              <div className="w-fit shrink-0 h-fit flex flex-col gap-[6px] items-end">
                <div className="text-[11px] text-ink-3 font-normal whitespace-nowrap">2 jam</div>
                <div className="size-[8px] shrink-0 bg-primary rounded-[50%]" />
              </div>
            </button>
            <button type="button" className="w-[420px] h-[57.5px] shrink-0 flex gap-[12px] py-[12px] px-[16px] items-start bg-surface border-b border-line-2 -mb-[0.5px] text-left">
              <div className="size-[32px] shrink-0 flex justify-center items-center bg-success-tint rounded-[8px]">
                <RocketIcon className="size-[16px] shrink-0 text-success-dark" />
              </div>
              <div className="flex-1 h-fit flex flex-col gap-[2px] items-start">
                <div className="text-[13px] text-ink font-semibold whitespace-nowrap">Rilis Baseline v1.2 live</div>
                <div className="text-[12px] text-ink-2 font-normal whitespace-nowrap">3 tiket selesai</div>
              </div>
              <div className="w-fit shrink-0 h-fit flex flex-col gap-[6px] items-end">
                <div className="text-[11px] text-ink-3 font-normal whitespace-nowrap">Kemarin</div>
              </div>
            </button>
            <div className="w-full h-fit shrink-0 flex p-[12px] justify-center items-start">
              <div className="text-[13px] text-primary font-semibold whitespace-nowrap">Lihat semua notifikasi</div>
            </div>
          </div>
        </div>
        {/* WA Previews */}
        <div className="flex-1 h-fit flex flex-col gap-[14px] items-start">
          <div className="text-[16px] text-ink font-bold whitespace-nowrap">Template Pesan WhatsApp (WAHA)</div>
          <div className="w-full h-fit shrink-0 flex gap-[14px] items-start">
            <div className="flex-1 h-fit flex flex-col items-start outline outline-line outline-offset-[-0.5px] rounded-[14px] overflow-hidden">
              <div className="w-full h-fit shrink-0 flex gap-[10px] py-[10px] px-[14px] items-center bg-[#075E54]">
                <div className="size-[30px] shrink-0 flex justify-center items-center bg-[#25D366] rounded-full">
                  <UsersIcon className="size-[15px] shrink-0 text-white" />
                </div>
                <div className="w-fit shrink-0 h-fit flex flex-col gap-[1px] items-start">
                  <div className="text-[13px] text-white font-semibold whitespace-nowrap">Citius – DSSP Support</div>
                  <div className="text-[10px] text-[#CDE9E4] font-normal whitespace-nowrap">Grup · Tim Citius</div>
                </div>
              </div>
              <div className="w-full h-fit shrink-0 flex p-[12px] items-start bg-[#ECE5DD]">
                <div className="flex-1 h-fit flex flex-col gap-[4px] py-[8px] px-[10px] items-start bg-surface rounded-[8px]">
                  <div className="text-[11px] text-[#075E54] font-bold whitespace-nowrap">Citius PMS</div>
                  <div className="text-[12px] leading-[17px] w-full text-ink font-bold">Tiket Baru · C-2612/0031</div>
                  <div className="text-[12px] leading-[17px] w-full text-ink font-normal">Canteen – Tambah menu vegetarian di master</div>
                  <div className="text-[12px] leading-[17px] w-full text-ink font-normal">Pelapor: Rina (PT DSSP) · CR · Normal</div>
                  <div className="text-[12px] text-[#027EB5] font-normal whitespace-nowrap">pms.citius.id/t/C-2612-0031</div>
                  <div className="w-full h-fit shrink-0 flex justify-end items-start">
                    <div className="text-[10px] text-ink-3 font-normal whitespace-nowrap">09:41 ✓✓</div>
                  </div>
                </div>
              </div>
            </div>
            <div className="flex-1 h-fit flex flex-col items-start outline outline-line outline-offset-[-0.5px] rounded-[14px] overflow-hidden">
              <div className="w-full h-fit shrink-0 flex gap-[10px] py-[10px] px-[14px] items-center bg-[#075E54]">
                <div className="size-[30px] shrink-0 flex justify-center items-center bg-[#25D366] rounded-full">
                  <UserRoundIcon className="size-[15px] shrink-0 text-white" />
                </div>
                <div className="w-fit shrink-0 h-fit flex flex-col gap-[1px] items-start">
                  <div className="text-[13px] text-white font-semibold whitespace-nowrap">Budi Santoso</div>
                  <div className="text-[10px] text-[#CDE9E4] font-normal whitespace-nowrap">Japri · Approver</div>
                </div>
              </div>
              <div className="w-full h-fit shrink-0 flex p-[12px] items-start bg-[#ECE5DD]">
                <div className="flex-1 h-fit flex flex-col gap-[4px] py-[8px] px-[10px] items-start bg-surface rounded-[8px]">
                  <div className="text-[11px] text-[#075E54] font-bold whitespace-nowrap">Citius PMS</div>
                  <div className="text-[12px] leading-[17px] w-full text-ink font-bold">Ruang lingkup CR menunggu persetujuan Anda</div>
                  <div className="text-[12px] leading-[17px] w-full text-ink font-normal">C-2612/0014 – Ubah flow approval SLP (v1)</div>
                  <div className="text-[12px] leading-[17px] w-full text-ink font-normal">Mohon tinjau & setujui di diskusi tiket:</div>
                  <div className="text-[12px] text-[#027EB5] font-normal whitespace-nowrap">pms.citius.id/t/C-2612-0014</div>
                  <div className="w-full h-fit shrink-0 flex justify-end items-start">
                    <div className="text-[10px] text-ink-3 font-normal whitespace-nowrap">09:41 ✓✓</div>
                  </div>
                </div>
              </div>
            </div>
            <div className="flex-1 h-fit flex flex-col items-start outline outline-line outline-offset-[-0.5px] rounded-[14px] overflow-hidden">
              <div className="w-full h-fit shrink-0 flex gap-[10px] py-[10px] px-[14px] items-center bg-[#075E54]">
                <div className="size-[30px] shrink-0 flex justify-center items-center bg-[#25D366] rounded-full">
                  <UserRoundIcon className="size-[15px] shrink-0 text-white" />
                </div>
                <div className="w-fit shrink-0 h-fit flex flex-col gap-[1px] items-start">
                  <div className="text-[13px] text-white font-semibold whitespace-nowrap">Dimas Mahendra</div>
                  <div className="text-[10px] text-[#CDE9E4] font-normal whitespace-nowrap">Japri · Developer</div>
                </div>
              </div>
              <div className="w-full h-fit shrink-0 flex p-[12px] items-start bg-[#ECE5DD]">
                <div className="flex-1 h-fit flex flex-col gap-[4px] py-[8px] px-[10px] items-start bg-surface rounded-[8px]">
                  <div className="text-[11px] text-[#075E54] font-bold whitespace-nowrap">Citius PMS</div>
                  <div className="text-[12px] leading-[17px] w-full text-ink font-bold">Tugas baru untuk Anda</div>
                  <div className="text-[12px] leading-[17px] w-full text-ink font-normal">C-2612/0014 · SLP – Ubah flow approval</div>
                  <div className="text-[12px] leading-[17px] w-full text-ink font-normal">Tenggat: 05 Des 2026 · Prioritas Tinggi</div>
                  <div className="text-[12px] text-[#027EB5] font-normal whitespace-nowrap">pms.citius.id/board?card=8841</div>
                  <div className="w-full h-fit shrink-0 flex justify-end items-start">
                    <div className="text-[10px] text-ink-3 font-normal whitespace-nowrap">09:41 ✓✓</div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
