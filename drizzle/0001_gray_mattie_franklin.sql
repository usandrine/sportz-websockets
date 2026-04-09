ALTER TABLE "commentary" ALTER COLUMN "minute" DROP NOT NULL;--> statement-breakpoint
ALTER TABLE "commentary" ALTER COLUMN "sequence" DROP NOT NULL;--> statement-breakpoint
ALTER TABLE "commentary" ALTER COLUMN "period" SET DATA TYPE text;--> statement-breakpoint
ALTER TABLE "commentary" ALTER COLUMN "period" DROP NOT NULL;--> statement-breakpoint
ALTER TABLE "commentary" ALTER COLUMN "event_type" SET DATA TYPE text;--> statement-breakpoint
ALTER TABLE "commentary" ALTER COLUMN "event_type" DROP NOT NULL;--> statement-breakpoint
ALTER TABLE "commentary" ALTER COLUMN "actor" DROP NOT NULL;--> statement-breakpoint
ALTER TABLE "commentary" ALTER COLUMN "team" DROP NOT NULL;--> statement-breakpoint
ALTER TABLE "commentary" ALTER COLUMN "metadata" DROP DEFAULT;--> statement-breakpoint
ALTER TABLE "commentary" ALTER COLUMN "tags" SET DATA TYPE text[];