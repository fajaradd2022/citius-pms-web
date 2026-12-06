"use client";

import { useState } from "react";
import Link from "next/link";
import { useTranslations } from "next-intl";
import { BotIcon } from "lucide-react";
import { updateSettingAction } from "@/app/actions/admin";
import { useAction } from "@/components/app/use-action";
import { Card } from "@/components/ui/card";
import { Toggle } from "@/components/admin/settings-ui";
import type { Settings } from "@/lib/settings-schema";

/** Kartu samping "AI intake (fase berikutnya)" - saklar = `ai.enabled` (detail di tab AI). */
export function AiIntakeCard({ ai, canUpdate }: { ai: Settings["ai"]; canUpdate: boolean }) {
  const t = useTranslations("admin.aiIntake");
  const tu = useTranslations("admin.ui");
  const [on, setOn] = useState(ai.enabled);
  const { call, pending } = useAction(updateSettingAction, { success: tu("savedToast"), description: tu("auditLogged") });
  return (
    <Card as="div" className="h-fit shrink-0 gap-[10px]">
      <div className="w-full h-fit shrink-0 flex gap-[8px] items-center">
        <BotIcon className="size-[16px] shrink-0 text-ink-2" />
        <Link href="/t-d11h" className="text-[14px] text-ink font-bold whitespace-nowrap hover:underline">
          {t("title")}
        </Link>
        <div className="flex-1 h-[1px] flex items-start" />
        <Toggle
          label={t("title")}
          checked={on}
          disabled={!canUpdate || pending}
          onChange={async (next) => {
            setOn(next);
            const res = await call("ai", { ...ai, enabled: next });
            if (!res.ok) setOn(!next);
          }}
        />
      </div>
      <div className="text-[12px] leading-[18px] w-full text-ink-2 font-normal">
        {on ? t("on", { model: ai.model }) : t("off")}
      </div>
    </Card>
  );
}
