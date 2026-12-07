# StateSort Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [x]`) syntax for tracking.

**Goal:** Build a simple editable 10-business form that produces a correctly sorted table with state counts.

**Architecture:** A browser page validates all rows before grouping and rendering. Pure functions normalize states and prepare results; the page handles input and presentation. A small local static server serves the files without dependencies.

**Tech Stack:** HTML, CSS, JavaScript ES modules, and the installed Node.js v24.20.0 with `node:test` and `node:assert/strict`. No npm packages or build step.

**Spec:** [StateSort Project Brief](../../PROJECT_BRIEF.md), including the separately labeled proposed choices and exact sample dataset.

## Global constraints

- Let users enter and edit 10 businesses, each with a business name, city, and state.
- Require all three fields and clearly explain incomplete or invalid input.
- Show every submitted business in the results with Name, City, and State columns.
- Group businesses by state and display the business count for every group.
- Sort states alphabetically, then sort business names alphabetically within each state.
- Treat state names and two-letter abbreviations consistently: California and CA must share a group.
- Keep the interface clear and the first version simple to run and achievable in under two hours.
- Include 10 sample businesses across multiple states. Verification must confirm that all 10 appear, sorting is correct, and state counts total 10.

## Review focus

- Mixed case and whitespace in states: normalize recognized values; reject unknown values with row/field errors. Cover in Task 1.
- Partial or whitespace-only rows: preserve all input and reject the whole submission. Cover in Tasks 1 and 2.
- Duplicate names or rows: retain every row and keep equal names in input order. Cover in Task 1.
- Edits after a successful submission: hide stale results and regenerate grouping/counts. Cover in Task 2.
- User text containing markup or punctuation: display it literally without executing it or rejecting legitimate names. Cover in Task 2.

## Proposed files

| File | Responsibility |
| --- | --- |
| `index.html` | Form, labels, validation summary, and results container |
| `styles.css` | Readable layout, table, focus states, and errors |
| `src/core.mjs` | State lookup, validation, normalization, grouping, and sorting |
| `src/sample-data.mjs` | The 10 sample records from the brief |
| `src/app.mjs` | Editable rows, sample loading, submission, and safe DOM rendering |
| `tests/core.test.mjs` | Behavior tests for the pure processing functions |
| `server.mjs` | Local static server using Node built-ins |
| `README.md` | Run/test instructions, scope, and sample expectations |

These files are future deliverables; this preparation creates none of them. Preserve any work added before implementation and adapt this file map to it.

## Task 1 Business processing and sample data

**Budget:** 30 minutes. **Files:** `src/core.mjs`, `src/sample-data.mjs`, `tests/core.test.mjs`.

**Interfaces:** `Business = {name: string, city: string, state: string}`; `StateGroup = {state: string, count: number, businesses: Business[]}`; `ValidationError = {row: number | null, field: 'name' | 'city' | 'state' | 'records', message: string}`. Error rows are one-based; count errors use `row: null`.

Export `normalizeState(input: string): string | null`, returning a full state name or null, and `prepareBusinesses(rows: Business[]): {errors: ValidationError[], groups: StateGroup[], total: number}`. On errors, return empty groups and total 0. Export `sampleBusinesses: Business[]` from the sample module. Do not mutate inputs.

- [x] Write behavior tests asserting the sample's exact five-state order, counts `[3, 1, 2, 2, 2]`, exact business-name order from the brief, preserved cities, 10 output records, and count sum 10. Test the state lookup against an independent expected list of all 50 full names and abbreviations, plus mixed case, repeated whitespace, and ZZ.
- [x] Add tests for each missing/whitespace-only field, 9 or 11 rows, preservation of duplicate rows, stable equal-name order, case-insensitive name ordering, and unchanged input data.
- [x] Run `node --test tests/core.test.mjs`; confirm failure because the modules do not yet exist.
- [x] Add the sample fixture and pure functions. Validate all rows first, use a fixed offline state map, sort by full state name then business name with English case-insensitive comparison, and preserve input order for ties.
- [x] Run `node --test tests/core.test.mjs`; all tests must pass.

## Task 2 Editable form and local runner

**Budget:** 45 minutes. **Files:** `index.html`, `styles.css`, `src/app.mjs`, `server.mjs`.

**Consumes:** Task 1 exports and types. **Produces:** Ten editable rows; Load sample data and Group by state controls; a grouped results table; a local launch command.

- [x] Implement a static server with `node:http`, serving only the app's explicit file paths with HTML/CSS/JavaScript content types. Bind to `127.0.0.1:8000`; return 404 for unknown paths and a clear error if the port is occupied.
- [x] Build the labeled 10-row form, initially blank. Sample loading copies the fixture into the editable rows; it does not share mutable objects with the fixture.
- [x] On submit, collect the 10 rows and call `prepareBusinesses`. Show accessible row/field errors and preserve values on failure. On success, render a table with Name, City, State columns and a separate heading/count for each group, plus a total. Use DOM text nodes or `textContent` for input values.
- [x] Hide existing results whenever any field changes or the sample is loaded. Add basic spacing, visible focus/error states, and horizontal table scrolling for small screens.
- [x] Run `node server.mjs`, open `http://127.0.0.1:8000`, and confirm the page and modules load without console errors. Manually verify all acceptance checks in the brief, including correction/resubmission, moving a row between states, duplicate records, and a name containing literal `<b>Shop</b>` text. Confirm keyboard access and that group headings are excluded when counting business rows. Stop the server with Ctrl+C.

## Task 3 Run instructions

**Budget:** 10 minutes. **Files:** `README.md`.

**Consumes:** Task 2's working page and launch command. **Produces:** A documented one-command launch.

- [x] Document `node server.mjs`, `http://127.0.0.1:8000`, `node --test tests/core.test.mjs`, and Ctrl+C to stop. Include the installed Node version, no-install setup, sample counts, validation rules, and browser-memory-only storage.
- [x] Follow the README from the project root; confirm its commands launch the app and pass the core tests.

## Task 4 Acceptance verification

**Budget:** 20 minutes plus 10 minutes of contingency. **Files:** Existing files only, as fixes require.

- [x] Run `node --test tests/core.test.mjs` and confirm zero failures.
- [x] Run the documented launch command from the project root and repeat the sample acceptance check: every one of the 10 businesses and its city appears once, groups and business names match the brief's exact order, counts are 3/1/2/2/2, and the total is 10.
- [x] Finish the remaining browser checks from Task 2. Record actual command results and any limitation in the handoff; fix failures and rerun the affected check before claiming success.

The total budget is **115 minutes**, including contingency. Defer persistence, imports, exports, accounts, hosting, and extra styling if time is tight; retain all required behavior and acceptance verification.

