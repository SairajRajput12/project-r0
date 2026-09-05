# Test Cases for Pagination & Date Filtering

## Overview

This document provides comprehensive test cases for the pagination and date range filtering implementation across:
- GET Tasks by user
- GET Notes by task
- GET Focus sessions by user
- GET Focus sessions by task

---

## Test Files

### 1. **notes.test.js** - Service Layer Tests
Location: `src/modules/notes/notes.test.js`

Unit tests for the notes service layer focusing on `getNotesByTaskId()` function.

#### Test Coverage:

**Pagination Tests:**
- Default pagination (page=1, limit=20)
- Custom page and limit
- Max limit handling (100)
- Correct skip calculation: `skip = (page - 1) * limit`

**Date Range Filtering:**
- Filter by `fromDate` only
- Filter by `toDate` only
- Filter by both `fromDate` and `toDate`
- Validation: `fromDate` must be ≤ `toDate`

**Combined Tests:**
- Apply pagination and date filtering together
- Verify metadata includes all parameters

**Error Handling:**
- Missing `task_id` → 422 error
- No notes found → 404 error
- Activity log stored on success

**Response Format:**
- Correct response structure returned
- Includes `message`, `notes`, `count`, `page`, `limit`, `activity`

#### Running Notes Tests:
```bash
npm test -- src/modules/notes/notes.test.js
```

---

### 2. **focus.test.js** - Service Layer Tests
Location: `src/modules/focus/focus.test.js`

Unit tests for the focus service layer covering both user and task session retrieval.

#### Test Coverage:

**GET Focus Sessions by User:**

Pagination Tests:
- Default pagination (page=1, limit=20)
- Specific page retrieval
- Custom limit handling
- Correct skip calculation for various combinations

Date Range Filtering:
- Filter by `fromDate`
- Filter by `toDate`
- Filter by both dates
- Validation: `fromDate` ≤ `toDate`

Response Format:
- Correct structure with all pagination metadata
- Includes `fromDate` and `toDate` in response

**GET Focus Sessions by Task:**

Pagination Tests:
- Default pagination
- Page 3 with limit 15
- Skip calculation verification

Date Range Filtering:
- Date filtering for task sessions
- Both date range filtering
- Combined pagination and filtering

Combined Tests:
- Apply page 2, limit 25 with date range

**Edge Cases:**
- Empty results handling
- Max limit (100)
- Single result
- Multiple results

#### Running Focus Tests:
```bash
npm test -- src/modules/focus/focus.test.js
```

---

### 3. **pagination.integration.test.js** - Integration/API Layer Tests
Location: `test/integration/pagination.integration.test.js`

End-to-end tests using Supertest for actual API endpoint testing.

#### Test Coverage:

**Notes API (`GET /api/notes/getNotes`)**

Pagination:
```bash
Query: ?task_id=1
Query: ?task_id=1&page=2&limit=10
Query: ?task_id=1&limit=101  # Should fail - max 100
Query: ?task_id=1&page=0     # Should fail - min 1
```

Date Filtering:
```bash
Query: ?task_id=1&fromDate=2024-01-01
Query: ?task_id=1&toDate=2024-12-31
Query: ?task_id=1&fromDate=2024-01-01&toDate=2024-12-31
Query: ?task_id=1&fromDate=2024-12-31&toDate=2024-01-01  # Should fail
```

Combined:
```bash
Query: ?task_id=1&page=2&limit=15&fromDate=2024-01-01&toDate=2024-12-31
```

**Focus API - User Sessions (`GET /api/focus/sessions/user`)**

Pagination:
```bash
Query: (default)
Query: ?page=2&limit=15
Query: ?limit=150  # Should fail
Query: ?page=-1    # Should fail
```

Date Filtering:
```bash
Query: ?fromDate=2024-01-01
Query: ?toDate=2024-12-31
Query: ?fromDate=2024-01-01&toDate=2024-12-31
Query: ?fromDate=2024-12-31&toDate=2024-01-01  # Should fail
```

**Focus API - Task Sessions (`GET /api/focus/sessions/:taskId`)**

Pagination:
```bash
Route: /api/focus/sessions/1
Route: /api/focus/sessions/1?page=3&limit=25
Route: /api/focus/sessions/9999
Route: /api/focus/sessions/invalid  # Should fail
```

Date Filtering:
```bash
Route: /api/focus/sessions/1?fromDate=2024-01-01
Route: /api/focus/sessions/1?toDate=2024-12-31
Route: /api/focus/sessions/1?fromDate=2024-01-01&toDate=2024-12-31
```

**Authentication Tests:**
- Missing authorization header → 401
- Invalid token → 401
- Valid token → Success

#### Running Integration Tests:
```bash
npm test -- test/integration/pagination.integration.test.js
npm test -- test/integration/pagination.integration.test.js --testNamePattern="Notes API"
npm test -- test/integration/pagination.integration.test.js --testNamePattern="Focus Sessions"
```

---

## Test Execution

### Run All Tests:
```bash
npm test
```

### Run Specific Test Suite:
```bash
npm test -- notes.test.js
npm test -- focus.test.js
npm test -- pagination.integration.test.js
```

### Run Specific Test Case:
```bash
npm test -- notes.test.js --testNamePattern="Pagination"
npm test -- focus.test.js --testNamePattern="Date Range"
npm test -- pagination.integration.test.js --testNamePattern="Combined"
```

### Run with Coverage:
```bash
npm test -- --coverage
npm test -- --coverage --collectCoverageFrom="src/modules/notes/**/*.js"
npm test -- --coverage --collectCoverageFrom="src/modules/focus/**/*.js"
```

---

## Expected Response Objects

### Notes API Response (200):
```json
{
  "success": true,
  "message": "Notes found successfully",
  "count": 20,
  "page": 1,
  "limit": 20,
  "fromDate": "2024-01-01T00:00:00.000Z",
  "toDate": "2024-12-31T00:00:00.000Z",
  "data": [
    {
      "id": 1,
      "task_id": 1,
      "title": "Note Title",
      "content": "Note content",
      "created_at": "2024-06-15T10:00:00.000Z"
    }
  ]
}
```

### Notes API Response (204 - No Content):
```
Status: 204 No Content
```

### Focus Sessions API Response (200):
```json
{
  "success": true,
  "message": "Focus sessions fetched successfully.",
  "count": 15,
  "page": 1,
  "limit": 20,
  "fromDate": "2024-01-01T00:00:00.000Z",
  "toDate": "2024-12-31T00:00:00.000Z",
  "data": [
    {
      "id": 1,
      "userId": 123,
      "taskId": 456,
      "startTime": "2024-01-15T10:00:00.000Z",
      "endTime": "2024-01-15T11:00:00.000Z",
      "duration": 3600
    }
  ]
}
```

---

## API Query Parameters Reference

### Pagination Parameters:
| Parameter | Type | Default | Min | Max | Description |
|-----------|------|---------|-----|-----|-------------|
| `page` | number | 1 | 1 | - | Page number |
| `limit` | number | 20 | 1 | 100 | Items per page |

### Date Filtering Parameters:
| Parameter | Type | Format | Optional | Description |
|-----------|------|--------|----------|-------------|
| `fromDate` | date | 2024-01-01 or ISO 8601 | Yes | Start date (inclusive) |
| `toDate` | date | 2024-12-31 or ISO 8601 | Yes | End date (inclusive) |

### Validation Rules:
- `fromDate` ≤ `toDate` (when both provided)
- `page` ≥ 1
- `limit` ≥ 1 and ≤ 100
- `task_id` required for notes endpoints
- `taskId` required for task-specific focus endpoints
- Invalid date format → 400 Bad Request
- Missing required parameters → 400 Bad Request

---

## Test Scenarios Checklist

### ✅ Completed Test Coverage:

**Pagination:**
- [x] Default pagination values
- [x] Custom page/limit
- [x] Page boundary testing (page 1, 2, 3, 999)
- [x] Limit edge cases (1, 10, 20, 50, 100)
- [x] Skip calculation for various combinations
- [x] Validation (min/max values)

**Date Filtering:**
- [x] fromDate filtering
- [x] toDate filtering
- [x] Date range filtering (both)
- [x] Date validation (fromDate ≤ toDate)
- [x] ISO 8601 date format support
- [x] Optional date parameters

**Combined Operations:**
- [x] Pagination + date filtering together
- [x] Metadata in responses

**Error Handling:**
- [x] Missing required parameters (422)
- [x] Invalid values (400)
- [x] No results found (204)
- [x] Unauthorized access (401)
- [x] Activity logging

**Response Format:**
- [x] Correct response structure
- [x] Pagination metadata included
- [x] Date filters included
- [x] Data array present
- [x] Count accurate

**Edge Cases:**
- [x] Empty results
- [x] Single result
- [x] Max results (100 limit)
- [x] Invalid dates
- [x] Transaction dates

---

## Manual Testing with cURL

### Notes API:
```bash
# Basic request
curl -H "Authorization: Bearer TOKEN" \
  "http://localhost:5000/api/notes/getNotes?task_id=1"

# With pagination
curl -H "Authorization: Bearer TOKEN" \
  "http://localhost:5000/api/notes/getNotes?task_id=1&page=2&limit=10"

# With date filtering
curl -H "Authorization: Bearer TOKEN" \
  "http://localhost:5000/api/notes/getNotes?task_id=1&fromDate=2024-01-01&toDate=2024-12-31"

# Combined
curl -H "Authorization: Bearer TOKEN" \
  "http://localhost:5000/api/notes/getNotes?task_id=1&page=2&limit=15&fromDate=2024-01-01&toDate=2024-12-31"
```

### Focus Sessions - User:
```bash
# Basic request
curl -H "Authorization: Bearer TOKEN" \
  "http://localhost:5000/api/focus/sessions/user"

# With pagination
curl -H "Authorization: Bearer TOKEN" \
  "http://localhost:5000/api/focus/sessions/user?page=2&limit=15"

# With date filtering
curl -H "Authorization: Bearer TOKEN" \
  "http://localhost:5000/api/focus/sessions/user?fromDate=2024-01-01&toDate=2024-12-31"
```

### Focus Sessions - Task:
```bash
# Basic request
curl -H "Authorization: Bearer TOKEN" \
  "http://localhost:5000/api/focus/sessions/1"

# With pagination
curl -H "Authorization: Bearer TOKEN" \
  "http://localhost:5000/api/focus/sessions/1?page=2&limit=20"

# With date filtering
curl -H "Authorization: Bearer TOKEN" \
  "http://localhost:5000/api/focus/sessions/1?fromDate=2024-01-01&toDate=2024-12-31"
```

---

## Debugging Tips

1. **Check Pagination Calculation:**
   - Verify `skip = (page - 1) * limit`
   - For page 2, limit 10: skip should be 10

2. **Date Filtering Issues:**
   - Ensure dates are in correct format
   - Check database column names: `created_at` (notes), `startTime` (sessions)
   - Verify timezone handling

3. **Response Metadata:**
   - Count should match array length
   - Page should match request
   - Limit should match request (or max 100)

4. **Error Messages:**
   - 422: Required parameter missing
   - 400: Invalid parameter value
   - 404: Resource not found
   - 401: Authentication failed

---
