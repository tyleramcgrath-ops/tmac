# envuetheme v6 — switchover checklist

Install: WP Admin → Appearance → Themes → Add New → Upload → `envuetheme-final-v6.zip` → Activate.

The zip's folder is `envuetheme/` (v5's was `build/`). If v5 is installed as "build",
v6 installs alongside it as a separate theme; activate v6 and delete "build" afterwards.

## What's covered
- All 97 published pages on envuetelematics.com have a hardcoded template in the new design
  (verified by rendering every live slug on a local WordPress install: 200, one `<title>`,
  `#demo` CTA present, zero PHP warnings/notices from theme files, no horizontal scroll at 390px).
- Blog posts render through `single.php` in the new chrome. Posts built with Elementor keep
  Elementor's CSS (it's only stripped on hardcoded templates).
- `/news/` lists the "news" category; `/blog-articles/` lists all other posts.
- `/events-calendar/` (live URL) and `/events/` → `page-events.php`. Webinars hide themselves
  after their start time; add new ones to the `$webinars` array at the top of the file.
- Nav links to URLs with no WP page (`/solutions/`, `/company/`, `/geotab/`, `/events/`) serve the
  theme template instead of 404ing. Creating a real page with that slug takes over.

## Before / right after switching
1. **Keep WPForms active.** Forms used: 2958 (get-in-touch and several landing pages),
   2846 (NCTA RSVP), 3806 (Verizon).
2. **Keep AIOSEO active.** It keeps each page's title/description/noindex settings. The theme's
   own SEO tags only output when AIOSEO is inactive.
3. **Re-save Permalinks** (Settings → Permalinks → Save) once after activating.
4. Spot-check `/get-in-touch/` form submission, `/safety-assessment/`, and `/verizon/`.
5. Optional: create WP pages for `/solutions/` so AIOSEO includes them in the sitemap.

## Content issues found on the live site (not carried over / needs a decision)
- 37 internal links on live pages pointed to articles that don't exist (live 404s) — unlinked or removed
  (incl. the 30-item "Innovation Library" on /our-telematics-experts/).
- /reviews/ and /videos/ widgets were broken on live (CSS/JS printed as text); rebuilt. The reviews widget's
  testimonials were placeholder data (fictional companies, a Rick Roll video) and were not reproduced.
- /fleet-optimization-tools-resources/ and /our-telematics-experts/ calculators/quizzes were broken on live;
  rebuilt and working. The two pages are near-duplicates.
- /fleet-audit-discovery-request/ form never loaded and /claim-your-free-15-minute-fleet-audit/ had no form;
  both now use WPForms 2958.
- /postcards-landing/ has a custom HTML form that submits nowhere (same as live). Swap to WPForms 2958 if wanted.
- /safety-assessment/ Canva graphic still says "Call by 7/30 for special pricing!".
- /set-sail-with-envue-at-ncta/ event was July 2025; live copy says "Amelia Island, NC" (Amelia Island is in FL).
- Partner pages had wrong products in the old templates (Craig Safety, Xtract, Predictive Coach, Netradyne,
  LifeSaver) — corrected to match live.
- Several AIOSEO titles on live are truncated or belong to other pages (car-advise, sensata-technologies,
  fuel-management, industries, fleet-telematics-glossary) — fix in AIOSEO.

## v6.1 — photo cleanup
- Every inner-page hero now has its own real photograph (no two pages share a hero); AI-looking and copy-pasted
  photos inside pages were replaced with unique real photos. Homepage is unchanged.
- Photos are free-license Unsplash images served from Unsplash's CDN (images.unsplash.com) with responsive
  `srcset`, so nothing needs to be uploaded to the Media Library.
- Logos, product shots, app screenshots and partner graphics are unchanged.

## v6.4 — portable, ready for the live site
- No staging/dev URLs anywhere in the theme; every internal link is built from the site's own address
  (`home_url()`), so the same zip works on staging and on envuetelematics.com without edits.
- Page images reference `envuetelematics.com/wp-content/uploads/...` (already on the live site) or Unsplash's CDN;
  flags and the logo are bundled inside the theme. Nothing needs to be uploaded to the Media Library.
- Removed unused leftover files (old theme.js / theme.css / inner.css and 3 unused images).

### Going live on envuetelematics.com
1. Back up the live site (SiteGround → Backups) so you can roll back in one click.
2. Appearance → Themes → Add New → Upload `envuetheme-final-v6.4.zip` → Activate.
3. Settings → Permalinks → Save (no changes needed — this refreshes the URL rules).
4. Keep WPForms and AIOSEO active. Elementor can stay installed (the theme ignores it on its own pages).
5. Purge SG Cache (and any CDN cache), then spot-check: home, /get-in-touch/ (submit a test form),
   a partner page, a blog post, and a page on your phone.

## v6.5
- Fixed stretched images on the live site: SiteGround Speed Optimizer's "add missing image dimensions" stamps each
  file's pixel size onto <img> tags, which overrode the theme's sizing (homepage video card, Dash Cams lineup).
  One global rule now makes images size from CSS. Every page was re-scanned at desktop and phone widths with
  dimensions stamped on every image: no image changes size.
- Bottom "Get a Demo" sections are back to the original buttons (Get a Free Demo → /get-in-touch/, Call).
  WPForms stays only on pages that had a form before (Get In Touch, audit/landing pages, Verizon, NCTA).

## v6.6
- Homepage "Why EnVue" icons are forced to a fixed 28px size, so image lazy-loading (EWWW) can no longer shrink or blank them.
- Customer testimonials are now one swipeable slider (arrows, dots, keyboard, touch) with smaller stat text instead of two tall grids.
- Social links (LinkedIn, Facebook, X, YouTube) are in the header on wide screens, in the mobile menu, and in the footer.
- The homepage has exactly one H1 (the other hero slides use H2).

## v6.6.1
- Elementor Pro's header/footer hook is guarded so an Elementor Pro update can never crash the theme. (The 2026-09-23 outage
  was Elementor Pro itself; the theme does not need Elementor Pro, so it can stay deactivated.)

## v6.7 — SEO / AEO / schema
- Alias URLs (/gps/, /company/, /geotab/, /events/, /faq/, /blog/ …) now 301 to the real page instead of serving a duplicate.
- /solutions/ (no WP page) gets a proper title, description and og/twitter tags through AIOSEO.
- One FAQPage per page (the /faqs/ page had 5); FAQ questions are now H3 headings (better for answer engines).
  Removed a hidden homepage FAQ schema whose questions weren't visible on the page.
- /events-calendar/ now always uses the theme's Events template, even though the page is set to Elementor's template.
- Contact page LocalBusiness is linked to AIOSEO's organization (same @id); social links match AIOSEO's profiles.
- Elementor's front-end scripts no longer load on theme pages (faster); fixed an empty image request on About.

### AIOSEO settings to fix (can't be done from the theme)
1. Home page and Lytx page → AIOSEO → Schema tab: delete the FAQ schema (its questions aren't on the page; the theme outputs the visible FAQs).
2. Search Appearance → Global Settings → Knowledge Graph: email sales@et-envue.com, phone +1 800-201-1169, re-pick the logo from the Media Library.
3. Local SEO → Business Info: address "119 West Tyler Street, Suite 100", phone +1 800-201-1169, email sales@, remove the fax, type ProfessionalService.
   Check opening hours (Friday currently opens at 9:00, other days 8:00).
4. Home page → Schema tab → Service: remove the Offer with price 0.
5. Social Networks → Facebook and Twitter: set a default 1200×630 share image (most pages have no og:image); Facebook → Advanced: pages = "website".
6. /events-calendar/ and /coast-pay/ → Advanced tab: remove noindex; write real descriptions (current ones are auto-generated filler).
7. Titles over 60 chars: /faqs/ (also make it about FAQs), /news/, /blog-articles/, /privacy-policy/ ("Envue" → "EnVue"), /about-envue/.
8. Remove the duplicate google-site-verification tag (it's in AIOSEO Webmaster Tools and in a header-code snippet).
9. Posts → Categories: rename the "uncategorized" slug to general-fleet-insights, and add a 301 from the old URL in AIOSEO Redirects.
10. Optional: create a real WP page with slug "solutions" so it appears in the sitemap.

## v6.8 — articles
- Header: social icons now sit to the right of "Get a Demo".
- Blog posts / news articles redesigned:
  - reading-progress bar across the top of the screen while you scroll;
  - sticky share rail (LinkedIn, Facebook, X, email, copy link) beside the article on desktop, plus a share box at the end;
  - right sidebar: free-assessment CTA, recent articles with thumbnails, follow links, and a sticky "In this article"
    contents list (built from the article's H2 headings, highlights the section you're reading) with a Get a Demo button;
  - byline, reading time, "Updated" date when a post was edited later, tags, an EnVue author box, and a
    "More fleet insights" row of 3 related articles from the same category;
  - better article typography (larger intro paragraph, accent bars on headings, styled quotes, lists and tables).
- On tablets/phones the sidebar drops below the article and the share rail becomes the end-of-article share box.

## v6.9 — cleaner header
- New slim top bar (v6.9.1: star icon removed): "Geotab Elite Specialized Partner · 24/7 US-based support" on the left, phone and social icons on the right.
  It tucks away when you scroll, so the sticky header stays a single clean row.
- Main bar is now just logo | menu (evenly spaced, exactly centred) | Get a Demo.
- Phones/tablets: logo left, Get a Demo + menu button right; phone and social links stay inside the mobile menu.

## v6.10 — icons, stat cards, mobile polish
- Homepage "Safety / Productivity / Optimization…" cards: new crisp built-in icons on bold blue gradient tiles (60px),
  replacing the faint uploaded SVGs.
- Stat cards under every hero are centred with even spacing on desktop and phone; long words (e.g. "Pre-negotiated")
  shrink to fit their box instead of overflowing.
- Mobile menu rebuilt: tidy dropdown sections (Solutions split into Products / Outcomes; Partners grouped by category
  in two columns), one section open at a time, full-screen white panel, Get a Demo + phone + socials at the bottom.
- Mobile sweep of all pages: fixed the savings-calculator "USD" label spilling out and a cut-off button on
  /expandability/; buttons now wrap instead of overflowing on small screens.

## v6.10.1
- Homepage Geotab partner badges enlarged so their text is readable: ~205px wide on desktop (was 120px), two per row
  at ~157px on phones (was 88px), with a soft shadow and a small lift on hover.

## v6.10.2 — mobile speed
- Homepage Geotab badges now load right-sized copies WordPress already made (240px / 768px) instead of the 1638×2048
  originals — the biggest item in PageSpeed's "Improve image delivery".
- Early connections to Google Fonts (preconnect) to shorten the render-blocking font request.
- PageSpeed's "Minify CSS / Minify JavaScript / Reduce unused … / Avoid long main-thread tasks — Error!" lines are
  Lighthouse failing to calculate those audits (a PageSpeed glitch), not site errors; re-running usually clears them.
- "Legacy JavaScript" comes from plugin scripts (jQuery/WPForms/Elementor), not the theme.

## v6.10.3 — Surfsight removed (no longer a partner)
- Deleted the Surfsight page template and removed Surfsight from the Partners menu (desktop + mobile), the Partners page,
  and every product list / FAQ that named it (Dash Cams, Safety, Trucking, Geotab, Solutions, FAQs, Results, Resources).
- /surfsight/ now permanently redirects (301) to /dash-cams/, so old links and Google results land somewhere useful.
- In WordPress: trash the "Surfsight" page (Pages → Surfsight → Trash) so it drops out of the AIOSEO sitemap.
  The redirect keeps working after it's trashed.

## v6.11 — PestWorld flyer landing page
- New page at **/pestworld/** for the "Pestworld Flyer" campaign. It shows the flyer itself (rebuilt in HTML so it stays
  sharp on any screen) next to a "Request your demo" form for the $50 Amazon gift card offer. On phones the form
  comes first, so people who scan the flyer can sign up right away.
- Sections below cover Fleet Intelligence, AI Cameras (GO Focus Pro) and Smoke Detection (Bosch RideCare), plus a
  3-step "how the offer works" section.
- The form sends visitors to /get-in-touch/ with their details and `source=pestworld-flyer&offer=amazon-50` in the URL,
  so leads from the flyer can be told apart. It doesn't use WPForms.
- The flyer on the page has a working QR code that points to https://envuetelematics.com/pestworld/. The printed
  flyer's QR code should point to this same address.
- Works with no WordPress page. To manage its SEO in AIOSEO, add a blank page with the slug `pestworld`.

## v6.12 — GO Focus Plus $50 demo page (replaces /pestworld/)
- New page at **/gofocusplus-demo50/** that works for every trade show. It recreates the new "Catch the risks.
  Protect your routes." flyer and says plainly that the demo includes the **Geotab GO Focus Plus** camera
  ("Schedule and complete a qualifying Geotab GO Focus Plus camera demo"), alongside the "Schedule your demo" form.
- To tell shows apart, put `?event=Show+Name` on the end of each show's QR link, e.g.
  `envuetelematics.com/gofocusplus-demo50/?event=PestWorld+2026`. That fills in the form's
  "Where did you meet us?" field. The form sends leads to /get-in-touch/ tagged `source=gofocusplus-demo50&offer=amazon-50`.
- /pestworld/ was removed. It now redirects (301) to /gofocusplus-demo50/, so any QR codes already printed still work.

## v6.13 — email-campaign copy of the GO Focus Plus page
- New page at **/gofocusplus-email50/**. It matches /gofocusplus-demo50/ exactly but tags its leads
  `source=gofocusplus-email50`, so email sign-ups and trade-show sign-ups stay separate on /get-in-touch/.
  Both pages are built from one template, so any change to the offer shows up on both.
- Links typed with capital letters (e.g. `/Gofocusplus-email50`) now 301 to the lowercase address instead of 404ing.

## v6.14 — GO Focus Plus page rebuilt from Geotab's AI Toolkit (LLM pilot)
- **/geotab-go-focus-plus/** now follows Geotab's "single product" GO Focus Plus page from the Partner AI Toolkit:
  same blocks, heading levels and Geotab-verified wording (At-a-Glance, problem/solution cards, outcomes,
  how it works, supported safety events, Structured Q&A, GO Focus family comparison, capabilities, FAQ).
  The URL is unchanged so Geotab can compare against the September baseline.
- Structured data on the page: **Product** (Geotab toolkit Block 1, EnVue as seller), **FAQPage** with all ten
  Q&As (they are visible on the page, as Google requires) and **BreadcrumbList** (Home › AI Dash Cams › GO Focus Plus).
  Organization schema is not repeated; it is already site-wide.
- New images in the theme: the Geotab GO Focus Plus camera render and the driver photo from the toolkit design.
- **AIOSEO (live site):** on the GO Focus Plus page, set
  - Title: `GO Focus Plus™ AI Dash Cam: Dual-Facing Video Telematics | EnVue`
  - Description: `GO Focus Plus is a dual-facing AI dash cam with driver monitoring (DMS), ADAS, real-time in-cab coaching and MyGeotab integration. Deploy it with EnVue Telematics.`
- After it is live: check the URL at https://search.google.com/test/rich-results (FAQ and Product should be detected),
  then send the URL to Geotab.

## v6.15 — Schema and link fixes
- **/geotab-go-focus-plus/**: removed the `offers` block from the Product structured data. Product, FAQPage and
  BreadcrumbList are otherwise unchanged.
- **/predictive-coach/**: the "Read the Case Study" button now goes to https://predictivecoach.com/resources/
  (the old case-study link was removed).
- Install envuetheme-final-v6.15.0.zip, then purge the SiteGround cache.

## v6.16 — GO Focus Plus: theme Product and Breadcrumb schema removed
- **/geotab-go-focus-plus/**: the theme no longer prints the Product block or its own BreadcrumbList.
  AIOSEO's schema in `<head>` (Breadcrumb, ItemPage, ProfessionalService, Service, WebSite) is the only breadcrumb now,
  and the theme's FAQPage (all ten Q&As) stays.
- If AIOSEO is ever turned off, the theme's standard site-wide breadcrumb takes over automatically, so the page is
  never left without one or with two.
- Install envuetheme-final-v6.16.0.zip, purge the SiteGround cache, then re-run
  https://search.google.com/test/rich-results on the page: expect one Breadcrumb and one FAQ result.

## v6.17 — New Bosch RideCare page
- **/boschridecare/** is a new partner page built from Bosch's RideCare Reseller Marketing Kit: what RideCare
  detects, why smoking in vehicles is a cost and safety risk, the MyGeotab add-in, how it works, the Bosch overview
  video plus the kit's explainer videos, benefits, Bosch/Geotab resources and an FAQ (FAQPage schema).
- All figures and claims come from the kit. Images are cropped from the kit into `assets/images/ridecare/`.
- "Get a Demo" and "Schedule a RideCare Demo" go to /get-in-touch/. No forms on the page.
- Added to the Partners directory (/our-partners/), the partner breadcrumb, and the theme's title/description map.
- The page works without creating a WordPress page. Creating one with the slug `boschridecare` later lets AIOSEO manage
  its title, description and sitemap entry.
- Install envuetheme-final-v6.17.0.zip, purge the SiteGround cache, then open envuetelematics.com/boschridecare/.

## v6.18 — Contact form on the industry and solution pages
- The closing band on 21 pages now has the copy on the left and a "Request a free fleet assessment" form card on the
  right. Pages: /industries/, /solutions/, the six industry pages (construction, trucking-transportation,
  field-services, oil-gas, government, leasing-rental) and the solution pages (expandability, dash-cams,
  gps-tracking, equipment-management, maintenance, fuel-management, geotab, safety, productivity, optimization,
  sustainability, compliance, electric-vehicles).
- The card uses the same WPForms form as /get-in-touch/ (**#2958**), so leads arrive exactly as they do today. Change
  the form with the `envue_wpforms_lead_form_id` filter if needed.
- If WPForms isn't active (or form #2958 doesn't exist), the theme shows its own short form instead. It emails
  sales@et-envue.com through the theme's contact handler and uses a hidden honeypot field for spam (no nonce, so
  cached pages keep working).
- Install envuetheme-final-v6.18.0.zip, purge the SiteGround cache, then check a page such as /construction/#demo.

## v6.19 — Bosch RideCare page audit
- /boschridecare/ was revised for accuracy and conversions: a new headline, every Bosch figure labeled as
  Bosch-reported (with a footnote), driver-ID and union/privacy claims corrected, the $1,200 graphic removed, the
  video moved up near the top, a new limo/rental/shared-fleet section, consistent "Request a RideCare Demo" buttons
  (to /get-in-touch/), and a clarified Swift Ride card. The full change log, sources and open questions for Bosch
  are in `wordpress/RIDECARE_CHANGELOG.md`.
- Install envuetheme-final-v6.19.0.zip only after the page is approved, then purge the SiteGround cache.

## v6.20 — ad-campaign copy of the GO Focus Plus page
- New page at **/gofocusplus-ads50/**. It matches /gofocusplus-demo50/ and /gofocusplus-email50/ exactly but tags
  its leads `source=gofocusplus-ads50`, so ad sign-ups stay separate from email and trade-show sign-ups on /get-in-touch/.
  All three pages are built from one template, so any change to the offer shows up on all of them.

## v6.21 — Elevate Dinner 2026 registration page
- New page at **/elevate-dinner2026/** with the event's Google Form embedded. Responses go straight to that
  Google Form, not WPForms or /get-in-touch/. There is also a link to open the form in a new tab.
- Works with no WordPress page. To manage its SEO in AIOSEO, add a blank page with the slug `elevate-dinner2026`.

## v6.21.1 — Elevate Dinner form fix
- The form on /elevate-dinner2026/ showed blank because EWWW Image Optimizer's lazy loader rewrote the iframe
  (`src` to `data-src`) and never loaded it. The iframe now carries `skip-lazy` / `data-skip-lazy` so EWWW leaves it alone.
- If the page is cached (EWWW, a caching plugin or the host), clear the cache after installing.

## v6.21.2 — Taste of Tampa banner on the Elevate Dinner page
- The hero on /elevate-dinner2026/ now shows the "Taste of Tampa" banner (EnVue, Geotab, Bosch) taken from the
  Google Form header. It ships with the theme at `assets/images/elevate-dinner-2026-banner.webp`.

## v6.22 — Geotab-campaign copy of the GO Focus Plus page
- New page at **/gofocusplus-demo-geotab/**. It matches /gofocusplus-demo50/ but tags its leads
  `source=gofocusplus-demo-geotab`, so these sign-ups stay separate on /get-in-touch/. All four GO Focus Plus
  offer pages are built from one template, so any change to the offer shows up on all of them.

## v6.23 — Baltimore copy of the GO Focus Plus page
- New page at **/gofocusplus-demo50/baltimore/**. It matches /gofocusplus-demo50/ but tags its leads
  `source=gofocusplus-demo50/baltimore`, so these sign-ups stay separate on /get-in-touch/.
- No WP page is needed: the theme serves the nested URL directly. If you do create one, make it a child
  page of GO Focus Plus Demo 50 with the slug `baltimore`, and the theme template still takes over.
- /gofocusplus-demo50-baltimore/ and mixed-case links 301 to /gofocusplus-demo50/baltimore/.

## v6.24 — Website updates from Gwen's list
- **GO Focus Plus logo on the demo pages.** The flyer on /gofocusplus-demo-geotab/ now shows the official
  GO Focus Plus logo as an image, replacing the typed "GEOTAB / GO Focus Plus" text. It is the logo from the
  media library, recolored white for the dark flyer (`assets/images/geotab-go-focus-plus-logo-reversed.png`).
  The same flyer is used on /gofocusplus-demo50/, /gofocusplus-demo50/baltimore/, /gofocusplus-ads50/ and
  /gofocusplus-email50/, so all of them get the new logo.
- **Geotab under Partners > Video Safety.** Added to the header menu on desktop and mobile, and as a card in
  the Video Safety section of /our-partners/. Both link to /geotab-go-focus-plus/.
- **AI Dash Cams page.** "Geotab GO Focus" is renamed to "Geotab GO Focus Plus" so it matches the photo:
  the product card (heading and image alt text), the intro paragraph and the FAQ answer.

## v6.25 — Fleet Lume in the main menu
- **Fleet Lume button.** Added as its own top-level link, right after Results, on desktop and in the mobile
  menu. It has no dropdown and goes to /fleet-lume/. The theme has no template for that page, so it shows
  whatever page has the slug `fleet-lume` in WordPress. Check that the page is published before uploading.
- **Narrow desktops.** With seven menu items, the bar was tight between 1081px and 1240px wide. At those widths
  the menu links and the Get a Demo button now use slightly less padding (14px text), so everything stays
  on one line with space around the logo and the button. Above 1240px nothing changes.
