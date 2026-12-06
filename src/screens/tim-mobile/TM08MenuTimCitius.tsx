import { TimTabBar } from "@/components/layout/MobileTabBar";
import { StatusBar } from "@/components/layout/StatusBar";
import { MenuSheet } from "@/components/team-mobile/MenuSheet";
import { TasksContent } from "@/screens/tim-mobile/TM01TugasSayaDeveloper";
import type { TaskItem } from "@/server/services/reports";

/**
 * T-M08 · Menu ⋮ (Tim Citius)
 * Sumber: design-mockup-dssp.pen › 04 Mobile Tim (node cmCtE), 390x898 px.
 * Menu ⋮ terbuka di atas Tugas Saya. Item difilter izin Lihat (`useApp().features`); Master Data untuk Super Admin.
 */
export default function TM08MenuTimCitius({ tasks, userName }: { tasks: TaskItem[]; userName: string }) {
  return (
    <div className="w-full min-h-full h-fit flex flex-col items-start bg-canvas overflow-clip relative">
      <StatusBar />
      <div aria-hidden className="w-full flex flex-col items-start relative z-1">
        <TasksContent tasks={tasks} userName={userName} tab="all" menuHref="/t-m01" />
      </div>
      <TimTabBar active="Tugas" />
      <MenuSheet />
    </div>
  );
}
