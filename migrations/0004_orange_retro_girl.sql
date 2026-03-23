ALTER TABLE "price_history_daily" ADD COLUMN "min_price" numeric(14, 2);--> statement-breakpoint
ALTER TABLE "price_history_daily" ADD COLUMN "max_price" numeric(14, 2);--> statement-breakpoint
ALTER TABLE "price_history_daily" ADD COLUMN "volume" integer;--> statement-breakpoint
ALTER TABLE "variant_trends" ADD COLUMN "momentum_score" numeric(10, 2);--> statement-breakpoint
ALTER TABLE "variant_trends" ADD COLUMN "hot_score" numeric(10, 2);