# StateSort

Enter 10 US businesses and get a table grouped by state, with alphabetical business names and a count for each state.

## Run locally

Use Node.js 24 or newer. No package installation or build step is needed.

```powershell
node server.mjs
```

Open [StateSort](http://127.0.0.1:8000). Press Ctrl+C in the terminal to stop the server. If port 8000 is already in use, stop the other server before starting this one.

## Use the organizer

1. Fill the 10 rows with a business name, city, and state, or choose **Load sample data**.
2. Choose **Group by state**. Full state names and two-letter codes are accepted, regardless of case or extra whitespace.
3. Review the grouped table. Correct any highlighted fields if validation fails. Editing the list hides previous results until you submit again.

All three fields are required. State input must match one of the 50 US states; DC and territories are outside this first version. Names and cities require nonblank text. State names appear in full in the results. Duplicate records remain separate businesses.

Records stay in browser memory. Refreshing the page clears them. The app uses no database, accounts, external APIs, or analytics.

The fictional sample has 10 businesses in five states: California **3**, Maine **1**, Maryland **2**, Texas **2**, and Washington **2**. Counts total **10**. States sort by full name, then businesses sort by name, ignoring letter case.

## Verify

Run all automated processing and local HTTP checks:

```powershell
node --test
```

Run only the pure processing checks:

```powershell
node --test tests/core.test.mjs
```

The full suite includes actual localhost HTTP requests. It needs permission to connect to local ports when run inside a restricted environment.

For browser acceptance checks, follow the [project brief](docs/PROJECT_BRIEF.md). The [design guide](DESIGN.md) records typography, colors, layout, and interaction choices. The [implementation plan](docs/superpowers/plans/2026-12-08-statesort.md) documents the original scope.
