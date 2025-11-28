ALTER TABLE "tasks" ALTER COLUMN "is_completed" DROP NOT NULL;--> statement-breakpoint
ALTER TABLE "tasks" ADD COLUMN "priority" varchar(20) DEFAULT 'medium';