// Dihasilkan otomatis oleh skrip konversi - daftar semua layar mockup.
export type ScreenGroup = "cd" | "td" | "cm" | "tm" | "sa" | "pp";

export type ScreenInfo = {
  code: string;
  title: string;
  group: ScreenGroup;
  href: string;
  kind: "desktop" | "mobile";
  width: number;
  height: number;
  file: string;
};

export const GROUP_LABEL: Record<ScreenGroup, string> = {
  "cd": "Desktop · Customer",
  "td": "Desktop · Tim",
  "cm": "Mobile · Customer",
  "tm": "Mobile · Tim",
  "sa": "Mobile · Super Admin",
  "pp": "Pop-up & State"
};

export const SCREENS: ScreenInfo[] = [
  {
    "code": "C-D01",
    "title": "Beranda Customer",
    "group": "cd",
    "href": "/c-d01",
    "kind": "desktop",
    "width": 1440,
    "height": 1066,
    "file": "src/screens/customer-desktop/CD01BerandaCustomer.tsx"
  },
  {
    "code": "C-D02",
    "title": "Buat Tiket (Chat + Kartu Ringkasan)",
    "group": "cd",
    "href": "/c-d02",
    "kind": "desktop",
    "width": 1440,
    "height": 1187,
    "file": "src/screens/customer-desktop/CD02BuatTiketChatKartuRingkasan.tsx"
  },
  {
    "code": "C-D03",
    "title": "Daftar Tiket (Tabel Standar)",
    "group": "cd",
    "href": "/c-d03",
    "kind": "desktop",
    "width": 1680,
    "height": 1006,
    "file": "src/screens/customer-desktop/CD03DaftarTiketTabelStandar.tsx"
  },
  {
    "code": "C-D04",
    "title": "Detail Tiket Customer",
    "group": "cd",
    "href": "/c-d04",
    "kind": "desktop",
    "width": 1440,
    "height": 1455,
    "file": "src/screens/customer-desktop/CD04DetailTiketCustomer.tsx"
  },
  {
    "code": "C-D05",
    "title": "MoU – Tinjau & Tanda Tangan",
    "group": "cd",
    "href": "/c-d05",
    "kind": "desktop",
    "width": 1440,
    "height": 1115,
    "file": "src/screens/customer-desktop/CD05MoUTinjauTandaTangan.tsx"
  },
  {
    "code": "C-D06",
    "title": "UAT – Cek Hasil",
    "group": "cd",
    "href": "/c-d06",
    "kind": "desktop",
    "width": 1440,
    "height": 1103,
    "file": "src/screens/customer-desktop/CD06UATCekHasil.tsx"
  },
  {
    "code": "C-D07",
    "title": "Riwayat Rilis",
    "group": "cd",
    "href": "/c-d07",
    "kind": "desktop",
    "width": 1440,
    "height": 787,
    "file": "src/screens/customer-desktop/CD07RiwayatRilis.tsx"
  },
  {
    "code": "C-D08",
    "title": "Daftar MoU",
    "group": "cd",
    "href": "/c-d08",
    "kind": "desktop",
    "width": 1440,
    "height": 582,
    "file": "src/screens/customer-desktop/CD08DaftarMoU.tsx"
  },
  {
    "code": "C-D09",
    "title": "Laporan Bulanan (Approver)",
    "group": "cd",
    "href": "/c-d09",
    "kind": "desktop",
    "width": 1440,
    "height": 943,
    "file": "src/screens/customer-desktop/CD09LaporanBulananApprover.tsx"
  },
  {
    "code": "C-D10",
    "title": "Import Tiket – Pratinjau & Validasi",
    "group": "cd",
    "href": "/c-d10",
    "kind": "desktop",
    "width": 1680,
    "height": 982,
    "file": "src/screens/customer-desktop/CD10ImportTiketPratinjauValidasi.tsx"
  },
  {
    "code": "C-D11",
    "title": "Akun & Bahasa",
    "group": "cd",
    "href": "/c-d11",
    "kind": "desktop",
    "width": 1440,
    "height": 649,
    "file": "src/screens/customer-desktop/CD11AkunBahasa.tsx"
  },
  {
    "code": "C-D00",
    "title": "Login (Desktop)",
    "group": "cd",
    "href": "/c-d00",
    "kind": "desktop",
    "width": 1440,
    "height": 900,
    "file": "src/screens/customer-desktop/CD00LoginDesktop.tsx"
  },
  {
    "code": "C-D12",
    "title": "Daftar UAT",
    "group": "cd",
    "href": "/c-d12",
    "kind": "desktop",
    "width": 1440,
    "height": 823,
    "file": "src/screens/customer-desktop/CD12DaftarUAT.tsx"
  },
  {
    "code": "T-D01",
    "title": "Dashboard Tim",
    "group": "td",
    "href": "/t-d01",
    "kind": "desktop",
    "width": 1440,
    "height": 992,
    "file": "src/screens/tim-desktop/TD01DashboardTim.tsx"
  },
  {
    "code": "T-D02",
    "title": "Inbox Tiket (15 kolom + aksi massal)",
    "group": "td",
    "href": "/t-d02",
    "kind": "desktop",
    "width": 2720,
    "height": 939,
    "file": "src/screens/tim-desktop/TD02InboxTiket15KolomAksiMassal.tsx"
  },
  {
    "code": "T-D03",
    "title": "Detail Tiket Tim (panel aksi)",
    "group": "td",
    "href": "/t-d03",
    "kind": "desktop",
    "width": 1440,
    "height": 1150,
    "file": "src/screens/tim-desktop/TD03DetailTiketTimPanelAksi.tsx"
  },
  {
    "code": "T-D04",
    "title": "Board Kanban",
    "group": "td",
    "href": "/t-d04",
    "kind": "desktop",
    "width": 1920,
    "height": 854,
    "file": "src/screens/tim-desktop/TD04BoardKanban.tsx"
  },
  {
    "code": "T-D05",
    "title": "Detail Kartu (modal di atas Board)",
    "group": "td",
    "href": "/t-d05",
    "kind": "desktop",
    "width": 1920,
    "height": 1080,
    "file": "src/screens/tim-desktop/TD05DetailKartuModalDiAtasBoard.tsx"
  },
  {
    "code": "T-D06",
    "title": "Tugas Saya",
    "group": "td",
    "href": "/t-d06",
    "kind": "desktop",
    "width": 1440,
    "height": 770,
    "file": "src/screens/tim-desktop/TD06TugasSaya.tsx"
  },
  {
    "code": "T-D08",
    "title": "Kredit Mandays (Ledger)",
    "group": "td",
    "href": "/t-d08",
    "kind": "desktop",
    "width": 1440,
    "height": 936,
    "file": "src/screens/tim-desktop/TD08KreditMandaysLedger.tsx"
  },
  {
    "code": "T-D07",
    "title": "Editor MoU (multi-CR)",
    "group": "td",
    "href": "/t-d07",
    "kind": "desktop",
    "width": 1440,
    "height": 748,
    "file": "src/screens/tim-desktop/TD07EditorMoUMultiCR.tsx"
  },
  {
    "code": "T-D09",
    "title": "Buat Release (multi-tiket)",
    "group": "td",
    "href": "/t-d09",
    "kind": "desktop",
    "width": 1440,
    "height": 997,
    "file": "src/screens/tim-desktop/TD09BuatReleaseMultiTiket.tsx"
  },
  {
    "code": "T-D10",
    "title": "Master Data – User & Modul",
    "group": "td",
    "href": "/t-d10",
    "kind": "desktop",
    "width": 1440,
    "height": 774,
    "file": "src/screens/tim-desktop/TD10MasterDataUserModul.tsx"
  },
  {
    "code": "T-D10b",
    "title": "Master Data – Modul & Kata Kunci",
    "group": "td",
    "href": "/t-d10b",
    "kind": "desktop",
    "width": 1440,
    "height": 960,
    "file": "src/screens/tim-desktop/TD10bMasterDataModulKataKunci.tsx"
  },
  {
    "code": "T-D10c",
    "title": "Master Data – Template WA & Status WAHA",
    "group": "td",
    "href": "/t-d10c",
    "kind": "desktop",
    "width": 1840,
    "height": 618,
    "file": "src/screens/tim-desktop/TD10cMasterDataTemplateWAStatusWAHA.tsx"
  },
  {
    "code": "T-D11",
    "title": "Pengaturan (Super Admin)",
    "group": "td",
    "href": "/t-d11",
    "kind": "desktop",
    "width": 1440,
    "height": 1021,
    "file": "src/screens/tim-desktop/TD11PengaturanSuperAdmin.tsx"
  },
  {
    "code": "T-D11b",
    "title": "Pengaturan – Jam Kerja",
    "group": "td",
    "href": "/t-d11b",
    "kind": "desktop",
    "width": 1440,
    "height": 1342,
    "file": "src/screens/tim-desktop/TD11bPengaturanJamKerja.tsx"
  },
  {
    "code": "T-D11c",
    "title": "Pengaturan – MoU",
    "group": "td",
    "href": "/t-d11c",
    "kind": "desktop",
    "width": 1440,
    "height": 1050,
    "file": "src/screens/tim-desktop/TD11cPengaturanMoU.tsx"
  },
  {
    "code": "T-D11d",
    "title": "Pengaturan – Kredit",
    "group": "td",
    "href": "/t-d11d",
    "kind": "desktop",
    "width": 1440,
    "height": 990,
    "file": "src/screens/tim-desktop/TD11dPengaturanKredit.tsx"
  },
  {
    "code": "T-D11e",
    "title": "Pengaturan – Tiket",
    "group": "td",
    "href": "/t-d11e",
    "kind": "desktop",
    "width": 1440,
    "height": 1030,
    "file": "src/screens/tim-desktop/TD11ePengaturanTiket.tsx"
  },
  {
    "code": "T-D11f",
    "title": "Pengaturan – WhatsApp",
    "group": "td",
    "href": "/t-d11f",
    "kind": "desktop",
    "width": 1440,
    "height": 988,
    "file": "src/screens/tim-desktop/TD11fPengaturanWhatsApp.tsx"
  },
  {
    "code": "T-D11g",
    "title": "Pengaturan – Umum",
    "group": "td",
    "href": "/t-d11g",
    "kind": "desktop",
    "width": 1440,
    "height": 986,
    "file": "src/screens/tim-desktop/TD11gPengaturanUmum.tsx"
  },
  {
    "code": "T-D11h",
    "title": "Pengaturan – AI (opsional)",
    "group": "td",
    "href": "/t-d11h",
    "kind": "desktop",
    "width": 1440,
    "height": 907,
    "file": "src/screens/tim-desktop/TD11hPengaturanAIOpsional.tsx"
  },
  {
    "code": "T-D11i",
    "title": "Pengaturan – API",
    "group": "td",
    "href": "/t-d11i",
    "kind": "desktop",
    "width": 1440,
    "height": 990,
    "file": "src/screens/tim-desktop/TD11iPengaturanAPI.tsx"
  },
  {
    "code": "T-D07a",
    "title": "Daftar MoU (Tim)",
    "group": "td",
    "href": "/t-d07a",
    "kind": "desktop",
    "width": 1680,
    "height": 789,
    "file": "src/screens/tim-desktop/TD07aDaftarMoUTim.tsx"
  },
  {
    "code": "T-D09a",
    "title": "Daftar Release (Tim)",
    "group": "td",
    "href": "/t-d09a",
    "kind": "desktop",
    "width": 1440,
    "height": 729,
    "file": "src/screens/tim-desktop/TD09aDaftarReleaseTim.tsx"
  },
  {
    "code": "T-D12",
    "title": "Laporan Tim (SLA & Respon)",
    "group": "td",
    "href": "/t-d12",
    "kind": "desktop",
    "width": 1440,
    "height": 927,
    "file": "src/screens/tim-desktop/TD12LaporanTimSLARespon.tsx"
  },
  {
    "code": "T-D13",
    "title": "Akun Tim (Desktop)",
    "group": "td",
    "href": "/t-d13",
    "kind": "desktop",
    "width": 1440,
    "height": 759,
    "file": "src/screens/tim-desktop/TD13AkunTimDesktop.tsx"
  },
  {
    "code": "T-D10d",
    "title": "Master Data – Role & Hak Akses",
    "group": "td",
    "href": "/t-d10d",
    "kind": "desktop",
    "width": 1680,
    "height": 1355,
    "file": "src/screens/tim-desktop/TD10dMasterDataRoleHakAkses.tsx"
  },
  {
    "code": "T-D14",
    "title": "Audit Log (Super Admin)",
    "group": "td",
    "href": "/t-d14",
    "kind": "desktop",
    "width": 1440,
    "height": 828,
    "file": "src/screens/tim-desktop/TD14AuditLogSuperAdmin.tsx"
  },
  {
    "code": "C-M01",
    "title": "Login",
    "group": "cm",
    "href": "/c-m01",
    "kind": "mobile",
    "width": 390,
    "height": 844,
    "file": "src/screens/customer-mobile/CM01Login.tsx"
  },
  {
    "code": "C-M03",
    "title": "Buat Tiket – Chat",
    "group": "cm",
    "href": "/c-m03",
    "kind": "mobile",
    "width": 390,
    "height": 844,
    "file": "src/screens/customer-mobile/CM03BuatTiketChat.tsx"
  },
  {
    "code": "C-M04",
    "title": "Buat Tiket – Kartu Ringkasan",
    "group": "cm",
    "href": "/c-m04",
    "kind": "mobile",
    "width": 390,
    "height": 791,
    "file": "src/screens/customer-mobile/CM04BuatTiketKartuRingkasan.tsx"
  },
  {
    "code": "C-M05",
    "title": "Tiket Berhasil Dibuat",
    "group": "cm",
    "href": "/c-m05",
    "kind": "mobile",
    "width": 390,
    "height": 844,
    "file": "src/screens/customer-mobile/CM05TiketBerhasilDibuat.tsx"
  },
  {
    "code": "C-M06",
    "title": "Daftar Tiket (kartu)",
    "group": "cm",
    "href": "/c-m06",
    "kind": "mobile",
    "width": 390,
    "height": 709,
    "file": "src/screens/customer-mobile/CM06DaftarTiketKartu.tsx"
  },
  {
    "code": "C-M07",
    "title": "Detail Tiket",
    "group": "cm",
    "href": "/c-m07",
    "kind": "mobile",
    "width": 390,
    "height": 866,
    "file": "src/screens/customer-mobile/CM07DetailTiket.tsx"
  },
  {
    "code": "C-M08",
    "title": "MoU – Tinjau & Setujui",
    "group": "cm",
    "href": "/c-m08",
    "kind": "mobile",
    "width": 390,
    "height": 837,
    "file": "src/screens/customer-mobile/CM08MoUTinjauSetujui.tsx"
  },
  {
    "code": "C-M09",
    "title": "UAT – Cek Hasil",
    "group": "cm",
    "href": "/c-m09",
    "kind": "mobile",
    "width": 390,
    "height": 776,
    "file": "src/screens/customer-mobile/CM09UATCekHasil.tsx"
  },
  {
    "code": "C-M10",
    "title": "Akun",
    "group": "cm",
    "href": "/c-m10",
    "kind": "mobile",
    "width": 390,
    "height": 812,
    "file": "src/screens/customer-mobile/CM10Akun.tsx"
  },
  {
    "code": "C-M11",
    "title": "Notifikasi In-App",
    "group": "cm",
    "href": "/c-m11",
    "kind": "mobile",
    "width": 390,
    "height": 804,
    "file": "src/screens/customer-mobile/CM11NotifikasiInApp.tsx"
  },
  {
    "code": "C-M12",
    "title": "Tawaran Install App (dari link WA)",
    "group": "cm",
    "href": "/c-m12",
    "kind": "mobile",
    "width": 390,
    "height": 844,
    "file": "src/screens/customer-mobile/CM12TawaranInstallAppDariLinkWA.tsx"
  },
  {
    "code": "C-M13",
    "title": "Tidak Ada Koneksi",
    "group": "cm",
    "href": "/c-m13",
    "kind": "mobile",
    "width": 390,
    "height": 844,
    "file": "src/screens/customer-mobile/CM13TidakAdaKoneksi.tsx"
  },
  {
    "code": "C-M14",
    "title": "Daftar MoU",
    "group": "cm",
    "href": "/c-m14",
    "kind": "mobile",
    "width": 390,
    "height": 844,
    "file": "src/screens/customer-mobile/CM14DaftarMoU.tsx"
  },
  {
    "code": "C-M15",
    "title": "Daftar UAT",
    "group": "cm",
    "href": "/c-m15",
    "kind": "mobile",
    "width": 390,
    "height": 844,
    "file": "src/screens/customer-mobile/CM15DaftarUAT.tsx"
  },
  {
    "code": "C-M16",
    "title": "Riwayat Rilis",
    "group": "cm",
    "href": "/c-m16",
    "kind": "mobile",
    "width": 390,
    "height": 844,
    "file": "src/screens/customer-mobile/CM16RiwayatRilis.tsx"
  },
  {
    "code": "C-M17",
    "title": "Laporan Bulanan (Approver)",
    "group": "cm",
    "href": "/c-m17",
    "kind": "mobile",
    "width": 390,
    "height": 692,
    "file": "src/screens/customer-mobile/CM17LaporanBulananApprover.tsx"
  },
  {
    "code": "C-M00",
    "title": "Menu ⋮ (Customer)",
    "group": "cm",
    "href": "/c-m00",
    "kind": "mobile",
    "width": 390,
    "height": 913,
    "file": "src/screens/customer-mobile/CM00MenuCustomer.tsx"
  },
  {
    "code": "C-M18",
    "title": "Import Tiket – Pratinjau",
    "group": "cm",
    "href": "/c-m18",
    "kind": "mobile",
    "width": 390,
    "height": 844,
    "file": "src/screens/customer-mobile/CM18ImportTiketPratinjau.tsx"
  },
  {
    "code": "C-M02",
    "title": "Beranda v2 (ref)",
    "group": "cm",
    "href": "/c-m02",
    "kind": "mobile",
    "width": 390,
    "height": 1404,
    "file": "src/screens/customer-mobile/CM02BerandaV2Ref.tsx"
  },
  {
    "code": "T-M01",
    "title": "Tugas Saya (Developer)",
    "group": "tm",
    "href": "/t-m01",
    "kind": "mobile",
    "width": 390,
    "height": 898,
    "file": "src/screens/tim-mobile/TM01TugasSayaDeveloper.tsx"
  },
  {
    "code": "T-M02",
    "title": "Inbox Tiket (kartu)",
    "group": "tm",
    "href": "/t-m02",
    "kind": "mobile",
    "width": 390,
    "height": 777,
    "file": "src/screens/tim-mobile/TM02InboxTiketKartu.tsx"
  },
  {
    "code": "T-M03",
    "title": "Board (geser per kolom)",
    "group": "tm",
    "href": "/t-m03",
    "kind": "mobile",
    "width": 390,
    "height": 844,
    "file": "src/screens/tim-mobile/TM03BoardGeserPerKolom.tsx"
  },
  {
    "code": "T-M04",
    "title": "Board – Sheet Pindah ke…",
    "group": "tm",
    "href": "/t-m04",
    "kind": "mobile",
    "width": 390,
    "height": 844,
    "file": "src/screens/tim-mobile/TM04BoardSheetPindahKe.tsx"
  },
  {
    "code": "T-M05",
    "title": "Detail Kartu",
    "group": "tm",
    "href": "/t-m05",
    "kind": "mobile",
    "width": 390,
    "height": 844,
    "file": "src/screens/tim-mobile/TM05DetailKartu.tsx"
  },
  {
    "code": "T-M06",
    "title": "Detail Tiket – Triage",
    "group": "tm",
    "href": "/t-m06",
    "kind": "mobile",
    "width": 390,
    "height": 844,
    "file": "src/screens/tim-mobile/TM06DetailTiketTriage.tsx"
  },
  {
    "code": "T-M07",
    "title": "Akun Tim",
    "group": "tm",
    "href": "/t-m07",
    "kind": "mobile",
    "width": 390,
    "height": 775,
    "file": "src/screens/tim-mobile/TM07AkunTim.tsx"
  },
  {
    "code": "T-M09",
    "title": "Daftar MoU (Tim)",
    "group": "tm",
    "href": "/t-m09",
    "kind": "mobile",
    "width": 390,
    "height": 844,
    "file": "src/screens/tim-mobile/TM09DaftarMoUTim.tsx"
  },
  {
    "code": "T-M10",
    "title": "Kredit Mandays",
    "group": "tm",
    "href": "/t-m10",
    "kind": "mobile",
    "width": 390,
    "height": 844,
    "file": "src/screens/tim-mobile/TM10KreditMandays.tsx"
  },
  {
    "code": "T-M11",
    "title": "Daftar Release",
    "group": "tm",
    "href": "/t-m11",
    "kind": "mobile",
    "width": 390,
    "height": 844,
    "file": "src/screens/tim-mobile/TM11DaftarRelease.tsx"
  },
  {
    "code": "T-M12",
    "title": "Buat Release (pilih tiket)",
    "group": "tm",
    "href": "/t-m12",
    "kind": "mobile",
    "width": 390,
    "height": 844,
    "file": "src/screens/tim-mobile/TM12BuatReleasePilihTiket.tsx"
  },
  {
    "code": "T-M13",
    "title": "Laporan Tim (SLA)",
    "group": "tm",
    "href": "/t-m13",
    "kind": "mobile",
    "width": 390,
    "height": 844,
    "file": "src/screens/tim-mobile/TM13LaporanTimSLA.tsx"
  },
  {
    "code": "T-M15",
    "title": "Detail MoU (isi mandays)",
    "group": "tm",
    "href": "/t-m15",
    "kind": "mobile",
    "width": 390,
    "height": 844,
    "file": "src/screens/tim-mobile/TM15DetailMoUIsiMandays.tsx"
  },
  {
    "code": "T-M08",
    "title": "Menu ⋮ (Tim Citius)",
    "group": "tm",
    "href": "/t-m08",
    "kind": "mobile",
    "width": 390,
    "height": 898,
    "file": "src/screens/tim-mobile/TM08MenuTimCitius.tsx"
  },
  {
    "code": "T-M16",
    "title": "Notifikasi (Tim)",
    "group": "tm",
    "href": "/t-m16",
    "kind": "mobile",
    "width": 390,
    "height": 804,
    "file": "src/screens/tim-mobile/TM16NotifikasiTim.tsx"
  },
  {
    "code": "T-M14",
    "title": "Dashboard Tim v2 (ref)",
    "group": "tm",
    "href": "/t-m14",
    "kind": "mobile",
    "width": 390,
    "height": 1128,
    "file": "src/screens/tim-mobile/TM14DashboardTimV2Ref.tsx"
  },
  {
    "code": "T-M17",
    "title": "Detail Tiket (diskusi & progres)",
    "group": "tm",
    "href": "/t-m17",
    "kind": "mobile",
    "width": 390,
    "height": 1098,
    "file": "src/screens/tim-mobile/TM17DetailTiketDiskusiProgres.tsx"
  },
  {
    "code": "T-M17b",
    "title": "Detail Tiket – Sheet Tindakan L1",
    "group": "tm",
    "href": "/t-m17b",
    "kind": "mobile",
    "width": 390,
    "height": 1098,
    "file": "src/screens/tim-mobile/TM17bDetailTiketSheetTindakanL1.tsx"
  },
  {
    "code": "SA-M02",
    "title": "Master User",
    "group": "sa",
    "href": "/sa-m02",
    "kind": "mobile",
    "width": 390,
    "height": 844,
    "file": "src/screens/superadmin-mobile/SAM02MasterUser.tsx"
  },
  {
    "code": "SA-M03",
    "title": "Edit User",
    "group": "sa",
    "href": "/sa-m03",
    "kind": "mobile",
    "width": 390,
    "height": 844,
    "file": "src/screens/superadmin-mobile/SAM03EditUser.tsx"
  },
  {
    "code": "SA-M04",
    "title": "Modul & Kata Kunci",
    "group": "sa",
    "href": "/sa-m04",
    "kind": "mobile",
    "width": 390,
    "height": 844,
    "file": "src/screens/superadmin-mobile/SAM04ModulKataKunci.tsx"
  },
  {
    "code": "SA-M05",
    "title": "Template WA & Status WAHA",
    "group": "sa",
    "href": "/sa-m05",
    "kind": "mobile",
    "width": 390,
    "height": 844,
    "file": "src/screens/superadmin-mobile/SAM05TemplateWAStatusWAHA.tsx"
  },
  {
    "code": "SA-M06",
    "title": "Pengaturan (daftar tab)",
    "group": "sa",
    "href": "/sa-m06",
    "kind": "mobile",
    "width": 390,
    "height": 844,
    "file": "src/screens/superadmin-mobile/SAM06PengaturanDaftarTab.tsx"
  },
  {
    "code": "SA-M16",
    "title": "Audit Log",
    "group": "sa",
    "href": "/sa-m16",
    "kind": "mobile",
    "width": 390,
    "height": 844,
    "file": "src/screens/superadmin-mobile/SAM16AuditLog.tsx"
  },
  {
    "code": "SA-M07",
    "title": "Pengaturan – SLA",
    "group": "sa",
    "href": "/sa-m07",
    "kind": "mobile",
    "width": 390,
    "height": 1155,
    "file": "src/screens/superadmin-mobile/SAM07PengaturanSLA.tsx"
  },
  {
    "code": "SA-M08",
    "title": "Pengaturan – Jam Kerja",
    "group": "sa",
    "href": "/sa-m08",
    "kind": "mobile",
    "width": 390,
    "height": 844,
    "file": "src/screens/superadmin-mobile/SAM08PengaturanJamKerja.tsx"
  },
  {
    "code": "SA-M09",
    "title": "Pengaturan – MoU",
    "group": "sa",
    "href": "/sa-m09",
    "kind": "mobile",
    "width": 390,
    "height": 844,
    "file": "src/screens/superadmin-mobile/SAM09PengaturanMoU.tsx"
  },
  {
    "code": "SA-M10",
    "title": "Pengaturan – Kredit",
    "group": "sa",
    "href": "/sa-m10",
    "kind": "mobile",
    "width": 390,
    "height": 870,
    "file": "src/screens/superadmin-mobile/SAM10PengaturanKredit.tsx"
  },
  {
    "code": "SA-M11",
    "title": "Pengaturan – Tiket",
    "group": "sa",
    "href": "/sa-m11",
    "kind": "mobile",
    "width": 390,
    "height": 844,
    "file": "src/screens/superadmin-mobile/SAM11PengaturanTiket.tsx"
  },
  {
    "code": "SA-M12",
    "title": "Pengaturan – WhatsApp",
    "group": "sa",
    "href": "/sa-m12",
    "kind": "mobile",
    "width": 390,
    "height": 844,
    "file": "src/screens/superadmin-mobile/SAM12PengaturanWhatsApp.tsx"
  },
  {
    "code": "SA-M13",
    "title": "Pengaturan – Umum",
    "group": "sa",
    "href": "/sa-m13",
    "kind": "mobile",
    "width": 390,
    "height": 844,
    "file": "src/screens/superadmin-mobile/SAM13PengaturanUmum.tsx"
  },
  {
    "code": "SA-M14",
    "title": "Pengaturan – AI (opsional)",
    "group": "sa",
    "href": "/sa-m14",
    "kind": "mobile",
    "width": 390,
    "height": 844,
    "file": "src/screens/superadmin-mobile/SAM14PengaturanAIOpsional.tsx"
  },
  {
    "code": "SA-M15",
    "title": "Pengaturan – API",
    "group": "sa",
    "href": "/sa-m15",
    "kind": "mobile",
    "width": 390,
    "height": 844,
    "file": "src/screens/superadmin-mobile/SAM15PengaturanAPI.tsx"
  },
  {
    "code": "SA-M00",
    "title": "Menu ⋮ (Super Admin)",
    "group": "sa",
    "href": "/sa-m00",
    "kind": "mobile",
    "width": 390,
    "height": 898,
    "file": "src/screens/superadmin-mobile/SAM00MenuSuperAdmin.tsx"
  },
  {
    "code": "SA-M01",
    "title": "Master Data (submenu)",
    "group": "sa",
    "href": "/sa-m01",
    "kind": "mobile",
    "width": 390,
    "height": 844,
    "file": "src/screens/superadmin-mobile/SAM01MasterDataSubmenu.tsx"
  },
  {
    "code": "SA-M17",
    "title": "Role & Hak Akses",
    "group": "sa",
    "href": "/sa-m17",
    "kind": "mobile",
    "width": 390,
    "height": 844,
    "file": "src/screens/superadmin-mobile/SAM17RoleHakAkses.tsx"
  },
  {
    "code": "SA-M18",
    "title": "Edit Hak Akses",
    "group": "sa",
    "href": "/sa-m18",
    "kind": "mobile",
    "width": 390,
    "height": 844,
    "file": "src/screens/superadmin-mobile/SAM18EditHakAkses.tsx"
  },
  {
    "code": "P-01",
    "title": "Dialog Konfirmasi (Desktop)",
    "group": "pp",
    "href": "/p-01",
    "kind": "desktop",
    "width": 1500,
    "height": 1497,
    "file": "src/screens/popup/P01DialogKonfirmasiDesktop.tsx"
  },
  {
    "code": "P-02",
    "title": "Toast, Notifikasi & Pesan WhatsApp",
    "group": "pp",
    "href": "/p-02",
    "kind": "desktop",
    "width": 1640,
    "height": 622,
    "file": "src/screens/popup/P02ToastNotifikasiPesanWhatsApp.tsx"
  },
  {
    "code": "P-03",
    "title": "Interaksi Tabel Standar",
    "group": "pp",
    "href": "/p-03",
    "kind": "desktop",
    "width": 1900,
    "height": 578,
    "file": "src/screens/popup/P03InteraksiTabelStandar.tsx"
  },
  {
    "code": "P-04",
    "title": "Empty, Loading & Error State",
    "group": "pp",
    "href": "/p-04",
    "kind": "desktop",
    "width": 1500,
    "height": 1275,
    "file": "src/screens/popup/P04EmptyLoadingErrorState.tsx"
  },
  {
    "code": "P-05",
    "title": "Mobile – Bottom Sheet, Dialog & Toast",
    "group": "pp",
    "href": "/p-05",
    "kind": "desktop",
    "width": 1806,
    "height": 1033,
    "file": "src/screens/popup/P05MobileBottomSheetDialogToast.tsx"
  }
];
