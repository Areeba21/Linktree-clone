# 🔒 Authorization Testing Guide

## Authentication Overview

The LinkTree API uses Bearer token authentication with a mock JWT format for testing:
```
Authorization: Bearer mock-jwt-token-{USER_ID}-test
```

## Setting Up Authentication

### 1. Replace USER_ID in Token
Before testing, replace `USER_ID_HERE` in the Postman collection variable `auth_token` with an actual user ID from your database.

### 2. Collection Variables
Set these variables in Postman:
```
base_url: http://localhost:3000/api
auth_token: mock-jwt-token-67890abcdef123456789012-test
test_username: your_test_username
```

## Authorization Test Scenarios

### ✅ Protected Endpoints (Require Authentication)
All these endpoints return **401 Unauthorized** without proper authentication:

#### Link Management
- `GET/POST /api/links`
- `PUT/DELETE /api/links/{id}`
- `GET/POST /api/links/bulk`
- `GET/POST /api/links/categories`
- `GET/POST /api/links/scheduled`
- `POST /api/links/metadata`

#### User Management
- `GET/POST /api/users`
- `PUT/DELETE /api/users/{id}`

### 🌐 Public Endpoints (No Authentication Required)
These endpoints are publicly accessible:
- `GET /api/public/{username}` - Public user profile
- `POST /api/public/click/{linkId}` - Link click tracking
- `GET /api/health` - Health check

## Authorization Test Cases

### 1. **No Authorization Header**
```http
GET /api/links
```
Expected: `401 Unauthorized`

### 2. **Invalid Bearer Token**
```http
Authorization: Bearer invalid-token
GET /api/links
```
Expected: `401 Unauthorized`

### 3. **Malformed Bearer Token**
```http
Authorization: Bearer malformed-jwt-token
GET /api/links
```
Expected: `401 Unauthorized`

### 4. **Valid Authorization**
```http
Authorization: Bearer mock-jwt-token-67890abcdef123456789012-test
GET /api/links
```
Expected: `200 OK` or appropriate status

### 5. **Authorization Header Without Bearer Prefix**
```http
Authorization: mock-jwt-token-67890abcdef123456789012-test
GET /api/links
```
Expected: `401 Unauthorized`

## User Isolation Testing

### Test User Data Isolation
1. Create links with User A's token
2. Try to access those links with User B's token
3. Expected: User B should only see their own links

### Test Bulk Operations Isolation
1. User A creates links
2. User B tries to bulk modify User A's links
3. Expected: `404 Not Found` or `403 Forbidden`

## Advanced Authorization Tests

### 1. **Link Ownership Validation**
```http
PUT /api/links/{other_user_link_id}
Authorization: Bearer mock-jwt-token-current-user-test
```
Expected: `404 Not Found` (link doesn't exist for this user)

### 2. **Bulk Operations Ownership**
```http
POST /api/links/bulk
{
  "operation": "delete",
  "link_ids": ["other_user_link_id"]
}
```
Expected: `404 Not Found` (some links don't exist)

### 3. **Public Endpoint Security**
Public endpoints should NOT expose sensitive data:
- No user email addresses
- No internal IDs beyond link IDs
- No private link data (inactive/scheduled links should respect rules)

## Rate Limiting Tests

Some endpoints have rate limiting:

### Click Tracking Rate Limit
```http
POST /api/public/click/{linkId}
```
Send multiple rapid requests (>10 per minute) and expect rate limiting response.

### Public API Rate Limit
```http
GET /api/public/{username}
```
Send multiple rapid requests and expect rate limiting.

## Security Headers Testing

All API responses should include security headers:
- `X-Content-Type-Options: nosniff`
- `X-Frame-Options: DENY`
- `X-XSS-Protection: 1; mode=block`

## Test Execution Order

Run tests in this order to avoid conflicts:

1. **Authorization Tests** - Test auth mechanisms
2. **Link Management** - Create test data
3. **Advanced Features** - Test new functionality
4. **Bulk Operations** - Test bulk modifications
5. **Public APIs** - Test public access
6. **Cleanup** - Delete test data (optional)

## Error Response Format

All authentication errors should follow this format:
```json
{
  "success": false,
  "message": "Authentication required",
  "error": "UNAUTHORIZED"
}
```

## Debugging Authentication Issues

### Common Issues:
1. **Token Format**: Ensure token follows `mock-jwt-token-{USER_ID}-test` format
2. **User ID**: Verify the USER_ID exists in your database
3. **Bearer Prefix**: Always include "Bearer " prefix
4. **Content-Type**: Set `Content-Type: application/json` for POST/PUT requests

### Check Token Extraction:
The API extracts user ID using this regex:
```javascript
const match = token.match(/mock-jwt-token-([^-]+)-/);
const userId = match ? match[1] : null;
```

## Running the Tests

1. Import the `postman_tests_collection.json` into Postman
2. Set up environment variables
3. Run the entire collection or individual folders
4. Check the test results tab for assertion results

### Expected Results:
- **Authorization Tests**: All should pass
- **Protected Endpoints**: Should reject unauthorized requests
- **Public Endpoints**: Should work without auth
- **User Isolation**: Users should only access their own data

## Automated Testing

You can run these tests in CI/CD using Newman:
```bash
newman run postman_tests_collection.json \
  --env-var "auth_token=mock-jwt-token-YOUR_USER_ID-test" \
  --env-var "base_url=http://localhost:3000/api"
```