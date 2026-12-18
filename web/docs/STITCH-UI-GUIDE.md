# SkillConnect Web UI: Stitch design → manual Next.js build

This is the working guide for redesigning the `web/` app with **Stitch** as the visual design source and hand-writing the final Next.js UI. It follows the audit of every route in `web/src/app`, the rendered home/login screens at desktop width, and the shared tokens in [`DESIGN.md`](../DESIGN.md).

> **Assumption:** “Stitch” means Google Stitch (`stitch.withgoogle.com`). No Stitch tool or MCP is connected to this workspace, so every prompt below is copy/paste. If your Stitch workspace supports image references, attach a screenshot of the current screen plus `DESIGN.md` as the style anchor.

**Golden rule:** generate the *visual direction* in Stitch, then rebuild it manually with the project’s real tokens and components. Do not paste generated JSX into the app.

---

## 1. What was checked

### Route inventory

| Route | Purpose | Screen anatomy | Auth |
|---|---|---|---|
| `/` | Marketing landing | Split hero → “Why” panel → 3 feature cards → categories + 3 steps → bottom CTA → footer | Public |
| `/login`, `/login?mode=register` | Sign in / register | Split screen: animated square-grid panel + tab switcher + 2–3 fields + submit + note row | Public |
| `/discover` | Talent search | Page header + results count → search card with popular chips → filters sheet → active filter badges → 1/2/3-col profile cards → load more → empty state | Required |
| `/profiles/[id]` | Talent detail | Back link → hero card (avatar, rate, availability, Message/Save/Block/Report) → expertise + portfolio → contact/social aside → report modal | Required |
| `/edit-profile` | Freelancer profile editor | Header with Published/Draft + completeness → 7 stacked form sections → publish-status aside with progress bar and save actions → tips | Required |
| `/client-profile` | Company profile | Header → 3-field form → tip aside | Required |
| `/account` | Settings | Header → profile card → profile links → conditional admin card → blocked users → sign-out card | Required |
| `/bookmarks` | Saved talent | Header → profile card grid → empty state | Required |
| `/messages` | Inbox | Header → conversation list with avatar, preview, date → empty state | Required |
| `/messages/[id]` | Chat | Full-height column: conversation header → message bubbles → composer pinned to bottom | Required |
| `/admin` | Moderation | Header → report cards with status badges, status buttons, suspend action | Admin |

Shared chrome: sticky translucent header with a burgundy hairline, desktop nav links, mobile sheet, account dropdown; dark burgundy gradient footer with three link columns.

### Shared system already in the repo

- **Tokens:** `web/src/app/globals.css` — `:root` semantic colors, `--radius: 0rem`, Tailwind 4 `@theme inline` mappings.
- **Fonts:** `web/src/app/layout.tsx` — Geist and Geist Mono via `next/font/google`.
- **Primitives:** `web/src/components/ui/*` (Base UI + cva variants) and `web/src/components/site-ui.tsx` (`Button`, `Field`, `Chips`, `Card`, `Avatar`, `ProfileCard`, page titles, skeletons).
- **Background effects:** `DotGrid` on all pages, `ShapeGrid` on the auth screen.
- **Access control:** `web/src/components/auth-gate.tsx`; data access through `web/src/lib/api.ts` and `web/src/lib/auth.tsx`.

### Rendered measurements (desktop)

| Property | Observed value |
|---|---|
| Body background | warm ivory (`lab(98.28 0.46 3.01)`, source `oklch(0.985 0.008 80)`) |
| Body font | Geist |
| H1 | 48px / 800 weight / -1.2px tracking / 45.6px line height |
| Micro labels | 11px, uppercase, wide tracking |
| Card / section radius | 0px |
| Main padding | 16px vertical, 32px horizontal |
| Product content width | `max-w-5xl` on forms/detail/inbox, full width with gutters on discovery |

### What to improve in the redesign

1. The landing page repeats the “create account” CTA four times; reduce to one primary and one secondary conversion path.
2. Almost every section label is a wide-tracked uppercase micro-label; reserve that treatment for true metadata and let headings carry hierarchy.
3. Rounded values from the shadcn defaults (`rounded-xl`, `rounded-4xl`) are overridden call-site by call-site; set the square shape once in tokens.
4. Filters on Discover are hidden in a sheet even on wide screens; keep the sheet on mobile but expose common filters inline on desktop.
5. Avatars are initials-only and portfolio images are raw URLs; define a consistent square avatar/project thumbnail treatment.
6. The canvas backgrounds are the most expensive part of the UI; keep them subtle, static-friendly and behind content.
7. Empty/loading states exist but error and focus states rely on library defaults; make them explicit in the Stitch comps.
8. `/admin` has an inverted-looking `forbidden` branch in code — verify behavior before restyling it.

---

## 2. Target design direction

**Editorial marketplace** — calm, confident, content-first.

- Keep the burgundy + warm ivory identity; do not introduce a second accent.
- Use square, bordered panels and small hard offset shadows as the depth language.
- Make typography do the work: heavy tight headings, readable 14–16px body, restrained uppercase metadata.
- Design every screen at 1440×900 **and** 390×844; mobile is not an afterthought.
- Preserve all routes, API calls and auth behavior; this is a UI redesign only.

---

## 3. Paste this prefix into every Stitch prompt

```text
SYSTEM / KEEP UNCHANGED
Product: SkillConnect — a marketplace where clients find talent and talent publishes a profile.
Style: editorial marketplace. Calm, confident, content-first, no marketing glitz.

CANVAS
Generate a 1440x900 desktop composition and a matching 390x844 mobile composition.

GRID
Desktop: 12-column grid, 32px outer margins, 24px gutters. Product pages have a 1024px max content column; marketing pages may span the full width.
Mobile: 16px outer margins, 16px gutters, single column.

TYPE SYSTEM
Font: Geist, or the closest geometric grotesk if Geist is unavailable.
H1: 48px / 800 / line-height 0.95 / letter-spacing -0.025em
H2: 30px / 700 / line-height 1.1 / letter-spacing -0.02em
H3: 18px / 700 / line-height 1.25
Body: 14px / 400 / line-height 1.6
Lead: 16px / 400 / line-height 1.6
Micro label: 11px / 700 / uppercase / letter-spacing 0.16em
Use uppercase micro labels only for metadata, not for ordinary headings.

COLOR + MATERIAL
Background #fdfaf4, surface #fffdfa, text #2f1c1c.
Primary burgundy #89202b, on-primary #fbf8f1.
Secondary #f6f1e9, muted #f4f1eb, muted text #6e5f5d.
Input #efeae4, border #ddd6cd, focus ring #a03e43, error #e7000b.
One accent only: burgundy. No rainbow palette.

SHAPE + DEPTH
0px corner radius everywhere. 1px solid borders. Small hard offset shadow: 4px 4px 0 rgba(35,20,24,0.08). No blurred ambient shadows, no glass, no neon.

IMAGERY
No stock photography. Avatars are square tiles with 2-letter initials. Project thumbnails are abstract, flat, burgundy/ivory compositions. A very subtle dot grid may sit behind content.

STATES
Show default, hover, active/selected, focus, empty, loading and error treatments where relevant. Focus is a 2px burgundy ring with 2px offset.

NEGATIVE PROMPT
No rounded cards, no gradients except the two dark burgundy hero panels, no 3D, no emoji, no lorem ipsum, no gibberish typography, no invented labels or links, no logos other than the SkillConnect "S" tile.

CONSTRAINTS
Change only what the screen block below specifies. Render the supplied copy exactly.
```

For Stitch text quality: if it garbles words, generate once with the text areas left blank, then typeset the exact copy manually in the browser/code. Do not ask the model to “fix” typography by regenerating the whole screen.

---

## 4. Screen prompts

Append one block below to the prefix. Each block is self-contained enough to generate one screen; change one variable at a time when iterating.

### 4.1 Global shell (nav + footer)

```text
GOAL
- The shared header and footer for every signed-in product screen.

LAYOUT
- Desktop header: 72px sticky translucent ivory bar, 1px bottom border, 2px burgundy gradient hairline at the very top. Left: square burgundy "S" tile, "SkillConnect" wordmark with burgundy "Connect", tiny "TALENT MARKETPLACE" sublabel. Center: Discover, Saved, Messages, Account; active item gets a 2px burgundy underline. Right: bordered account chip with square initials avatar, name, "ACCOUNT" sublabel, chevron.
- Mobile header: logo left, hamburger and account avatar right; hamburger opens a left sheet with the four links and Sign out.
- Footer: dark burgundy gradient, three columns — brand + description, Platform links, Account links — and a bottom bar with copyright and tagline.

COPY (render exactly)
SkillConnect / TALENT MARKETPLACE / Discover / Saved / Messages / Account / Sign out
Find the right talent, showcase your skills, and connect directly — without the noise.
Platform: Discover talent, Create account, Sign in.
Account: Freelancer profile, Saved profiles, Messages.
© 2026 SkillConnect. All rights reserved. / Find talent. Share your skills.
```

### 4.2 Landing `/`

```text
GOAL
- Convert visitors into either a registered talent or a discovery browser. One primary CTA only.

LAYOUT
- Hero: two columns 1.1fr / 0.9fr. Left dark burgundy gradient panel with badge, eyebrow, H1, lead, primary + outline CTA and a three-item trust row. Right ivory panel with "Why SkillConnect", three icon rows and a three-column stat strip.
- Second section: heading row with a "Browse talent" text link, then three feature cards in a row.
- Third section: left bordered panel with six category tiles in two columns; right dark burgundy panel with three numbered steps and one CTA.
- Final section: wide bordered CTA band with heading, copy, one primary and one outline button.

COPY (render exactly)
The talent marketplace, simplified / SKILLCONNECT PLATFORM
Find talent. / Share your skills.
A marketplace where students, freelancers and professionals publish their expertise — and clients discover the right person for the job.
Create free account / Explore talent
Free to join / Public profiles / Direct messaging
Built for real talent and real opportunities. / WHY SKILLCONNECT
For clients / Discover skilled people by what they actually do.
For freelancers / Build a public profile and get found for your expertise.
Simple & direct / No clutter. Just profiles, discovery, and messaging.
500+ SKILLS LISTED / 100% FREE TO JOIN / Direct CLIENT–TALENT CHAT
Everything you need to connect. / Browse talent
Publish your profile / Get discovered fast / Message directly
Skills for every kind of work. / Development / Design / Writing / Video & Media / Business / And more
Your next opportunity starts here. / 01 Create your account / 02 Build your profile / 03 Connect & grow
Create your profile
Turn your skills into opportunities. / Get started free / Sign in
```

### 4.3 Auth `/login`

```text
GOAL
- Sign in or create an account without feeling like a generic SaaS login.

LAYOUT
- Desktop split 1.05fr / 0.95fr. Left dark burgundy panel with a very subtle square grid, product badge, dynamic eyebrow/headline/body, and a 2x2 grid of small translucent benefit tiles. Right ivory panel with a centered 420px form column.
- Right column order: eyebrow, H2, description, two-segment tab switcher, fields, error box, full-width primary button, divider, note row, footer links.
- Mobile: dark panel becomes a 320px intro block; form below it.

COPY (render exactly)
Register: "Join the marketplace" / "Show your skills. / Get discovered." / "Create a profile, showcase your work, and connect with clients looking for exactly what you do."
Sign in: "Welcome back" / "Find the right talent. / Build your network." / "Sign in to discover freelancers, manage your profile, and keep your conversations in one place."
Benefit tiles: Public profiles / Show skills & work; Smart discovery / Search by skill/tool; Direct messages / Connect privately; Simple start / Free to join.
Form: Sign in / Create account; Full name; Email address; Password; Create account / Sign in.
Note: "By creating an account, you can publish your freelancer profile and start getting discovered."
Back to home / Already have an account? / Need an account?
```

### 4.4 Discover `/discover`

```text
GOAL
- Scan many talent profiles quickly and refine by skill, tool, category, rate and availability.

LAYOUT
- Header row: eyebrow, H1 "Discover talent", subtitle, and a bordered results-count box on the right.
- Search card: label + helper line, 48px search input with icon and clear button, inline Filters button with active-count badge, primary Search button, then a "Popular:" chip row.
- Active filters: removable bordered badges in one wrapping row.
- Results: 1-column mobile / 2-column tablet / 3-column desktop profile cards. Each card: tinted header with square avatar, professional type, name, title, arrow tile; body with location + availability, up to four skill/tool badges; footer with "RATE" and price.
- Desktop: show category and availability filters inline above results; keep the full filter set in a right sheet. Mobile: all filters in the sheet.
- Empty state: dashed border panel with message + link to publish a profile.

COPY (render exactly)
MARKETPLACE / Discover talent / Find the right person for your next project. / RESULTS
Search the marketplace / Search by name, skill, software, or role.
Try "Video editor", "React", or "Figma" / Filters / SEARCH
Popular: / Video editor / React / Figma / UI design / Python
ACTIVE: / Max ₹1500 / Available / No profiles found for these filters. / publish your own profile
```

### 4.5 Talent detail `/profiles/[id]`

```text
GOAL
- Decide whether to contact, save or report this talent, using real evidence of expertise and work.

LAYOUT
- Back link, then a hero card: eyebrow "FREELANCER PROFILE", square 72px avatar, name, title, location, hourly rate block right-aligned, bio, experience line, and an action row divided by a top border.
- Main/aside grid 1fr / 320px. Main: "Expertise" card with two-column bulleted lists, then "Selected work" card with stacked project tiles (thumbnail, title, description, "Open project →").
- Aside: "Get in touch" card with contact rows and social links.
- Report modal: centered square panel with textarea and Submit/Cancel.

COPY (render exactly)
← Back to discover / FREELANCER PROFILE / Hourly rate / Negotiable / Message / Save / Saved ✓ / Block / Report
Expertise / Skills, tools & categories / Portfolio / Selected work / Open project →
Contact & social / Get in touch / Report {name} / Describe the issue… / Submit report / Cancel
```

### 4.6 Freelancer profile editor `/edit-profile`

```text
GOAL
- Make a long form feel completable and make publish state unmistakable.

LAYOUT
- Header card: eyebrow "PROFILE EDITOR", H1, description, and two status badges (Published/Draft, % complete).
- Main/aside grid 1fr / 320px. Main: seven bordered section cards in order — Basic details, Professional info, Categories, Skills, Software & technologies, Contact details, Social media, Portfolio — each with a square icon header, hairline divider, and label-above-input fields.
- Multi-select chips; selected chips are solid burgundy, unselected are outlined. Repeatable contact/social/project rows are bordered sub-panels with a small Remove button.
- Aside: publish-status card with status heading, completeness bar, two full-width save buttons, save notes; below it a "Quick tips" card.

COPY (render exactly)
PROFILE EDITOR / Build your freelancer profile / Add the details clients care about — your role, skills, proof of work, and how to reach you.
Published / Draft / hidden / % complete
Basic details / Professional title / Biography / Profile image URL (HTTPS) / City / Country
Professional info / Experience (months) / Hourly rate (INR, optional) / Professional type / Availability
Categories / Skills / Software & technologies / Contact details / Social media / Portfolio
Publish status / Your profile is live / Your profile is hidden / Completeness / Save and publish / Save as private draft
Changes are saved when you click a save button. / Use full HTTPS URLs for images and links.
Quick tips / Use a clear title like "UI/UX Designer". / Add 5–10 relevant skills/tools. / Keep contact visibility private if needed. / Portfolio projects make your profile stronger.
```

### 4.7 Company profile `/client-profile`

```text
GOAL
- Let a client add enough company context to build trust when messaging talent.

LAYOUT
- Header card, then 1fr / 320px grid. Left: one bordered card with three label-above fields and a primary Save button. Right: small bordered "Tip" card.
- Keep the field labels and input heights identical to the freelancer editor.

COPY (render exactly)
CLIENT PROFILE / Company profile / Add your company details so freelancers know who they're talking to.
Company name / About your company / Website (https://…) / Save client profile
Tip / A clear company profile builds trust when you message freelancers.
```

### 4.8 Account `/account`

```text
GOAL
- A settings hub that makes profile management, safety and session actions obvious.

LAYOUT
- Header card, then a 2-column card grid. Cards: Profile (square avatar, name, roles), Profiles (two secondary buttons), Admin (conditional), Blocked users (full-width list with unblock buttons), Session (full-width sign-out).
- Use the same card padding and hairline dividers as Discover.

COPY (render exactly)
SETTINGS / Account / Manage your profile, session, and account preferences.
Profile / Profiles / Manage your presence / Edit freelancer profile / Client company profile
Admin / Administration / View and act on user reports. / Moderation & reports
Safety / Blocked users (0) / No blocked users. / Unblock
Session / Sign out / Sign out of your account on this device.
```

### 4.9 Saved talent `/bookmarks`

```text
GOAL
- Revisit bookmarked profiles with the least friction.

LAYOUT
- Header card, then the same 1/2/3-column profile card grid as Discover.
- Empty state: dashed border panel, short line and a primary-styled text link to Discover.

COPY (render exactly)
SAVED / Saved freelancers / Profiles you bookmarked for later.
Nothing saved yet. / Discover talent
```

### 4.10 Inbox `/messages`

```text
GOAL
- Find the right conversation fast.

LAYOUT
- Header card, then one bordered list panel. List header row, then divided rows: square avatar, bold name, timestamp right, truncated message preview, arrow tile on hover.
- Empty state: centered icon tile, heading, helper line and primary "Discover talent" button.

COPY (render exactly)
INBOX / Messages / Conversations with clients and freelancers.
All conversations / Open a chat to reply or continue. / No messages yet
No conversations yet / Open a freelancer profile and hit "Message" to start a conversation. / Discover talent
```

### 4.11 Chat `/messages/[id]`

```text
GOAL
- A focused conversation that fills the viewport without page chrome competing.

LAYOUT
- Full-height column. Header strip: square avatar, "CONVERSATION", other person's name, "All conversations" link right.
- Message area: flex-1 scroll region with left/right bubbles. Own bubbles solid burgundy with ivory text; other bubbles ivory with border. Timestamp aligned bottom-right inside each bubble.
- Composer: border-top strip with a square-corner input and primary Send button; button disabled when empty.
- Empty conversation: dashed panel "No messages yet. Say hello!"

COPY (render exactly)
CONVERSATION / All conversations / Type a message… / SEND / No messages yet. Say hello!
```

### 4.12 Moderation `/admin`

```text
GOAL
- Triage reports quickly and show status without ambiguity.

LAYOUT
- Header card, then a single column of report cards. Each card: timestamp + truncated reported user ID, reason text, status badge (amber PENDING / green RESOLVED / neutral REJECTED), and a compact button row for the three statuses plus Suspend.
- Empty state: "No reports."

COPY (render exactly)
ADMIN / Moderation / Review reports and take action on users.
PENDING / RESOLVED / REJECTED / Suspend reported user / No reports.
```

---

## 5. Responsive rules for every screen

| Width | Rules |
|---|---|
| 390px | Single column; header shows logo + hamburger + avatar; all grids collapse; filter sheet full height; forms use one field per row; chat fills viewport with composer pinned; no horizontal scroll. |
| 768–1024px | Two-column card grids; main/aside grids still work if aside is at least 280px; otherwise stack aside below main. |
| 1440px | Three-column card grids on discovery/bookmarks; product forms and detail views stay in a 1024px centered column; marketing hero spans full width. |

---

## 6. From Stitch output to manual Next.js code

### Step 1 — Capture the design as data

For each approved Stitch screen, record:

1. Desktop and mobile screenshots saved in a local, gitignored reference folder.
2. Measured colors, font sizes/weights/line heights, spacing increments, grid columns and gutters.
3. Every state shown: default, hover, selected, focus, empty, loading, error.
4. Copy exactly as rendered, including capitalization.

If a measured value conflicts with [`DESIGN.md`](../DESIGN.md), decide deliberately: update the token, or keep the token and adjust the comp. Do not silently add a one-off value.

### Step 2 — Update tokens once

- Edit `web/DESIGN.md` first, then mirror the decision in `web/src/app/globals.css` (`:root` and `@theme inline` for Tailwind 4).
- Keep the semantic names (`--primary`, `--border`, `--muted-foreground`, etc.) so components do not need hard-coded colors.
- Keep `--radius: 0rem`; do not reintroduce per-component radius overrides.

### Step 3 — Build primitives before pages

- `web/src/components/ui/*` owns Base UI behavior and cva variants.
- `web/src/components/site-ui.tsx` owns the product-specific wrappers (`Button`, `Field`, `Chips`, `Card`, `Avatar`, `ProfileCard`, skeletons).
- Add a variant instead of a one-off class string when a second screen needs the same treatment.

### Step 4 — Compose each route

- Marketing: `web/src/app/(site)/page.tsx`, `web/src/app/(auth)/login/page.tsx`.
- Shell: `web/src/app/layout.tsx`, `web/src/app/(site)/layout.tsx`, `web/src/components/nav.tsx`.
- Product: the remaining files under `web/src/app/(site)/` and `web/src/app/profiles/[id]/`.
- Keep data fetching in the existing client components using `useAuth()` and `api()`; Stitch must not change API contracts.

> Per `web/AGENTS.md`, read the relevant guide in `web/node_modules/next/dist/docs/` before writing Next.js code, and heed deprecation notices. That file is regenerated by `next dev`; do not delete it.

### Step 5 — Motion and texture

- Preserve the dot-grid background only where it stays behind content; add `prefers-reduced-motion` handling for any canvas animation.
- Use `transform`/`opacity` for hover feedback; avoid animating layout properties.

### Step 6 — Verify

```bash
cd web
pnpm lint
pnpm exec tsc --noEmit
pnpm build
```

Then in the browser at **1440×900** and **390×844**:

- Compare each screen side-by-side with its Stitch reference.
- Check keyboard tab order, visible focus rings and all interactive states.
- Check empty, loading and error states for data-driven screens.
- Confirm no horizontal overflow, no console errors, and no changed API behavior.

---

## 7. Suggested build order

| Phase | Files | Outcome |
|---|---|---|
| 1 | `DESIGN.md`, `globals.css`, `components/ui/*`, `components/site-ui.tsx` | Tokens and primitives match the Stitch system |
| 2 | `app/layout.tsx`, `app/(site)/layout.tsx`, `components/nav.tsx` | Shared shell at desktop and mobile |
| 3 | `app/(site)/page.tsx`, `app/(auth)/login/page.tsx` | Public marketing + auth screens |
| 4 | `app/(site)/discover/page.tsx`, `app/profiles/[id]/*` | Discovery and talent detail |
| 5 | `edit-profile`, `client-profile`, `account` | Form-heavy account flows |
| 6 | `bookmarks`, `messages`, `messages/[id]`, `admin` | Remaining product screens |
| 7 | `background-texture.tsx`, `DotGrid.tsx`, `ShapeGrid.tsx` | Effects and reduced-motion pass |

Work one screen at a time: generate → extract values → implement → compare → only then move on.
