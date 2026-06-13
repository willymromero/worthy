CREATE TABLE `schedule_block` (
	`id` text PRIMARY KEY NOT NULL,
	`weekday` integer NOT NULL,
	`start_hour` integer NOT NULL,
	`end_hour` integer NOT NULL,
	`label` text NOT NULL,
	`color` text NOT NULL,
	`created_at` text NOT NULL,
	`updated_at` text NOT NULL
);
