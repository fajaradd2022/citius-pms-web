"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useTranslations } from "next-intl";
import { BanIcon, BookOpenIcon, CheckIcon, CopyIcon, ExternalLinkIcon, KeyRoundIcon, PlusIcon, RefreshCwIcon, RotateCwIcon, TriangleAlertIcon } from "lucide-react";
import {
  createApiKeyAction,
  regenerateWebhookSecretAction,
  revokeApiKeyAction,
  rotateApiKeyAction,
  saveWebhookAction,
  updateSettingAction,
} from "@/app/actions/admin";
import { ConfirmButton } from "@/components/app/confirm-dialog";
import { useAction } from "@/components/app/use-action";
import { buttonClass } from "@/components/ui/button";
import { Dialog } from "@/components/ui/dialog";
import { toast } from "@/components/ui/toast";
import { useFmt } from "@/i18n/format";
import { Banner, CONTENT_CLASS } from "./SAHeader";
import { BTN_PRIMARY, BTN_SECONDARY, FieldLabel, Group, NumberBox, Row, SelectBox, SheetPanel, StickySave, TextBox, Toggle } from "./ui";

export type ApiKeyItem = {
  id: number;
  name: string;
  description: string;
  prefix: string;
  scopes: string[];
  orgName: string;
  expiresAt: string | null;
  lastUsedAt: string | null;
  revokedAt: string | null;
  createdAt: string;
};
export type WebhookInfo = { url: string; events: string[]; isActive: boolean; updatedAt: string } | null;

const SCOPES = ["tickets:write", "tickets:read", "reports:read"] as const;
type Scope = (typeof SCOPES)[number];

/** `key` = kunci katalog `SAM15.status.<key>`. */
function keyStatus(k: ApiKeyItem, now: number) {
  if (k.revokedAt) return { key: "revoked", box: "bg-primary-tint", dot: "bg-danger-dark", text: "text-danger-dark" } as const;
  if (k.expiresAt && new Date(k.expiresAt).getTime() < now) return { key: "expired", box: "bg-warning-tint", dot: "bg-warning-dark", text: "text-warning-dark" } as const;
  return { key: "active", box: "bg-success-tint", dot: "bg-success-dark", text: "text-success-dark" } as const;
}

/** Dialog "tampil sekali" untuk API key / signing secret mentah. */
function SecretOnce({ secret, title, onClose }: { secret: string | null; title: string; onClose: () => void }) {
  const t = useTranslations("SAM15");
  const ts = useTranslations("sa");
  const [copied, setCopied] = useState(false);
  return (
    <Dialog open={!!secret} onClose={onClose} variant="sheet" label={title}>
      {secret && (
        <SheetPanel
          title={title}
          subtitle={t("secret.once")}
          footer={
            <button type="button" className={BTN_PRIMARY} onClick={onClose}>
              {t("secret.saved")}
            </button>
          }
        >
          <div className="flex items-start gap-[8px] rounded-[12px] bg-canvas p-[12px] outline outline-line outline-offset-[-0.5px]">
            <code className="min-w-0 flex-1 break-all font-mono text-[13px] font-semibold text-ink">{secret}</code>
            <button
              type="button"
              aria-label={t("copy")}
              onClick={() =>
                navigator.clipboard?.writeText(secret).then(() => {
                  setCopied(true);
                  toast(ts("copied"), { tone: "success" });
                })
              }
              className="shrink-0 rounded-[8px] bg-surface p-[8px] outline outline-line outline-offset-[-0.5px]"
            >
              {copied ? <CheckIcon className="size-[15px] text-success-dark" /> : <CopyIcon className="size-[15px] text-ink" />}
            </button>
          </div>
          <div className="flex gap-[8px] rounded-[10px] bg-warning-tint p-[10px] text-[12px] leading-[17px] text-warning-dark">
            <TriangleAlertIcon className="mt-[1px] size-[14px] shrink-0" />
            {t("secret.hashOnly")}
          </div>
        </SheetPanel>
      )}
    </Dialog>
  );
}

/**
 * SA-M15 · Pengaturan – API (PRD §11.7): API key (tampil sekali, putar ulang, cabut), webhook
 * (URL, event, aktif, signing secret HMAC-SHA256 + Buat ulang), batas permintaan, dan link /api/docs.
 */
export function ApiSettings({
  keys,
  webhook,
  events,
  orgs,
  rateLimit,
  canUpdate,
  now,
}: {
  keys: ApiKeyItem[];
  webhook: WebhookInfo;
  events: string[];
  orgs: { id: number; name: string }[];
  rateLimit: number;
  canUpdate: boolean;
  now: number;
}) {
  const t = useTranslations("SAM15");
  const ts = useTranslations("sa");
  const f = useFmt();
  const router = useRouter();
  const [secret, setSecret] = useState<{ value: string; title: string } | null>(null);
  const [creating, setCreating] = useState(false);
  const [selected, setSelected] = useState<ApiKeyItem | null>(null);

  // --- form buat key
  const [name, setName] = useState("");
  const [desc, setDesc] = useState("");
  const [orgId, setOrgId] = useState(String(orgs[0]?.id ?? ""));
  const [scopes, setScopes] = useState<Scope[]>(["tickets:write"]);
  const [expires, setExpires] = useState("");

  // --- webhook + batas API
  const [hookOn, setHookOn] = useState(webhook?.isActive ?? false);
  const [url, setUrl] = useState(webhook?.url ?? "");
  const [hookEvents, setHookEvents] = useState<string[]>(webhook?.events ?? []);
  const [rate, setRate] = useState<number | "">(rateLimit);

  const create = useAction(createApiKeyAction, {
    success: t("toast.created"),
    onSuccess: (d) => {
      setCreating(false);
      setSecret({ value: d.key, title: t("secret.newKey") });
    },
  });
  const rotate = useAction(rotateApiKeyAction, {
    success: t("toast.rotated"),
    description: t("toast.rotatedDesc"),
    onSuccess: (d) => {
      setSelected(null);
      setSecret({ value: d.key, title: t("secret.rotatedKey") });
    },
  });
  const revoke = useAction(revokeApiKeyAction, { success: t("toast.revoked"), onSuccess: () => setSelected(null) });
  const regen = useAction(regenerateWebhookSecretAction, { success: t("toast.regenerated"), onSuccess: (d) => setSecret({ value: d.secret, title: t("secret.webhook") }) });
  const saveHook = useAction(saveWebhookAction, { refresh: false });
  const saveApi = useAction(updateSettingAction, { refresh: false });
  const [saving, setSaving] = useState(false);

  const urlOk = !hookOn || /^https?:\/\/\S+$/.test(url.trim());
  const rateOk = typeof rate === "number" && Number.isInteger(rate) && rate > 0;

  const saveAll = async () => {
    setSaving(true);
    try {
      const h = await saveHook.call({ url: url.trim(), events: hookEvents, isActive: hookOn });
      if (!h.ok) return;
      const a = await saveApi.call("api", { rateLimitPerMinute: rate as number });
      if (!a.ok) return;
      toast(t("toast.saved"), { tone: "success", description: ts("auditNoted") });
      if (h.data.secret) setSecret({ value: h.data.secret, title: t("secret.webhook") });
      router.refresh();
    } finally {
      setSaving(false);
    }
  };

  return (
    <>
      <div className={CONTENT_CLASS}>
        <Banner>{t("banner")}</Banner>
        <Group title={t("keysGroup", { count: keys.filter((k) => keyStatus(k, now).key === "active").length })}>
          {keys.length === 0 && <div className="w-full px-[14px] py-[12px] text-[13px] text-ink-2">{t("noKeys")}</div>}
          {keys.map((k) => {
            const st = keyStatus(k, now);
            return (
              <button
                type="button"
                key={k.id}
                onClick={() => setSelected(k)}
                className="w-full h-fit shrink-0 flex flex-col gap-[4px] py-[12px] px-[14px] items-start text-left hover:bg-canvas"
              >
                <div className="w-full h-fit shrink-0 flex gap-[10px] items-center">
                  <div className="flex-1 h-fit flex flex-col gap-[2px] items-start min-w-0">
                    <div className="text-[14px] text-ink font-semibold truncate max-w-full">{k.name}</div>
                    <div className="text-[12px] leading-[16px] w-full text-ink-2 font-normal break-all">
                      {k.prefix}… · {k.scopes.join(", ")}
                    </div>
                    <div className="text-[11px] text-ink-3">
                      {k.orgName} · {k.lastUsedAt ? t("usedAt", { time: f.dateTime(k.lastUsedAt) }) : t("neverUsed")}
                      {k.expiresAt ? ` · ${t("until", { date: f.date(k.expiresAt) })}` : ""}
                    </div>
                  </div>
                  <div className={`w-fit shrink-0 h-fit flex gap-[6px] py-[2px] px-[8px] items-center rounded-full ${st.box}`}>
                    <div className={`size-[6px] shrink-0 rounded-[50%] ${st.dot}`} />
                    <div className={`text-[11px] font-semibold whitespace-nowrap ${st.text}`}>{t(`status.${st.key}`)}</div>
                  </div>
                </div>
              </button>
            );
          })}
          {canUpdate && (
            <div className="w-full h-fit shrink-0 flex gap-[8px] py-[12px] px-[14px] items-start">
              <button
                type="button"
                className={BTN_SECONDARY}
                onClick={() => {
                  setName("");
                  setDesc("");
                  setScopes(["tickets:write"]);
                  setExpires("");
                  setCreating(true);
                }}
              >
                <PlusIcon className="size-[14px] shrink-0 text-ink" /> {t("createKey")}
              </button>
            </div>
          )}
        </Group>

        <Group title={t("webhook")}>
          <Row title={t("sendEvents")} hint={t("sendEventsHint")} end={<Toggle label={t("sendEvents")} checked={hookOn} onChange={setHookOn} disabled={!canUpdate} />} />
          <Row title={t("url")}>
            <TextBox label={t("url")} type="url" placeholder="https://intraweb.dssp.co.id/api/pms-webhook" value={url} onChange={setUrl} />
            {!urlOk && <div className="w-full text-[12px] text-primary">{t("urlInvalid")}</div>}
          </Row>
          <Row title={t("events")} hint={t("eventsHint")}>
            {events.map((e) => {
              const on = hookEvents.includes(e);
              return (
                <button
                  key={e}
                  type="button"
                  aria-pressed={on}
                  disabled={!canUpdate}
                  onClick={() => setHookEvents(on ? hookEvents.filter((x) => x !== e) : [...hookEvents, e])}
                  className="w-fit shrink-0 h-fit flex gap-[4px] py-[5px] px-[10px] items-center bg-canvas outline outline-line outline-offset-[-0.5px] rounded-full text-left aria-pressed:bg-primary-tint aria-pressed:outline-primary"
                >
                  {on && <CheckIcon className="size-[12px] text-primary" />}
                  <div className={`text-[12px] font-normal whitespace-nowrap ${on ? "text-primary-hover font-semibold" : "text-ink"}`}>{e}</div>
                </button>
              );
            })}
          </Row>
          <Row
            title={t("signingSecret")}
            hint={webhook ? t("signingSecretHint", { time: f.dateTime(webhook.updatedAt) }) : t("signingSecretAuto")}
            end={
              webhook &&
              canUpdate && (
                <ConfirmButton
                  className={BTN_SECONDARY}
                  spec={{ icon: RefreshCwIcon, tone: "warning", title: t("regen.title"), description: t("regen.description"), confirm: t("regen.confirm") }}
                  onConfirm={() => regen.call()}
                >
                  <RefreshCwIcon className="size-[14px]" /> {t("regen.confirm")}
                </ConfirmButton>
              )
            }
          />
        </Group>

        <Group title={t("limits")}>
          <Row title={t("rate")} hint={t("rateHint")}>
            <NumberBox label={t("rate")} value={rate} onChange={setRate} suffix={t("rateUnit")} />
            {!rateOk && <div className="w-full text-[12px] text-primary">{t("rateInvalid")}</div>}
          </Row>
          <a href="/api/docs" target="_blank" rel="noreferrer" className="w-full h-fit shrink-0 flex gap-[12px] py-[12px] px-[14px] items-center hover:bg-canvas">
            <div className="size-[34px] shrink-0 flex justify-center items-center bg-info-tint rounded-[9px]">
              <BookOpenIcon className="size-[17px] shrink-0 text-[#1D4ED8]" />
            </div>
            <div className="flex-1 min-w-0 flex flex-col gap-[2px]">
              <div className="text-[14px] text-ink font-semibold">{t("docs")}</div>
              <div className="text-[12px] text-ink-2">/api/docs</div>
            </div>
            <ExternalLinkIcon className="size-[15px] shrink-0 text-ink-3" />
          </a>
        </Group>
      </div>
      {canUpdate && <StickySave onClick={saveAll} pending={saving} disabled={!urlOk || !rateOk} />}

      {/* Buat API key */}
      <Dialog open={creating} onClose={() => setCreating(false)} variant="sheet" label={t("create.title")}>
        <SheetPanel
          title={t("create.title")}
          footer={
            <button
              type="button"
              className={BTN_PRIMARY}
              disabled={name.trim().length < 3 || scopes.length === 0 || !orgId || create.pending}
              onClick={() => create.call({ name, description: desc, orgId: Number(orgId), scopes, expiresAt: expires || null })}
            >
              <KeyRoundIcon className="size-[16px]" /> {t("create.submit")}
            </button>
          }
        >
          <div className="flex flex-col gap-[6px]">
            <FieldLabel required>{t("create.name")}</FieldLabel>
            <TextBox label={t("create.nameLabel")} placeholder="Intraweb DSSP – HR" value={name} onChange={setName} className="w-full" maxLength={80} />
          </div>
          <div className="flex flex-col gap-[6px]">
            <FieldLabel>{t("create.description")}</FieldLabel>
            <TextBox label={t("create.descriptionLabel")} value={desc} onChange={setDesc} className="w-full" maxLength={200} />
          </div>
          <div className="flex flex-col gap-[6px]">
            <FieldLabel required>{t("create.org")}</FieldLabel>
            <SelectBox label={t("create.org")} value={orgId} onChange={setOrgId} options={orgs.map((o) => ({ value: String(o.id), label: o.name }))} className="w-full" />
          </div>
          <div className="flex flex-col gap-[6px]">
            <FieldLabel required>{t("create.scope")}</FieldLabel>
            <div className="flex flex-wrap gap-[6px]">
              {SCOPES.map((s) => {
                const on = scopes.includes(s);
                return (
                  <button
                    key={s}
                    type="button"
                    aria-pressed={on}
                    onClick={() => setScopes(on ? scopes.filter((x) => x !== s) : [...scopes, s])}
                    className="flex items-center gap-[4px] rounded-full bg-canvas px-[10px] py-[5px] text-[12px] text-ink outline outline-line outline-offset-[-0.5px] aria-pressed:bg-primary-tint aria-pressed:font-semibold aria-pressed:text-primary-hover aria-pressed:outline-primary"
                  >
                    {on && <CheckIcon className="size-[12px]" />}
                    {s}
                  </button>
                );
              })}
            </div>
          </div>
          <div className="flex flex-col gap-[6px]">
            <FieldLabel>{t("create.expires")}</FieldLabel>
            <TextBox label={t("create.expiresLabel")} type="date" value={expires} onChange={setExpires} className="w-full" />
          </div>
        </SheetPanel>
      </Dialog>

      {/* Aksi per key */}
      <Dialog open={!!selected} onClose={() => setSelected(null)} variant="sheet" label={t("keyLabel")}>
        {selected && (
          <SheetPanel title={selected.name} subtitle={`${selected.prefix}… · ${selected.orgName}`}>
            <div className="flex flex-col gap-[6px] rounded-[12px] bg-canvas p-[12px] text-[12px] text-ink-2">
              {selected.description && <div className="text-ink">{selected.description}</div>}
              <div>{t("detail.scopes", { scopes: selected.scopes.join(", ") })}</div>
              <div>{t("detail.created", { time: f.dateTime(selected.createdAt) })}</div>
              <div>{t("detail.lastUsed", { time: selected.lastUsedAt ? f.dateTime(selected.lastUsedAt) : t("detail.never") })}</div>
              <div>{t("detail.expires", { date: selected.expiresAt ? f.date(selected.expiresAt) : t("detail.noExpiry") })}</div>
              {selected.revokedAt && <div className="font-semibold text-danger-dark">{t("detail.revoked", { time: f.dateTime(selected.revokedAt) })}</div>}
            </div>
            {canUpdate && !selected.revokedAt && (
              <div className="flex gap-[10px]">
                <ConfirmButton
                  className={buttonClass("secondary", "lg", "flex-1")}
                  spec={{ icon: RotateCwIcon, tone: "warning", title: t("rotate.title", { name: selected.name }), description: t("rotate.description"), confirm: t("rotate.confirm") }}
                  onConfirm={() => rotate.call(selected.id)}
                >
                  <RotateCwIcon className="size-[16px]" /> {t("rotate.confirm")}
                </ConfirmButton>
                <ConfirmButton
                  className={buttonClass("danger", "lg", "flex-1")}
                  spec={{ icon: BanIcon, tone: "danger", title: t("revoke.title", { name: selected.name }), description: t("revoke.description"), confirm: t("revoke.confirm") }}
                  onConfirm={() => revoke.call(selected.id)}
                >
                  <BanIcon className="size-[16px]" /> {t("revoke.button")}
                </ConfirmButton>
              </div>
            )}
          </SheetPanel>
        )}
      </Dialog>

      <SecretOnce secret={secret?.value ?? null} title={secret?.title ?? ""} onClose={() => setSecret(null)} />
    </>
  );
}
