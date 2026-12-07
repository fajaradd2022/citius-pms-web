DROP TABLE "mou_items" CASCADE;--> statement-breakpoint
DROP TABLE "mou_signatures" CASCADE;--> statement-breakpoint
DROP TABLE "mous" CASCADE;--> statement-breakpoint
ALTER TABLE "credit_ledger" DROP COLUMN "mou_item_id";--> statement-breakpoint
DROP TYPE "public"."mou_status";--> statement-breakpoint
DROP TYPE "public"."sign_decision";