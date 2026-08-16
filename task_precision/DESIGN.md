---
name: Task Precision
colors:
  surface: '#f8f9ff'
  surface-dim: '#cbdbf5'
  surface-bright: '#f8f9ff'
  surface-container-lowest: '#ffffff'
  surface-container-low: '#eff4ff'
  surface-container: '#e5eeff'
  surface-container-high: '#dce9ff'
  surface-container-highest: '#d3e4fe'
  on-surface: '#0b1c30'
  on-surface-variant: '#45464d'
  inverse-surface: '#213145'
  inverse-on-surface: '#eaf1ff'
  outline: '#76777d'
  outline-variant: '#c6c6cd'
  surface-tint: '#565e74'
  primary: '#000000'
  on-primary: '#ffffff'
  primary-container: '#131b2e'
  on-primary-container: '#7c839b'
  inverse-primary: '#bec6e0'
  secondary: '#0051d5'
  on-secondary: '#ffffff'
  secondary-container: '#316bf3'
  on-secondary-container: '#fefcff'
  tertiary: '#000000'
  on-tertiary: '#ffffff'
  tertiary-container: '#002113'
  on-tertiary-container: '#009668'
  error: '#ba1a1a'
  on-error: '#ffffff'
  error-container: '#ffdad6'
  on-error-container: '#93000a'
  primary-fixed: '#dae2fd'
  primary-fixed-dim: '#bec6e0'
  on-primary-fixed: '#131b2e'
  on-primary-fixed-variant: '#3f465c'
  secondary-fixed: '#dbe1ff'
  secondary-fixed-dim: '#b4c5ff'
  on-secondary-fixed: '#00174b'
  on-secondary-fixed-variant: '#003ea8'
  tertiary-fixed: '#6ffbbe'
  tertiary-fixed-dim: '#4edea3'
  on-tertiary-fixed: '#002113'
  on-tertiary-fixed-variant: '#005236'
  background: '#f8f9ff'
  on-background: '#0b1c30'
  surface-variant: '#d3e4fe'
typography:
  display:
    fontFamily: Hanken Grotesk
    fontSize: 48px
    fontWeight: '700'
    lineHeight: 56px
    letterSpacing: -0.02em
  headline-lg:
    fontFamily: Hanken Grotesk
    fontSize: 32px
    fontWeight: '600'
    lineHeight: 40px
    letterSpacing: -0.01em
  headline-lg-mobile:
    fontFamily: Hanken Grotesk
    fontSize: 24px
    fontWeight: '600'
    lineHeight: 32px
  headline-md:
    fontFamily: Hanken Grotesk
    fontSize: 20px
    fontWeight: '600'
    lineHeight: 28px
  body-lg:
    fontFamily: Inter
    fontSize: 18px
    fontWeight: '400'
    lineHeight: 28px
  body-md:
    fontFamily: Inter
    fontSize: 16px
    fontWeight: '400'
    lineHeight: 24px
  label-md:
    fontFamily: Inter
    fontSize: 14px
    fontWeight: '500'
    lineHeight: 20px
    letterSpacing: 0.01em
  label-sm:
    fontFamily: Inter
    fontSize: 12px
    fontWeight: '600'
    lineHeight: 16px
    letterSpacing: 0.05em
rounded:
  sm: 0.125rem
  DEFAULT: 0.25rem
  md: 0.375rem
  lg: 0.5rem
  xl: 0.75rem
  full: 9999px
spacing:
  base: 4px
  xs: 4px
  sm: 8px
  md: 16px
  lg: 24px
  xl: 32px
  container-max: 1024px
  gutter: 20px
---

## Brand & Style

The design system is rooted in the **Corporate / Modern** aesthetic, prioritizing cognitive ease and professional reliability. It aims to evoke a sense of focused calm, transforming the often overwhelming nature of task management into a structured, manageable experience. 

The visual language emphasizes clarity through a balance of deep indigo tones and expansive white space. It avoids decorative distractions, using precise alignment and a refined color palette to guide the user's attention toward execution and completion. The emotional response is one of "ordered productivity"—the digital equivalent of a high-quality, leather-bound planner.

## Colors

The palette is designed for high functional contrast and professional maturity. 

- **Primary (#0F172A):** A deep Slate Navy used for high-level navigation, headers, and primary text to establish a strong structural foundation.
- **Secondary (#2563EB):** A vibrant Royal Blue dedicated to interactive elements and calls to action, signaling movement and progress.
- **Tertiary (#10B981):** A crisp Emerald Green reserved exclusively for success states, completed tasks, and positive feedback loops.
- **Neutral (#64748B):** A balanced Slate Gray for secondary information, meta-data, and borders to maintain a clean hierarchy.

Surface colors utilize tiered grays (`#F8FAFC`, `#F1F5F9`) to separate the background from the content containers without the harshness of pure black-on-white.

## Typography

This design system employs a dual-font strategy. **Hanken Grotesk** is used for headlines to provide a sharp, modern, and slightly geometric edge that communicates precision. **Inter** is utilized for all body copy and UI labels, chosen for its exceptional legibility at small sizes and its neutral, systematic character.

Visual hierarchy is enforced through deliberate weight shifts rather than excessive color changes. Task titles use `body-md` with a medium weight (500) to stand out, while descriptions use a regular weight (400) in a slightly muted neutral color.

## Layout & Spacing

The design system follows a **Fixed Grid** model for desktop to keep the task management experience centered and focused, preventing line lengths from becoming unreadable on ultra-wide monitors.

- **Desktop:** A centered 1024px container with a 12-column grid.
- **Tablet:** A fluid 8-column grid with 32px side margins.
- **Mobile:** A single-column layout with 16px side margins.

Spacing follows a strict 4px / 8px baseline rhythm. For task lists, vertical padding is generous (16px) to ensure each item is distinct and touch-targets are accessible. Information density is kept "Comfortable" rather than "Compact" to reduce visual stress.

## Elevation & Depth

Hierarchy is established through **Tonal Layers** and subtle **Ambient Shadows**. 

The main application background uses a very light cool-gray (`#F8FAFC`). Content cards and the task input area use a pure white background (`#FFFFFF`) with a "Level 1" shadow—an extremely diffused, 4% opacity black shadow with a 2px vertical offset. This creates a subtle lift that distinguishes actionable content from the background.

Active states or "focused" tasks use a slightly more pronounced shadow (8% opacity) and a thin 1px border in the secondary blue color to indicate priority without breaking the flat aesthetic.

## Shapes

The shape language is **Soft** but disciplined. 

A standard border radius of 0.25rem (4px) is applied to buttons, input fields, and small UI elements. Larger containers like task cards or the central modal use a 0.5rem (8px) radius. This approach avoids the playfulness of hyper-rounded "pill" shapes, maintaining a professional and systematic feel while remaining more approachable than sharp, 90-degree corners.

## Components

### Buttons
Primary buttons use the Secondary Blue background with white text. Hover states shift the color 10% darker. Ghost buttons (outline only) are used for secondary actions like "Cancel" or "Clear Filter."

### Task Cards
Each task is a card with a 1px border (`#E2E8F0`). On completion, the background shifts to a very faint green tint, and the text receives a strike-through with 50% opacity.

### Input Fields
The "Add Task" input is prominent, using a larger font size (`body-lg`) and a 2px bottom border that transforms into the Primary Blue when focused.

### Status Chips
Status indicators (e.g., "High Priority," "Work," "Personal") use a desaturated background of their respective category color with high-contrast dark text to ensure readability.

### Checkboxes
Custom-styled square checkboxes with a 2px radius. When checked, they fill with the Tertiary Green and display a white checkmark icon.

### Progress Bar
A slim, 4px tall bar at the top of the task list that fills with the Tertiary Green as tasks move from "Active" to "Completed."