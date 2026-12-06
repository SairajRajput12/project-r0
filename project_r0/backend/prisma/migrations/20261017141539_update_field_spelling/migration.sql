/*
  Warnings:

  - You are about to drop the column `pendintTasks` on the `DailyMetric` table. All the data in the column will be lost.
  - Added the required column `pendingTasks` to the `DailyMetric` table without a default value. This is not possible if the table is not empty.

*/
-- RedefineTables
PRAGMA defer_foreign_keys=ON;
PRAGMA foreign_keys=OFF;
CREATE TABLE "new_DailyMetric" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "userId" INTEGER NOT NULL,
    "date" DATETIME NOT NULL,
    "completedTasks" INTEGER NOT NULL,
    "pendingTasks" INTEGER NOT NULL,
    "overdueTasks" INTEGER NOT NULL,
    "focusDuration" INTEGER NOT NULL
);
INSERT INTO "new_DailyMetric" ("completedTasks", "date", "focusDuration", "id", "overdueTasks", "userId") SELECT "completedTasks", "date", "focusDuration", "id", "overdueTasks", "userId" FROM "DailyMetric";
DROP TABLE "DailyMetric";
ALTER TABLE "new_DailyMetric" RENAME TO "DailyMetric";
CREATE UNIQUE INDEX "DailyMetric_userId_date_key" ON "DailyMetric"("userId", "date");
PRAGMA foreign_keys=ON;
PRAGMA defer_foreign_keys=OFF;
