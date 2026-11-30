# Vibe Coding — Connected World

A shared backend and public dashboard for a five-student programming workshop. Each student can build a different frontend while reading and writing JSON records through the same REST API.

## Features

- Five fixed workspaces named Adéla (`student-1`), Ondra (`student-2`), Vojta (`student-3`), Vašek (`student-4`), and Martin (`student-5`).
- Redis-backed records with flexible JSON data; no seeded records or mock persistence.
- Public read endpoints and classroom-key-protected write endpoints.
- Atomic 100-record workspace limit, 8 KB write limit, and Redis-backed request rate limiting.
- Cross-origin requests for student apps running on localhost.
- Live dashboard, workspace record explorer/editor, API playground, and `/docs` reference.

## Technology

- Next.js App Router, TypeScript, React, Tailwind CSS, and shadcn/ui.
- Next.js Route Handlers for the REST API.
- Upstash Redis REST API for persistent storage and rate limiting.

## Setup

### 1. Create the Redis database

Create a free Upstash Redis database and connect it to the Vercel project with the Upstash integration. The application accepts either the integration-provided `KV_REST_API_URL` and `KV_REST_API_TOKEN` variables, or the explicit `UPSTASH_REDIS_REST_URL` and `UPSTASH_REDIS_REST_TOKEN` variables.

### 2. Configure the classroom write key

Add `CLASSROOM_API_KEY` as a server-side environment variable in Vercel Project Settings → Vars. Use a long, randomly generated value and keep it private. For local development, put it in `.env.local` (never commit that file):

```env
KV_REST_API_URL="https://your-database.upstash.io"
KV_REST_API_TOKEN="your-upstash-rest-token"
CLASSROOM_API_KEY="your-long-random-classroom-key"
```

If you use the explicit `UPSTASH_REDIS_REST_URL` and `UPSTASH_REDIS_REST_TOKEN` names instead, those take precedence. The app does not need a browser-visible environment variable for any credential.

### 3. Install and run locally

```bash
npm install
npm run dev
```

Open `http://localhost:3000`. The API and dashboard use the same Redis database. If Redis is not configured, API requests return a JSON server error; no in-memory or sample-data fallback is used.

### 4. Deploy

Import the repository into Vercel, connect the Upstash integration, set `CLASSROOM_API_KEY` for the environments you use, and deploy. The deployment's `/docs` page displays its current base URL. The application is compatible with Vercel's Node.js runtime.

## Data model

Records are stored in one Redis hash per workspace (`workspace:<workspace-id>:records`) with record IDs as hash fields. IDs are generated on the server with `crypto.randomUUID()`.

```ts
export type JsonValue =
  | string
  | number
  | boolean
  | null
  | JsonValue[]
  | { [key: string]: JsonValue };

export interface RecordDto {
  id: string;
  workspace: string;
  createdAt: string;
  updatedAt: string;
  data: JsonValue;
}
```

For a write request, `data` can be any valid JSON value. The dashboard renders object fields dynamically and never executes user-submitted markup or scripts.

## REST API

Base URL: `https://<your-deployment-domain>`. All responses are JSON and uncached. GET routes are public. POST, PUT, and DELETE require the instructor-provided `X-API-Key` request header matching the server-side `CLASSROOM_API_KEY`.

| Method | Path | Description | Success |
| --- | --- | --- | --- |
| GET | `/api/workspaces` | List the five workspaces, record counts, and latest update timestamps. | `200` array |
| GET | `/api/workspaces/:workspace/records` | List all records in a workspace, newest updated first. | `200` array of `RecordDto` |
| GET | `/api/workspaces/:workspace/records/:id` | Read one record. | `200` `RecordDto` |
| POST | `/api/workspaces/:workspace/records` | Create a record with a generated ID. | `201` `RecordDto` |
| PUT | `/api/workspaces/:workspace/records/:id` | Replace `data`; preserve the ID, workspace, and creation time. | `200` `RecordDto` |
| DELETE | `/api/workspaces/:workspace/records/:id` | Permanently delete a record. | `200` `{ "success": true }` |

Only these workspace IDs are accepted: `student-1`, `student-2`, `student-3`, `student-4`, `student-5`.

### Create a record

```http
POST /api/workspaces/student-1/records
Content-Type: application/json
X-API-Key: <classroom-key>
```

```json
{
  "data": {
    "title": "Moon garden",
    "level": 10,
    "active": true,
    "tags": ["night", "plants"],
    "settings": { "glow": true }
  }
}
```

### Read a workspace or one record

```http
GET /api/workspaces/student-1/records
GET /api/workspaces/student-1/records/<record-id>
```

List responses are arrays of complete records. A single-record response looks like this:

```json
{
  "id": "generated-record-id",
  "workspace": "student-1",
  "createdAt": "2026-11-30T18:30:00.000Z",
  "updatedAt": "2026-11-30T18:30:00.000Z",
  "data": {
    "title": "Moon garden",
    "level": 10,
    "active": true,
    "tags": ["night", "plants"],
    "settings": { "glow": true }
  }
}
```

### Update a record

PUT replaces the entire `data` value. It does not merge fields. The record ID, workspace, and `createdAt` timestamp remain unchanged; `updatedAt` is refreshed.

```http
PUT /api/workspaces/student-1/records/<record-id>
Content-Type: application/json
X-API-Key: <classroom-key>
```

```json
{
  "data": {
    "title": "Moon garden v2",
    "level": 11,
    "active": true
  }
}
```

### Delete a record

```http
DELETE /api/workspaces/student-1/records/<record-id>
X-API-Key: <classroom-key>
```

```json
{ "success": true }
```

### JavaScript fetch example

```js
const API_BASE_URL = "https://<your-deployment-domain>";
const workspace = "student-1";
const classroomKey = window.prompt("Enter the classroom write key") ?? "";

async function apiRequest(path, options = {}) {
  const response = await fetch(API_BASE_URL + path, options);
  const result = await response.json();
  if (!response.ok) throw new Error(result.error || `HTTP ${response.status}`);
  return result;
}

const records = await apiRequest(`/api/workspaces/${workspace}/records`);
const created = await apiRequest(`/api/workspaces/${workspace}/records`, {
  method: "POST",
  headers: {
    "Content-Type": "application/json",
    "X-API-Key": classroomKey,
  },
  body: JSON.stringify({ data: { title: "Moon garden", level: 10 } }),
});
const updated = await apiRequest(
  `/api/workspaces/${workspace}/records/${created.id}`,
  {
    method: "PUT",
    headers: {
      "Content-Type": "application/json",
      "X-API-Key": classroomKey,
    },
    body: JSON.stringify({ data: { title: "Moon garden v2", level: 11 } }),
  },
);
const deleted = await apiRequest(
  `/api/workspaces/${workspace}/records/${created.id}`,
  { method: "DELETE", headers: { "X-API-Key": classroomKey } },
);
```

The API playground and `/docs` page include a generated, copyable fetch guide. For production interfaces, collect the key through a labeled input rather than a browser prompt. Never hardcode the classroom key in a public frontend bundle. This shared key is for the workshop demo, not user-specific production authorization.

## CORS

All success and error responses include:

```http
Access-Control-Allow-Origin: *
Access-Control-Allow-Methods: GET, POST, PUT, DELETE, OPTIONS
Access-Control-Allow-Headers: Content-Type, X-API-Key
```

OPTIONS preflight requests return `204`. Cookies and cross-origin credentials are not used. Record endpoints send `Cache-Control: no-store, no-cache, must-revalidate, max-age=0`.

## Limits and errors

- Up to 100 records per workspace; the create limit is enforced atomically in Redis.
- Request bodies up to 8 KB.
- Up to 120 API requests per minute per client IP (sliding window, Upstash Redis).
- All error responses have the shape `{ "error": "Human-readable error message" }`.

| Status | Meaning |
| --- | --- |
| `400` | Invalid JSON, missing `data`, or unsupported content type. |
| `401` | Missing or incorrect `X-API-Key` on a write request. |
| `404` | Workspace or record does not exist. |
| `409` | Workspace has reached its 100-record limit. |
| `413` | Request body exceeds 8 KB. |
| `429` | Rate limit exceeded; retry after the supplied `Retry-After` interval. |
| `500` | Server or Redis operation failed. |
| `503` | `CLASSROOM_API_KEY` is not configured for writes. |

## Useful pages

- `/` — workspace dashboard.
- `/workspaces/student-1` (through `student-5`) — dynamic record explorer and editor.
- `/playground` — interactive API request builder with status, response, URL, and generated `fetch()` example.
- `/docs` — current base URL, endpoint reference, examples, CORS details, and copyable AI-agent integration guide.
