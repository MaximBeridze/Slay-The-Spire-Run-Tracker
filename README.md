# Spire Run Tracker

Log a Slay the Spire 2 run, revisit its final deck and relics, and compare win rates by character. The demo starts with two fictional runs, an Ironclad victory and a Defect defeat.

## Run locally

Use Node.js and npm from the repository root. This version was tested with Node.js 22.22.2.

```sh
npm ci
npm run dev
```

Open [Run history](http://localhost:3000/runs) and use the **Log a run** form to enter a character, Ascension level, game mode and result. Separate cards and relics with commas. Repeating a card name records multiple copies.

For a production build, stop the development server and run:

```sh
npm run build
npm start
```

## Pages

| Path | What you can do |
| --- | --- |
| `/` | Check total runs, wins, losses and win rates by character. |
| `/runs` | Log a run and browse the saved history. |
| `/runs/[id]` | Inspect a run's result, final deck and relics. Try [the first sample run](http://localhost:3000/runs/mock-1). |

## Runs API

| Method | URL | Request body | Responses |
| --- | --- | --- | --- |
| GET | `/api/runs` | None. Optional query parameter `result` accepts `win`, `loss` or `abandoned`. | `200` array of runs, `400` invalid filter, `500` server error |
| POST | `/api/runs` | JSON object with `character`, `ascension`, `mode`, `result`, `deck` and `relics` | `201` saved run with a generated ID, `400` malformed JSON, `422` invalid fields, `500` server error |

### Try it in PowerShell

Keep the server running and open a second terminal. This request lists victories. Omit `?result=win` to list all runs. An empty result returns `200` with `[]`.

```powershell
curl.exe -i "http://localhost:3000/api/runs?result=win"
```

The following command saves one new run each time you execute it.

```powershell
'{"character":"Ironclad","ascension":3,"mode":"standard","result":"win","deck":["Strike","Strike","Bash"],"relics":["Burning Blood","Anchor"]}' | curl.exe -i -H "Content-Type: application/json" -X POST --data-binary "@-" "http://localhost:3000/api/runs"
```

The response includes the new run's `id`. Open `/runs/<id>` with that value to see its details, or repeat the GET request to find it in the list.

### Validation and errors

- `character` and `mode` must be non-empty strings after trimming.
- `ascension` must be an integer from 0 to 10, inclusive.
- `result` must be `win`, `loss` or `abandoned`.
- `deck` and `relics` must each be an array of non-empty strings. Use `[]` for an empty list.

Errors include an `error` message. A `422` response also includes a message for each invalid field. For example, changing only `"result":"win"` to `"result":"victory"` returns:

```json
{
  "error": "Invalid run",
  "fields": {
    "result": "Invalid run result."
  }
}
```

## Storage and updates

The server reads and writes [data/runs.mock.json](data/runs.mock.json) through [lib/runs.ts](lib/runs.ts). The file must be writable and keeps new runs across local server restarts. No separate database or API server is required for this milestone.

After a successful submission, the form clears and the new run appears in the list immediately. The API marks `/` and `/runs` for revalidation so their next server render uses the updated data.
