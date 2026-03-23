CREATE TABLE "data_quality_issues" (
	"id" serial PRIMARY KEY NOT NULL,
	"issue_type" varchar(100) NOT NULL,
	"entity_type" varchar(50) NOT NULL,
	"entity_slug" varchar(255) NOT NULL,
	"severity" varchar(50) NOT NULL,
	"message" text,
	"status" varchar(50) DEFAULT 'open' NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "job_runs" (
	"id" serial PRIMARY KEY NOT NULL,
	"job_name" varchar(100) NOT NULL,
	"status" varchar(50) NOT NULL,
	"started_at" timestamp NOT NULL,
	"finished_at" timestamp,
	"processed_count" integer,
	"success_count" integer,
	"failed_count" integer,
	"error_message" text,
	"created_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "market_sync_runs" (
	"id" serial PRIMARY KEY NOT NULL,
	"market_slug" varchar(100) NOT NULL,
	"status" varchar(50) NOT NULL,
	"started_at" timestamp NOT NULL,
	"finished_at" timestamp,
	"snapshots_inserted" integer,
	"variants_affected" integer,
	"error_message" text,
	"created_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "search_events" (
	"id" serial PRIMARY KEY NOT NULL,
	"query" varchar(255) NOT NULL,
	"result_count" integer NOT NULL,
	"clicked_type" varchar(50),
	"clicked_slug" varchar(255),
	"created_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE UNIQUE INDEX "data_quality_issues_issue_entity_uidx" ON "data_quality_issues" USING btree ("issue_type","entity_type","entity_slug");