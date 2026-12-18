# SkillConnect Web Design System

SkillConnect helps clients find people by skill, inspect their work and start a conversation. Freelancers and students can publish a profile, choose which contact details to share and update their availability.

## Visual direction

Use the sidebar and split inbox patterns of a Freeio-style workspace. Give SkillConnect its own identity through warm ivory backgrounds, square white panels, burgundy accents and tight Geist headings. Keep the public site spacious. In the workspace, align comparable details such as rates and availability so clients can scan several profiles at once.

## Design tokens

Define these semantic values in `web/src/app/globals.css` and expose them through Tailwind 4’s `@theme inline`. Apply the radius through the shared component theme.

| Token | Value | Use |
| --- | --- | --- |
| `--background` | `#FDFBF7` | Page canvas |
| `--card`, `--popover` | `#FFFFFF` | Panels, menus and dialogs |
| `--foreground` | `#2F1C1C` | Headings, body and field values |
| `--muted-foreground` | `#6E5F5D` | Supporting text and timestamps |
| `--primary` | `#89202B` | Main action, links and selected chips |
| `--primary-hover` | `#701923` | Hover and pressed actions |
| `--primary-foreground` | `#FFFFFF` | Text on burgundy |
| `--accent` | `#F8EDEF` | Selected navigation and active chat |
| `--muted` | `#F4F1EB` | Quiet panels and loading placeholders |
| `--border` | `#E5DFD7` | Panel borders and separators |
| `--input` | `#93847F` | Field outlines |
| `--ring` | `#A03E43` | Keyboard focus |
| `--success` | `#16834A` | Published, available and resolved |
| `--warning` | `#D97706` | Pending indicator with dark text |
| `--destructive` | `#DC2626` | Errors and destructive actions |
| `--radius` | `0rem` | Cards, buttons, fields, badges and overlays |

Reserve green, amber and red for status and feedback. Pair every status color with a visible label. Use flat fills and 1px borders. Limit the hard shadow `4px 4px 0 rgba(35, 20, 24, 0.08)` to raised panels and dialogs.

## Typography and spacing

Use Geist for interface text and Geist Mono for compact identifiers. Set the default body size to 14px and use 16px for mobile inputs. Use sentence case for everyday labels.

| Style | Desktop | Mobile | Weight | Tracking |
| --- | --- | --- | --- | --- |
| Hero | 48/48px | 36/38px | 800 | −0.025em |
| Page title | 32/36px | 28/32px | 700 | −0.02em |
| Section | 24/30px | 22/28px | 700 | −0.015em |
| Card title | 18/24px | 18/24px | 600 | −0.01em |
| Lead | 16/26px | 16/26px | 400 | Normal |
| Body | 14/22px | 14/22px | 400 | Normal |
| Metadata | 12/18px | 12/18px | 500 | Normal |

Use a 4px spacing scale. Allow 8px between a label and a field, 12px between related controls, 16px between form rows, 24px between cards and 32px between sections. Reduce card padding from 24px to 16px on phones.

## Navigation and layout

### Public pages

Use a compact header with a square burgundy S tile, SkillConnect wordmark and Sign in link. The landing page footer groups platform links and account links beside the brand description. Keep protected links behind the existing auth gate.

### Signed-in workspace

Use a fixed 240px sidebar and a 72px top bar. Place the brand above the sidebar links. Highlight the active route with a pale burgundy fill, a 3px burgundy left rule and `aria-current="page"`. Keep sign out at the bottom.

| Group | Navigation and routes |
| --- | --- |
| Marketplace | Discover talent → `/discover` · Saved freelancers → `/bookmarks` · Messages → `/messages` |
| My account | Freelancer profile → `/edit-profile` · Company profile → `/client-profile` · Account settings → `/account` |
| Administration | Moderation & reports → `/admin` for authorized administrators only |

Place talent search, a Messages shortcut and an account menu in the top bar. On Discover, use the page search as the single search control. Highlight Discover on talent details and Messages on individual chats.

### Responsive behavior

| Viewport | Navigation | Content |
| --- | --- | --- |
| 1440 × 900 | Expanded sidebar | 32px outer padding, 24px gutters, up to three talent cards per row |
| 768 × 1024 | Collapsed navigation or drawer | 24px outer padding, two cards per row, filters in a sheet |
| 390 × 844 | Compact header with menu, brand and avatar | 16px outer padding, one column, full-height drawers |

Center forms, inbox and profile details within 1024px of the available workspace. Use a 320px aside with a 24px gap when the main column can retain at least 480px. Stack the aside below otherwise. Discovery uses the available width. Keep talent cards at least 260px wide where space permits and reduce the column count before content clips.

## Shared components

- **Buttons** — Use a solid burgundy primary action, outlined secondary action and text-only tertiary action. Provide a 44px minimum target. Preserve button width while submitting.
- **Fields** — Keep visible labels above white 44px inputs. Place guidance and errors immediately below. Preserve entered values after a failed request.
- **Chips** — Use outlined squares for available choices and burgundy fill with white text for selected choices. Let rows wrap. Give removable filters accessible names such as “Remove React filter”.
- **Talent cards** — Place a 48px square avatar beside the name and title. Put the bookmark control at the top right. Show location, availability and up to four skill or tool tags. Align the hourly rate and View profile link in a divided footer. Keep the bookmark button independent of the profile link.
- **Imagery** — Use supplied profile images with a two-initial fallback. Crop project covers to 4:3. Use a flat burgundy and ivory geometric placeholder for missing covers. Keep raw image URLs out of portfolio displays.
- **Icons** — Use consistent 18–20px Lucide outline icons. Give every icon-only action an accessible label.
- **Rates** — Format in Indian rupees, such as ₹1,500/hr. Show “Negotiable” when no rate is supplied.

## Screens

### Landing · `/`

Lead with “Find talent. Share your skills.” and a short explanation of how clients and freelancers connect. Use Create free account as the primary action and Explore talent as the secondary path. Place sample profile previews beside the hero only when suitable public data is available. Follow with category links, a three-step explanation and the footer. Avoid unverified marketplace statistics.

### Authentication · `/login` and `/login?mode=register`

Pair a burgundy introduction and subtle square grid with a centered 420px form. Use “Welcome back” for sign in and “Show your skills. Get discovered.” for registration. Provide Sign in and Create account tabs, email, password, a password visibility toggle and a registration-only full name field. Keep Back to home visible. On phones, shorten the introduction above the form.

### Discover talent · `/discover`

Show the results count beside the title. Use a 48px search field with a clear control and Search button. Offer quick searches for Video editor, React, Figma, UI design and Python. Show supported category, skill, tool, professional type, location, availability and maximum rate filters. Use a 240px filter panel on wide screens and a Filters button with the active count on smaller screens.

Show removable filters and Clear filters above the grid. Preserve existing results during refresh. Append additional cards through Load more. For zero results, show “No profiles found for these filters.” and a clear action.

### Talent detail · `/profiles/[id]`

Place Back to discover above a profile header with a 72px avatar, name, title, location, experience, availability and rate. Prioritize Message and Save. Group Block and Report in a secondary menu. Put the biography, expertise and selected projects in the main column. Show only public contact details and social links in the aside. The report dialog includes the person’s name, a reason field, Submit report and Cancel.

### Freelancer editor · `/edit-profile`

Show the saved publication state and completion percentage above eight sections.

1. **Basic details** — Professional title, biography, HTTPS profile image URL, city and country.
2. **Professional info** — Experience in months, optional hourly rate in INR, professional type and availability.
3. **Categories** — Selectable category chips.
4. **Skills** — Searchable multiple selection.
5. **Software & technologies** — Searchable tool selection.
6. **Contact details** — Repeatable contact methods with explicit visibility.
7. **Social media** — Repeatable platform and HTTPS URL pairs.
8. **Portfolio** — Repeatable projects with title, description, cover and project link.

Use a sticky desktop aside with a labeled completion bar, Save and publish and Save as private draft. On mobile, place the save controls after the fields. Explain that saving a private draft hides the profile. Update the saved status only after the server confirms success.

### Company profile · `/client-profile`

Group Company name, About your company and Website in a single panel with Save client profile. Use the aside for one tip about sharing company context with freelancers.

### Account · `/account`

Use a two-column grid for identity, profile management and authorized administration links. Give Blocked users and Session full-width sections. Show a count and an Unblock action per blocked user. Keep Sign out separate from profile editing.

### Saved freelancers · `/bookmarks`

Reuse the Discover grid and bookmark states. Display “Nothing saved yet.” with a Discover talent link when empty. Restore the saved state if removal fails.

### Messages · `/messages` and `/messages/[id]`

On desktop, pair a 320px conversation list with the active chat. Show the avatar, name, timestamp and one-line preview in each row. Highlight the selected conversation. Let the list and message history scroll independently. Use the existing routes for selection and browser history.

Align received messages left on white and sent messages right on burgundy. Keep timestamps legible. Pin the composer above the mobile keyboard and disable Send for whitespace-only input. Retain unsent text on failure. On phones, show one pane at a time with All conversations in the chat header.

Use “No conversations yet” with Discover talent for an empty inbox. Use “No messages yet. Say hello!” for an empty thread.

### Moderation · `/admin`

Use a single column of report cards. Include the date, reported user ID, reason and text status. Distinguish Pending, Resolved and Rejected. Separate Suspend reported user from status changes and require confirmation. Show “No reports.” only after a successful authorized response. Keep denied access distinct from the empty state.

## Accessibility and handoff

- Provide a 2px visible focus ring with a 2px offset. Use a light ring on dark surfaces. Maintain keyboard order, trap focus in modal dialogs and return focus to the trigger on close.
- Match loading skeletons to final layouts. Distinguish initial loading, empty results, failed requests and permission errors. Announce save outcomes and result counts to assistive technology.
- Respect reduced motion. Keep background textures static and subtle. Limit hover transitions to opacity and transform over 150ms.
- Preserve existing Next.js routes, `useAuth()`, `api()`, permissions and data contracts. Use the shared UI primitives and `site-ui.tsx`. Keep unsupported features out of the interface.
- Verify the three target viewports with long names, missing images, wrapping tags, empty lists and failed submissions. Check keyboard navigation, mobile chat composition and horizontal overflow.
