CREATE TABLE `hour_rating` (
	`id` text PRIMARY KEY NOT NULL,
	`date` text NOT NULL,
	`hour` integer NOT NULL,
	`worth` integer NOT NULL,
	`timezone` text NOT NULL,
	`created_at` text NOT NULL,
	`updated_at` text NOT NULL
);
--> statement-breakpoint
CREATE UNIQUE INDEX `hour_rating_date_hour_timezone_unique` ON `hour_rating` (`date`,`hour`,`timezone`);--> statement-breakpoint
CREATE TABLE `user_profile` (
	`id` text PRIMARY KEY NOT NULL,
	`created_at` text NOT NULL,
	`timezone` text NOT NULL,
	`locale` text,
	`week_starts_on` integer DEFAULT 1 NOT NULL,
	`updated_at` text NOT NULL
);
