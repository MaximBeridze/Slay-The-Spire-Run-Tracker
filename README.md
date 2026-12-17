# Spire Run Tracker

Log *Slay the Spire 2* runs by hand, review the final deck and relics, and compare win rates by character. The app uses Next.js, TypeScript, Prisma and PostgreSQL.

## Run from a fresh clone

Use Git, Node.js with npm (tested with Node.js 22.22.2), and Docker with the Compose plugin. Start Docker Desktop if you're using it. The default setup uses port `5433` for PostgreSQL and `3000` for the app.

```sh
git clone https://github.com/MaximBeridze/Slay-The-Spire-Run-Tracker.git
cd Slay-The-Spire-Run-Tracker
docker compose up -d
cp .env.example .env
npm ci
npx prisma migrate deploy
npm run db:seed
npm run build
npm start
```

In PowerShell, you can use `Copy-Item .env.example .env` for the copy step. Keep `.env` local. The example already points to the `spire_tracker` database started by [Compose](compose.yaml).

`npm ci` generates Prisma Client through the project's `postinstall` script. The migration creates the tables and the seed adds two fictional runs. **Keep PostgreSQL running during the build** because Next.js reads the runs to prerender the dashboard, history and individual run pages.

Open the [dashboard](http://localhost:3000). On an empty database after seeding, expect **2 runs, 1 win, 1 loss and a 50% win rate**.

## Try the tracker

1. Open [Run history](http://localhost:3000/runs) and select the [Ironclad sample](http://localhost:3000/runs/mock-1) to inspect its deck and relics.
2. Use **Log a run** to save a new run. Separate cards and relics with commas. For example, `Strike, Strike, Bash` records two copies of Strike.
3. Choose **Edit**, change Ascension and select **Save changes**. Refresh the page to check that the change persisted. **Cancel** discards unsaved edits.
4. Choose **Delete** on the run you created and confirm. The list updates immediately.

The dashboard calculates win rate as wins divided by all logged runs, both overall and per character. Abandoned runs count toward the total.

## Runs API

| Method | Path | Success | Other responses |
| --- | --- | --- | --- |
| GET | `/api/runs` | `200` with an array, possibly empty | `400` for an invalid result filter |
| GET | `/api/runs/[id]` | `200` with one run | `404` if missing |
| POST | `/api/runs` | `201` with the saved run and its new ID | `400`, `409`, `422` |
| PUT | `/api/runs/[id]` | `200` with the updated run | `400`, `404`, `409`, `422` |
| DELETE | `/api/runs/[id]` | `204` with an empty body | `404` if missing |

Replace `[id]` with a run ID such as `mock-1`. To filter by result, try [victories](http://localhost:3000/api/runs?result=win). The other accepted values are `loss` and `abandoned`.

### Request body

POST and PUT both accept a complete run as `application/json`. For PUT, pass the ID in the URL. Here's a valid body for either method.

```json
{
  "character": "Ironclad",
  "ascension": 3,
  "mode": "standard",
  "result": "win",
  "deck": ["Strike", "Strike", "Bash"],
  "relics": ["Burning Blood", "Anchor"]
}
```

- `character` and `mode` must be non-empty strings after trimming.
- `ascension` must be an integer from 0 to 10.
- `result` must be `win`, `loss` or `abandoned`.
- `deck` and `relics` must be arrays of non-empty strings. Use `[]` for an empty list.

Malformed JSON returns `400`. A unique constraint conflict returns `409`. Unexpected server errors return `500`. Invalid fields return `422` with a message for each field. For example, changing only the result to `"victory"` produces this response.

```json
{
  "error": "Invalid run",
  "fields": {
    "result": "Invalid run result."
  }
}
```

### Test the API in PowerShell

With the server running, open a second terminal. These commands create a temporary run, update it, read it back and delete only that run.

```powershell
$base = "http://localhost:3000/api/runs"
$run = @{
    character = "Ironclad"
    ascension = 3
    mode = "standard"
    result = "win"
    deck = @("Strike", "Strike", "Bash")
    relics = @("Burning Blood", "Anchor")
}
$created = Invoke-RestMethod -Uri $base -Method Post -ContentType "application/json" -Body ($run | ConvertTo-Json) -ErrorAction Stop
$url = "$base/$($created.id)"
$run.ascension = 4
Invoke-RestMethod -Uri $url -Method Put -ContentType "application/json" -Body ($run | ConvertTo-Json)
Invoke-RestMethod -Uri $url
Invoke-RestMethod -Uri $url -Method Delete
```

The PUT and GET responses should show Ascension 4 with the same ID. A successful DELETE returns no content.

## Database and development

The [Prisma schema](prisma/schema.prisma) links each run to one character. A lowercase unique slug lets runs share the same character. Each update increments `Run.editCount` in the database. You can inspect it with `npx prisma studio`.

PostgreSQL stores the data in the `pgdata` Docker volume. The [seed script](prisma/seed.ts) reads [the sample runs](data/runs.mock.json) and inserts missing records. Running it again restores deleted samples, preserves edits to existing samples and leaves other runs alone.

| Task | Command |
| --- | --- |
| Start the database again | `docker compose up -d` |
| Run with hot reload after setup | `npm run dev` |
| Check the code | `npm run lint` |
| Check migration status | `npx prisma migrate status` |
| Stop the database and keep the data | `docker compose down` |

If Prisma cannot connect, check `docker compose ps`. If port `5433` is taken, change the host port in `compose.yaml` and the matching port in `.env`, then run `docker compose up -d` again.
