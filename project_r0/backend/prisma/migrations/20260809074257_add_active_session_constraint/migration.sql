CREATE UNIQUE INDEX one_active_session_per_user
ON FocusSession(userId)
WHERE endTime IS NULL;