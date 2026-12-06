CREATE TABLE "ticket_message_mentions" (
	"message_id" integer NOT NULL,
	"user_id" text NOT NULL,
	CONSTRAINT "ticket_message_mentions_message_id_user_id_pk" PRIMARY KEY("message_id","user_id")
);
--> statement-breakpoint
ALTER TABLE "ticket_message_mentions" ADD CONSTRAINT "ticket_message_mentions_message_id_ticket_messages_id_fk" FOREIGN KEY ("message_id") REFERENCES "public"."ticket_messages"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "ticket_message_mentions" ADD CONSTRAINT "ticket_message_mentions_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "ticket_message_mentions_user_id_index" ON "ticket_message_mentions" USING btree ("user_id");