ALTER TABLE "markets" ADD COLUMN "market_type" varchar(16) DEFAULT 'hybrid' NOT NULL;--> statement-breakpoint
ALTER TABLE "markets" ADD COLUMN "supports_crypto" boolean DEFAULT false NOT NULL;--> statement-breakpoint
ALTER TABLE "markets" ADD COLUMN "instant_sell" boolean DEFAULT false NOT NULL;--> statement-breakpoint
ALTER TABLE "markets" ADD COLUMN "trust_score" integer;--> statement-breakpoint
ALTER TABLE "markets" ADD COLUMN "safety_score" integer;--> statement-breakpoint
ALTER TABLE "markets" ADD COLUMN "inventory_size" integer;--> statement-breakpoint
ALTER TABLE "markets" ADD COLUMN "updated_at" timestamp DEFAULT now() NOT NULL;