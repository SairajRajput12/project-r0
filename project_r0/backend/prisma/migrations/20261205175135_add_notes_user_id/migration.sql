/*
  Warnings:

  - Added the required column `userId` to the `Notes` table.
  - Existing rows are backfilled from their linked task owner.
  - Standalone notes are assigned to the first existing user.

*/
-- RedefineTables
PRAGMA defer_foreign_keys=ON;
PRAGMA foreign_keys=OFF;
CREATE TABLE "new_Notes" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "task_id" INTEGER,
    "userId" INTEGER NOT NULL,
    "title" TEXT NOT NULL,
    "content" TEXT NOT NULL,
    "created_at" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" DATETIME NOT NULL,
    CONSTRAINT "Notes_task_id_fkey" FOREIGN KEY ("task_id") REFERENCES "Task" ("task_id") ON DELETE SET NULL ON UPDATE CASCADE,
    CONSTRAINT "Notes_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User" ("userId") ON DELETE CASCADE ON UPDATE CASCADE
);
INSERT INTO "new_Notes" ("content", "created_at", "id", "task_id", "title", "updated_at", "userId")
SELECT
    n."content",
    n."created_at",
    n."id",
    n."task_id",
    n."title",
    n."updated_at",
    COALESCE(
        (SELECT t."userId" FROM "Task" AS t WHERE t."task_id" = n."task_id" LIMIT 1),
        (SELECT u."userId" FROM "User" AS u ORDER BY u."userId" LIMIT 1)
    )
FROM "Notes" AS n;
DROP TABLE "Notes";
ALTER TABLE "new_Notes" RENAME TO "Notes";
CREATE INDEX "Notes_task_id_created_at_idx" ON "Notes"("task_id", "created_at");
PRAGMA foreign_keys=ON;
PRAGMA defer_foreign_keys=OFF;
