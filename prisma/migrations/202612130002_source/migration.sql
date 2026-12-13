CREATE TABLE IF NOT EXISTS import_origins (
 source CHAR(64) PRIMARY KEY,
 identity CHAR(64) NOT NULL UNIQUE
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
SET @ddl=IF(EXISTS(SELECT 1 FROM information_schema.columns WHERE table_schema=DATABASE() AND table_name='page_views' AND column_name='trafficSource'),'SELECT 1','ALTER TABLE page_views ADD COLUMN trafficSource VARCHAR(16) NULL');
PREPARE addition FROM @ddl;
EXECUTE addition;
DEALLOCATE PREPARE addition;
