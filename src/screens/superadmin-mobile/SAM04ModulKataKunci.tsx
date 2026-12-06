import { StatusBar } from "@/components/layout/StatusBar";
import { SCREEN_CLASS } from "@/components/sa/SAHeader";
import { ModuleManager, type ModuleItem } from "@/components/sa/ModuleManager";

/**
 * SA-M04 · Modul & Kata Kunci (PRD §8.6). Data `listModules`; simpan/hapus lewat
 * `saveModuleAction` / `deleteModuleAction`.
 */
export default function SAM04ModulKataKunci(props: { modules: ModuleItem[]; canCreate: boolean; canUpdate: boolean; canDelete: boolean }) {
  return (
    <div className={SCREEN_CLASS}>
      <StatusBar />
      <ModuleManager {...props} />
      <div className="w-full flex-1 flex items-start" />
    </div>
  );
}
