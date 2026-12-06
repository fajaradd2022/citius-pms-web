"use client";

import { useState } from "react";
import { Dialog } from "@/components/ui/dialog";
import { DialogContent, dialogLabel, type DialogKey } from "./registry";

/**
 * Tombol pembuka dialog dari registry (PRD P-01 / P-05). Tampilan tombol tetap dari layar asal.
 * Contoh: <DialogTrigger dialog="tutup-cr" className="…">Tutup CR</DialogTrigger>
 */
export function DialogTrigger({
  dialog,
  className,
  children,
  "aria-label": ariaLabel,
}: {
  dialog: DialogKey;
  className?: string;
  children?: React.ReactNode;
  "aria-label"?: string;
}) {
  const [current, setCurrent] = useState<DialogKey | null>(null);
  const close = () => setCurrent(null);
  return (
    <>
      <button type="button" aria-label={ariaLabel} aria-haspopup="dialog" className={className} onClick={() => setCurrent(dialog)}>
        {children}
      </button>
      {[...new Set<DialogKey>([dialog, "batalkan-tiket", "ubah-permintaan"])].map((key) => (
        <Dialog
          key={key}
          open={current === key}
          onClose={close}
          label={dialogLabel(key as DialogKey)}
          variant={key === "ticket-actions" ? "sheet" : "center"}
        >
          <DialogContent dialog={key as DialogKey} onDone={close} open={(next) => setTimeout(() => setCurrent(next), 200)} />
        </Dialog>
      ))}
    </>
  );
}
