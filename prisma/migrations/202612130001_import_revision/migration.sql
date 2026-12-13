CREATE TABLE IF NOT EXISTS editorial_imports (
  identity CHAR(64) NOT NULL PRIMARY KEY,
  fingerprint CHAR(64) NOT NULL,
  revision INT NOT NULL DEFAULT 1,
  postId INT NOT NULL UNIQUE,
  decision VARCHAR(16) NOT NULL DEFAULT 'pending',
  reviewer VARCHAR(80) NULL,
  decidedAt DATETIME(3) NULL,
  createdAt DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  CONSTRAINT editorial_imports_postId_fkey FOREIGN KEY (postId)
    REFERENCES posts(id) ON DELETE RESTRICT ON UPDATE CASCADE
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

ALTER TABLE phone_leads ALTER COLUMN consent SET DEFAULT FALSE;
CREATE TABLE IF NOT EXISTS import_revisions (
 identity CHAR(64) NOT NULL, revision INT NOT NULL, digest CHAR(64) NOT NULL,
 actor VARCHAR(80) NOT NULL, reason VARCHAR(240) NOT NULL, payload JSON NOT NULL,
 createdAt DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
 PRIMARY KEY(identity,revision)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
SET @ddl=IF(EXISTS(SELECT 1 FROM information_schema.columns WHERE table_schema=DATABASE() AND table_name='posts' AND column_name='editorialAt'),'SELECT 1','ALTER TABLE posts ADD COLUMN editorialAt DATETIME(3) NULL');
PREPARE addition FROM @ddl;
EXECUTE addition;
DEALLOCATE PREPARE addition;
SET @ddl=IF(EXISTS(SELECT 1 FROM information_schema.columns WHERE table_schema=DATABASE() AND table_name='phone_leads' AND column_name='consentAt'),'SELECT 1','ALTER TABLE phone_leads ADD COLUMN consentAt DATETIME(3) NULL');
PREPARE addition FROM @ddl;
EXECUTE addition;
DEALLOCATE PREPARE addition;
SET @ddl=IF(EXISTS(SELECT 1 FROM information_schema.columns WHERE table_schema=DATABASE() AND table_name='phone_leads' AND column_name='revokedAt'),'SELECT 1','ALTER TABLE phone_leads ADD COLUMN revokedAt DATETIME(3) NULL');
PREPARE addition FROM @ddl;
EXECUTE addition;
DEALLOCATE PREPARE addition;
SET @ddl=IF(EXISTS(SELECT 1 FROM information_schema.columns WHERE table_schema=DATABASE() AND table_name='phone_leads' AND column_name='consentVersion'),'SELECT 1','ALTER TABLE phone_leads ADD COLUMN consentVersion VARCHAR(32) NULL');
PREPARE addition FROM @ddl;
EXECUTE addition;
DEALLOCATE PREPARE addition;
