-- CreateTable
CREATE TABLE "DailyMetric" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "userId" INTEGER NOT NULL,
    "date" DATETIME NOT NULL,
    "completedTasks" INTEGER NOT NULL,
    "pendintTasks" INTEGER NOT NULL,
    "overdueTasks" INTEGER NOT NULL,
    "focusDuration" INTEGER NOT NULL
);

-- CreateIndex
CREATE UNIQUE INDEX "DailyMetric_userId_date_key" ON "DailyMetric"("userId", "date");
