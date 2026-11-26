# API contract (frontend ↔ backend)

The frontend talks to a backend only through `frontend/src/lib/api/`. Set
`NEXT_PUBLIC_API_URL` (see `frontend/.env.example`) at **build time** to use it;
leave it unset and the app runs on in-browser demo data. The URL is inlined by
Next, so changing it needs a rebuild.

Payloads are the domain types in `frontend/src/lib/data.ts` (`Scan`, `ScanItem`,
`Acceptance`, `Confidence`), serialised as JSON. Dates are `YYYY-MM-DD`,
datetimes ISO 8601. Percentages are 0–100 integers. Ids are opaque strings.

Errors: any non-2xx response. If the body is `{ "message": "…" }` the message is
shown to the user as-is (Indonesian, user-facing); otherwise a generic message is
shown. CORS must allow the frontend origin.

## Endpoints

| Method | Path          | Body                       | Success                  |
| ------ | ------------- | -------------------------- | ------------------------ |
| GET    | `/scans`      | –                          | `200` `Scan[]`           |
| GET    | `/acceptance` | –                          | `200` `Acceptance[]`     |
| POST   | `/scans`      | `Scan`                     | `201` `Scan` (as stored) |
| POST   | `/acceptance` | `Acceptance[]`             | `204`                    |
| POST   | `/analyze`    | multipart, see below       | `200` `AnalyzeResult`    |

`GET /scans` and `GET /acceptance` return the full history the signed-in user may
see; filtering and pagination are not part of the skeleton yet.

### Shapes

```ts
type Scan = {
  id: string; // client proposes one; backend may replace it, the stored id wins
  at: string; // ISO datetime
  date: string; // YYYY-MM-DD
  schoolId: string;
  items: { dishId: string; slot: "pokok"|"hewani"|"nabati"|"sayur"|"buah"; pct: number }[];
  confidence: "Tinggi" | "Sedang" | "Rendah";
  corrected: boolean; // operator edited the estimate
  photo?: string; // JPEG data URL (~640×427); backend may store or drop it
};

type Acceptance = {
  date: string;
  schoolId: string;
  dishId: string;
  avg: number; // 1–5
  n: number; // number of answers behind `avg`
};
```

### `POST /analyze`

`multipart/form-data`:

| Field      | Type            | Notes                                         |
| ---------- | --------------- | --------------------------------------------- |
| `photo`    | file (JPEG)     | Optional; absent when the demo tray is used.  |
| `schoolId` | string          |                                               |
| `date`     | `YYYY-MM-DD`    |                                               |
| `menu`     | JSON string[]   | Dish ids served that day, in tray order.      |

Response `AnalyzeResult`:

```ts
{ items: ScanItem[]; confidence: "Tinggi" | "Sedang" | "Rendah" }
```

`items` should contain one entry per dish in `menu`. The UI lets the operator
correct the numbers before saving them with `POST /scans`.

## Not covered yet

- **Catalog** (`SCHOOLS`, `DISHES`, menu schedule, `TODAY`, `SPPG`) is still
  static in `lib/data.ts` and is referenced synchronously across the UI. Moving
  it to the backend means loading it in the store before first render.
- **Authentication.** Login is a demo button. The client sends no credentials or
  auth header; add them in `lib/api/client.ts` when the backend defines them.
- **Gramasi settings** on the menu page are still saved in `localStorage`.
