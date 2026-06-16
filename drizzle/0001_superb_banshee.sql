CREATE TABLE `parking_events` (
	`id` int AUTO_INCREMENT NOT NULL,
	`eventType` varchar(50) NOT NULL,
	`slotNumber` int,
	`description` text,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `parking_events_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `parking_status` (
	`id` int AUTO_INCREMENT NOT NULL,
	`freeSlots` int NOT NULL DEFAULT 3,
	`slot1Occupied` int NOT NULL DEFAULT 0,
	`slot2Occupied` int NOT NULL DEFAULT 0,
	`slot3Occupied` int NOT NULL DEFAULT 0,
	`curtainClosed` int NOT NULL DEFAULT 1,
	`gateOpen` int NOT NULL DEFAULT 0,
	`barrier1Open` int NOT NULL DEFAULT 0,
	`barrier2Open` int NOT NULL DEFAULT 0,
	`barrier3Open` int NOT NULL DEFAULT 0,
	`esp32Connected` int NOT NULL DEFAULT 0,
	`lastUpdateAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `parking_status_id` PRIMARY KEY(`id`)
);
