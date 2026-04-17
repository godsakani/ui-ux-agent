# Wireframing

## Table of Contents

- Wireframe Levels of Fidelity
- Text-Based Wireframes (ASCII)
- SVG Wireframes
- Layout Patterns
- Responsive Annotations
- Wireframe Annotation Guide

## Wireframe Levels of Fidelity

| Level | Purpose | Detail | When to Use |
|---|---|---|---|
| **Sketch** | Explore ideas fast | Boxes + labels only | Early ideation, multiple options |
| **Low-fi** | Define layout structure | Placeholders, rough sizing | Structure validation with stakeholders |
| **Mid-fi** | Specify content and hierarchy | Real labels, proportional sizing | Design review, developer reference |

## Text-Based Wireframes (ASCII)

Use ASCII wireframes for quick layout communication in text-based environments.

### Conventions

```
+------------------+    Border: + - | characters
|                  |    Sections: labeled with [ ]
|  [Header]        |    Buttons: < Button >
|                  |    Text input: [___________]
+------------------+    Image placeholder: [img: description]
|  [Sidebar] | ... |    Icon: (i) or [icon: name]
+------------------+    Link: {Link Text}
```

### Example: Dashboard Layout

```
+----------------------------------------------------------------+
|  [Logo]          [Search___________]    (bell) (avatar) |
+----------------------------------------------------------------+
|           |                                                     |
| [Nav]     |  [Page Title]                        < Action >    |
|           |                                                     |
|  > Home   |  +-------------+ +-------------+ +-------------+  |
|  > Dash   |  | Metric A    | | Metric B    | | Metric C    |  |
|  > Users  |  | 1,234       | | 567         | | 89%         |  |
|  > Config |  +-------------+ +-------------+ +-------------+  |
|           |                                                     |
|           |  +------------------------------------------+      |
|           |  | [Chart: Line graph - weekly trend]       |      |
|           |  |                                          |      |
|           |  +------------------------------------------+      |
|           |                                                     |
|           |  +------------------------------------------+      |
|           |  | [Table: Recent activity]                 |      |
|           |  | Name    | Action   | Date    | Status   |      |
|           |  | ------- | -------- | ------- | -------- |      |
|           |  | User 1  | Login    | Today   | Active   |      |
|           |  +------------------------------------------+      |
+----------------------------------------------------------------+
```

### Example: Mobile Screen

```
+------------------+
| <  Title    (...)  |
+------------------+
|                  |
| [img: hero]      |
|                  |
| Heading Text     |
| Body text goes   |
| here with more   |
| detail about the |
| content.         |
|                  |
| < Primary CTA  > |
| { Secondary Link }|
|                  |
+------------------+
| (home)(search)(me)|
+------------------+
```

## SVG Wireframes

Generate SVG wireframes for visual fidelity while remaining text-editable.

### SVG Structure Template

```xml
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1440 900">
  <style>
    .frame { fill: #FFFFFF; stroke: #E2E8F0; stroke-width: 1; }
    .placeholder { fill: #F1F5F9; stroke: #CBD5E1; stroke-width: 1; rx: 4; }
    .text-heading { font-family: system-ui; font-size: 18px; fill: #1E293B; }
    .text-body { font-family: system-ui; font-size: 14px; fill: #64748B; }
    .text-label { font-family: system-ui; font-size: 12px; fill: #94A3B8; }
    .button { fill: #2563EB; rx: 6; }
    .button-text { font-family: system-ui; font-size: 14px; fill: #FFFFFF; }
    .annotation { font-family: system-ui; font-size: 11px; fill: #DC2626; }
  </style>

  <!-- Background -->
  <rect class="frame" width="1440" height="900"/>

  <!-- Header -->
  <rect class="placeholder" x="0" y="0" width="1440" height="64"/>
  <text class="text-heading" x="24" y="40">Logo</text>

  <!-- Content area -->
  <rect class="placeholder" x="24" y="88" width="680" height="400"/>
  <text class="text-label" x="340" y="290">Content Area</text>

  <!-- Sidebar -->
  <rect class="placeholder" x="728" y="88" width="320" height="400"/>
  <text class="text-label" x="860" y="290">Sidebar</text>

  <!-- Annotations (red, outside main frame) -->
  <text class="annotation" x="1100" y="40">64px header height</text>
  <line x1="1090" y1="38" x2="1050" y2="32" stroke="#DC2626" stroke-width="1"/>
</svg>
```

### SVG Component Snippets

**Button:**
```xml
<g transform="translate(X, Y)">
  <rect class="button" width="120" height="40"/>
  <text class="button-text" x="60" y="25" text-anchor="middle">Label</text>
</g>
```

**Text Input:**
```xml
<g transform="translate(X, Y)">
  <rect fill="#FFFFFF" stroke="#CBD5E1" width="240" height="40" rx="6"/>
  <text class="text-label" x="12" y="25">Placeholder...</text>
</g>
```

**Card:**
```xml
<g transform="translate(X, Y)">
  <rect fill="#FFFFFF" stroke="#E2E8F0" width="320" height="200" rx="8"/>
  <rect fill="#F1F5F9" x="0" y="0" width="320" height="120" rx="8"/>
  <text class="text-heading" x="16" y="148">Card Title</text>
  <text class="text-body" x="16" y="172">Description text</text>
</g>
```

**Image Placeholder:**
```xml
<g transform="translate(X, Y)">
  <rect fill="#F1F5F9" stroke="#CBD5E1" width="W" height="H" rx="4"/>
  <text class="text-label" x="CENTER_X" y="CENTER_Y" text-anchor="middle">Image</text>
</g>
```

## Layout Patterns

### F-Pattern (Content/Article Pages)

Users scan horizontally across the top, then down the left side. Place key content:
- **Top bar:** Logo, navigation, primary action
- **First horizontal scan:** Hero content, main heading
- **Second horizontal scan:** Subheading, key features
- **Left column scan:** Navigation, labels, entry points

### Z-Pattern (Landing/Marketing Pages)

Users scan in a Z shape. Place key elements:
- **Top-left:** Logo/brand
- **Top-right:** CTA or navigation
- **Center:** Key message or visual
- **Bottom-left:** Supporting info
- **Bottom-right:** Final CTA

### Grid Layouts

| Grid | Columns | Gutter | Usage |
|---|---|---|---|
| 12-column | 12 | 24px | Desktop dashboards, complex layouts |
| 8-column | 8 | 16px | Content pages, forms |
| 4-column | 4 | 16px | Mobile layouts |
| Auto-fit | Responsive | 16-24px | Card grids, galleries |

## Responsive Annotations

When wireframing, annotate responsive behavior:

```
Desktop (>= 1280px):  3-column layout, sidebar visible
Tablet (768-1279px):  2-column layout, sidebar collapsible
Mobile (< 768px):     1-column stack, bottom navigation

Breakpoint notes:
- Navigation: top bar -> hamburger menu at < 768px
- Sidebar: visible -> drawer overlay at < 1024px
- Cards: 3-col -> 2-col at < 1024px -> 1-col at < 640px
- Font scale: reduce by 1 step below 640px
```

## Wireframe Annotation Guide

Annotate wireframes with these markers:

| Marker | Meaning | Example |
|---|---|---|
| `[T]` | Tap/click target | `[T] Button area` |
| `[S]` | Scrollable region | `[S] Content feed` |
| `[D]` | Draggable element | `[D] Sortable list item` |
| `[E]` | Expandable/collapsible | `[E] Accordion section` |
| `[*]` | Required field | `[*] Email input` |
| `-->` | Navigation flow | `Button --> Detail Page` |
| `(?)` | Tooltip/help | `(?) Info icon` |
| `[A]` | Animation/transition | `[A] Slide-in panel` |
