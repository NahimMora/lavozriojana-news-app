-- Propuesta C2, exclusivamente sobre la base descartable de integración.
CREATE TABLE editorial_imports (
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
