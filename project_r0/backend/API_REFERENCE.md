# API Quick Reference - Pagination & Date Filtering

## Endpoints Summary

### 1. GET Tasks by User ✅ (Already Implemented)
```
GET /api/tasks/getTasks
```
**Query Parameters:**
- `page` (optional, default: 1, min: 1)
- `limit` (optional, default: 20, max: 100)
- `fromDate` (optional, format: ISO 8601)
- `toDate` (optional, format: ISO 8601)

**Examples:**
```bash
# Page 1, 20 items (default)
GET /api/tasks/getTasks

# Page 2, 15 items per page
GET /api/tasks/getTasks?page=2&limit=15

# Tasks created in 2024
GET /api/tasks/getTasks?fromDate=2024-01-01&toDate=2024-12-31

# All parameters combined
GET /api/tasks/getTasks?page=2&limit=10&fromDate=2024-01-01&toDate=2024-12-31
```

**Response (200 OK):**
```json
{
  "success": true,
  "message": "Task(s) fetched successfully",
  "count": 20,
  "page": 1,
  "limit": 20,
  "fromDate": "2024-01-01T00:00:00.000Z",
  "toDate": "2024-12-31T00:00:00.000Z",
  "data": [...]
}
```

---

### 2. GET Notes by Task ✅ (NEW - With Pagination & Date Filtering)
```
GET /api/notes/getNotes
```
**Query Parameters:**
- `task_id` (required)
- `page` (optional, default: 1, min: 1)
- `limit` (optional, default: 20, max: 100)
- `fromDate` (optional, format: ISO 8601)
- `toDate` (optional, format: ISO 8601)

**Examples:**
```bash
# Get notes for task 1 (default pagination)
GET /api/notes/getNotes?task_id=1

# Get notes for task 1, page 2, 15 per page
GET /api/notes/getNotes?task_id=1&page=2&limit=15

# Get notes for task 1 created in Jan-Mar 2024
GET /api/notes/getNotes?task_id=1&fromDate=2024-01-01&toDate=2024-03-31

# All parameters
GET /api/notes/getNotes?task_id=1&page=2&limit=10&fromDate=2024-01-01&toDate=2024-12-31
```

**Response (200 OK):**
```json
{
  "success": true,
  "message": "Notes Found Successfully",
  "count": 15,
  "page": 2,
  "limit": 10,
  "fromDate": "2024-01-01T00:00:00.000Z",
  "toDate": "2024-12-31T00:00:00.000Z",
  "data": [
    {
      "id": 11,
      "task_id": 1,
      "title": "Note Title",
      "content": "Note content",
      "created_at": "2024-06-15T10:30:00.000Z",
      "updated_at": "2024-06-15T10:30:00.000Z"
    }
  ]
}
```

**Response (204 No Content):** No notes found

---

### 3. GET Focus Sessions by User ✅ (NEW - With Pagination & Date Filtering)
```
GET /api/focus/sessions/user
```
**Query Parameters:**
- `page` (optional, default: 1, min: 1)
- `limit` (optional, default: 20, max: 100)
- `fromDate` (optional, format: ISO 8601)
- `toDate` (optional, format: ISO 8601)

**Examples:**
```bash
# Get all user focus sessions (default pagination)
GET /api/focus/sessions/user

# Get sessions page 3, 25 per page
GET /api/focus/sessions/user?page=3&limit=25

# Get sessions from last month
GET /api/focus/sessions/user?fromDate=2024-08-01&toDate=2024-08-31

# All parameters
GET /api/focus/sessions/user?page=2&limit=20&fromDate=2024-01-01&toDate=2024-12-31
```

**Response (200 OK):**
```json
{
  "success": true,
  "message": "Focus sessions fetched successfully.",
  "count": 25,
  "page": 3,
  "limit": 25,
  "fromDate": "2024-01-01T00:00:00.000Z",
  "toDate": "2024-12-31T00:00:00.000Z",
  "data": [
    {
      "id": 51,
      "userId": 123,
      "taskId": 456,
      "startTime": "2024-08-15T09:00:00.000Z",
      "endTime": "2024-08-15T10:30:00.000Z",
      "duration": 5400
    }
  ]
}
```

**Response (204 No Content):** No sessions found

---

### 4. GET Focus Sessions by Task ✅ (NEW - With Pagination & Date Filtering)
```
GET /api/focus/sessions/:taskId
```
**Path Parameters:**
- `taskId` (required, must be numeric)

**Query Parameters:**
- `page` (optional, default: 1, min: 1)
- `limit` (optional, default: 20, max: 100)
- `fromDate` (optional, format: ISO 8601)
- `toDate` (optional, format: ISO 8601)

**Examples:**
```bash
# Get all sessions for task 456 (default pagination)
GET /api/focus/sessions/456

# Get sessions for task 456, page 2, 15 per page
GET /api/focus/sessions/456?page=2&limit=15

# Get sessions for task 456 from June 2024
GET /api/focus/sessions/456?fromDate=2024-06-01&toDate=2024-06-30

# All parameters
GET /api/focus/sessions/456?page=2&limit=20&fromDate=2024-01-01&toDate=2024-12-31
```

**Response (200 OK):**
```json
{
  "success": true,
  "message": "Focus sessions fetched successfully.",
  "count": 15,
  "page": 2,
  "limit": 20,
  "fromDate": "2024-01-01T00:00:00.000Z",
  "toDate": "2024-12-31T00:00:00.000Z",
  "data": [
    {
      "id": 41,
      "userId": 123,
      "taskId": 456,
      "startTime": "2024-06-20T14:00:00.000Z",
      "endTime": "2024-06-20T15:00:00.000Z",
      "duration": 3600
    }
  ]
}
```

**Response (204 No Content):** No sessions found

---

## Common Query String Examples

### Pagination Only
```bash
?page=1&limit=20          # First 20 items
?page=2&limit=20          # Second 20 items (21-40)
?page=3&limit=50          # Third set of 50 items (101-150)
?limit=100                # Max items per page
```

### Date Filtering Only
```bash
?fromDate=2024-01-01                        # From Jan 1, 2024 onwards
?toDate=2024-12-31                          # Up to Dec 31, 2024
?fromDate=2024-01-01&toDate=2024-12-31      # All of 2024
?fromDate=2024-06-15&toDate=2024-06-15      # Specific day (both inclusive)
```

### Combined (Most Useful)
```bash
?page=1&limit=10&fromDate=2024-01-01&toDate=2024-12-31
?page=2&limit=25&fromDate=2024-06-01&toDate=2024-06-30
?page=3&limit=50&fromDate=2024-08-15&toDate=2024-09-15
```

---

## Date Format Reference

### Accepted Formats:
```
ISO 8601:     2024-01-15          (recommended)
ISO 8601:     2024-01-15T10:30:00Z (with time)
Unix:         Could be added if needed
```

### Examples:
```bash
# Just date (midnight UTC)
?fromDate=2024-01-01&toDate=2024-12-31

# With time
?fromDate=2024-01-01T00:00:00Z&toDate=2024-12-31T23:59:59Z
```

---

## Error Responses

### 400 Bad Request - Invalid Parameters
```bash
# Missing required parameter
GET /api/notes/getNotes
# Response: missing task_id

# Invalid page number
GET /api/notes/getNotes?task_id=1&page=0
# Response: page must be >= 1

# Limit exceeds max
GET /api/notes/getNotes?task_id=1&limit=101
# Response: limit must be <= 100

# Invalid date range
GET /api/notes/getNotes?task_id=1&fromDate=2024-12-31&toDate=2024-01-01
# Response: fromDate must be before or equal to toDate
```

### 401 Unauthorized
```bash
# Missing authorization header
GET /api/notes/getNotes?task_id=1
# Response: Missing or invalid authorization token

# Invalid token
GET /api/notes/getNotes?task_id=1 -H "Authorization: Bearer invalid"
# Response: Token validation failed
```

### 204 No Content
```bash
# No results found
GET /api/notes/getNotes?task_id=9999
# Response: 204 (empty response body)

GET /api/focus/sessions/9999
# Response: 204 (empty response body)
```

### 404 Not Found
```bash
# Resource not found
GET /api/focus/sessions/9999/details
# Response: Not Found
```

---

## Response Pagination Metadata

All paginated endpoints return:
```json
{
  "success": boolean,
  "message": string,
  "count": number,        // Items in this response
  "page": number,         // Current page number
  "limit": number,        // Items per page
  "fromDate": string,     // If provided (ISO 8601)
  "toDate": string,       // If provided (ISO 8601)
  "data": array           // Actual results
}
```

### Calculating Total Pages:
```
totalPages = Math.ceil(count / limit)
```

### Navigating Pages:
```
First page:             page=1
Next page:              page=2, 3, 4, ...
Previous page:          page = currentPage - 1
Last page offset:       page = Math.ceil(totalItems / limit)
```

---

## Best Practices

### 1. **Default Pagination**
Always use default pagination (page=1, limit=20) unless you need otherwise.

```bash
GET /api/notes/getNotes?task_id=1
# Returns first 20 notes
```

### 2. **Memory Efficient Large Datasets**
For endpoints that might return many results, use smaller limits:

```bash
GET /api/notes/getNotes?task_id=1&limit=10&page=1
GET /api/notes/getNotes?task_id=1&limit=10&page=2  # Next 10
```

### 3. **Date Range Performance**
When possible, use date ranges to reduce result set:

```bash
# Less efficient - pulls all then filters
GET /api/focus/sessions/user?page=1&limit=20

# More efficient - database filters by date
GET /api/focus/sessions/user?page=1&limit=20&fromDate=2024-08-01&toDate=2024-08-31
```

### 4. **Consistent Date Formats**
Always use ISO 8601 format for dates:

```bash
# ✅ Good
?fromDate=2024-01-15&toDate=2024-12-31

# ❌ Avoid
?fromDate=01/15/2024&toDate=12/31/2024
```

### 5. **Handle No Results**
Always handle 204 No Content responses:

```javascript
const response = await fetch(url);
if (response.status === 204) {
  // Handle no results
  console.log('No data found');
} else {
  const data = await response.json();
  // Process data
}
```

---

## Caching Considerations

These endpoints can be cached safely:
- Include **page**, **limit**, **fromDate**, **toDate** in cache key
- Cache TTL: 5-10 minutes (data doesn't change frequently)
- Invalidate cache when data is modified

```javascript
// Cache key example
const cacheKey = `notes_${taskId}_${page}_${limit}_${fromDate}_${toDate}`;
```

---

## Rate Limiting (if implemented)

Recommended limits:
- **Per User:** 100 requests/minute
- **Per Endpoint:** Depends on filtering complexity
- **Pagination:** Lower cost (precomputed pages)
- **Heavy Date Filtering:** Higher cost

---

## Performance Tips for Frontend

### React Example:
```javascript
// Fetch with pagination
const [page, setPage] = useState(1);
const [limit, setLimit] = useState(20);

const fetchNotes = async () => {
  const params = new URLSearchParams({
    task_id: taskId,
    page,
    limit,
    fromDate: dateRange.start,
    toDate: dateRange.end
  });
  
  const response = await fetch(`/api/notes/getNotes?${params}`, {
    headers: { Authorization: `Bearer ${token}` }
  });
  
  const data = await response.json();
  setNotes(data.data);
  setTotalPages(Math.ceil(data.count / data.limit));
};

// Navigate to page
const goToPage = (newPage) => {
  setPage(newPage);
  fetchNotes();
};
```

---

## Troubleshooting

| Issue | Cause | Solution |
|-------|-------|----------|
| Always getting 1 result | Check `limit` parameter | Increase limit or check if actually 1 item |
| Getting error 404 | Task/Note doesn't exist | Verify IDs are correct |
| Date filtering not working | Wrong column name | Check: `created_at` (notes), `startTime` (sessions) |
| Pagination not working | Wrong calculation | Verify skip = (page-1)*limit |
| Missing fields in response | Old API version | Clear cache, update client |

---
