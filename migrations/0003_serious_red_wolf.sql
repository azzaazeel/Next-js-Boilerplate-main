CREATE TABLE "variant_aggregates" (
	"id" serial PRIMARY KEY NOT NULL,
	"variant_id" integer NOT NULL,
	"lowest_price" numeric(12, 2),
	"highest_price" numeric(12, 2),
	"avg_price" numeric(12, 2),
	"lowest_market_id" integer,
	"highest_market_id" integer,
	"spread_percent" numeric(8, 2),
	"total_volume_24h" integer,
	"updated_at" timestamp DEFAULT now() NOT NULL,
	CONSTRAINT "variant_aggregates_variant_id_unique" UNIQUE("variant_id")
);
--> statement-breakpoint
CREATE TABLE "variant_market_snapshots" (
	"id" serial PRIMARY KEY NOT NULL,
	"variant_id" integer NOT NULL,
	"market_id" integer NOT NULL,
	"price" numeric(12, 2) NOT NULL,
	"currency" varchar(10) DEFAULT 'USD' NOT NULL,
	"volume_24h" integer,
	"liquidity_score" integer,
	"captured_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "variant_trends" (
	"id" serial PRIMARY KEY NOT NULL,
	"variant_id" integer NOT NULL,
	"change_1d" numeric(8, 2),
	"change_7d" numeric(8, 2),
	"change_30d" numeric(8, 2),
	"volume_24h" integer,
	"volume_7d" integer,
	"updated_at" timestamp DEFAULT now() NOT NULL,
	CONSTRAINT "variant_trends_variant_id_unique" UNIQUE("variant_id")
);
--> statement-breakpoint
ALTER TABLE "variant_aggregates" ADD CONSTRAINT "variant_aggregates_variant_id_skin_variants_id_fk" FOREIGN KEY ("variant_id") REFERENCES "public"."skin_variants"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "variant_aggregates" ADD CONSTRAINT "variant_aggregates_lowest_market_id_markets_id_fk" FOREIGN KEY ("lowest_market_id") REFERENCES "public"."markets"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "variant_aggregates" ADD CONSTRAINT "variant_aggregates_highest_market_id_markets_id_fk" FOREIGN KEY ("highest_market_id") REFERENCES "public"."markets"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "variant_market_snapshots" ADD CONSTRAINT "variant_market_snapshots_variant_id_skin_variants_id_fk" FOREIGN KEY ("variant_id") REFERENCES "public"."skin_variants"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "variant_market_snapshots" ADD CONSTRAINT "variant_market_snapshots_market_id_markets_id_fk" FOREIGN KEY ("market_id") REFERENCES "public"."markets"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "variant_trends" ADD CONSTRAINT "variant_trends_variant_id_skin_variants_id_fk" FOREIGN KEY ("variant_id") REFERENCES "public"."skin_variants"("id") ON DELETE cascade ON UPDATE no action;