# Document Specifications

Templates and guidance for producing formal design specification documents.

## Table of Contents

- Design Spec Document Structure
- Component Specification
- Interaction Specification
- Responsive Behavior Spec
- Design Token Specification
- Annotation Conventions
- Handoff Checklist

## Design Spec Document Structure

Use this structure for comprehensive design specification documents:

```markdown
# [Feature/Screen Name] Design Specification

**Version:** [1.0]
**Last Updated:** [Date]
**Designer:** [Name]
**Status:** [Draft / In Review / Approved / Handed Off]

## 1. Overview

**Purpose:** [What this feature/screen does]
**User story:** As a [role], I want to [action], so that [benefit]
**Entry points:** [How users arrive at this screen]
**Exit points:** [Where users go from this screen]

## 2. Layout

[Wireframe or layout diagram]

**Grid:** [12-col / 8-col / custom]
**Max width:** [1280px / 1440px / full-width]
**Breakpoints:** [List responsive breakpoints]

## 3. Components

[Component specifications - see Component Specification section]

## 4. Interactions

[Interaction specifications - see Interaction Specification section]

## 5. States

[All screen states: default, loading, empty, error, success, partial]

## 6. Content

[Content requirements: character limits, required fields, placeholder text]

## 7. Accessibility

[Specific a11y requirements for this screen]

## 8. Open Questions

[Unresolved design decisions]
```

## Component Specification

### Component Spec Template

```markdown
### Component: [Name]

**Type:** [Button / Input / Card / Modal / ...]
**Usage:** [When and where to use this component]

#### Variants

| Variant | Description | Usage |
|---|---|---|
| Primary | [Description] | [When to use] |
| Secondary | [Description] | [When to use] |
| Ghost | [Description] | [When to use] |

#### Dimensions

| Property | Value |
|---|---|
| Height | [px] |
| Min Width | [px] |
| Padding | [top right bottom left] |
| Border Radius | [px] |
| Border Width | [px] |

#### Typography

| Element | Font | Size | Weight | Color |
|---|---|---|---|---|
| Label | [Family] | [px] | [Weight] | [Token/Hex] |
| Helper text | [Family] | [px] | [Weight] | [Token/Hex] |

#### Colors

| State | Background | Border | Text | Icon |
|---|---|---|---|---|
| Default | [Token] | [Token] | [Token] | [Token] |
| Hover | [Token] | [Token] | [Token] | [Token] |
| Active | [Token] | [Token] | [Token] | [Token] |
| Focus | [Token] | [Token] | [Token] | [Token] |
| Disabled | [Token] | [Token] | [Token] | [Token] |

#### States

| State | Visual Change | Behavior |
|---|---|---|
| Default | [Description] | [Description] |
| Hover | [Description] | [Description] |
| Active/Pressed | [Description] | [Description] |
| Focus | [Description] | [Description] |
| Disabled | [Description] | [Description] |
| Loading | [Description] | [Description] |
| Error | [Description] | [Description] |

#### Spacing

| Relationship | Spacing Token | Value |
|---|---|---|
| Between icon and label | space-2 | 8px |
| Between buttons in group | space-3 | 12px |
| Between button and container edge | space-4 | 16px |
```

## Interaction Specification

### Interaction Spec Template

```markdown
### Interaction: [Name]

**Trigger:** [Click / Hover / Scroll / Swipe / Keyboard / Timer]
**Component:** [Which component this applies to]

#### Behavior

| Step | Action | Response |
|---|---|---|
| 1 | [User action] | [System response] |
| 2 | [User action] | [System response] |

#### Animation

| Property | From | To | Duration | Easing | Delay |
|---|---|---|---|---|---|
| opacity | 0 | 1 | 200ms | ease-out | 0ms |
| transform | translateY(8px) | translateY(0) | 200ms | ease-out | 0ms |

#### State Transitions

| From State | Trigger | To State | Animation |
|---|---|---|---|
| Closed | Click toggle | Open | Slide down 200ms |
| Open | Click toggle | Closed | Slide up 150ms |
| Open | Click outside | Closed | Fade out 100ms |
| Open | Press Escape | Closed | Immediate |
```

### Common Motion Specs

| Type | Duration | Easing | Usage |
|---|---|---|---|
| Micro | 100-150ms | ease-out | Hover states, toggles |
| Small | 200-250ms | ease-out | Dropdowns, tooltips |
| Medium | 300-350ms | ease-in-out | Modals, panels |
| Large | 400-500ms | ease-in-out | Page transitions |

### Easing Reference

| Name | CSS Value | Character |
|---|---|---|
| ease-out | cubic-bezier(0, 0, 0.2, 1) | Decelerating - elements arriving |
| ease-in | cubic-bezier(0.4, 0, 1, 1) | Accelerating - elements leaving |
| ease-in-out | cubic-bezier(0.4, 0, 0.2, 1) | Both - elements moving across |
| linear | linear | Constant - progress bars, loops |

## Responsive Behavior Spec

### Breakpoint Spec Template

```markdown
### Responsive Behavior: [Component/Screen Name]

| Breakpoint | Width | Layout Changes |
|---|---|---|
| Mobile | < 640px | [Description] |
| Tablet | 640-1023px | [Description] |
| Desktop | 1024-1279px | [Description] |
| Wide | >= 1280px | [Description] |

#### Component Adaptations

| Component | Mobile | Tablet | Desktop |
|---|---|---|---|
| Navigation | Bottom tabs | Sidebar collapsed | Sidebar expanded |
| Card grid | 1 column | 2 columns | 3 columns |
| Hero image | Full width, 200px | Full width, 300px | Contained, 400px |
| Sidebar | Hidden (drawer) | Collapsed (icons) | Expanded (full) |
| Table | Card view | Horizontal scroll | Full table |
| Font scale | -1 step | Base | Base |
```

### Content Priority (Mobile-First)

When screen space is limited, prioritize:

1. **Must show:** Primary content, main CTA, critical navigation
2. **Should show:** Secondary content, supporting info
3. **Can hide:** Supplementary content, advanced options (move to overflow or secondary screen)

## Design Token Specification

### Token Spec Format

```markdown
## Design Tokens

### Color Tokens

| Token | Value | Usage |
|---|---|---|
| color-primary-500 | #2563EB | Primary actions, links |
| color-primary-600 | #1D4ED8 | Primary hover states |
| color-neutral-50 | #F8FAFC | Page backgrounds |
| color-neutral-900 | #0F172A | Heading text |
| color-error-500 | #EF4444 | Error states, destructive |

### Typography Tokens

| Token | Value | Usage |
|---|---|---|
| font-family-sans | Inter, system-ui, sans-serif | Body text |
| font-family-mono | JetBrains Mono, monospace | Code |
| font-size-base | 16px | Body text |
| font-size-lg | 20px | Subheadings |
| font-weight-normal | 400 | Body text |
| font-weight-bold | 700 | Headings |
| line-height-normal | 1.5 | Body text |
| line-height-tight | 1.2 | Headings |

### Spacing Tokens

| Token | Value | Usage |
|---|---|---|
| space-1 | 4px | Tight inline spacing |
| space-2 | 8px | Element spacing |
| space-4 | 16px | Component padding |
| space-8 | 32px | Section spacing |

### Elevation Tokens

| Token | Value | Usage |
|---|---|---|
| shadow-sm | 0 1px 2px rgba(0,0,0,0.05) | Subtle cards |
| shadow-md | 0 4px 6px rgba(0,0,0,0.1) | Elevated cards, dropdowns |
| shadow-lg | 0 10px 15px rgba(0,0,0,0.1) | Modals, popovers |
| shadow-xl | 0 20px 25px rgba(0,0,0,0.1) | Dialogs, drawers |
```

## Annotation Conventions

When annotating designs with specifications:

| Annotation | Symbol | Example |
|---|---|---|
| Dimensions | Red lines with values | `<-- 24px -->` |
| Spacing | Pink/magenta areas | Highlighted padding/margin regions |
| Color callout | Swatch + token | `[#2563EB] color-primary-500` |
| Font callout | Text description | `Inter 16/24 Regular` (family size/line-height weight) |
| Interaction note | Numbered callout | `(1) On click, open modal` |
| State reference | State label | `[Hover State]` `[Error State]` |
| Responsive note | Breakpoint label | `@mobile: stack vertically` |

## Handoff Checklist

Before handing a design spec to development, verify:

```
Visual Specs:
  [ ] All components have dimensions specified
  [ ] All colors reference design tokens
  [ ] All typography references design tokens
  [ ] All spacing references design tokens
  [ ] Border radius, shadows specified

States:
  [ ] Default state designed
  [ ] Hover state designed
  [ ] Active/pressed state designed
  [ ] Focus state designed (keyboard)
  [ ] Disabled state designed
  [ ] Loading state designed
  [ ] Empty state designed
  [ ] Error state designed
  [ ] Success state designed

Interactions:
  [ ] All animations specified (duration, easing)
  [ ] Transition triggers documented
  [ ] State transition map complete

Responsive:
  [ ] All breakpoints designed or described
  [ ] Component adaptation rules documented
  [ ] Content priority for mobile defined

Accessibility:
  [ ] Color contrast verified (AA minimum)
  [ ] Focus order documented
  [ ] Alt text provided for images
  [ ] ARIA roles noted for custom components
  [ ] Touch targets >= 44x44px

Content:
  [ ] Real content used (not lorem ipsum) where possible
  [ ] Character limits defined for variable text
  [ ] Truncation behavior specified
  [ ] Placeholder text defined
  [ ] Error message copy provided
```
