# Manual Testing Guide - cURL Examples

## Prerequisites

1. Start the backend server:
   ```bash
   npm start
   ```

2. Get a valid JWT token (from your auth login endpoint)
   ```bash
   TOKEN="your_jwt_token_here"
   ```

3. Have test data with:
   - At least one user (userId)
   - At least one task (taskId)
   - Notes associated with tasks
   - Focus sessions for users and tasks

---

## API Base URL
```
http://localhost:5000/api
```

---

## Testing: GET Notes by Task

### Test 1: Basic Pagination (Default)
```bash
curl -X GET \
  "http://localhost:5000/api/notes/getNotes?task_id=1" \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json"

# Expected: 200 or 204
# Response includes: count, page (1), limit (20), data
```

### Test 2: Specific Page and Limit
```bash
curl -X GET \
  "http://localhost:5000/api/notes/getNotes?task_id=1&page=2&limit=10" \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json"

# Expected: 200 or 204
# Response: page=2, limit=10, count=10 or less
```

### Test 3: Date Filtering - From Date Only
```bash
curl -X GET \
  "http://localhost:5000/api/notes/getNotes?task_id=1&fromDate=2024-01-01" \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json"

# Expected: 200 or 204
# Response includes: fromDate field
```

### Test 4: Date Filtering - To Date Only
```bash
curl -X GET \
  "http://localhost:5000/api/notes/getNotes?task_id=1&toDate=2024-12-31" \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json"

# Expected: 200 or 204
# Response includes: toDate field
```

### Test 5: Date Range (From + To)
```bash
curl -X GET \
  "http://localhost:5000/api/notes/getNotes?task_id=1&fromDate=2024-01-01&toDate=2024-12-31" \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json"

# Expected: 200 or 204
# All notes in 2024
```

### Test 6: Combined Pagination + Date Range
```bash
curl -X GET \
  "http://localhost:5000/api/notes/getNotes?task_id=1&page=1&limit=5&fromDate=2024-06-01&toDate=2024-06-30" \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json"

# Expected: 200 or 204
# June 2024 notes, first 5
```

### Test 7: Error - Missing Task ID
```bash
curl -X GET \
  "http://localhost:5000/api/notes/getNotes" \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json"

# Expected: 400 Bad Request
# Message: task_id is required
```

### Test 8: Error - Invalid Limit (> 100)
```bash
curl -X GET \
  "http://localhost:5000/api/notes/getNotes?task_id=1&limit=150" \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json"

# Expected: 400 Bad Request
# Message: limit must be <= 100
```

### Test 9: Error - Invalid Date Range
```bash
curl -X GET \
  "http://localhost:5000/api/notes/getNotes?task_id=1&fromDate=2024-12-31&toDate=2024-01-01" \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json"

# Expected: 400 Bad Request
# Message: fromDate must be before or equal to toDate
```

### Test 10: Error - Unauthorized
```bash
curl -X GET \
  "http://localhost:5000/api/notes/getNotes?task_id=1" \
  -H "Authorization: Bearer invalid_token" \
  -H "Content-Type: application/json"

# Expected: 401 Unauthorized
```

---

## Testing: GET Focus Sessions by User

### Test 1: Basic User Sessions (Default Pagination)
```bash
curl -X GET \
  "http://localhost:5000/api/focus/sessions/user" \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json"

# Expected: 200 or 204
# Response: All user's sessions, default pagination
```

### Test 2: User Sessions - Page 2, Limit 15
```bash
curl -X GET \
  "http://localhost:5000/api/focus/sessions/user?page=2&limit=15" \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json"

# Expected: 200 or 204
# Response: page=2, limit=15
```

### Test 3: User Sessions - This Month
```bash
curl -X GET \
  "http://localhost:5000/api/focus/sessions/user?fromDate=2024-09-01&toDate=2024-09-30" \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json"

# Expected: 200 or 204
# Response: Sessions from Sept 2024
```

### Test 4: User Sessions - Last Week
```bash
curl -X GET \
  "http://localhost:5000/api/focus/sessions/user?fromDate=2024-08-25&toDate=2024-08-31" \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json"

# Expected: 200 or 204
# Response: Sessions from last week
```

### Test 5: User Sessions - Combined
```bash
curl -X GET \
  "http://localhost:5000/api/focus/sessions/user?page=1&limit=10&fromDate=2024-09-01&toDate=2024-09-30" \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json"

# Expected: 200 or 204
# Response: First 10 Sept sessions
```

---

## Testing: GET Focus Sessions by Task

### Test 1: Task Sessions - Default Pagination
```bash
TASK_ID=456
curl -X GET \
  "http://localhost:5000/api/focus/sessions/${TASK_ID}" \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json"

# Expected: 200 or 204
# Response: All sessions for task 456
```

### Test 2: Task Sessions - Page 2, Limit 20
```bash
TASK_ID=456
curl -X GET \
  "http://localhost:5000/api/focus/sessions/${TASK_ID}?page=2&limit=20" \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json"

# Expected: 200 or 204
# Response: page=2, limit=20
```

### Test 3: Task Sessions - Date Range
```bash
TASK_ID=456
curl -X GET \
  "http://localhost:5000/api/focus/sessions/${TASK_ID}?fromDate=2024-08-01&toDate=2024-08-31" \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json"

# Expected: 200 or 204
# Response: August sessions for task
```

### Test 4: Task Sessions - Combined
```bash
TASK_ID=456
curl -X GET \
  "http://localhost:5000/api/focus/sessions/${TASK_ID}?page=2&limit=25&fromDate=2024-08-01&toDate=2024-08-31" \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json"

# Expected: 200 or 204
# Response: Page 2 (25 items) of August sessions
```

### Test 5: Task Sessions - Error Invalid Task ID
```bash
curl -X GET \
  "http://localhost:5000/api/focus/sessions/invalid" \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json"

# Expected: 400 Bad Request
# Message: taskId must be numeric
```

### Test 6: Task Sessions - Non-existent Task
```bash
curl -X GET \
  "http://localhost:5000/api/focus/sessions/99999" \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json"

# Expected: 204 No Content
# Message: No sessions found (or empty data)
```

---

## Testing: Edge Cases

### Test 1: Max Limit (100)
```bash
curl -X GET \
  "http://localhost:5000/api/notes/getNotes?task_id=1&limit=100" \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json"

# Expected: 200 or 204
# Response: Up to 100 items
```

### Test 2: First Day of Year
```bash
curl -X GET \
  "http://localhost:5000/api/focus/sessions/user?fromDate=2024-01-01&toDate=2024-01-01" \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json"

# Expected: 200 or 204
# Response: Sessions from Jan 1 only
```

### Test 3: Entire Year Range
```bash
curl -X GET \
  "http://localhost:5000/api/notes/getNotes?task_id=1&fromDate=2024-01-01&toDate=2024-12-31" \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json"

# Expected: 200 or 204
# Response: All 2024 notes
```

### Test 4: Deep Pagination
```bash
curl -X GET \
  "http://localhost:5000/api/focus/sessions/user?page=100&limit=10" \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json"

# Expected: 200 or 204
# Response: Empty if only 1000 items total
```

### Test 5: Minimal Time Range
```bash
curl -X GET \
  "http://localhost:5000/api/notes/getNotes?task_id=1&fromDate=2024-06-15&toDate=2024-06-15" \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json"

# Expected: 200 or 204
# Response: Notes from exactly June 15
```

---

## Response Inspection Examples

### Pretty Print JSON Response
```bash
curl -s -X GET \
  "http://localhost:5000/api/notes/getNotes?task_id=1&page=1&limit=5" \
  -H "Authorization: Bearer $TOKEN" | jq '.'
```

### Check Only Status Code
```bash
curl -s -o /dev/null -w "%{http_code}\n" \
  -X GET \
  "http://localhost:5000/api/notes/getNotes?task_id=1" \
  -H "Authorization: Bearer $TOKEN"

# Expected: 200, 204, 400, or 401
```

### Extract Count from Response
```bash
curl -s -X GET \
  "http://localhost:5000/api/notes/getNotes?task_id=1" \
  -H "Authorization: Bearer $TOKEN" | jq '.count'
```

### Extract Page Info
```bash
curl -s -X GET \
  "http://localhost:5000/api/notes/getNotes?task_id=1&page=2&limit=10" \
  -H "Authorization: Bearer $TOKEN" | jq '{page: .page, limit: .limit, count: .count}'

# Output: {"page":2,"limit":10,"count":10}
```

### Extract Data Array Length
```bash
curl -s -X GET \
  "http://localhost:5000/api/notes/getNotes?task_id=1" \
  -H "Authorization: Bearer $TOKEN" | jq '.data | length'
```

---

## Batch Testing Script

Create `test.sh`:
```bash
#!/bin/bash

TOKEN="your_jwt_token"
BASE_URL="http://localhost:5000/api"

echo "=== Testing GET Notes by Task ==="

echo "Test 1: Basic pagination"
curl -s -X GET "$BASE_URL/notes/getNotes?task_id=1" \
  -H "Authorization: Bearer $TOKEN" | jq '.page, .limit, .count'

echo "\nTest 2: Page 2, Limit 5"
curl -s -X GET "$BASE_URL/notes/getNotes?task_id=1&page=2&limit=5" \
  -H "Authorization: Bearer $TOKEN" | jq '.page, .limit, .count'

echo "\nTest 3: Date range 2024"
curl -s -X GET "$BASE_URL/notes/getNotes?task_id=1&fromDate=2024-01-01&toDate=2024-12-31" \
  -H "Authorization: Bearer $TOKEN" | jq '.count'

echo "\n=== Testing Focus Sessions by User ==="

echo "Test 4: User sessions default"
curl -s -X GET "$BASE_URL/focus/sessions/user" \
  -H "Authorization: Bearer $TOKEN" | jq '.count'

echo "\nTest 5: User sessions Sept 2024"
curl -s -X GET "$BASE_URL/focus/sessions/user?fromDate=2024-09-01&toDate=2024-09-30" \
  -H "Authorization: Bearer $TOKEN" | jq '.count'

echo "\n=== Testing Focus Sessions by Task ==="

echo "Test 6: Task 456 sessions"
curl -s -X GET "$BASE_URL/focus/sessions/456" \
  -H "Authorization: Bearer $TOKEN" | jq '.count'

echo "\nTest 7: Task 456 Sept sessions"
curl -s -X GET "$BASE_URL/focus/sessions/456?fromDate=2024-09-01&toDate=2024-09-30" \
  -H "Authorization: Bearer $TOKEN" | jq '.count'

echo "\n✅ Testing completed"
```

Run it:
```bash
chmod +x test.sh
./test.sh
```

---

## Using Postman

### Import Collection Template:
```json
{
  "info": {
    "name": "Pagination API Tests",
    "schema": "https://schema.getpostman.com/json/collection/v2.1.0/collection.json"
  },
  "auth": {
    "type": "bearer",
    "bearer": [
      {
        "key": "token",
        "value": "{{token}}",
        "type": "string"
      }
    ]
  },
  "item": [
    {
      "name": "Notes - Basic Pagination",
      "request": {
        "method": "GET",
        "url": {
          "raw": "{{baseUrl}}/notes/getNotes?task_id=1",
          "protocol": "http",
          "host": ["localhost:5000", "api"],
          "path": ["notes", "getNotes"],
          "query": [
            {"key": "task_id", "value": "1"}
          ]
        }
      }
    },
    {
      "name": "Focus Sessions - User",
      "request": {
        "method": "GET",
        "url": {
          "raw": "{{baseUrl}}/focus/sessions/user?page=1&limit=20",
          "protocol": "http",
          "host": ["localhost:5000", "api"],
          "path": ["focus", "sessions", "user"],
          "query": [
            {"key": "page", "value": "1"},
            {"key": "limit", "value": "20"}
          ]
        }
      }
    }
  ]
}
```

### Set Variables in Postman:
1. `{{baseUrl}}` = http://localhost:5000/api
2. `{{token}}` = Your JWT token
3. `{{taskId}}` = 1 (or your test task ID)

---

## Monitoring Performance

### Check Response Time
```bash
curl -w "\nTime: %{time_total}s\n" -s -X GET \
  "http://localhost:5000/api/notes/getNotes?task_id=1" \
  -H "Authorization: Bearer $TOKEN" > /dev/null
```

### Compare Pagination vs Date Filtering Performance
```bash
echo "Pagination only:"
time curl -s -X GET \
  "http://localhost:5000/api/notes/getNotes?task_id=1&page=1&limit=100" \
  -H "Authorization: Bearer $TOKEN" > /dev/null

echo "\nWith date filtering:"
time curl -s -X GET \
  "http://localhost:5000/api/notes/getNotes?task_id=1&page=1&limit=100&fromDate=2024-01-01&toDate=2024-12-31" \
  -H "Authorization: Bearer $TOKEN" > /dev/null
```

---

## Debugging Errors

### Check Error Messages
```bash
# Error message extraction
curl -s -X GET \
  "http://localhost:5000/api/notes/getNotes?task_id=1&limit=101" \
  -H "Authorization: Bearer $TOKEN" | jq '.message'
```

### Check Response Headers
```bash
curl -i -X GET \
  "http://localhost:5000/api/notes/getNotes?task_id=1" \
  -H "Authorization: Bearer $TOKEN"
```

### Verbose Output
```bash
curl -v -X GET \
  "http://localhost:5000/api/notes/getNotes?task_id=1" \
  -H "Authorization: Bearer $TOKEN"
```

---
