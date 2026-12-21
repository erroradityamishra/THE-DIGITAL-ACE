# Digital ACE — Design System

**Direction:** minimal, editorial, Gen-Z. Big confident headings, plenty of space, one dark focal card per view, acid-mint accents and pill-shaped controls. All student data and interactive flows stay as they are.

## 1. Brand and visual principles

- Product name: **Digital ACE**. Tagline: **Find your next step. Learn with direction.**
- Each view has one dark-ink focal card holding the next action. Everything else stays quiet.
- Acid mint marks the primary action, the current step and progress. Use it sparingly.
- No gradients, glass effects or decorative animation.

## 2. Colour tokens

| Token | Light | Dark | Use |
|---|---|---|---|
| `--bg` | #F7F7F2 | #101114 | Page |
| `--surface` | #FFFFFF | #1A1C21 | Cards, inputs |
| `--text` | #101114 | #F7F7F2 | Main text |
| `--muted` | #565A63 | #B4B8C2 | Secondary text |
| `--border` | #DEDED5 | #2E3138 | Dividers, card edges |
| `--focal` | #101114 | #262930 | Focal card, with #F7F7F2 text |
| `--mint` | #7CFFB2 | #7CFFB2 | Accent fill, with #101114 text |
| `--danger` | #B42318 | #FF8A80 | Errors only |

Never use mint as text or as a thin line on a light background. In light mode the focus ring is ink, or mint inside a focal card. In dark mode it is mint, or ink on a mint fill.

## 3. Typography

- Headings: **Space Grotesk**, 700 for page titles, 500–700 for section headings.
- Body and controls: **Inter**, 400 and 600.
- Scale: 14, 16, 20, 25, 31, 39, 49px. Body is 16px with 1.55 line height.
- Sentence case. Self-host both fonts before release, with `system-ui` as fallback.

## 4. Layout, spacing and shape

- 8px spacing base; use 4, 8, 12, 16, 20, 24, 32, 40, 48 and 64px.
- Sidebar width target: 248–280px on desktop; collapsible drawer on mobile.
- Main content max width: 1200–1360px; maintain comfortable line length for text.
- Radius: cards 20px; buttons, chips, tabs and single-line inputs 999px (pill); text areas 16px.
- Use 1px borders and no shadows on cards.
- Use 24px gaps between major sections and 16px inside card groups.
- Buttons and input controls should have a 40–48px minimum height.

## 5. Component patterns

### Navigation

- Persistent left sidebar at desktop, drawer on mobile.
- Clear active state with a mint pill with ink text, not only a colour change.
- Group links: Dashboard, Learning Profile, Roadmap, Resources, AI Mentor, Progress, Career Guidance, Settings (not designed yet).

### Dashboard

1. Greeting and “Continue learning” next action.
2. Current goal and weekly time commitment.
3. Roadmap progress with completed/total steps.
4. Three recommended resources.
5. Recent activity or next milestone.

### Learning Profile

- Use a short multi-section form; display required/optional fields clearly.
- Show a summary of the profile before saving.
- Explain why each field is requested.
- Show save state and recover gracefully from validation errors.

### Recommendation cards

- Resource title and provider.
- Skill/difficulty tags.
- Match score with a visible “Why this matches” explanation.
- Estimated time and free/paid status.
- Clear external-link action.

### AI Mentor

- Chat layout with readable message widths.
- Loading state, retry state and provider-unavailable state.
- Render cited sources under the answer.
- Use a visible note that AI can make mistakes and that resources should be checked.

### Forms and feedback

- Persistent labels; placeholders are examples, not labels.
- Inline validation next to the relevant field.
- Errors must explain how to fix the issue.
- Keyboard focus ring visible in both themes.

### Screens

| Screen | Focal card |
|---|---|
| Dashboard overview (desktop and mobile) | Continue learning |
| Learning profile setup wizard | Current step |
| AI recommendations | Best match and why |
| Learning roadmap (desktop and mobile) | Current stage |
| Resource library | Recommended resource |
| AI mentor | Composer |
| Progress tracker | Next milestone |
| Career guidance | Suggested next skill |

Career guidance suggests skills and resources. It never promises a job or placement.

## 6. Responsive behaviour

- Desktop: sidebar + main content; cards in 2–3 columns.
- Tablet: sidebar collapses or becomes compact; cards in 2 columns.
- Mobile: one-column flow, full-width forms and buttons, no horizontal scrolling, chat composer stays visible without covering content.
- Test around 360px, 768px, 1024px and 1440px viewport widths.

## 7. Motion and interaction

- Keep transitions 150–250ms for small interactions.
- Use animation only to clarify state changes (loading, progress update, navigation).
- Respect `prefers-reduced-motion`.
- Do not animate charts as if they show live metrics when the values are placeholders.

## 8. Accessibility checklist

- Semantic headings in order and semantic buttons/links.
- Every form control has a visible label and an accessible name.
- Visible keyboard focus and logical tab order.
- Text contrast meets WCAG AA targets where possible.
- Status messages use `aria-live` when needed.
- Do not communicate success/error by colour alone.
- External links use descriptive labels and safe `rel="noopener noreferrer"` when opened in a new tab.
