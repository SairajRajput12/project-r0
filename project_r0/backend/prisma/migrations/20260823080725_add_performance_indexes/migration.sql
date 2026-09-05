-- CreateIndex
CREATE INDEX "FocusSession_userId_endTime_idx" ON "FocusSession"("userId", "endTime");

-- CreateIndex
CREATE INDEX "Notes_task_id_created_at_idx" ON "Notes"("task_id", "created_at");

-- CreateIndex
CREATE INDEX "Task_userId_created_at_idx" ON "Task"("userId", "created_at");
