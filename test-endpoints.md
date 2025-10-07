# API Endpoints Testing Guide

## New Public APIs & Analytics

### 1. GET /api/public/:username
Get public profile data for a user.

**Example Request:**
```
GET /api/public/johndoe
```

**Expected Response:**
```json
{
  "success": true,
  "profile": {
    "username": "johndoe",
    "display_name": "John Doe",
    "bio": "Welcome to my links!",
    "member_since": "2025-01-01T00:00:00.000Z",
    "links": [
      {
        "id": "link-id-1",
        "title": "My Website",
        "url": "https://example.com",
        "order_index": 1
      }
    ]
  }
}
```

### 2. POST /api/public/click/:linkId
Track clicks on a specific link.

**Example Request:**
```
POST /api/public/click/66f7b2c8e4b6a1234567890a
Content-Type: application/json
```

**Expected Response:**
```json
{
  "success": true,
  "message": "Click tracked successfully",
  "redirect_url": "https://example.com",
  "click_id": "click-analytics-id"
}
```

### 3. GET /api/analytics/basic
Get basic click statistics (requires authentication).

**Example Request:**
```
GET /api/analytics/basic
Authorization: Bearer mock-jwt-token-USER_ID-timestamp
```

**Expected Response:**
```json
{
  "success": true,
  "analytics": {
    "total_clicks": 150,
    "clicks_last_30_days": 45,
    "clicks_last_7_days": 12,
    "clicks_last_24_hours": 3,
    "total_links": 5,
    "active_links": 5,
    "top_performing_links": [
      {
        "link_id": "link-id-1",
        "title": "My Website",
        "total_clicks": 50
      }
    ],
    "link_performance": [
      {
        "link_id": "link-id-1",
        "title": "My Website",
        "total_clicks": 50
      }
    ]
  }
}
```

## Database Schema

### ClickAnalytics Collection
```javascript
{
  "_id": ObjectId("click-analytics-id"),
  "link_id": ObjectId("link-id"),
  "clicked_at": ISODate("2025-08-30T10:00:00Z"),
  "ip_address": "192.168.0.1",
  "user_agent": "Mozilla/5.0 ..."
}
```

## Features Implemented

✅ Public Profile API - GET /api/public/:username
✅ Click Tracking API - POST /api/public/click/:linkId  
✅ Basic Analytics API - GET /api/analytics/basic
✅ Click data storage with ClickAnalytics schema
✅ IP address and user agent tracking
✅ Authentication for analytics endpoint
✅ Aggregated click statistics (30d, 7d, 24h)
✅ Top performing links analysis
✅ Per-link performance metrics