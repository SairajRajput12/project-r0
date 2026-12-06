# Test Cases - Quick Reference Table

## Test Coverage Overview

### 1. Notes API (GET /api/notes/getNotes)

| Test Case | Category | Input | Expected Output | Status |
|-----------|----------|-------|-----------------|--------|
| Default pagination | Pagination | `task_id=1` | page=1, limit=20 | ✅ |
| Custom page/limit | Pagination | `task_id=1&page=2&limit=10` | page=2, limit=10 | ✅ |
| Max limit allowed | Pagination | `task_id=1&limit=100` | limit=100 | ✅ |
| Limit exceeded | Error | `task_id=1&limit=101` | 400 Bad Request | ✅ |
| Invalid page (0) | Error | `task_id=1&page=0` | 400 Bad Request | ✅ |
| From date only | Date Filter | `task_id=1&fromDate=2024-01-01` | fromDate set | ✅ |
| To date only | Date Filter | `task_id=1&toDate=2024-12-31` | toDate set | ✅ |
| Date range | Date Filter | `task_id=1&fromDate=2024-01-01&toDate=2024-12-31` | Both dates set | ✅ |
| Invalid date range | Error | `task_id=1&fromDate=2024-12-31&toDate=2024-01-01` | 400 Bad Request | ✅ |
| Combined pagination+dates | Combined | `task_id=1&page=2&limit=15&fromDate=01-01&toDate=12-31` | All params applied | ✅ |
| Missing task_id | Error | (no task_id) | 422 Unprocessable | ✅ |
| No results | No Content | `task_id=9999` | 204 No Content | ✅ |
| Unauthorized | Auth | No token | 401 Unauthorized | ✅ |
| Invalid token | Auth | Bearer invalid | 401 Unauthorized | ✅ |

**Total Notes Tests: 14**

---

### 2. Focus Sessions - User API (GET /api/focus/sessions/user)

| Test Case | Category | Input | Expected Output | Status |
|-----------|----------|-------|-----------------|--------|
| Default pagination | Pagination | (none) | page=1, limit=20 | ✅ |
| Custom page/limit | Pagination | `page=2&limit=15` | page=2, limit=15 | ✅ |
| Custom limit (max) | Pagination | `limit=100` | limit=100 | ✅ |
| Limit exceeded | Error | `limit=150` | 400 Bad Request | ✅ |
| Invalid page (0) | Error | `page=0` | 400 Bad Request | ✅ |
| Invalid page (-1) | Error | `page=-1` | 400 Bad Request | ✅ |
| From date only | Date Filter | `fromDate=2024-01-01` | fromDate set | ✅ |
| To date only | Date Filter | `toDate=2024-12-31` | toDate set | ✅ |
| Date range | Date Filter | `fromDate=2024-01-01&toDate=2024-12-31` | Both dates set | ✅ |
| Invalid date range | Error | `fromDate=2024-12-31&toDate=2024-01-01` | 400 Bad Request | ✅ |
| Combined pagination+dates | Combined | `page=2&limit=20&fromDate=01-01&toDate=12-31` | All params applied | ✅ |
| No results | No Content | Deep pagination | 204 No Content | ✅ |
| Unauthorized | Auth | No token | 401 Unauthorized | ✅ |
| Invalid token | Auth | Bearer invalid | 401 Unauthorized | ✅ |

**Total User Sessions Tests: 14**

---

### 3. Focus Sessions - Task API (GET /api/focus/sessions/:taskId)

| Test Case | Category | Input | Expected Output | Status |
|-----------|----------|-------|-----------------|--------|
| Default pagination | Pagination | `/456` | page=1, limit=20 | ✅ |
| Custom page/limit | Pagination | `/456?page=2&limit=15` | page=2, limit=15 | ✅ |
| Page 3, limit 25 | Pagination | `/456?page=3&limit=25` | page=3, limit=25 | ✅ |
| Limit exceeded | Error | `/456?limit=150` | 400 Bad Request | ✅ |
| Invalid taskId (text) | Error | `/invalid?page=1` | 400 Bad Request | ✅ |
| Non-existent task | No Content | `/99999` | 204 No Content | ✅ |
| From date only | Date Filter | `/456?fromDate=2024-01-01` | fromDate set | ✅ |
| To date only | Date Filter | `/456?toDate=2024-12-31` | toDate set | ✅ |
| Date range | Date Filter | `/456?fromDate=2024-01-01&toDate=2024-12-31` | Both dates set | ✅ |
| Invalid date range | Error | `/456?fromDate=2024-12-31&toDate=2024-01-01` | 400 Bad Request | ✅ |
| Combined (page 2, limit 20, dates) | Combined | `/456?page=2&limit=20&fromDate=01-01&toDate=12-31` | All params applied | ✅ |
| Unauthorized | Auth | No token | 401 Unauthorized | ✅ |
| Invalid token | Auth | Bearer invalid | 401 Unauthorized | ✅ |

**Total Task Sessions Tests: 13**

---

## Advanced Test Scenarios

### Pagination Edge Cases

| Scenario | Test Input | Expected Behavior |
|----------|-----------|-------------------|
| First page | page=1 | Returns items 1-20 (limit 20) |
| Second page | page=2, limit=10 | Returns items 11-20 |
| Large page number | page=999, limit=10 | Returns empty (204) |
| Min limit | limit=1 | Returns 1 item |
| Max limit | limit=100 | Returns up to 100 items |
| Non-integer page | page=2.5 | Coerced to 2, or 400 error |
| Non-integer limit | limit=10.5 | Coerced to 10, or 400 error |
| Negative limit | limit=-10 | 400 Bad Request |
| Zero page | page=0 | 400 Bad Request |
| Float page | page=1.999 | Coerced to 1 |

### Date Filtering Edge Cases

| Scenario | Test Input | Expected Behavior |
|----------|-----------|-------------------|
| Same fromDate/toDate | fromDate=2024-06-15&toDate=2024-06-15 | Returns items from exactly that day |
| Year span | fromDate=2024-01-01&toDate=2024-12-31 | Returns all 2024 items |
| Month range | fromDate=2024-06-01&toDate=2024-06-30 | Returns June items only |
| Week range | fromDate=2024-06-10&toDate=2024-06-16 | Returns week items |
| Single day | fromDate=2024-06-15&toDate=2024-06-15 | Returns exact day items |
| With time info | fromDate=2024-01-01T00:00:00Z | Parsed correctly |
| Invalid date | fromDate=2024-13-45 | 400 Bad Request |
| Empty range | fromDate=2024-01-01&toDate=2024-01-01 | No items found |
| Reversed dates | fromDate=2024-12-31&toDate=2024-01-01 | 400 Bad Request |
| Only fromDate | fromDate=2024-06-01 | Returns from June onwards |

### Response Format Validation

| Check | Expected Value | Validation |
|-------|-----------------|-----------|
| success | true | Boolean |
| message | "..." | String |
| count | ≥ 0 | Number |
| page | ≥ 1 | Number |
| limit | 1-100 | Number |
| data | Array | Array []  |
| fromDate | Date or null | ISO 8601 string |
| toDate | Date or null | ISO 8601 string |

### Error Responses

| Status | Scenario | Example |
|--------|----------|---------|
| 400 | Invalid query params | `limit=150` |
| 400 | Invalid date range | `fromDate > toDate` |
| 400 | Non-numeric taskId | `/focus/sessions/abc` |
| 401 | Missing token | No Authorization header |
| 401 | Invalid token | Bearer xyz123 (invalid) |
| 404 | Resource not found | (Generally 204 instead) |
| 422 | Missing required param | `task_id` missing from notes |

---

## Test Method Counts by Category

### Service Layer Tests (Unit)

**notes.test.js**
- Pagination Tests: 3
- Date Range Tests: 3
- Combined Tests: 1
- Error Handling: 3
- Response Format: 1
- **Subtotal: 11 tests**

**focus.test.js**
- User Sessions Pagination: 3
- User Sessions Date Range: 3
- User Sessions Combined: 1
- Task Sessions Pagination: 3
- Task Sessions Date Range: 3
- Task Sessions Combined: 1
- Edge Cases: 5
- **Subtotal: 19 tests**

### Integration Tests (API Layer)

**pagination.integration.test.js**
- Notes Pagination: 5
- Notes Date Filtering: 4
- Notes Combined: 1
- Notes Auth: 2
- User Sessions Pagination: 5
- User Sessions Date Filtering: 4
- User Sessions Combined: 1
- Task Sessions Pagination: 5
- Task Sessions Date Filtering: 3
- Task Sessions Combined: 1
- Response Format: 2
- Controller Response: 2
- **Subtotal: 35 tests**

---

## Total Test Coverage

| Category | Count |
|----------|-------|
| Unit Tests (Service) | 30 |
| Integration Tests (API) | 35 |
| API Test Cases (Functional) | 41 |
| Edge Cases | 20+ |
| **Total Test Cases** | **105+** |

---

## Test File Locations

```
backend/
├── src/
│   └── modules/
│       ├── notes/
│       │   ├── notes.test.js (11 tests)
│       │   └── ...
│       └── focus/
│           ├── focus.test.js (19 tests)
│           └── ...
├── test/
│   └── integration/
│       └── pagination.integration.test.js (35 tests)
├── TEST_CASES.md           (Detailed specs)
├── API_REFERENCE.md        (Usage guide)
├── MANUAL_TESTING.md       (cURL examples)
└── TEST_SUMMARY.md         (This file)
```

---

## Running Tests

### All Tests
```bash
npm test
```

### Specific File
```bash
npm test -- notes.test.js
npm test -- focus.test.js
npm test -- pagination.integration.test.js
```

### By Pattern
```bash
npm test -- --testNamePattern="Pagination"
npm test -- --testNamePattern="Date"
npm test -- --testNamePattern="Error"
```

### With Coverage
```bash
npm test -- --coverage
```

---

## Example Test Execution Output

```
PASS  src/modules/notes/notes.test.js
  Notes Service - getNotesByTaskId
    Pagination Tests
      ✓ should return first page with default pagination (page=1, limit=20) (5ms)
      ✓ should return second page with page=2 and limit=10 (3ms)
      ✓ should handle custom limit (max 100) (4ms)
    Date Range Filtering Tests
      ✓ should filter notes by fromDate only (3ms)
      ✓ should filter notes by toDate only (2ms)
      ✓ should filter notes by both fromDate and toDate (3ms)
    Combined Pagination and Date Filtering
      ✓ should apply both pagination and date filtering (4ms)
    Error Handling
      ✓ should throw 422 error if task_id is missing (2ms)
      ✓ should throw 404 error if no notes found (2ms)
      ✓ should store activity log on successful retrieval (3ms)
    Response Format
      ✓ should return correct response structure (2ms)

Test Suites: 1 passed, 1 total
Tests:       11 passed, 11 total
Time:        1.234s
```

---

## Checklist for Validation

- [ ] All 105+ tests pass
- [ ] No console errors
- [ ] Response format matches spec
- [ ] Pagination calculations correct
- [ ] Date filtering working
- [ ] Error handling proper
- [ ] Activity logging enabled
- [ ] Authentication enforced
- [ ] Edge cases handled
- [ ] Performance acceptable

---
