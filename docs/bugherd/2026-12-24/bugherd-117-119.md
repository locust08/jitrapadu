# BugHerd 117, 118 and 119 (2026-12-24)

Request: "Just keep 3 latest projects" on each solution page.

| Task | Page | Projects shown, newest first |
|---|---|---|
| 117 | Rapid Deployment System | Bukit Tinggi, Klang; Paka; Changkat Jong |
| 118 | Telecom Tower & Monopole | UPSI; TM Bukit Bakar; Tapah Road |
| 119 | Smart Pole & Lamp Pole | Jalan Telok Kumbar; Senai; Juru |

Decisions by the site owner's team: only the solution pages are limited, the Portfolio pages list
everything, nothing is deleted, and "latest" means most recently added.

Verification: unit test for the rule, `npm run check`, browser tests, and a local check of the
three solution pages. The solution page screenshots changed only in the project cards.
