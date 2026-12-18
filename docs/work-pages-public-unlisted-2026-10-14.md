# Work pages stay public but unlisted — 2026-10-14

**Decision (owner, 2026-10-14 17:52, option B):** `/ai-delivery-programme/` and
`/founding-engineering-plan/` stay on the public site, `noindex, nofollow`,
because friends use those links. Do not re-ask; not moved, not removed.

**Checked 2026-10-14:** all 5 pages (programme index + 01/02/03, founding plan
index) carry `<meta name="robots" content="noindex, nofollow">`. There is no
sitemap.xml or robots.txt in the repo, and the root `index.html` has no link to
either path. Keep it that way: no nav/hub/sitemap links to these pages.

**Note (owner, 2026-10-19; confirmed 2026-10-24):** these are the owner's own
plans for his new company, not a former employer's documents. Keep them;
never remove or delist them as part of any offboarding.

**Note (2026-12-18, DEVSITE-UNLISTED-PAGES-IN-SITEMAP):** the "no sitemap.xml"
line above went stale: the devsite v2 build added one (fc98ec3) listing all 5
pages, and the `/ai-delivery-programme/` redirect page lost its robots meta
(b0cb6c7). Both fixed in the generator (NecroSpec-alpha 256b43c6b), deployed
618a729. The list of unlisted paths is now config,
NecroSpec-alpha `tools/harvest/html-facts/devsite-v2/unlisted.json`, and
`deploy_v2.py` refuses to land a build that puts one in sitemap.xml, links one
from an indexed page, or leaves one without `noindex, nofollow`. Same check by
hand: `unlisted.py <site dir>` there.
