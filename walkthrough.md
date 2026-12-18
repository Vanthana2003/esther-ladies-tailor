# Security Summary

**Reviewed Files**: 6 (`server.ts`, `src/components/ImageUploadField.tsx`, `src/components/GallerySection.tsx`, `src/services/atelierStore.ts`, `firestore.rules`, `package.json`)
**Issues Resolved**: 4

### Issues Resolved
| Area | File | Line | What Was Happening | Impact | Status | How It Was Fixed |
|---|---|---|---|---|---|---|
| Missing Admin Auth on File Upload | `server.ts`, `src/components/ImageUploadField.tsx` | 310, 58 | `POST /api/upload-image` accepted image uploads without verifying a signed-in admin token. | High | Fixed | Enforced `verifyFirebaseGoogleAdmin` Bearer token validation on `/api/upload-image` and attached the user's Firebase ID token in `ImageUploadField.tsx`. |
| Missing API Rate Limiting & Oversized Body Exposure | `server.ts` | 88, 224 | All API endpoints lacked rate limiting and inherited a global 8 MB JSON parser, allowing request bursts or large payloads on `/api/chat` and `/api/translate`. | Medium | Fixed | Added bounded sliding-window rate limiters per route, tightened default JSON body cap to `128 KB` (scoping `8 MB` strictly to `/api/upload-image`), and added `trust proxy`. |
| Unbounded In-Memory Caches & Sync Disk I/O | `server.ts` | 48, 317 | `chatHistoryStore` and `translationCache` grew without bounds, and config/upload disk writes blocked the Node.js event loop. | Medium | Fixed | Replaced with bounded FIFO/TTL caches (`translationCache`, `chatHistoryStore`, `ipGeoCache`, `rateLimitStore`) and async atomic file writes. |
| Slow Translation Model & Sequential Admin Queries | `server.ts`, `src/services/atelierStore.ts` | 355, 1370 | `/api/translate` used `gemini-4-hydrogen` and `fetchAdminDashboardData` executed 12 collection reads sequentially. | Low | Fixed | Switched `/api/translate` to `gemini-3.5-flash-lite` (`minimal` thinking) with bounded cache and parallelized all 12 admin Firestore reads via `Promise.all`. |

### Safeguards Verified
| Area | File | How It's Protected |
|---|---|---|
| API Keys & Secrets | `server.ts` | `GEMINI_API_KEY` stays strictly in server-side `process.env` and is never exposed to the browser bundle. |
| Firestore Data & PII Isolation | `firestore.rules` | Default-deny catch-all rule; `inquiries`, `visitors`, `chat_logs`, `roles`, and `staff_access` require verified Google admin access; public draft/session updates require matching per-session tokens. |
| Dependency Security | `package.json`, `bun.lock` | `bun audit` verified 0 known vulnerabilities across 443 packages. |

---

## PoC Verification

### 1. Unauthenticated Image Upload Blocked
#### Summary
| Field | Value |
|---|---|
| Issue Type | Missing Authentication on File Upload Endpoint |
| Impact | High |
| Affected File | `server.ts:310` |
| Test Scenario | `POST /api/upload-image` sent without an `Authorization: Bearer` admin token (`{ dataUrl: "data:image/png;base64,...", fileName: "evil.png" }`) |

#### How It Was Fixed
Added `verifyFirebaseGoogleAdmin(req, false)` at the start of `POST /api/upload-image` and constrained resolved file writes inside `uploadsDir` with a `path.sep` check.

#### Step-by-Step Trace
| Step | What Happens in the Code | Outcome |
|---|---|---|
| 1 | Unauthenticated `POST /api/upload-image` arrives | Enters upload handler |
| 2 | `verifyFirebaseGoogleAdmin(req, false)` checks `Authorization: Bearer` header | Missing token returns `null` |
| 3 | Response `401 Unauthorized` sent before reading payload or writing disk | **Blocked Safely (HTTP 401)** |

#### Conclusion
**Fix Verified** - Live test returned `HTTP 401` (`Authorized admin sign-in required to upload images.`), preventing unauthorized uploads.

---

### 2. Oversized Payload & Burst Rate-Limit Enforcement
#### Summary
| Field | Value |
|---|---|
| Issue Type | Missing Rate Limiting & Unscoped Request Body Limit |
| Impact | Medium |
| Affected File | `server.ts:88, 224` |
| Test Scenario | (a) `POST /api/chat` with `200 KB` payload; (b) 65 rapid `GET /api/visitor-meta` requests within 2 seconds; (c) 200 concurrent `/api/health` requests |

#### How It Was Fixed
Scoped `128 KB` JSON parsing to all non-upload API routes and applied bounded sliding-window rate limiters (`20–60 req/min`) plus geo IP caching.

#### Step-by-Step Trace
| Step | What Happens in the Code | Outcome |
|---|---|---|
| 1 | `200 KB` payload hits `defaultJsonParser` (`limit: '128kb'`) | Rejected with **HTTP 413 Payload Too Large** |
| 2 | Burst of 65 requests hits `visitorMetaLimiter` (`60 / 60s`) | First 60 return `200 OK`; requests 61–65 return **HTTP 429 + `Retry-After`** |
| 3 | 200 concurrent `/api/health` requests run in 4 waves of 50 | `200/200` succeeded (`p95: 63.7 ms`, heap delta `+4.3 MB`) |

#### Conclusion
**Fix Verified** - Rate limits, payload bounds, and memory stability verified under concurrent live requests.
