---
name: In Time Rent A Car
description: A locally grounded, daylight route-ledger design for Kapadokya car rental.
colors:
  ink: "#1d2928"
  ink-soft: "#43514f"
  night: "#17393c"
  red: "#b63936"
  red-dark: "#922b2a"
  paper: "#f5f3ec"
  white: "#fffefa"
  site-surface: "#f5f2ea"
  gold: "#b28a46"
  muted: "#586764"
  line: "#dce1db"
typography:
  display:
    fontFamily: "Segoe UI, Arial, sans-serif"
    fontSize: "clamp(2.85rem, 4.4vw, 4.65rem)"
    fontWeight: 760
    lineHeight: 0.98
    letterSpacing: "-0.05em"
  headline:
    fontFamily: "Segoe UI, Arial, sans-serif"
    fontSize: "clamp(2rem, 3.2vw, 3rem)"
    fontWeight: 720
    lineHeight: 1.08
    letterSpacing: "-0.04em"
  body:
    fontFamily: "Segoe UI, Arial, sans-serif"
    fontSize: "16px"
    fontWeight: 400
    lineHeight: 1.65
  label:
    fontFamily: "Segoe UI, Arial, sans-serif"
    fontSize: "11px"
    fontWeight: 750
    lineHeight: 1.4
    letterSpacing: "0.02em"
rounded:
  sm: "8px"
  md: "14px"
  lg: "18px"
  xl: "20px"
  pill: "999px"
spacing:
  xs: "8px"
  sm: "16px"
  md: "24px"
  lg: "36px"
  section: "58px"
components:
  navigation:
    textColor: "{colors.ink-soft}"
    padding: "12px 0"
    typography: "{typography.label}"
  button-primary:
    backgroundColor: "{colors.red}"
    textColor: "{colors.white}"
    rounded: "{rounded.pill}"
    padding: "12px 19px"
    height: "47px"
    typography: "{typography.label}"
  button-light:
    backgroundColor: "{colors.white}"
    textColor: "{colors.night}"
    rounded: "{rounded.pill}"
    padding: "12px 19px"
    height: "47px"
    typography: "{typography.label}"
  request-field:
    backgroundColor: "#fbfcf8"
    textColor: "{colors.ink}"
    rounded: "{rounded.sm}"
    padding: "9px 10px"
    height: "43px"
    typography: "{typography.label}"
  request-panel:
    backgroundColor: "{colors.white}"
    textColor: "{colors.ink}"
    rounded: "{rounded.lg}"
    padding: "19px 22px 18px"
  fleet-card:
    backgroundColor: "{colors.white}"
    textColor: "{colors.ink}"
    rounded: "{rounded.md}"
    padding: "20px"
---

# Design System: In Time Rent A Car

## Overview

**Creative North Star: "The Daylight Route Ledger"**

The public site should feel like a clear, well-kept travel ledger for discovering Kapadokya by car: confident and locally grounded, with the real business and fleet imagery doing the convincing. Warm paper, deep petrol ink, restrained brass route marks, and the brand's carmine action color create a professional identity without turning the rental service into a generic luxury-car campaign.

The visual hierarchy moves from local proof and a useful availability request to fleet, coverage, business, location, and contact information. Keep the booking language honest: a visitor submits a request, and the business confirms availability and terms separately. Use the actual In Time identity and maintained site imagery; do not imply reservations, insurance coverage, prices, or partnerships that are not confirmed.

**Key Characteristics:**
- Daylight paper surfaces with deep petrol structure.
- Real local business and vehicle photography as primary evidence.
- A route-led visual motif used sparingly to connect discovery and availability.
- Clear, low-friction contact and availability actions.

## Colors

The palette pairs warm stone-like neutrals with deep petrol, a focused carmine action, and small brass route accents.

### Primary
- **Deep Petrol** (`{colors.night}`): Main headings, dark route rails, and the image-overlay context; gives the service a composed, dependable anchor.
- **Carmine Action** (`{colors.red}`): Primary availability and contact actions; keep it concentrated on decisions and active states.

### Secondary
- **Muted Carmine** (`{colors.red-dark}`): Hover and emphasis states that need a darker, more legible brand accent.
- **Route Brass** (`{colors.gold}`): Route marks, active navigation indicators, and fine focus outlines; use as a small navigational cue rather than a large surface.

### Neutral
- **Warm Paper** (`{colors.paper}`): The main page ground.
- **Soft Site Surface** (`{colors.site-surface}`): A supporting surface blended gently into the paper background.
- **Warm White** (`{colors.white}`): Header, cards, and form panels.
- **Deep Ink** (`{colors.ink}`): Default body and form text.
- **Soft Ink** (`{colors.ink-soft}`) and **Muted Sage Ink** (`{colors.muted}`): Secondary labels and supporting copy.
- **Quiet Sage Line** (`{colors.line}`): Dividers and low-contrast borders.

**The Quiet Surface Rule.** A configured surface color may tint the page, but the warm paper remains the dominant background; keep the blend subtle.

**The Route Brass Rule.** Gold marks orientation and interaction. It does not replace the primary action color or become a large decorative block.

## Typography

**Display Font:** Segoe UI (with Arial and system sans-serif fallbacks)<br>
**Body Font:** Segoe UI (with Arial and system sans-serif fallbacks)<br>
**Label/Mono Font:** Segoe UI for compact labels; no separate mono face is used.

**Character:** A familiar, highly legible system sans keeps practical rental information approachable. Bold, tightly tracked headings provide confidence; smaller labels stay clear and functional rather than ornamental.

### Hierarchy
- **Display** (weight 760, responsive 2.85rem–4.65rem, line-height 0.98): Home hero headline over photography.
- **Headline** (weight 720, responsive 2rem–3rem, line-height 1.08): Section and page-level headings.
- **Title** (weight 700–750, usually 1.2rem–1.9rem): Cards, location, and supporting section titles.
- **Body** (weight 400, 16px default, line-height 1.65): Explanatory copy; constrain long prose to about 68–70ch.
- **Label** (weight 750–900, usually 9–12px): Form labels, navigation, coordinates, and compact metadata; use letter spacing only where labels need distinction.

**The Practical Reading Rule.** Keep rental instructions and form labels sentence-case and readable; reserve uppercase treatment for short metadata labels.

## Layout

Use a centered content shell capped at 1240px, with 24px side gutters on desktop and 18px on narrow screens. The home first view pairs a tall, photo-led local proof panel with the availability request; below it, use a short route introduction, a three-part service rail, and a direct contact action. Other pages share a calm heading/prose pattern and use cards or paired columns only where they clarify fleet, coverage, business, location, or contact information.

At 1100px, tighten header and hero spacing. At 920px, switch the main hero to one column and collapse navigation behind the menu control. At 640px, reduce gutters and control sizes, keep the request form fields in readable paired rows, and stack the service rail and other multi-column content. Maintain a minimum supported viewport of 320px.

## Elevation & Depth

Depth is a restrained hybrid: warm tonal surfaces and thin sage borders do most of the work, while shadows distinguish the photo-led hero, booking panel, and transient hover or dialog states. Keep large shadows attached to meaningful surfaces; avoid floating decorative cards that compete with the image and request form.

### Shadow Vocabulary
- **Hero frame** (`0 20px 46px rgba(27, 44, 40, .16)`): Anchors the home photo against the paper page.
- **Request panel** (`0 16px 38px rgba(27, 44, 40, .08)`): Separates the availability form from its surroundings without making it feel elevated above the hero.
- **Card hover** (`0 12px 24px rgba(23, 49, 45, .1)`): A small interactive lift for fleet cards.
- **Dialog** (`0 25px 80px rgba(10, 30, 28, .24)`): Reserved for the availability dialog above its backdrop.

**The Quiet Depth Rule.** Surfaces are flat or softly framed at rest; reserve stronger elevation for the hero, dialog, and explicit interactive states.

## Shapes

Use gently rounded corners for cards and panels, smaller radii for inputs, and full pills for buttons and compact header actions. The home image and booking panel are the strongest rounded forms; dividers stay thin and square-edged. Circular logo, map, and status details remain tied to their real content rather than being repeated as decoration.

## Components

Components should feel tactile and confident, but never glossy. Use direct labels, generous hit areas, visible keyboard focus, and clear hover changes.

### Buttons
- **Shape:** Full pill corners (999px).
- **Primary:** Carmine fill with white text; 47px minimum height and 12px by 19px padding.
- **Light:** Warm-white fill with petrol text for actions over the photo.
- **Outline:** Transparent fill with a quiet border and petrol text for secondary actions.
- **Hover / Focus:** Lift by 2px on hover and darken the primary fill; show a 3px brass focus outline with offset.

### Cards / Containers
- **Corner Style:** Fleet cards use 14px; the request panel uses 18px.
- **Background:** Warm white on the paper page.
- **Shadow Strategy:** Fine border at rest; small shadow and 3px lift on fleet-card hover.
- **Border:** Quiet sage, typically 1px.
- **Internal Padding:** 20px for fleet cards; 19px 22px 18px for the request panel.

### Inputs / Fields
- **Style:** Pale surface fill, 1px sage border, 8px corners, and at least 43px height.
- **Focus:** Brass 3px outline with offset; preserve a visible label above each control.
- **Error / Disabled:** Keep the existing browser-native states legible; do not hide validation or use color alone to communicate an error.

### Navigation
- **Style:** Compact, bold, petrol-gray links on a warm-white masthead. The active page uses muted carmine text and a short brass underline.
- **Hover / Focus:** Shift to muted carmine; keep the keyboard focus outline visible.
- **Mobile:** Use the existing menu control and a full-width stacked navigation panel from 920px down.

### Route-Led Availability Panel
The home form shares a warm-white panel with a simple route diagram, short availability framing, labeled pickup/return controls, and a clear submit action. Keep the route line decorative and hidden from assistive technology; the form labels and disclaimer carry the actual meaning.

## Do's and Don'ts

### Do:
- **Do** use the real In Time logo and the maintained local business or fleet imagery.
- **Do** keep the service area, delivery choices, and contact routes easy to find.
- **Do** make the availability action primary and explain that the business confirms the request.
- **Do** preserve visible focus, readable labels, and responsive navigation.
- **Do** use petrol for structure, carmine for actions, and brass for small route and focus cues.

### Don't:
- **Don't** restore a full dark or saturated page background; the daylight paper surface is the system's base.
- **Don't** let the configured surface color overwhelm the paper background.
- **Don't** use stock luxury-car imagery or replace the real local business context with generic travel decoration.
- **Don't** imply a confirmed booking, guaranteed insurance coverage, pricing, or a business partnership without verified content.
- **Don't** use gold as a large fill or let shadows turn every card into a floating tile.
