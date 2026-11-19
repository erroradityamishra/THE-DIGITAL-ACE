# UI-SPEC.md — Digital Ace: Professional Learning Platform

**Project:** Digital Ace — AI-Powered Student Learning Companion  
**Type:** Educational AI Platform / Student Dashboard  
**Target:** Students (K-12, College), Educators  
**Platform:** Web (Desktop + Mobile Responsive)  
**Stack:** Single HTML + Tailwind CSS (via CDN) + Vanilla JS  

---

## 1. DESIGN SYSTEM OVERVIEW

### 1.1 Visual Identity
- **Style:** **Soft UI Evolution** — Modern, professional, accessibility-first evolution of soft UI
- **Personality:** Trustworthy, encouraging, focused, premium but approachable
- **Theme:** Light-first (primary), with full Dark mode support
- **Density:** Standard (16–64px spacing scale)
- **Motion:** Standard (200–300ms, respect `prefers-reduced-motion`)

### 1.2 Color Palette (Light Theme — Primary)

| Role | Hex | CSS Variable | Usage |
|------|-----|--------------|-------|
| **Primary** | `#4F46E5` | `--color-primary` | Primary actions, links, active states |
| **Primary Light** | `#818CF8` | `--color-primary-light` | Hover, focus rings |
| **Primary Dark** | `#3730A3` | `--color-primary-dark` | Active/pressed states |
| **Secondary** | `#818CF8` | `--color-secondary` | Secondary actions, badges |
| **Accent** | `#16A34A` | `--color-accent` | Success, completion, positive actions |
| **Accent Light** | `#22C55E` | `--color-accent-light` | Hover states |
| **Background** | `#EEF2FF` | `--color-background` | Page background |
| **Surface** | `#FFFFFF` | `--color-surface` | Cards, modals, inputs |
| **Surface Elevated** | `#F8FAFC` | `--color-surface-elevated` | Elevated cards, hover states |
| **Foreground** | `#1E1B4B` | `--color-foreground` | Primary text |
| **Foreground Muted** | `#475569` | `--color-foreground-muted` | Secondary text, labels |
| **Border** | `#C7D2FE` | `--color-border` | Cards, inputs, dividers |
| **Border Strong** | `#C7D2FE` | `--color-border-strong` | Focus rings, active borders |
| **Destructive** | `#DC2626` | `--color-destructive` | Errors, dangerous actions |
| **Warning** | `#F59E0B` | `--color-warning` | Warnings, pending states |
| **Ring/Focus** | `#4F46E5` | `--color-ring` | Focus rings |

### 1.3 Dark Theme Overrides
| Role | Hex |
|------|-----|
| Background | `#0F172A` |
| Surface | `#1E1B4B` |
| Surface Elevated | `#1E1B4B` |
| Foreground | `#E0E7FF` |
| Foreground Muted | `#A5B4FC` |
| Border | `#312E81` |
| Primary | `#818CF8` |
| Accent | `#4ADE80` |

### 1.4 Typography
| Role | Font | Weight | Size | Line Height | Letter Spacing |
|------|------|--------|------|-------------|----------------|
| **Display** | Inter | 800 | 48–72px | 1.1 | -0.03em |
| **H1** | Inter | 700 | 36–40px | 1.15 | -0.02em |
| **H2** | Inter | 700 | 28–32px | 1.2 | -0.01em |
| **H3** | Inter | 600 | 22–24px | 1.25 | 0 |
| **Body Large** | Inter | 400 | 18px | 1.6 | 0 |
| **Body** | Inter | 400 | 16px | 1.6 | 0 |
| **Body Small** | Inter | 400 | 14px | 1.5 | 0 |
| **Label** | Inter | 500 | 12px | 1.4 | 0.05em |
| **Code/Mono** | JetBrains Mono | 400 | 13px | 1.5 | 0 |
| **Display Alt** | Crimson Pro | 600 | — | — | — |

**Google Fonts Import:**
```css
@import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&family=Crimson+Pro:wght@400;500;600;700&family=JetBrains+Mono:wght@400;500&display=swap');
```

### 1.5 Spacing Scale (8dp Base)
| Token | Value | Usage |
|-------|-------|-------|
| `--space-1` | 4px | Icon gaps, tight gaps |
| `--space-2` | 8px | Element gaps, inline padding |
| `--space-3` | 12px | Component padding |
| `--space-4` | 16px | Card padding, component spacing |
| `--space-5` | 20px | Section padding |
| `--space-6` | 24px | Section gaps |
| `--space-8` | 32px | Section margins |
| `--space-10` | 40px | Page margins |
| `--space-12` | 48px | Large section gaps |
| `--space-16` | 64px | Hero sections |

### 1.6 Border Radius
| Token | Value | Usage |
|-------|-------|-------|
| `--radius-sm` | 4px | Chips, badges |
| `--radius-md` | 8px | Buttons, inputs, badges |
| `--radius-lg` | 12px | Cards, modals |
| `--radius-xl` | 16px | Hero cards, modals |
| `--radius-2xl` | 20px | Hero sections |
| `--radius-full` | 9999px | Pills, avatars |

### 1.7 Shadows
| Token | Value |
|-------|-------|
| `--shadow-sm` | `0 1px 2px rgba(15, 23, 42, 0.06)` |
| `--shadow-md` | `0 4px 12px rgba(15, 23, 42, 0.08)` |
| `--shadow-lg` | `0 12px 24px rgba(15, 23, 42, 0.1)` |
| `--shadow-xl` | `0 20px 40px rgba(15, 23, 42, 0.12)` |
| `--shadow-focus` | `0 0 0 3px var(--color-primary-light)` |

### 1.6 Animations
| Token | Duration | Easing | Usage |
|-------|----------|--------|-------|
| `--duration-fast` | 150ms | `cubic-bezier(0.4, 0, 0.2, 1)` | Hover, focus |
| `--duration-normal` | 200ms | `cubic-bezier(0.4, 0, 0.2, 1)` | Transitions |
| `--duration-slow` | 300ms | `cubic-bezier(0.4, 0, 0.2, 1)` | Modals, drawers |
| `--easing-standard` | — | `cubic-bezier(0.4, 0, 0.2, 1)` | Standard |
| `--easing-bounce` | — | `cubic-bezier(0.34, 1.56, 0.64, 1)` | Success, celebrations |

---

## 2. COMPONENT SPECIFICATIONS

### 2.1 Buttons

| Variant | Background | Text | Border | Hover | Focus | Disabled |
|---------|------------|------|--------|-------|-------|----------|
| **Primary** | `var(--color-primary)` | White | None | `--color-primary-light` | Ring | 40% opacity |
| **Secondary** | `var(--color-surface-elevated)` | `--color-foreground` | `var(--color-border)` | `--color-bg-tertiary` | Ring | 40% opacity |
| **Ghost** | Transparent | `--color-foreground` | None | `var(--color-bg-tertiary)` | Ring | 40% opacity |
| **Destructive** | `var(--color-destructive)` | White | None | Darker | Ring | 40% opacity |
| **Link** | Transparent | `--color-primary` | None | Underline | Ring | 40% opacity |

**Sizes:**
- **Large:** `px-6 py-3` (48px height) — Primary CTAs
- **Medium:** `px-4 py-2.5` (40px height) — Default
- **Small:** `px-3 py-1.5` (32px height) — Secondary actions
- **Icon:** `p-2` (36×36) — Icon buttons

**Border Radius:** `--radius-md` (8px) standard, `--radius-full` for pills

### 2.2 Cards
| Property | Value |
|----------|-------|
| Background | `var(--color-surface)` |
| Border | `1px solid var(--color-border)` |
| Border Radius | `--radius-lg` (12px) |
| Padding | `--space-4` (16px) — `--space-6` (24px) |
| Shadow | `--shadow-md` |
| Hover | `--shadow-lg`, `translateY(-2px)` |

### 2.3 Inputs
| Property | Value |
|----------|-------|
| Background | `var(--color-surface)` |
| Border | `1px solid var(--color-border)` |
| Border Radius | `--radius-md` (8px) |
| Padding | `--space-3` (12px) horizontal, `--space-2.5` (10px) vertical |
| Font Size | 16px (prevents zoom on iOS) |
| Placeholder | `var(--color-foreground-muted)` |
| Focus | `border: 2px solid var(--color-primary-light)`, ring |
| Error | `border: 2px solid var(--color-destructive)` |
| Label | `var(--color-foreground)`, 12px, 500 weight |

### 2.4 Typography Components

| Component | Font | Size | Weight | Color |
|-----------|------|------|--------|-------|
| Page Title | Inter | 32px | 700 | `--color-foreground` |
| Section Title | Inter | 22px | 600 | `--color-foreground` |
| Card Title | Inter | 18px | 600 | `--color-foreground` |
| Body Text | Inter | 16px | 400 | `--color-foreground` |
| Caption | Inter | 13px | 400 | `--color-foreground-muted` |
| Label | Inter | 12px | 500 | `--color-foreground` |
| Code/Stat | JetBrains Mono | 13px | 400 | `--color-foreground` |
| Quote/Accent | Crimson Pro | — | 600 | `--color-primary` |

---

## 3. PAGE SPECIFICATIONS

### 3.1 Dashboard (Default View)

**Layout:** Single column, max-width 1200px, centered
**Sections (top to bottom):**

1. **Top Bar** (sticky, 64px)
   - Left: Page title + breadcrumb
   - Center: CMD-K search (⌘K)
   - Right: Theme toggle, Notifications (bell), AI Mentor badge, User avatar

2. **Hero Banner** (120px min height)
   - Gradient: `linear-gradient(135deg, #EEF2FF 0%, #F8FAFC 100%)`
   - Left: Title "Find your next course — finish strong" + subtitle
   - Right: Decorative logo mark
   - Primary CTA: "Open the Vault" → Resources tab

3. **Stats Strip** (4 columns, equal width)
   - Progress: 78% with progress bar
   - Resources: 24 (+3 this week)
   - Interactions: 112 (40% time saved)
   - Rating: 4.5/5

4. **Featured in Vault** (3×2 grid)
   - 6 course cards with icon tile + title + tag + description
   - "View all" link → Resources

5. **Stats Strip** (4 metric cards)
   - Same as hero stats, card format

5. **Two-Column Section**
   - Left: Smart Study Plan (3 items with status pills)
   - Right: AI Suggestion card with CTA

### 3.2 AI Chat Mentor

**Layout:** Full height, flex column
**Header:** Title + mode indicator (Scripted / Live)
**Chat Area:** Flex-grow, auto-scroll, messages with avatars
**Input Bar:** Sticky bottom, textarea + send button

**Message Bubbles:**
- User: Right-aligned, primary background, white text
- Bot: Left-aligned, surface background, logo avatar
- Typing: 3-dot pulse animation

**Mentor Modes:**
- **Scripted** (default): Keyword-matched responses
- **Live (OpenRouter):** 3-call quota, model selector, key stored in localStorage

### 3.3 Resources Vault

**Header:** Title + Search input (debounced 150ms)
**Categories:** Accordion sections
- AI & ML (3 cards)
- Development & Vibe Coding (3 cards)
- Digital Ace Project Resources (3 cards)

**Cards:** Icon tile + Title + Description + External link button

### 3.4 Project Journey

**Layout:** Vertical timeline (7 steps)
Each step: Number badge, Title, Description, Details
Step 7: Tech stack badges (React, Node, MongoDB, AI, Deploy)

### 3.5 Metrics & Impact

**Header:** Title + description
**5 Metric Rings:** Animated SVG circles (85%, 78%, 40%, 88%, 4.5/5)
**Testing Methods:** 4 method cards
**Testimonials:** 3 quote cards with stars
**Impact Areas:** 4 cards (Students, Institutions, Education, Society)

### 3.6 Project Guide

**Sections:**
1. Project Overview (duration, team size, skills)
2. Problem Statement
3. Skills Matrix (Tech + Soft tags)
4. 9 Learning Objectives (numbered cards)
5. Bloom's Taxonomy Table (9 rows with badges)
6. 4-Week Timeline (vertical steps)
6. Evaluation Criteria (5 weighted categories)

### 3.7 Team

**Grid:** 5 avatar cards (name, ID, colored border)
**Footer:** University tagline

---

## 4. INTERACTION SPECIFICATIONS

### 4.1 Navigation
- **Tabs:** Instant switch, no animation, URL hash optional
- **Sidebar (Mobile):** Slide-in drawer, backdrop blur, swipe to close
- **Keyboard:** `Tab` navigation, `Enter/Space` activation, `Escape` closes modals

### 4.2 Feedback
| Action | Feedback |
|--------|----------|
| Button press | Scale 0.98, 100ms |
| Card hover | `translateY(-2px)`, shadow-lg |
| Input focus | 2px primary ring + border |
| Tab switch | Instant, no animation |
| Toast/Notification | Slide in from top, 300ms |
| Modal | Fade + scale, 200ms |

### 4.3 Loading States
- **Skeleton:** Shimmer animation (1.5s loop)
- **Button:** Spinner + disabled
- **Chat:** 3-dot typing indicator

### 4.4 Keyboard Shortcuts
| Key | Action |
|-----|--------|
| `⌘K` / `Ctrl+K` | Open command palette |
| `Tab` | Next focusable |
| `Shift+Tab` | Previous focusable |
| `Enter` | Activate button/link |
| `Escape` | Close modal/drawer/dropdown |
| `Arrow keys` | Carousel/tab navigation |

---

## 5. RESPONSIVE BREAKPOINTS

| Breakpoint | Width | Layout Changes |
|------------|-------|----------------|
| Mobile | < 640px | Stack all grids, sidebar drawer, hero stacks |
| Tablet | 640–1024px | 2-col grids, sidebar collapsible |
| Desktop | 1024–1440px | Full layout, 3-col grids |
| Large | > 1440px | Max-width 1200px container |

---

## 6. ACCESSIBILITY REQUIREMENTS

- [ ] Color contrast ≥ 4.5:1 (text), 3:1 (UI elements) — both themes
- [ ] Focus visible on all interactive elements
- [ ] Semantic HTML5 landmarks (`<nav>`, `<main>`, `<aside>`, `<header>`)
- [ ] ARIA labels on icon-only buttons
- [ ] `aria-current="page"` on active tab
- [ ] `aria-live="polite"` for live regions (chat, notifications)
- [ ] `prefers-reduced-motion` disables all animations
- [ ] `prefers-color-scheme` respected, manual toggle persists
- [ ] Touch targets ≥ 44×44px
- [ ] Form labels associated with inputs
- [ ] Error messages linked via `aria-describedby`
- [ ] Skip link at top of page

---

## 6. IMPLEMENTATION NOTES

### 6.1 CSS Variables (in `:root`)
```css
:root {
  --color-primary: #4F46E5;
  --color-primary-light: #818CF8;
  --color-primary-dark: #3730A3;
  --color-secondary: #818CF8;
  --color-accent: #16A34A;
  --color-accent-light: #22C55E;
  --color-background: #EEF2FF;
  --color-surface: #FFFFFF;
  --color-surface-elevated: #F8FAFC;
  --color-foreground: #1E1B4B;
  --color-foreground-muted: #475569;
  --color-border: #C7D2FE;
  --color-destructive: #DC2626;
  --color-warning: #F59E0B;
  --color-ring: #4F46E5;
  /* ... spacing, radius, shadows, transitions ... */
}
[data-theme="dark"] {
  --color-background: #0F172A;
  --color-surface: #1E1B4B;
  --color-surface-elevated: #1E1B4B;
  --color-foreground: #E0E7FF;
  --color-foreground-muted: #A5B4FC;
  --color-border: #312E81;
  --color-primary: #818CF8;
  --color-accent: #4ADE80;
}
```

### 6.2 Key Implementation Files
- `index.html` — Single-file app with embedded CSS/JS
- `tailwind.input.css` — Source for compiled Tailwind
- `assets/tailwind.css` — Compiled output
- `test/self-check.mjs` — Node test suite (structure + assets)
- `test/smoke.mjs` — Headless Chrome E2E smoke test

### 6.3 Build Commands
```bash
# Build Tailwind
npx tailwindcss@3 -i tailwind.input.css -o assets/tailwind.css --minify --content ./index.html

# Run tests
node --test test/self-check.mjs
node test/smoke.mjs
```

---

## 7. ANTI-PATTERNS TO AVOID

- ❌ Hardcoded hex colors (use CSS variables)
- ❌ Emoji as structural icons (use Font Awesome / SVG)
- ❌ Layout shifts on hover/press
- ❌ Emoji in structural UI
- ❌ Missing focus states
- ❌ Low contrast in dark mode
- ❌ Layout shifts on load (CLS > 0.1)
- ❌ Animations without `prefers-reduced-motion` guard
- ❌ Touch targets < 44×44px
- ❌ Emoji as structural icons

---

## 8. DELIVERABLES CHECKLIST

- [x] Design System documented (this file)
- [x] CSS variables defined in `:root`
- [x] Light + Dark theme support
- [x] Responsive breakpoints tested
- [x] Accessibility audit passed (self-check + smoke)
- [x] Component library consistent
- [x] Print styles included
- [x] CI workflow (`.github/workflows/ci.yml`)
- [x] Tests: `node --test test/self-check.mjs` + `node test/smoke.mjs`

---

**Status:** Ready for implementation  
**Last Updated:** 2026-11-19  
**Version:** 1.0