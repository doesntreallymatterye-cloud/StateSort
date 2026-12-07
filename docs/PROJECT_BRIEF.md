# StateSort Project Brief

StateSort turns 10 US business records into a table grouped by state, with a count for each state. The first version should make entry, correction, and checking the results straightforward within an implementation budget of less than two hours.

## Project inspection

On December 8, 2026, the project folder was empty, including hidden files. There was no application, dependency manifest, or Git repository to preserve. Node.js v24.20.0 is available locally. This preparation adds documentation only.

## Required behavior

- Let users enter and edit 10 businesses, each with a business name, city, and state.
- Require all three fields and clearly explain incomplete or invalid input.
- Show every submitted business in the results with Name, City, and State columns.
- Group businesses by state and display the business count for every group.
- Sort states alphabetically, then sort business names alphabetically within each state.
- Treat state names and two-letter abbreviations consistently: California and CA must share a group.
- Keep the interface clear and the first version simple to run and achievable in under two hours.
- Include 10 sample businesses across multiple states. Verification must confirm that all 10 appear, sorting is correct, and state counts total 10.

## Proposed implementation choices

These are recommendations, separate from the requirements above.

Use a single page with plain HTML, CSS, and JavaScript, ES modules, and a small Node.js static server. Use Node's built-in test runner; require no package installation or build step. The proposed run command is `node server.mjs`, followed by opening `http://127.0.0.1:8000`.

A framework would add setup without helping this small form and table. A backend and database would add persistence work that the brief does not require. Keep records in browser memory for the first version; refreshing the page clears them.

- Show 10 editable rows, a **Load sample data** button, and a **Group by state** submit button. Keep the row count fixed for this version.
- Accept names or abbreviations for the 50 US states, ignoring case and surrounding whitespace and collapsing repeated internal whitespace. Display canonical full state names and sort by those names. DC and territories are outside this proposed first version.
- Trim names and cities, preserve their spelling and punctuation, and require nonblank text. Do not attempt business verification or city/state geographic matching.
- Validate the entire submission. If any field is invalid, show row and field errors, preserve the inputs, and show no partial results. Example: “Row 4: enter a business name.” For an unknown state: “Row 7: enter a valid US state name or two-letter code, such as California or CA.”
- Keep duplicate records; every submitted row must appear once. For equal business names, retain input order. Use English alphabetical comparison, ignoring letter case.
- Present one semantic table with a heading row for each state and its count, followed by the businesses. Include a total count. Hide previous results when an input changes, then regenerate them on submit.
- Use labeled inputs, keyboard-accessible controls, visible field errors, and text-only rendering of user data.

Accounts, storage, import/export, search, deployment, external APIs, and advanced styling are deferred suggestions, not first-version requirements.

## Sample dataset

These fictional businesses intentionally mix full state names and abbreviations and start out of order.

| Input row | Name | City | State input |
| --- | --- | --- | --- |
| 1 | Lone Star Books | Austin | TX |
| 2 | Cascade Coffee | Seattle | Washington |
| 3 | Bayview Bakery | San Francisco | California |
| 4 | Harbor Paper | Portland | ME |
| 5 | Chesapeake Studio | Baltimore | MD |
| 6 | Alpine Market | Sacramento | CA |
| 7 | Red Oak Repairs | Dallas | Texas |
| 8 | Evergreen Design | Spokane | WA |
| 9 | Severn Cycles | Annapolis | Maryland |
| 10 | Coastline Books | San Diego | ca |

Expected group and business order:

| State | Count | Businesses in order |
| --- | --- | --- |
| California | 3 | Alpine Market; Bayview Bakery; Coastline Books |
| Maine | 1 | Harbor Paper |
| Maryland | 2 | Chesapeake Studio; Severn Cycles |
| Texas | 2 | Lone Star Books; Red Oak Repairs |
| Washington | 2 | Cascade Coffee; Evergreen Design |

The counts are **3 + 1 + 2 + 2 + 2 = 10**. Maine precedes Maryland even though the abbreviations ME and MD sort differently.

## Acceptance checks

1. Load the sample and submit. Confirm exactly 10 business rows, all original names and cities, the five groups above, and a total of 10.
2. Confirm the exact state and business order above and full state names in every State column.
3. Change California to CA, ca, or surrounding-whitespace variants. The group and count must remain the same.
4. Clear each required field in turn, enter whitespace-only text, and try an unknown state such as ZZ. Confirm a useful row/field error, unchanged inputs, and no partial results; correct the error and resubmit successfully.
5. Edit a business name or state and resubmit. Confirm the new order/counts, with no stale or missing rows. Confirm duplicate rows remain present and markup in a name displays as text.

## Implementation handoff

The [lean implementation plan](superpowers/plans/2026-12-08-statesort.md) targets 105 minutes of work plus 10 minutes of contingency. App implementation is a subsequent step.
