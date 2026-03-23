CREATE TABLE "user_portfolio_items" (
	"id" serial PRIMARY KEY NOT NULL,
	"portfolio_id" integer NOT NULL,
	"variant_slug" varchar(320) NOT NULL,
	"quantity" integer DEFAULT 1 NOT NULL,
	"buy_price" numeric(12, 2),
	"buy_currency" varchar(10) DEFAULT 'USD' NOT NULL,
	"buy_date" timestamp,
	"notes" varchar(500),
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "user_portfolios" (
	"id" serial PRIMARY KEY NOT NULL,
	"user_id" varchar(255) NOT NULL,
	"name" varchar(255) NOT NULL,
	"is_default" boolean DEFAULT true NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
ALTER TABLE "user_portfolio_items" ADD CONSTRAINT "user_portfolio_items_portfolio_id_user_portfolios_id_fk" FOREIGN KEY ("portfolio_id") REFERENCES "public"."user_portfolios"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
CREATE UNIQUE INDEX "user_portfolio_items_portfolio_variant_uidx" ON "user_portfolio_items" USING btree ("portfolio_id","variant_slug");