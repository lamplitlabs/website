# Products first on the homepage

Accepted 2026-12-23. The owner picked the catalogue-first preview over a smaller photo feature. This replaces the homepage presentation decisions of 2026-09-10, 2026-12-07 and 2026-12-08, not the product names, AI page or catalogue.

Without a jump link, the grid started at 8,439 px on a 390 px phone. The photo stories, audience cards, name explanation and full AI presentation made visitors read several introductions before seeing what was available. Three sections explained the company. A catalogue-wide development link sent even unrelated searches to AI.

Open with one sentence, search and live examples, then show engineering notes, a short About and contact. Keep the same catalogue, search vocabulary, product URLs and status-specific actions. The tradeoff is losing the photo tour and narrative timeline; the visitor can instead choose a product immediately. AI detail belongs on `/ai`.

In a second round the owner chose the illustrated workbench over a two-column index. Keep discovery first, but give Lamplit Labs its own visual identity with a small original lamp scene, distinct product icons and a single task per card. Product detail pages retain the artwork and longer copy. The owner also selected the fully decorated seasonal desk. Start with the ordinary scene in the static HTML, then check the visitor's date on mount, at local midnight and when the tab returns. Keep effects inside the scene and avoid new tracking, dependencies and global shortcuts. To undo this visual pass alone, revert the workbench commit.

A January visit to a December export exposed a hydration mismatch in the copyright year. Keep the page and footer static, like the product pages. The header owns its menu, section tracking and theme state. Only the workbench needs to read the visitor’s local date after mount.

Rollback: revert the homepage change and rebuild the static export. No dependencies, deployment settings, URLs or stored data need migration.
