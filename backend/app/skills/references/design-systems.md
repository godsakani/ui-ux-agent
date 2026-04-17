# Design Systems

## Table of Contents

- Color Systems
- Typography Scales
- Spacing Systems
- Design Tokens
- Component Inventory

## Color Systems

### Palette Generation

Use the 60-30-10 rule for color distribution:

- **60% Primary/Neutral** - Backgrounds, large surfaces
- **30% Secondary** - Supporting elements, cards, sections
- **10% Accent** - CTAs, highlights, interactive elements

### Color Roles

Define colors by role, not by hue:

| Role | Usage | Example |
|---|---|---|
| `color-primary` | Brand identity, primary actions | #2563EB |
| `color-secondary` | Supporting UI, secondary actions | #64748B |
| `color-accent` | Highlights, notifications, badges | #F59E0B |
| `color-success` | Positive states, confirmations | #10B981 |
| `color-warning` | Caution states, alerts | #F59E0B |
| `color-error` | Error states, destructive actions | #EF4444 |
| `color-neutral-[50-950]` | Text, borders, backgrounds | Gray scale |

### Contrast Requirements

- **Normal text (< 18px):** Minimum 4.5:1 ratio (WCAG AA)
- **Large text (>= 18px or 14px bold):** Minimum 3:1 ratio (WCAG AA)
- **AAA standard:** 7:1 for normal text, 4.5:1 for large text
- **Non-text elements (icons, borders):** Minimum 3:1 ratio

### Palette Template

```
Primary:    [50] [100] [200] [300] [400] [500] [600] [700] [800] [900] [950]
Secondary:  [50] [100] [200] [300] [400] [500] [600] [700] [800] [900] [950]
Accent:     [50] [100] [200] [300] [400] [500] [600] [700] [800] [900] [950]
Neutral:    [50] [100] [200] [300] [400] [500] [600] [700] [800] [900] [950]
Semantic:   success / warning / error / info (each with light, default, dark)
```

## Typography Scales

### Scale Ratios

Choose a ratio based on design intent:

| Ratio | Name | Best For |
|---|---|---|
| 1.125 | Major Second | Dense UI, dashboards |
| 1.200 | Minor Third | General purpose, balanced |
| 1.250 | Major Third | Content-heavy, editorial |
| 1.333 | Perfect Fourth | Marketing, bold hierarchy |
| 1.500 | Perfect Fifth | Dramatic, hero sections |

### Type Scale Template

Using 1.250 (Major Third) with 16px base:

| Token | Size | Line Height | Weight | Usage |
|---|---|---|---|---|
| `text-xs` | 10px | 1.4 | 400 | Captions, labels |
| `text-sm` | 13px | 1.4 | 400 | Secondary text, metadata |
| `text-base` | 16px | 1.5 | 400 | Body text |
| `text-lg` | 20px | 1.4 | 500 | Lead paragraphs |
| `text-xl` | 25px | 1.3 | 600 | Section headings (H3) |
| `text-2xl` | 31px | 1.2 | 700 | Page headings (H2) |
| `text-3xl` | 39px | 1.1 | 700 | Hero headings (H1) |
| `text-4xl` | 49px | 1.1 | 800 | Display text |

### Font Pairing Guidelines

- Limit to 2 typefaces maximum (heading + body)
- Ensure contrast between heading and body fonts (serif + sans-serif or two distinct sans-serifs)
- Verify all weights needed are available (400, 500, 600, 700 minimum)
- Test readability at smallest intended size

## Spacing Systems

### 8px Grid System

Base unit: 8px. All spacing derives from multiples:

| Token | Value | Usage |
|---|---|---|
| `space-1` | 4px | Inline spacing, icon gaps |
| `space-2` | 8px | Tight element spacing |
| `space-3` | 12px | Compact group spacing |
| `space-4` | 16px | Default element spacing |
| `space-6` | 24px | Section padding |
| `space-8` | 32px | Card padding, group gaps |
| `space-10` | 40px | Large section gaps |
| `space-12` | 48px | Section separation |
| `space-16` | 64px | Page section breaks |
| `space-20` | 80px | Major layout gaps |

### Spacing Principles

- **Proximity:** Related elements have less space between them than unrelated elements
- **Consistency:** Use the same spacing token for equivalent relationships throughout
- **Hierarchy:** Larger spacing separates higher-level groups

## Design Tokens

### Token Naming Convention

```
{category}-{property}-{variant}-{state}

Examples:
  color-bg-primary
  color-text-secondary
  color-border-error
  space-padding-card
  font-size-heading-lg
  radius-button
  shadow-card-hover
  motion-duration-fast
```

### Token Categories

| Category | Properties |
|---|---|
| Color | bg, text, border, icon, surface, overlay |
| Typography | family, size, weight, line-height, letter-spacing |
| Spacing | padding, margin, gap |
| Border | width, radius, style |
| Shadow | elevation levels (sm, md, lg, xl) |
| Motion | duration, easing, delay |
| Sizing | icon, avatar, button heights |
| Opacity | overlay, disabled, hover |

## Component Inventory

### Inventory Template

When auditing or planning a design system, catalog components:

```
Component: [Name]
Category: [Navigation / Input / Feedback / Layout / Data Display]
Variants: [List all visual variants]
States: [Default, Hover, Active, Focus, Disabled, Loading, Error]
Sizes: [sm, md, lg or specific breakpoints]
Props/Options: [Configurable properties]
Dependencies: [Other components it uses]
Usage: [When to use vs. alternatives]
```

### Core Component Categories

- **Navigation:** Navbar, Sidebar, Tabs, Breadcrumbs, Pagination
- **Input:** Button, Text Field, Select, Checkbox, Radio, Toggle, Slider, Date Picker
- **Feedback:** Alert, Toast, Modal, Dialog, Progress, Skeleton, Tooltip
- **Layout:** Card, Divider, Grid, Stack, Container, Accordion
- **Data Display:** Table, List, Badge, Avatar, Tag, Stat, Chart
