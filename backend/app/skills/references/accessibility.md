# Accessibility Standards

WCAG 2.1 compliance reference and checklist for UI/UX design.

## Table of Contents

- WCAG 2.1 Overview
- Perceivable
- Operable
- Understandable
- Robust
- Color Contrast Reference
- Common Violations

## WCAG 2.1 Overview

### Conformance Levels

| Level | Meaning | Target |
|---|---|---|
| **A** | Minimum accessibility | Legal baseline |
| **AA** | Acceptable accessibility | Standard target for most products |
| **AAA** | Optimal accessibility | Enhanced access, not always feasible |

**Default target: WCAG 2.1 AA** unless specified otherwise.

## Perceivable

Users must be able to perceive all information and UI components.

### 1.1 Text Alternatives

- [ ] All images have descriptive alt text (or alt="" for decorative)
- [ ] Icons used as controls have accessible labels
- [ ] Complex images (charts, diagrams) have extended descriptions
- [ ] CAPTCHA provides alternative methods

### 1.2 Time-Based Media

- [ ] Video has captions
- [ ] Audio has transcripts
- [ ] Live video has real-time captions (AA)

### 1.3 Adaptable

- [ ] Content structure conveyed through proper semantic markup (headings, lists, tables)
- [ ] Reading order is logical when CSS is disabled
- [ ] Instructions do not rely solely on sensory characteristics (shape, color, size, position, sound)
- [ ] Content displays in both portrait and landscape orientation (AA)
- [ ] Input purpose is identifiable for autocomplete fields (AA)

### 1.4 Distinguishable

- [ ] Color is not the only means of conveying information
- [ ] Audio can be paused, stopped, or volume controlled
- [ ] Text contrast meets minimum ratios (see Contrast Reference)
- [ ] Text can be resized to 200% without loss of content
- [ ] Text is used instead of images of text (with exceptions)
- [ ] Content reflows at 320px width without horizontal scrolling (AA)
- [ ] Non-text contrast of 3:1 for UI components and graphics (AA)
- [ ] Text spacing can be adjusted without breaking layout (AA)
- [ ] Content on hover/focus is dismissible, hoverable, persistent (AA)

## Operable

Users must be able to operate all UI components and navigation.

### 2.1 Keyboard Accessible

- [ ] All functionality available via keyboard
- [ ] No keyboard traps (user can always tab away)
- [ ] Keyboard shortcuts can be turned off or remapped (AA)

### 2.2 Enough Time

- [ ] Time limits can be adjusted, extended, or turned off
- [ ] Auto-updating content can be paused, stopped, or hidden
- [ ] No time limits on reading (except real-time events)

### 2.3 Seizures and Physical Reactions

- [ ] No content flashes more than 3 times per second
- [ ] Motion animations can be disabled (AA)

### 2.4 Navigable

- [ ] Skip-to-content link available
- [ ] Pages have descriptive titles
- [ ] Focus order is logical and sequential
- [ ] Link purpose is clear from text (or context)
- [ ] Multiple ways to find pages (search, sitemap, navigation) (AA)
- [ ] Headings and labels are descriptive (AA)
- [ ] Focus indicator is visible (AA)

### 2.5 Input Modalities

- [ ] Pointer gestures have single-pointer alternatives (AA)
- [ ] Pointer actions can be cancelled (up-event or undo) (AA)
- [ ] Visible labels match accessible names (AA)
- [ ] Motion-activated functions have UI alternatives (AA)

## Understandable

Users must be able to understand information and UI operation.

### 3.1 Readable

- [ ] Page language is specified in markup
- [ ] Language changes within content are marked (AA)

### 3.2 Predictable

- [ ] Focus changes do not trigger unexpected context changes
- [ ] Input changes do not trigger unexpected context changes
- [ ] Navigation is consistent across pages (AA)
- [ ] Components with same function are identified consistently (AA)

### 3.3 Input Assistance

- [ ] Input errors are identified and described in text
- [ ] Labels or instructions provided for required input
- [ ] Error suggestions provided when possible (AA)
- [ ] Error prevention for legal/financial/data submissions: reversible, verified, or confirmed (AA)

## Robust

Content must be robust enough for diverse user agents and assistive tech.

### 4.1 Compatible

- [ ] Markup is valid and well-formed
- [ ] All UI components have accessible name, role, value
- [ ] Status messages communicated without focus change (AA)

## Color Contrast Reference

### Minimum Ratios (AA)

| Element | Ratio | Example |
|---|---|---|
| Normal text (< 18px) | 4.5:1 | #595959 on #FFFFFF |
| Large text (>= 18px or 14px bold) | 3:1 | #767676 on #FFFFFF |
| UI components (borders, icons) | 3:1 | #767676 on #FFFFFF |
| Focus indicators | 3:1 | Visible against adjacent colors |

### Enhanced Ratios (AAA)

| Element | Ratio |
|---|---|
| Normal text | 7:1 |
| Large text | 4.5:1 |

### Contrast Checking Quick Guide

Use this formula mentally: the further apart on lightness scale, the higher the contrast.

```
Dark text on light background:
  #000000 on #FFFFFF = 21:1 (maximum)
  #333333 on #FFFFFF = 12.6:1
  #595959 on #FFFFFF = 7:1 (AAA normal text)
  #767676 on #FFFFFF = 4.5:1 (AA normal text - minimum)
  #949494 on #FFFFFF = 2.8:1 (FAILS AA)

Light text on dark background:
  #FFFFFF on #000000 = 21:1
  #FFFFFF on #595959 = 7:1 (AAA)
  #FFFFFF on #767676 = 4.5:1 (AA minimum)
```

## Common Violations

Top accessibility issues found in design reviews:

| Rank | Violation | Fix |
|---|---|---|
| 1 | Low contrast text | Increase to 4.5:1 minimum |
| 2 | Missing alt text | Add descriptive alt attributes |
| 3 | Missing form labels | Associate labels with all inputs |
| 4 | Empty links/buttons | Add accessible text content |
| 5 | Missing document language | Set lang attribute |
| 6 | Color-only indicators | Add text, icons, or patterns |
| 7 | Missing focus styles | Add visible focus indicators |
| 8 | Small touch targets | Minimum 44x44px tap area |
| 9 | Auto-playing media | Provide pause/stop controls |
| 10 | Missing skip navigation | Add skip-to-content link |
