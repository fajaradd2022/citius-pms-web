import { NextResponse } from "next/server";
import { WEBHOOK_EVENTS } from "@/server/notify";

/** Dokumentasi API (OpenAPI 3.1) - PRD §11.7 "Link dokumentasi API (OpenAPI) di /api/docs". */
export function GET() {
  const ticketList = {
    type: "object",
    properties: {
      total: { type: "integer" },
      page: { type: "integer" },
      pageCount: { type: "integer" },
      notFound: { type: "array", items: { type: "string" }, description: "Token pencarian multi (;) yang tidak ditemukan" },
      data: { type: "array", items: { $ref: "#/components/schemas/TicketSummary" } },
    },
  };
  return NextResponse.json({
    openapi: "3.1.0",
    info: {
      title: "Citius PMS API",
      version: "1.0.0",
      description:
        "API untuk integrasi sistem lain (mis. Intraweb DSSP). Autentikasi: header `Authorization: Bearer <API key>` dari Pengaturan → API. " +
        "Batas default 60 permintaan/menit per key. Data hanya dari organisasi pemilik key; data internal tim (SLA, Analisis Developer, komentar internal) tidak pernah dikembalikan.",
    },
    servers: [{ url: "/api/v1" }],
    components: {
      securitySchemes: { bearer: { type: "http", scheme: "bearer" } },
      schemas: {
        TicketSummary: {
          type: "object",
          properties: {
            number: { type: "string", example: "C-2612/0014" },
            reportedAt: { type: "string", format: "date-time" },
            module: { type: "string" },
            title: { type: "string" },
            status: { type: "string", example: "IN_DEVELOPMENT" },
            statusLabel: { type: "string", example: "Under Development" },
            classification: { type: "string", nullable: true },
            followUpNote: { type: "string", nullable: true },
            updatedAt: { type: "string", format: "date-time" },
            mouNumber: { type: "string", nullable: true },
            releaseVersion: { type: "string", nullable: true },
          },
        },
        Error: { type: "object", properties: { error: { type: "string" }, code: { type: "string" } } },
      },
    },
    security: [{ bearer: [] }],
    paths: {
      "/tickets": {
        post: {
          summary: "Buat tiket (scope tickets:write)",
          requestBody: {
            required: true,
            content: {
              "application/json": {
                schema: {
                  type: "object",
                  required: ["reporter", "description"],
                  properties: {
                    reporter: { type: "string", description: "Username pelapor di organisasi pemilik key" },
                    module: { type: "string", description: "Nama modul; kosong = deteksi kata kunci" },
                    type: { type: "string", enum: ["BUG", "CR", "QUESTION"], description: "Kosong = deteksi kata kunci" },
                    description: { type: "string" },
                    expectedResult: { type: "string", description: "Wajib kecuali QUESTION" },
                    title: { type: "string", maxLength: 100 },
                    urgency: { type: "string", enum: ["URGENT", "NORMAL", "LOW"] },
                  },
                },
              },
            },
          },
          responses: { "201": { description: "Tiket dibuat" }, "401": { description: "Key tidak valid / dicabut / kedaluwarsa" }, "422": { description: "Validasi gagal" }, "429": { description: "Batas permintaan" } },
        },
        get: {
          summary: "Daftar tiket (scope tickets:read)",
          parameters: [
            { name: "q", in: "query", schema: { type: "string" }, description: "Min. 3 karakter; banyak no. tiket dipisah ;" },
            { name: "status", in: "query", schema: { type: "string" }, description: "Status internal, pisahkan dengan koma" },
            { name: "page", in: "query", schema: { type: "integer" } },
            { name: "size", in: "query", schema: { type: "integer", maximum: 100 } },
          ],
          responses: { "200": { description: "OK", content: { "application/json": { schema: ticketList } } } },
        },
      },
      "/tickets/{number}": {
        get: {
          summary: "Detail tiket (scope tickets:read)",
          parameters: [{ name: "number", in: "path", required: true, schema: { type: "string", example: "C-2612-0014" } }],
          responses: { "200": { description: "OK" }, "404": { description: "Tidak ditemukan" } },
        },
      },
      "/reports/monthly": {
        get: {
          summary: "Laporan bulanan (scope reports:read)",
          parameters: [{ name: "month", in: "query", schema: { type: "string", example: "2026-12" } }],
          responses: { "200": { description: "OK" } },
        },
      },
    },
    webhooks: Object.fromEntries(
      WEBHOOK_EVENTS.map((e) => [
        e,
        {
          post: {
            summary: `Event ${e}`,
            description: "Header `X-PMS-Signature: sha256=<HMAC-SHA256(body, signing secret)>`, `X-PMS-Event`, `X-PMS-Delivery`. Dikirim ulang maks. 3x.",
            requestBody: { content: { "application/json": { schema: { type: "object", properties: { event: { type: "string" }, occurredAt: { type: "string" }, data: { type: "object" } } } } } },
            responses: { "200": { description: "Diterima" } },
          },
        },
      ]),
    ),
  });
}
