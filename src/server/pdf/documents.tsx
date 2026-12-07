import { Document, Page, StyleSheet, Text, View, renderToBuffer } from "@react-pdf/renderer";
import type { Locale } from "@/i18n/config";
import { term } from "@/i18n/export-terms";

/**
 * Dokumen PDF (PRD §13.1 `@react-pdf/renderer`): tabel export dan Release Doc.
 * Font bawaan Helvetica; warna mengikuti token desain (merah Citius).
 */
const RED = "#DC2626";
const INK = "#111827";
const INK2 = "#6B7280";
const LINE = "#E5E7EB";

const s = StyleSheet.create({
  page: { padding: 32, fontSize: 9, color: INK, fontFamily: "Helvetica" },
  header: { flexDirection: "row", justifyContent: "space-between", alignItems: "flex-end", borderBottomWidth: 2, borderBottomColor: RED, paddingBottom: 8, marginBottom: 12 },
  brand: { fontSize: 14, fontFamily: "Helvetica-Bold", color: RED },
  title: { fontSize: 13, fontFamily: "Helvetica-Bold" },
  muted: { color: INK2 },
  h2: { fontSize: 11, fontFamily: "Helvetica-Bold", marginTop: 12, marginBottom: 6 },
  row: { flexDirection: "row", borderBottomWidth: 0.5, borderBottomColor: LINE },
  th: { backgroundColor: "#F9FAFB", fontFamily: "Helvetica-Bold", color: INK2, fontSize: 8, padding: 4 },
  td: { padding: 4, fontSize: 8.5 },
  kv: { flexDirection: "row", marginBottom: 3 },
  k: { width: 120, color: INK2 },
  stamp: { marginTop: 14, padding: 10, borderWidth: 1, borderColor: "#16A34A", color: "#166534", borderRadius: 4 },
  footer: { position: "absolute", bottom: 18, left: 32, right: 32, fontSize: 7.5, color: INK2, flexDirection: "row", justifyContent: "space-between" },
});

type Col = { header: string; key: string; width?: number };

function Header({ title, subtitle }: { title: string; subtitle?: string }) {
  return (
    <View style={s.header} fixed>
      <View>
        <Text style={s.brand}>Citius PMS</Text>
        <Text style={s.muted}>PT Citius Solusi Indonesia · Intraweb DSSP</Text>
      </View>
      <View style={{ alignItems: "flex-end" }}>
        <Text style={s.title}>{title}</Text>
        {subtitle ? <Text style={s.muted}>{subtitle}</Text> : null}
      </View>
    </View>
  );
}

function Footer({ locale }: { locale: Locale }) {
  return (
    <View style={s.footer} fixed>
      <Text>
        {term("Dicetak", locale)} {new Date().toLocaleString(locale === "en" ? "en-GB" : "id-ID", { timeZone: "Asia/Jakarta" })} WIB
      </Text>
      <Text render={({ pageNumber, totalPages }) => `${term("Hal.", locale)} ${pageNumber} / ${totalPages}`} />
    </View>
  );
}

function Table({ columns, rows }: { columns: Col[]; rows: Record<string, unknown>[] }) {
  const total = columns.reduce((a, c) => a + (c.width ?? 1), 0);
  const w = (c: Col) => `${((c.width ?? 1) / total) * 100}%`;
  return (
    <View>
      <View style={s.row} fixed>
        {columns.map((c) => (
          <Text key={c.key} style={[s.th, { width: w(c) }]}>
            {c.header}
          </Text>
        ))}
      </View>
      {rows.map((r, i) => (
        <View key={i} style={s.row} wrap={false}>
          {columns.map((c) => (
            <Text key={c.key} style={[s.td, { width: w(c) }]}>
              {r[c.key] == null || r[c.key] === "" ? "—" : String(r[c.key])}
            </Text>
          ))}
        </View>
      ))}
    </View>
  );
}

/** Export tabel ke PDF A4 landscape - mengikuti kolom yang tampil & seluruh hasil filter (PRD §12.6). */
export function tablePdf(title: string, subtitle: string, columns: Col[], rows: Record<string, unknown>[], locale: Locale = "id") {
  return renderToBuffer(
    <Document title={title}>
      <Page size="A4" orientation="landscape" style={s.page}>
        <Header title={title} subtitle={subtitle} />
        <Table columns={columns} rows={rows} />
        <Footer locale={locale} />
      </Page>
    </Document>,
  );
}

export type ReleaseDoc = {
  version: string;
  releaseDate: string | null;
  summary: string;
  status: string;
  publishedAt: string | null;
  publishedBy: string | null;
  items: { number: string; title: string; module: string; classificationLabel: string; mandays: number | null; changeNote: string }[];
};

/** Dokumen Version Release (PRD §11.3). */
export function releasePdf(d: ReleaseDoc, locale: Locale = "id") {
  const T = (x: string) => term(x, locale);
  const md = d.items.reduce((a, i) => a + (i.mandays ?? 0), 0);
  return renderToBuffer(
    <Document title={`Release ${d.version}`}>
      <Page size="A4" style={s.page}>
        <Header title={`${T("Dokumen Version Release")} ${d.version}`} subtitle={d.status === "published" ? `${T("Dipublish oleh")} ${d.publishedBy} · ${d.publishedAt}` : "DRAFT"} />
        <View style={s.kv}>
          <Text style={s.k}>{T("Tanggal rilis")}</Text>
          <Text>{d.releaseDate ?? "—"}</Text>
        </View>
        <View style={s.kv}>
          <Text style={s.k}>{T("Jumlah tiket")}</Text>
          <Text>
            {d.items.length} ({d.items.filter((i) => i.classificationLabel === "CR").length} CR · {d.items.filter((i) => i.classificationLabel === "Bug").length} Bug) · {md} md
          </Text>
        </View>
        <Text style={s.h2}>{T("Ringkasan")}</Text>
        <Text>{d.summary || "—"}</Text>
        <Text style={s.h2}>{T("Daftar Perubahan")}</Text>
        <Table
          columns={[
            { header: T("No. Tiket"), key: "number", width: 1.1 },
            { header: T("Judul"), key: "title", width: 2.4 },
            { header: T("Modul"), key: "module", width: 1 },
            { header: T("Jenis"), key: "classificationLabel", width: 0.7 },
            { header: T("Md"), key: "mandays", width: 0.5 },
            { header: T("Catatan perubahan"), key: "changeNote", width: 2.6 },
          ]}
          rows={d.items}
        />
        <Footer locale={locale} />
      </Page>
    </Document>,
  );
}
