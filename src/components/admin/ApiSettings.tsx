"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import { BanIcon, BookOpenIcon, CheckIcon, CopyIcon, KeyRoundIcon, PlusIcon, RefreshCwIcon, RotateCcwIcon, TriangleAlertIcon } from "lucide-react";
import { createApiKeyAction, regenerateWebhookSecretAction, revokeApiKeyAction, rotateApiKeyAction, saveWebhookAction, updateSettingAction } from "@/app/actions/admin";
import { ConfirmButton } from "@/components/app/confirm-dialog";
import { useAction } from "@/components/app/use-action";
import { TableToolbar } from "@/components/data-table/TableToolbar";
import { TablePagination } from "@/components/data-table/TablePagination";
import { Dialog, DialogClose } from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";
import { Button, buttonClass } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { toast } from "@/components/ui/toast";
import { Check, NumberBox, TextBox, Toggle, useSavedToast } from "@/components/admin/settings-ui";
import { fmtDate, fmtDateTime, fmtTime } from "@/lib/labels";

/**
 * Tab API (T-D11i, PRD §11.7 & §16): API key (hash, tampil SEKALI saat dibuat / diputar ulang), webhook HMAC-SHA256,
 * batas permintaan API (`settings.api.rateLimitPerMinute`), link /api/docs.
 */
export type ApiKeyRow = {
  id: number;
  name: string;
  description: string;
  prefix: string;
  scopes: string[];
  expiresAt: Date | string | null;
  lastUsedAt: Date | string | null;
  revokedAt: Date | string | null;
  createdAt: Date | string;
  orgName: string;
};
export type WebhookInfo = { id: number; url: string; events: string[]; isActive: boolean; updatedAt: Date | string } | null;
export type WebhookDelivery = { id: number; event: string; status: string; attempts?: number; responseStatus?: number | null; createdAt: Date | string };

const SCOPE_TONE: Record<string, { bg: string; dot: string; text: string }> = {
  "tickets:write": { bg: "bg-info-tint", dot: "bg-info-dark", text: "text-info-dark" },
  "reports:read": { bg: "bg-[#CCFBF1]", dot: "bg-[#115E59]", text: "text-[#115E59]" },
  "tickets:read": { bg: "bg-line-2", dot: "bg-ink-soft", text: "text-ink-soft" },
};
const HEAD = "text-[11px] text-ink-2 font-bold tracking-[0.4px] whitespace-nowrap";
const BTN_ICON = "size-[28px] shrink-0 flex justify-center items-center rounded-[6px] hover:brightness-95";

function statusOf(k: ApiKeyRow): { key: "revoked" | "expired" | "active"; bg: string; dot: string; text: string } {
  if (k.revokedAt) return { key: "revoked", bg: "bg-primary-tint", dot: "bg-danger-dark", text: "text-danger-dark" };
  if (k.expiresAt && new Date(k.expiresAt) < new Date()) return { key: "expired", bg: "bg-warning-tint", dot: "bg-warning-dark", text: "text-warning-dark" };
  return { key: "active", bg: "bg-success-tint", dot: "bg-success-dark", text: "text-success-dark" };
}

/** Dialog "tampil sekali" untuk API key / signing secret + tombol salin. */
function RevealDialog({ secret, title, onClose }: { secret: string | null; title: string; onClose: () => void }) {
  const t = useTranslations("admin.api");
  const [copied, setCopied] = useState(false);
  return (
    <Dialog open={!!secret} onClose={onClose} label={title}>
      <div className="flex w-full max-w-[520px] flex-col gap-[16px] rounded-[16px] bg-surface p-[22px] shadow-[0px_20px_50px_#11182733]">
        <div className="flex items-start gap-[14px]">
          <div className="flex size-[44px] shrink-0 items-center justify-center rounded-full bg-warning-tint text-warning-dark">
            <KeyRoundIcon className="size-[22px]" />
          </div>
          <div className="flex min-w-0 flex-1 flex-col gap-[6px]">
            <h2 className="text-[17px] font-bold text-ink">{title}</h2>
            <p className="text-[14px] leading-[21px] text-ink-2">{t.rich("revealBody", { b: (c) => <b>{c}</b> })}</p>
          </div>
        </div>
        <div className="flex items-center gap-[8px] rounded-[10px] bg-canvas p-[12px] outline outline-line outline-offset-[-0.5px]">
          <code data-secret className="min-w-0 flex-1 break-all font-['JetBrains_Mono',system-ui,sans-serif] text-[13px] text-ink">
            {secret}
          </code>
          <button
            type="button"
            onClick={async () => {
              try {
                await navigator.clipboard.writeText(secret ?? "");
                setCopied(true);
                toast(t("copiedToast"), { tone: "success" });
              } catch {
                toast(t("copyFailed"), { tone: "error" });
              }
            }}
            className="flex shrink-0 items-center gap-[6px] rounded-[8px] bg-surface px-[10px] py-[7px] text-[13px] font-semibold text-ink outline outline-line outline-offset-[-0.5px] hover:bg-canvas"
          >
            {copied ? <CheckIcon className="size-[14px] text-success-dark" /> : <CopyIcon className="size-[14px]" />} {copied ? t("copied") : t("copy")}
          </button>
        </div>
        <div className="flex justify-end">
          <DialogClose className={buttonClass("primary", "md")}>{t("savedIt")}</DialogClose>
        </div>
      </div>
    </Dialog>
  );
}

export function ApiKeysTable({ keys, orgs, scopes, canUpdate }: { keys: ApiKeyRow[]; orgs: { id: number; name: string; type: string }[]; scopes: string[]; canUpdate: boolean }) {
  const t = useTranslations("admin.api");
  const tu = useTranslations("admin.ui");
  const [reveal, setReveal] = useState<string | null>(null);
  const rotate = useAction(rotateApiKeyAction, { success: t("rotatedToast"), description: t("rotatedToastDesc"), onSuccess: (d) => setReveal(d.key) });
  const revoke = useAction(revokeApiKeyAction, { success: t("revokedToast"), description: t("revokedToastDesc") });
  return (
    <Card as="div" padded={false} className="h-fit shrink-0">
      <TableToolbar searchWidth={200} exportName={t("exportName")} exportTable={{ table: "api-keys" }} actions={canUpdate ? <CreateKeyDialog orgs={orgs} scopes={scopes} onCreated={setReveal} /> : undefined} />
      <div data-table-scroll className="w-full overflow-x-auto">
        <div className="w-full min-w-[1000px] h-[41px] shrink-0 flex items-start bg-canvas border-t border-b border-line -my-[0.5px]">
          <div className="flex-1 h-full flex px-[12px] items-center"><div className={HEAD}>{t("colName")}</div></div>
          <div className="w-[130px] shrink-0 h-full flex px-[12px] items-center"><div className={HEAD}>{t("colPrefix")}</div></div>
          <div className="w-[200px] shrink-0 h-full flex px-[12px] items-center"><div className={HEAD}>{t("colScopes")}</div></div>
          <div className="w-[100px] shrink-0 h-full flex px-[12px] items-center"><div className={HEAD}>{t("colCreated")}</div></div>
          <div className="w-[130px] shrink-0 h-full flex px-[12px] items-center"><div className={HEAD}>{t("colLastUsed")}</div></div>
          <div className="w-[110px] shrink-0 h-full flex px-[12px] items-center"><div className={HEAD}>{tu("status")}</div></div>
          {canUpdate && <div className="w-[100px] shrink-0 h-full flex px-[12px] items-center"><div className={HEAD}>{tu("actions")}</div></div>}
        </div>
        {keys.map((k, i) => {
          const st = statusOf(k);
          const active = !k.revokedAt;
          return (
            <div key={k.id} data-row className={`w-full min-w-[1000px] h-[52.5px] shrink-0 flex items-start border-b border-line-2 -mb-[0.5px] ${i % 2 ? "bg-[#FCFCFD]" : "bg-surface"}`}>
              <div className="flex-1 h-full flex flex-col gap-[2px] px-[12px] justify-center items-start min-w-0">
                <div className="text-[13px] leading-[17px] w-full text-ink font-medium truncate">{k.name}</div>
                <div className="text-[11px] leading-[14px] w-full text-ink-2 font-normal truncate">
                  {[k.orgName, k.description, k.expiresAt ? t("expiresOn", { date: fmtDate(k.expiresAt) }) : null].filter(Boolean).join(" · ")}
                </div>
              </div>
              <div className="w-[130px] shrink-0 h-full flex px-[12px] items-center">
                <div className="text-[13px] leading-[18px] flex-1 text-ink font-['JetBrains_Mono',system-ui,sans-serif]">{k.prefix}…</div>
              </div>
              <div className="w-[200px] shrink-0 h-full flex flex-wrap gap-[4px] px-[12px] items-center content-center">
                {k.scopes.map((s) => {
                  const tone = SCOPE_TONE[s] ?? SCOPE_TONE["tickets:read"];
                  return (
                    <div key={s} className={`w-fit shrink-0 h-fit flex gap-[6px] py-[2px] px-[8px] items-center rounded-full ${tone.bg}`}>
                      <div className={`size-[6px] shrink-0 rounded-[50%] ${tone.dot}`} />
                      <div className={`text-[11px] font-semibold whitespace-nowrap ${tone.text}`}>{s}</div>
                    </div>
                  );
                })}
              </div>
              <div className="w-[100px] shrink-0 h-full flex px-[12px] items-center">
                <div className="text-[13px] leading-[18px] flex-1 text-ink">{fmtDate(k.createdAt)}</div>
              </div>
              <div className="w-[130px] shrink-0 h-full flex px-[12px] items-center">
                <div className="text-[13px] leading-[18px] flex-1 text-ink">{k.lastUsedAt ? `${fmtDate(k.lastUsedAt).slice(0, 5)} ${fmtTime(k.lastUsedAt)}` : t("never")}</div>
              </div>
              <div className="w-[110px] shrink-0 h-full flex px-[12px] items-center">
                <div className={`w-fit shrink-0 h-fit flex gap-[6px] py-[2px] px-[8px] items-center rounded-full ${st.bg}`}>
                  <div className={`size-[6px] shrink-0 rounded-[50%] ${st.dot}`} />
                  <div className={`text-[11px] font-semibold whitespace-nowrap ${st.text}`}>{t(`status.${st.key}`)}</div>
                </div>
              </div>
              {canUpdate && (
                <div className="w-[100px] shrink-0 h-full flex gap-[4px] px-[12px] items-center">
                  {active && (
                    <>
                      <ConfirmButton
                        className={`${BTN_ICON} bg-line-2`}
                        spec={{ icon: RotateCcwIcon, tone: "warning", title: t("rotateTitle", { name: k.name }), description: t("rotateDesc"), confirm: t("rotate"), confirmIcon: RotateCcwIcon }}
                        onConfirm={() => rotate.call(k.id)}
                      >
                        <RotateCcwIcon aria-label={t("rotateKey")} className="size-[14px] shrink-0 text-ink-soft" />
                      </ConfirmButton>
                      <ConfirmButton
                        className={`${BTN_ICON} bg-primary-tint`}
                        spec={{ icon: BanIcon, tone: "danger", title: t("revokeTitle", { name: k.name }), description: t("revokeDesc"), confirm: t("revokeKey"), confirmIcon: BanIcon }}
                        onConfirm={() => revoke.call(k.id)}
                      >
                        <BanIcon aria-label={t("revokeKey")} className="size-[14px] shrink-0 text-primary-hover" />
                      </ConfirmButton>
                    </>
                  )}
                </div>
              )}
            </div>
          );
        })}
        {keys.length === 0 && <div className="w-full min-w-[1000px] px-[16px] py-[28px] text-center text-[13px] text-ink-3">{t("empty")} {canUpdate ? t("emptyHint") : ""}</div>}
      </div>
      <TablePagination summary={t("summary", { count: keys.length, total: keys.length })} pageCount={1} />
      <RevealDialog secret={reveal} title={t("newKeyTitle")} onClose={() => setReveal(null)} />
    </Card>
  );
}

const FIELD = "h-[40px] w-full rounded-[10px] bg-surface px-[12px] text-[14px] text-ink outline outline-offset-[-0.5px] outline-line focus:outline-primary";

function CreateKeyDialog({ orgs, scopes, onCreated }: { orgs: { id: number; name: string; type: string }[]; scopes: string[]; onCreated: (key: string) => void }) {
  const t = useTranslations("admin.api");
  const tc = useTranslations("common");
  const firstCustomer = orgs.find((o) => o.type === "customer") ?? orgs[0];
  const [open, setOpen] = useState(false);
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [orgId, setOrgId] = useState(firstCustomer?.id ?? 0);
  const [picked, setPicked] = useState<string[]>(["tickets:write"]);
  const [expiresAt, setExpiresAt] = useState("");
  const create = useAction(createApiKeyAction, {
    success: t("createdToast"),
    description: t("createdToastDesc"),
    onSuccess: (d) => {
      setOpen(false);
      onCreated(d.key);
    },
  });
  const valid = name.trim().length >= 3 && picked.length > 0 && orgId > 0;
  return (
    <>
      <Button
        size="sm"
        icon={PlusIcon}
        onClick={() => {
          setName("");
          setDescription("");
          setPicked(["tickets:write"]);
          setExpiresAt("");
          setOpen(true);
        }}
      >
        {t("createButton")}
      </Button>
      <Dialog open={open} onClose={() => setOpen(false)} label={t("createTitle")}>
        <form
          onSubmit={(e) => {
            e.preventDefault();
            if (valid) create.call({ name: name.trim(), description: description.trim(), orgId, scopes: picked as never, expiresAt: expiresAt || null });
          }}
          className="flex w-full max-w-[480px] flex-col gap-[14px] rounded-[16px] bg-surface p-[22px] shadow-[0px_20px_50px_#11182733]"
        >
          <h2 className="text-[17px] font-bold text-ink">{t("createTitle")}</h2>
          <label className="flex flex-col gap-[6px] text-[13px] font-semibold text-ink">
            {t("keyName")}
            <input value={name} maxLength={80} onChange={(e) => setName(e.target.value)} placeholder={t("keyNamePlaceholder")} className={FIELD} />
          </label>
          <label className="flex flex-col gap-[6px] text-[13px] font-semibold text-ink">
            <span>
              {t("description")} <span className="font-normal text-ink-3">{t("optional")}</span>
            </span>
            <input value={description} maxLength={160} onChange={(e) => setDescription(e.target.value)} placeholder={t("descriptionPlaceholder")} className={FIELD} />
          </label>
          <label className="flex flex-col gap-[6px] text-[13px] font-semibold text-ink">
            {t("org")}
            <select value={orgId} onChange={(e) => setOrgId(Number(e.target.value))} className={FIELD}>
              {orgs.map((o) => (
                <option key={o.id} value={o.id}>
                  {o.name}
                </option>
              ))}
            </select>
          </label>
          <div className="flex flex-col gap-[8px] text-[13px] font-semibold text-ink">
            {t("scopes")}
            <div className="flex flex-wrap gap-[14px]">
              {scopes.map((s) => (
                <label key={s} className="flex cursor-pointer items-center gap-[8px] text-[13px] font-normal text-ink">
                  <Check label={s} checked={picked.includes(s)} onChange={(on) => setPicked((p) => (on ? [...p, s] : p.filter((x) => x !== s)))} />
                  <span className="font-['JetBrains_Mono',system-ui,sans-serif] text-[12px]">{s}</span>
                </label>
              ))}
            </div>
          </div>
          <label className="flex flex-col gap-[6px] text-[13px] font-semibold text-ink">
            <span>
              {t("expires")} <span className="font-normal text-ink-3">{t("optional")}</span>
            </span>
            <input type="date" value={expiresAt} onChange={(e) => setExpiresAt(e.target.value)} className={FIELD} />
          </label>
          <div className="flex justify-end gap-[10px]">
            <DialogClose className={buttonClass("secondary", "md")}>{tc("cancel")}</DialogClose>
            <Button type="submit" disabled={!valid || create.pending} className="disabled:opacity-50">
              {t("createSubmit")}
            </Button>
          </div>
        </form>
      </Dialog>
    </>
  );
}

// ---------------------------------------------------------------------------

export function WebhookCard({ webhook, events, deliveries, rateLimit, canUpdate }: { webhook: WebhookInfo; events: string[]; deliveries: WebhookDelivery[]; rateLimit: number; canUpdate: boolean }) {
  const t = useTranslations("admin.api");
  const tu = useTranslations("admin.ui");
  const saved = useSavedToast();
  const init = { url: webhook?.url ?? "", events: webhook?.events ?? [...events], isActive: webhook?.isActive ?? false };
  const [base, setBase] = useState(init);
  const [form, setForm] = useState(init);
  const [rate, setRate] = useState(rateLimit);
  const [rateBase, setRateBase] = useState(rateLimit);
  const [reveal, setReveal] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const saveHook = useAction(saveWebhookAction, { success: t("webhookSavedToast"), description: tu("auditLogged"), onSuccess: (d) => d.secret && setReveal(d.secret) });
  const saveRate = useAction(updateSettingAction, saved);
  const regen = useAction(regenerateWebhookSecretAction, { success: t("regenToast"), description: t("regenToastDesc"), onSuccess: (d) => setReveal(d.secret) });
  const ro = !canUpdate;
  const hookDirty = JSON.stringify(form) !== JSON.stringify(base);
  const rateDirty = rate !== rateBase;
  const urlOk = !form.isActive || /^https?:\/\/\S+$/.test(form.url.trim());
  const rateOk = Number.isInteger(rate) && rate > 0;
  const row = "w-full max-w-[1080px] min-h-[68.5px] shrink-0 flex flex-wrap gap-[16px] py-[14px] items-center border-b border-line-2 -mb-[0.5px]";

  const onSave = async () => {
    setBusy(true);
    try {
      if (hookDirty) {
        const res = await saveHook.call({ url: form.url.trim(), events: form.events, isActive: form.isActive });
        if (!res.ok) return;
        setBase(form);
      }
      if (rateDirty) {
        const res = await saveRate.call("api", { rateLimitPerMinute: rate });
        if (res.ok) setRateBase(rate);
      }
    } finally {
      setBusy(false);
    }
  };

  return (
    <>
      <Card as="div" className="h-fit shrink-0 gap-0 px-[24px] py-[16px]">
        <div className="w-full h-fit shrink-0 flex gap-[12px] pb-[6px] items-center">
          <div className="flex-1 h-fit flex flex-col gap-[2px] items-start">
            <div className="text-[15px] text-ink font-bold whitespace-nowrap">{t("webhook")}</div>
            <div className="text-[12px] leading-[18px] w-full text-ink-2 font-normal">{t("webhookHint")}</div>
          </div>
          <Toggle label={t("webhookActive")} checked={form.isActive} disabled={ro} onChange={(v) => setForm((f) => ({ ...f, isActive: v }))} />
        </div>
        <div className={row}>
          <div className="flex-1 min-w-[200px] h-fit flex flex-col gap-[2px] items-start">
            <div className="text-[14px] text-ink font-semibold whitespace-nowrap">{t("endpoint")}</div>
            {!urlOk && <div className="text-[12px] text-primary">{t("endpointInvalid")}</div>}
          </div>
          <TextBox label={t("endpointLabel")} width={380} value={form.url} onChange={(s) => setForm((f) => ({ ...f, url: s }))} placeholder={t("endpointPlaceholder")} disabled={ro} />
        </div>
        <div className={row}>
          <div className="flex-1 min-w-[200px] h-fit flex flex-col gap-[2px] items-start">
            <div className="text-[14px] text-ink font-semibold whitespace-nowrap">{t("events")}</div>
          </div>
          {events.map((e) => (
            <label key={e} className="w-fit shrink-0 h-fit flex gap-[6px] items-center cursor-pointer">
              <Check label={e} disabled={ro} checked={form.events.includes(e)} onChange={(on) => setForm((f) => ({ ...f, events: on ? [...f.events, e] : f.events.filter((x) => x !== e) }))} />
              <span className="text-[12px] text-ink font-normal whitespace-nowrap">{e}</span>
            </label>
          ))}
        </div>
        <div className={row}>
          <div className="flex-1 min-w-[200px] h-fit flex flex-col gap-[2px] items-start">
            <div className="text-[14px] text-ink font-semibold whitespace-nowrap">{t("secret")}</div>
            <div className="text-[12px] leading-[17px] w-full text-ink-2 font-normal">{t("secretHint")}</div>
          </div>
          <div className="w-[220px] shrink-0 h-[40px] flex gap-[8px] px-[12px] items-center bg-line-2 outline outline-line outline-offset-[-0.5px] rounded-[8px]">
            <span className="text-[13px] text-ink font-['JetBrains_Mono',system-ui,sans-serif]">{webhook ? "whsec_••••••••••••" : t("noSecret")}</span>
          </div>
          {canUpdate && webhook && (
            <ConfirmButton
              className={buttonClass("secondary", "sm")}
              spec={{ icon: RefreshCwIcon, tone: "warning", title: t("regenTitle"), description: t("regenDesc"), confirm: t("regen"), confirmIcon: RefreshCwIcon }}
              onConfirm={() => regen.call()}
            >
              <RefreshCwIcon className="size-[14px] shrink-0" />
              {t("regen")}
            </ConfirmButton>
          )}
        </div>
        <div className="w-full h-fit shrink-0 flex flex-wrap gap-[16px] py-[14px] items-center">
          <div className="flex-1 min-w-[200px] h-fit flex flex-col gap-[2px] items-start">
            <div className="text-[14px] text-ink font-semibold whitespace-nowrap">{t("rateLimit")}</div>
            <div className="text-[12px] leading-[17px] w-full text-ink-2 font-normal">{t("rateLimitHint")}</div>
          </div>
          <NumberBox label={t("rateLimitLabel")} width={160} unit={t("rateLimitUnit")} value={rate} onChange={(n) => setRate(Math.round(n))} disabled={ro} invalid={!rateOk} />
        </div>
        {deliveries.length > 0 && (
          <div className="w-full flex flex-col gap-[6px] border-t border-line-2 pt-[12px]">
            <div className="text-[13px] text-ink font-semibold">{t("deliveries")}</div>
            {deliveries.slice(0, 5).map((d) => (
              <div key={d.id} className="flex items-center gap-[8px] text-[12px]">
                <span className="font-['JetBrains_Mono',system-ui,sans-serif] text-[11px] text-ink-3">{fmtDateTime(d.createdAt)}</span>
                <span className="flex-1 text-ink">{d.event}</span>
                <Badge tone={d.status === "sent" ? "green" : d.status === "failed" ? "red" : "gray"} size="sm" className={d.status === "failed" ? "text-danger-dark" : undefined}>
                  {d.status}
                </Badge>
              </div>
            ))}
          </div>
        )}
      </Card>
      <a href="/api/docs" target="_blank" rel="noreferrer" className="w-fit h-fit shrink-0 flex gap-[8px] px-[4px] items-center max-w-full hover:underline">
        <BookOpenIcon className="size-[16px] shrink-0 text-primary" />
        <span className="text-[13px] text-primary font-semibold">{t("docs")}</span>
      </a>
      {canUpdate && (
        <div className="w-full h-fit shrink-0 flex gap-[10px] justify-end items-center">
          {(hookDirty || rateDirty) && <span className="mr-auto text-[12px] text-warning-dark font-medium">{tu("unsaved")}</span>}
          {form.isActive && form.events.length === 0 && (
            <span className="flex items-center gap-[6px] text-[12px] text-warning-dark">
              <TriangleAlertIcon className="size-[14px]" /> {t("pickEvent")}
            </span>
          )}
          <Button
            variant="ghost"
            disabled={!(hookDirty || rateDirty) || busy}
            onClick={() => {
              setForm(base);
              setRate(rateBase);
            }}
            className="hover:bg-surface hover:text-ink-2 disabled:opacity-50"
          >
            {tu("discard")}
          </Button>
          <Button icon={CheckIcon} disabled={!(hookDirty || rateDirty) || busy || !urlOk || !rateOk} onClick={onSave} className="disabled:opacity-50">
            {busy ? tu("saving") : tu("save")}
          </Button>
        </div>
      )}
      <RevealDialog secret={reveal} title={t("secretTitle")} onClose={() => setReveal(null)} />
    </>
  );
}
