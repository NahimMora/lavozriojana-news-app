CREATE TABLE IF NOT EXISTS interaction_days (
    day CHAR(10) NOT NULL,
    metric VARCHAR(16) NOT NULL,
    bannerId INT NOT NULL,
    total INT NOT NULL DEFAULT 0,
    PRIMARY KEY(day, metric, bannerId)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
