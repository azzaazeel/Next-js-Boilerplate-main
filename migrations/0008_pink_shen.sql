CREATE TABLE "digest_snapshots" (
	"id" serial PRIMARY KEY NOT NULL,
	"user_id" varchar(255) NOT NULL,
	"digest_type" varchar(50) NOT NULL,
	"period_key" varchar(50) NOT NULL,
	"payload_json" text NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "email_deliveries" (
	"id" serial PRIMARY KEY NOT NULL,
	"user_id" varchar(255) NOT NULL,
	"type" varchar(50) NOT NULL,
	"subject" varchar(255) NOT NULL,
	"provider_message_id" varchar(255),
	"status" varchar(50) NOT NULL,
	"error_message" text,
	"dedupe_key" varchar(255),
	"sent_at" timestamp,
	"created_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "user_email_preferences" (
	"id" serial PRIMARY KEY NOT NULL,
	"user_id" varchar(255) NOT NULL,
	"alerts_enabled" boolean DEFAULT true NOT NULL,
	"daily_digest_enabled" boolean DEFAULT false NOT NULL,
	"weekly_digest_enabled" boolean DEFAULT true NOT NULL,
	"timezone" varchar(100) DEFAULT 'Asia/Singapore' NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL,
	CONSTRAINT "user_email_preferences_user_id_unique" UNIQUE("user_id")
);
--> statement-breakpoint
CREATE UNIQUE INDEX "email_deliveries_user_type_dedupe_uidx" ON "email_deliveries" USING btree ("user_id","type","dedupe_key");