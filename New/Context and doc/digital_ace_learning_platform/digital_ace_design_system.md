---
name: "Digital ACE — Minimal Gen-Z Design System"
description: "Minimal, creative, Gen-Z educational SaaS design system pairing crisp editorial whitespace, deep ink anchors, electric mint accents, and Space Grotesk typography."
---

## Overview

Digital ACE is an AI-powered student welfare and personalized learning companion built for undergraduate and postgraduate college students. The visual language blends **editorial minimalism** (airy `#FAFAFA` canvas, hairline borders, generous whitespace) with a **creative Gen-Z touch** (geometric `Space Grotesk` headlines, tactile pill buttons, bold ink-dark bento focal cards, and fresh mint/lilac micro-accents).

- **Tone & Style:** Minimalist, creative, and approachable—feels like a modern indie SaaS built for students, never an institutional college admin panel.
- **Hierarchy:** Generous whitespace, restrained elevation, and high-contrast ink bento focal cards keep one clear focal point per section.
- **Theme Polarity:** Light mode by default (`#FAFAFA` editorial canvas, `#FFFFFF` elevated surfaces), with deep obsidian-forest dark mode support (`#090D0C` / `#111615`).

## Colors

The palette pairs **Emerald & Electric Mint** (`#087A55` / `#B8F2D6`) for learning momentum with **Deep Ink** (`#0F172A`) for editorial contrast and bento focal cards. Supporting hues (Blue `#3B82F6`, Lilac `#8B5CF6`, Amber `#F59E0B`, Red `#EF4444`) are used sparingly for semantic tags and streaks.

- **Brand Emerald (`#087A55` & `#07543D`):** Primary CTAs, completion bars, and learning progress.
- **Acid Mint (`#B8F2D6` & `#E8F5EF`):** Fresh Gen-Z highlight pills, active nav fills, and subtle callouts.
- **Deep Ink (`#0F172A`):** Bold bento focal cards, active dark pills, and crisp typographic anchors.
- **Editorial Canvas (`#FAFAFA`) & Pure White Cards (`#FFFFFF`):** Crisp separation using `#E4E4E7` hairline borders.

```yaml
colors:
  emerald-primary: "#087A55"
  deep-green: "#07543D"
  acid-mint: "#B8F2D6"
  light-mint: "#E8F5EF"
  soft-green: "#F3F6F4"
  navy: "#0F172A"
  info-blue: "#3B82F6"
  accent-purple: "#8B5CF6"
  warning-amber: "#F59E0B"
  danger-red: "#EF4444"
  light:
    primary: "#087A55"
    on-primary: "#FFFFFF"
    primary-container: "#E8F5EF"
    on-primary-container: "#07543D"
    secondary: "#0F172A"
    on-secondary: "#FFFFFF"
    secondary-container: "#F1F5F9"
    on-secondary-container: "#0F172A"
    tertiary: "#004FAB"
    on-tertiary: "#FFFFFF"
    tertiary-container: "#E0ECFF"
    on-tertiary-container: "#001A42"
    error: "#B91A24"
    on-error: "#FFFFFF"
    error-container: "#FFDAD7"
    on-error-container: "#930013"
    warning: "#855300"
    on-warning: "#FFFFFF"
    warning-container: "#FEF3C7"
    on-warning-container: "#472A00"
    purple: "#6D3BD7"
    on-purple: "#FFFFFF"
    purple-container: "#F3EEFF"
    on-purple-container: "#23005C"
    background: "#FAFAFA"
    on-background: "#0F172A"
    surface: "#FAFAFA"
    surface-dim: "#E4E4E7"
    surface-bright: "#FFFFFF"
    surface-container-lowest: "#FFFFFF"
    surface-container-low: "#F3F6F4"
    surface-container: "#E8F5EF"
    surface-container-high: "#DCECE4"
    surface-container-highest: "#D0E8DD"
    on-surface: "#0F172A"
    surface-variant: "#E8F5EF"
    on-surface-variant: "#475569"
    outline: "#64748B"
    outline-variant: "#E4E4E7"
    inverse-surface: "#0F172A"
    inverse-on-surface: "#FAFAFA"
    inverse-primary: "#6EE7B7"
  dark:
    primary: "#6EE7B7"
    on-primary: "#003825"
    primary-container: "#087A55"
    on-primary-container: "#E8F5EF"
    secondary: "#E2E8F0"
    on-secondary: "#0F172A"
    secondary-container: "#1E293B"
    on-secondary-container: "#F1F5F9"
    tertiary: "#ADC6FF"
    on-tertiary: "#002E6A"
    tertiary-container: "#004FAB"
    on-tertiary-container: "#D8E2FF"
    error: "#FFB3AD"
    on-error: "#68000A"
    error-container: "#930013"
    on-error-container: "#FFDAD7"
    warning: "#FCD34D"
    on-warning: "#472A00"
    warning-container: "#653E00"
    on-warning-container: "#FEF3C7"
    purple: "#D0BCFF"
    on-purple: "#3C0091"
    purple-container: "#5516BE"
    on-purple-container: "#F3EEFF"
    background: "#090D0C"
    on-background: "#E8F5EF"
    surface: "#090D0C"
    surface-dim: "#050807"
    surface-bright: "#1A2220"
    surface-container-lowest: "#111615"
    surface-container-low: "#161D1B"
    surface-container: "#1C2522"
    surface-container-high: "#232E2A"
    surface-container-highest: "#2B3833"
    on-surface: "#F1F5F9"
    surface-variant: "#1C2522"
    on-surface-variant: "#94A3B8"
    outline: "#94A3B8"
    outline-variant: "#1E2925"
    inverse-surface: "#F1F5F9"
    inverse-on-surface: "#0F172A"
    inverse-primary: "#087A55"
```

## Typography

Digital ACE uses **Space Grotesk** for display and page headings to give a crisp, creative Gen-Z editorial presence, **Inter** for clean UI copy and dense learning metadata, and **JetBrains Mono** for code snippets, skill levels, durations, and tabular metrics.

- **Page Heading (`headline-lg`):** `28px` (`28–34px` range), Space Grotesk Bold, tight `-0.03em` tracking.
- **Section Heading (`headline-md`):** `22px` (`20–24px` range), Space Grotesk SemiBold.
- **Card Heading (`title-md`):** `16px` (`16–18px` range), Inter SemiBold.
- **Body (`body-md` / `body-lg`):** `14px`–`15px`, Inter Regular/Medium with `1.5` line height.
- **Supporting Text (`label-sm` / `body-sm`):** `12px`–`13px`, Inter Medium.

```yaml
typography:
  display-lg:
    fontFamily: "Space Grotesk"
    fontSize: 34px
    fontWeight: 700
    lineHeight: 40px
    letterSpacing: -0.8px
  display-lg-mobile:
    fontFamily: "Space Grotesk"
    fontSize: 28px
    fontWeight: 700
    lineHeight: 34px
    letterSpacing: -0.6px
  headline-lg:
    fontFamily: "Space Grotesk"
    fontSize: 28px
    fontWeight: 700
    lineHeight: 34px
    letterSpacing: -0.6px
  headline-md:
    fontFamily: "Space Grotesk"
    fontSize: 22px
    fontWeight: 600
    lineHeight: 28px
    letterSpacing: -0.4px
  title-lg:
    fontFamily: "Inter"
    fontSize: 18px
    fontWeight: 600
    lineHeight: 26px
    letterSpacing: -0.1px
  title-md:
    fontFamily: "Inter"
    fontSize: 16px
    fontWeight: 600
    lineHeight: 24px
    letterSpacing: 0px
  body-lg:
    fontFamily: "Inter"
    fontSize: 15px
    fontWeight: 400
    lineHeight: 23px
    letterSpacing: 0px
  body-md:
    fontFamily: "Inter"
    fontSize: 14px
    fontWeight: 400
    lineHeight: 21px
    letterSpacing: 0px
  body-sm:
    fontFamily: "Inter"
    fontSize: 13px
    fontWeight: 400
    lineHeight: 19px
    letterSpacing: 0px
  label-lg:
    fontFamily: "Inter"
    fontSize: 14px
    fontWeight: 500
    lineHeight: 20px
    letterSpacing: 0px
  label-md:
    fontFamily: "Inter"
    fontSize: 13px
    fontWeight: 500
    lineHeight: 18px
    letterSpacing: 0.1px
  label-sm:
    fontFamily: "Inter"
    fontSize: 12px
    fontWeight: 500
    lineHeight: 16px
    letterSpacing: 0.2px
  mono-md:
    fontFamily: "JetBrains Mono"
    fontSize: 13px
    fontWeight: 500
    lineHeight: 18px
    letterSpacing: 0px
  mono-sm:
    fontFamily: "JetBrains Mono"
    fontSize: 12px
    fontWeight: 500
    lineHeight: 16px
    letterSpacing: 0px
```

## Layout & Spacing

The desktop workspace uses a persistent **250px left navigation sidebar**, a clean **64px top bar** (search, notifications, theme toggle, profile menu), and a spacious fluid main content area (`max-w-1280px`) built on a 12-column CSS Grid. Tablet collapses the sidebar into a compact drawer; mobile uses a compact top header and fixed bottom navigation bar.

```yaml
spacing:
  gutter-xs: 4px
  gutter-sm: 8px
  gutter-md: 16px
  gutter-lg: 24px
  gutter-xl: 32px
  section: 40px
  page-margin: 24px
  sidebar-width: 250px
```

## Elevation & Depth

Digital ACE relies on **crisp 1px hairline borders** (`#E4E4E7` in light mode, `#1E2925` in dark mode) and **editorial tonal layering** (`#FAFAFA` canvas vs. `#FFFFFF` card surfaces and `#0F172A` high-contrast bento focal cards) rather than heavy drop shadows.

## Shapes

Tactile, modern Gen-Z geometry. Bento cards use `20px` (`lg`), nested tiles use `16px` (`md`), inputs use `12px` (`DEFAULT`), and primary/secondary buttons, nav pills, and status tags use `9999px` (`full`).

```yaml
rounded:
  sm: 8px
  DEFAULT: 12px
  md: 16px
  lg: 20px
  xl: 28px
  full: 9999px
```

## Motion & Micro-interaction

Motion is crisp, purposeful, and understated. Hover and focus transitions settle within `120ms`, while drawers and step transitions decelerate smoothly over `220ms`. Respect `prefers-reduced-motion` and animate only `transform`, `opacity`, and `color`.

```yaml
motion:
  state-change:
    duration: 120ms
    delay: 0ms
    timingFunction: ease-out
  surface-enter:
    duration: 220ms
    delay: 0ms
    timingFunction: cubic-bezier(0.2, 0, 0, 1)
  surface-exit:
    duration: 150ms
    delay: 0ms
    timingFunction: cubic-bezier(0.3, 0, 1, 1)
```

## Voice & Content Strategy

- **Tone of Voice:** Encouraging, clear, and academic-mentor-like. Speak directly to the student ("Your next milestone", "Recommended for your Data Analyst goal"). Avoid corporate buzzwords ("Elevate", "Seamlessly", "Reimagine") and generic chatbot filler.
- **Capitalisation:** Sentence case for headings, buttons, and navigation labels (`My Learning Profile`, `Start learning`, `Open resource`).
- **Terminology:** Use *Learning Roadmap* (not syllabus), *AI Mentor* (not chatbot), *Skill Gap* (not deficiency), and *Resource* (not asset).
- **Button & Action Labels:** Verb-first, outcome-oriented (`Start learning`, `Continue roadmap`, `Open resource`, `Ask AI Mentor`).
- **Numbers & Data:** Use `tabular-nums` for hours, completion percentages, and streaks. Never fabricate testimonials or fake platform-wide performance claims.

## Components

Component implementations live as individual HTML sticker sheet files in
`components/`. Each file contains the canonical, styled HTML components with
`<!-- COMPONENT: name -->` comment markers. Read each file before use.

- **Badge** → `@components/badge.html` — `badge-numeric`, `badge-dot`
- **Button** → `@components/button.html` — `button-primary`, `button-icon`, `button-with-icon`
- **Card** → `@components/card.html` — `card-elevated`, `card-action`, `card-interactive`, `card-interactive-2`
- **Input Field** → `@components/input-field.html` — `input-field-text`, `input-field-icon`
- **Toast** → `@components/toast.html` — `toast-success`
- **Typography** → `@components/typography.html` — `typography-display`, `typography-body`, `typography-label`
