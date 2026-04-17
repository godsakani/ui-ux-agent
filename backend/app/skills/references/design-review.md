# Design Review

Quick critique framework using established heuristics and principles.

## Table of Contents

- Nielsen's 10 Usability Heuristics
- Gestalt Principles Checklist
- Visual Hierarchy Evaluation
- Consistency Audit
- Quick Review Checklist

## Nielsen's 10 Usability Heuristics

Evaluate the design against each heuristic. Rate: Pass / Minor Issue / Major Issue.

| # | Heuristic | What to Check |
|---|---|---|
| 1 | **Visibility of system status** | Loading indicators, progress bars, active states, confirmation feedback |
| 2 | **Match between system and real world** | Natural language, familiar icons, logical ordering, real-world metaphors |
| 3 | **User control and freedom** | Undo/redo, cancel buttons, back navigation, exit points from flows |
| 4 | **Consistency and standards** | Platform conventions, internal consistency, terminology, icon usage |
| 5 | **Error prevention** | Confirmation dialogs, input constraints, smart defaults, clear affordances |
| 6 | **Recognition over recall** | Visible options, contextual help, recent items, search suggestions |
| 7 | **Flexibility and efficiency** | Shortcuts, customization, batch actions, progressive disclosure |
| 8 | **Aesthetic and minimalist design** | No unnecessary elements, clear focus, appropriate whitespace |
| 9 | **Help users recognize and recover from errors** | Clear error messages, suggest fixes, non-destructive, preserve input |
| 10 | **Help and documentation** | Tooltips, onboarding, contextual help, searchable docs |

## Gestalt Principles Checklist

| Principle | Check | Question |
|---|---|---|
| **Proximity** | Grouping | Are related items visually close? Are unrelated items clearly separated? |
| **Similarity** | Consistency | Do similar elements look similar (color, shape, size)? Do different elements look different? |
| **Continuity** | Flow | Do elements guide the eye in a logical path? Are lines and curves smooth? |
| **Closure** | Completeness | Can users perceive complete shapes from partial information? Do containers feel enclosed? |
| **Figure/Ground** | Contrast | Is the foreground clearly distinguishable from the background? Do overlays separate clearly? |
| **Common Region** | Boundaries | Are groups enclosed in visible containers (cards, borders, backgrounds)? |

## Visual Hierarchy Evaluation

### Hierarchy Checklist

Evaluate the strength of visual hierarchy:

1. **Primary element** - Is the most important element immediately obvious? (within 3 seconds)
2. **Reading order** - Can you trace a natural reading path through the content?
3. **Size contrast** - Do headings clearly outsize body text? Do CTAs stand out?
4. **Color contrast** - Are interactive elements visually distinct from static content?
5. **Whitespace** - Is spacing used to create groups and separation?
6. **Depth** - Are elevation/shadows used meaningfully (not decoratively)?

### Squint Test

Squint at the design (or blur it). You should still be able to identify:
- The primary heading
- The main CTA
- Content groupings
- Navigation location

If these disappear when blurred, the hierarchy is too weak.

## Consistency Audit

### Internal Consistency

| Element | Check |
|---|---|
| Buttons | Same style for same action type across all screens? |
| Typography | Same scale and weights used consistently? |
| Spacing | Consistent padding/margins across similar components? |
| Colors | Same color roles applied consistently? |
| Icons | Same style (outline/filled/duotone) throughout? |
| Language | Same terminology for same concepts? |
| Interactions | Same gestures/clicks for same actions? |

### External Consistency (Platform Conventions)

| Platform | Key Conventions |
|---|---|
| Web | Logo top-left, nav top/left, primary CTA right, links underlined or colored |
| iOS | Back in top-left, tabs at bottom, swipe to go back, system fonts |
| Android | Material Design patterns, FAB, bottom nav, system back button |

## Quick Review Checklist

Use this for rapid design reviews. Rate each: Good / Needs Work / Critical.

```
[ ] Clear visual hierarchy - primary action obvious
[ ] Consistent component usage - buttons, inputs, cards
[ ] Adequate contrast - text readable, elements distinguishable
[ ] Meaningful whitespace - groups clear, not cramped
[ ] Error states defined - what happens when things go wrong
[ ] Empty states defined - what shows when there is no data
[ ] Loading states defined - what shows during async operations
[ ] Touch targets adequate - minimum 44x44px (mobile)
[ ] Text is readable - minimum 16px body, proper line height
[ ] Navigation is clear - user knows where they are, where they can go
[ ] Feedback is present - actions have visible responses
[ ] Content is scannable - headings, bullets, short paragraphs
```
