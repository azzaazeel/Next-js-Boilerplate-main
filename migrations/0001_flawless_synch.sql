CREATE TABLE "market_prices" (
	"id" serial PRIMARY KEY NOT NULL,
	"variant_id" integer NOT NULL,
	"market_id" integer NOT NULL,
	"price" numeric(14, 2) NOT NULL,
	"currency" varchar(4) DEFAULT 'USD',
	"listed_at" timestamp,
	"volume_24h" integer,
	"liquidity_score" numeric(10, 4),
	"updated_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "markets" (
	"id" serial PRIMARY KEY NOT NULL,
	"name" varchar(64) NOT NULL,
	"slug" varchar(64) NOT NULL,
	"fee_percent" numeric(5, 2) DEFAULT '0',
	"logo" varchar(512),
	"is_active" boolean DEFAULT true,
	CONSTRAINT "markets_slug_unique" UNIQUE("slug")
);
--> statement-breakpoint
CREATE TABLE "price_history_daily" (
	"variant_id" integer NOT NULL,
	"market_id" integer NOT NULL,
	"date" date NOT NULL,
	"avg_price" numeric(14, 2) NOT NULL,
	"sales_count" integer DEFAULT 0,
	CONSTRAINT "price_history_daily_variant_id_market_id_date_pk" PRIMARY KEY("variant_id","market_id","date")
);
--> statement-breakpoint
CREATE TABLE "seo_contents" (
	"id" serial PRIMARY KEY NOT NULL,
	"entity_type" varchar(32) NOT NULL,
	"entity_slug" varchar(256) NOT NULL,
	"title" varchar(256),
	"intro" text,
	"mdx_body" text,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "skin_variants" (
	"id" serial PRIMARY KEY NOT NULL,
	"skin_id" integer NOT NULL,
	"exterior" varchar(8) NOT NULL,
	"is_stattrak" boolean DEFAULT false,
	"is_souvenir" boolean DEFAULT false,
	"variant_slug" varchar(320) NOT NULL,
	"display_name" varchar(256) NOT NULL,
	CONSTRAINT "skin_variants_variant_slug_unique" UNIQUE("variant_slug")
);
--> statement-breakpoint
CREATE TABLE "skins" (
	"id" serial PRIMARY KEY NOT NULL,
	"slug" varchar(255) NOT NULL,
	"weapon" varchar(64) NOT NULL,
	"skin_name" varchar(128) NOT NULL,
	"full_name" varchar(256) NOT NULL,
	"rarity" varchar(32) NOT NULL,
	"collection" varchar(128),
	"exterior_support" text,
	"stattrak_support" boolean DEFAULT false,
	"souvenir_support" boolean DEFAULT false,
	"min_float" numeric(10, 8),
	"max_float" numeric(10, 8),
	"image" varchar(512),
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL,
	CONSTRAINT "skins_slug_unique" UNIQUE("slug")
);
--> statement-breakpoint
ALTER TABLE "market_prices" ADD CONSTRAINT "market_prices_variant_id_skin_variants_id_fk" FOREIGN KEY ("variant_id") REFERENCES "public"."skin_variants"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "market_prices" ADD CONSTRAINT "market_prices_market_id_markets_id_fk" FOREIGN KEY ("market_id") REFERENCES "public"."markets"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "price_history_daily" ADD CONSTRAINT "price_history_daily_variant_id_skin_variants_id_fk" FOREIGN KEY ("variant_id") REFERENCES "public"."skin_variants"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "price_history_daily" ADD CONSTRAINT "price_history_daily_market_id_markets_id_fk" FOREIGN KEY ("market_id") REFERENCES "public"."markets"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "skin_variants" ADD CONSTRAINT "skin_variants_skin_id_skins_id_fk" FOREIGN KEY ("skin_id") REFERENCES "public"."skins"("id") ON DELETE cascade ON UPDATE no action;