# NAPHS Homepage Adaptation Plan

## Goal
Adapt the uploaded NUNSA homepage composition to the existing NAPHS Al-Hikmah portal, preserving its identity, current sign-in/registration flow, election access, and administrator-managed content.

## Review findings
- The uploaded code is a React Router/Helmet implementation; this project uses TanStack Start and route-level metadata.
- It refers to unavailable paths (`/team`, `/skillup`, `/skillup/workshop/...`, `/portal/newsletter`, and `/cultural-variety-day`) and to missing components not included in the uploads.
- Its data model does not match this app: executives are in `executives` (not `executive_members`); events use `cover_url` and `image_urls`; newsletters use `edition`, `published_date`, `summary`, `cover_url`, and `file_url`, without the uploaded code's featured/status fields. No `workshops` table or public workshop page exists.
- The supplied feature cards and official links include external image URLs and destinations that are not established as NAPHS resources. These will not be copied as-is.

## Implementation
1. Keep the current responsive NAPHS header, hero image, branding, footer, and `/auth?mode=register|login` and `/elections` destinations.
2. Recompose the homepage around the uploaded page's sequence: short introduction, linked platform-feature tiles, executive preview, session countdown, upcoming events, newsletter preview, verified quick links, and a closing sign-in/join prompt.
3. Keep the current NAPHS institutional content and admin-managed previews: About/Department, UK-led digital-system credit, research, library, alumni, and achievements. Integrate or order them with the new composition without duplicating sections or dropping current public information.
4. Use the existing data: `executives` for leadership cards; published `events` (including existing event image fields) for event cards; `newsletters` for recent editions; and the existing research/library/alumni/achievement collections. Preserve useful empty states.
5. Map cards to real NAPHS destinations such as `/leadership`, `/events`, `/research`, `/library`, `/marketplace`, `/alumni`, and `/elections`. Use `/alumni` for the newsletter “see all” destination because it already lists downloadable newsletters.
6. Use NAPHS copy, the project's semantic palette, bundled/database imagery, accessible motion, and responsive layouts; do not hotlink the sample Unsplash photos or introduce the NUNSA identity.
7. Exclude SkillUp workshops because their table, public page, and executive editor do not exist. Build the countdown around the confirmed October 30 academic-session rollover, labeled as a session countdown rather than an executive-term countdown.

## Technical details
- Keep the `/` route and its TanStack `head()` metadata; do not add React Router or Helmet.
- Extract focused homepage sections into `src/components/home/` and assemble them in `src/routes/index.tsx`.
- Add no database migration or changes to election tables for the default scope. Do not create a new public route unless a user-approved feature requires it.
- Verify the updated homepage, navigation, empty/populated content states, desktop/mobile layout, and build diagnostics before completion.

## Not included by default
A new SkillUp/workshop management system, new newsletter database fields, unverified external institutional links, or any changes to registration, voting, roles, or election behavior.
