"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useTranslations } from "next-intl";
import { PlusIcon } from "lucide-react";
import { createRoleAction } from "@/app/actions/admin";
import { useAction } from "@/components/app/use-action";
import { Button } from "@/components/ui/button";
import { Dialog } from "@/components/ui/dialog";
import { useRoleText } from "./role-style";
import { BTN_PRIMARY, FieldLabel, SelectBox, SheetPanel, TextBox } from "./ui";

/** Tombol "Buat role baru" (PRD §5.1): nama, deskripsi, pihak, opsional salin izin dari role lain → SA-M18. */
export function RoleCreate({ roles }: { roles: { id: number; name: string; systemKey: string | null; orgType: "customer" | "vendor" }[] }) {
  const t = useTranslations("SAM17.create");
  const ts = useTranslations("sa");
  const roleText = useRoleText();
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [name, setName] = useState("");
  const [desc, setDesc] = useState("");
  const [orgType, setOrgType] = useState<"vendor" | "customer">("customer");
  const [copy, setCopy] = useState("");
  const create = useAction(createRoleAction, { success: t("toast"), description: t("toastDesc"), onSuccess: (d) => router.push(`/sa-m18?id=${d.id}`) });
  const sources = roles.filter((r) => r.orgType === orgType);
  return (
    <>
      <Button
        onClick={() => {
          setName("");
          setDesc("");
          setCopy("");
          setOpen(true);
        }}
        className="w-full h-[46px] rounded-[9px]"
      >
        <PlusIcon className="size-[15px] shrink-0 text-white" />
        {t("button")}
      </Button>
      <Dialog open={open} onClose={() => setOpen(false)} variant="sheet" label={t("button")}>
        <SheetPanel
          title={t("button")}
          subtitle={t("subtitle")}
          footer={
            <button
              type="button"
              className={BTN_PRIMARY}
              disabled={name.trim().length < 3 || create.pending}
              onClick={() => create.call({ name, description: desc, orgType, copyFromRoleId: copy ? Number(copy) : undefined })}
            >
              {t("submit")}
            </button>
          }
        >
          <div className="flex flex-col gap-[6px]">
            <FieldLabel required>{t("name")}</FieldLabel>
            <TextBox label={t("name")} placeholder={t("namePlaceholder")} value={name} onChange={setName} className="w-full" maxLength={60} />
          </div>
          <div className="flex flex-col gap-[6px]">
            <FieldLabel>{t("description")}</FieldLabel>
            <TextBox label={t("descriptionLabel")} placeholder={t("descriptionPlaceholder")} value={desc} onChange={setDesc} className="w-full" maxLength={160} />
          </div>
          <div className="flex flex-col gap-[6px]">
            <FieldLabel required>{t("party")}</FieldLabel>
            <SelectBox
              label={t("party")}
              value={orgType}
              onChange={(v) => {
                setOrgType(v);
                setCopy("");
              }}
              options={[
                { value: "customer", label: ts("orgType.customer") },
                { value: "vendor", label: ts("orgType.vendor") },
              ]}
              className="w-full"
            />
          </div>
          <div className="flex flex-col gap-[6px]">
            <FieldLabel>{t("copyFrom")}</FieldLabel>
            <SelectBox label={t("copyFromLabel")} value={copy} onChange={setCopy} options={[{ value: "", label: t("empty") }, ...sources.map((r) => ({ value: String(r.id), label: roleText.name(r.systemKey, r.name) }))]} className="w-full" />
          </div>
        </SheetPanel>
      </Dialog>
    </>
  );
}
