# Competitive Analysis

Framework for analyzing competitor UIs and identifying design patterns and opportunities.

## Table of Contents

- Analysis Framework
- Competitor Identification
- UI Audit Dimensions
- Comparison Matrix
- Pattern Identification
- Findings Report Template

## Analysis Framework

### Analysis Process

```
1. Identify competitors (direct + indirect + aspirational)
2. Define audit dimensions (what to evaluate)
3. Audit each competitor systematically
4. Build comparison matrix
5. Identify patterns and trends
6. Extract opportunities and recommendations
```

### Competitor Categories

| Category | Definition | Example |
|---|---|---|
| **Direct** | Same product, same market | Slack vs Teams |
| **Indirect** | Different product, overlapping needs | Notion vs Google Docs |
| **Aspirational** | Best-in-class UX in any domain | Stripe, Linear, Figma |

Select 3-5 competitors: 2-3 direct, 1 indirect, 1 aspirational.

## Competitor Identification

### Competitor Profile Template

```markdown
### Competitor: [Name]

**Category:** [Direct / Indirect / Aspirational]
**URL:** [URL]
**Target users:** [Who they serve]
**Core value prop:** [What they promise]
**Pricing tier analyzed:** [Free / Pro / Enterprise]
**Platform:** [Web / iOS / Android / Desktop]
**Maturity:** [Startup / Growth / Established]
```

## UI Audit Dimensions

### Visual Design

| Criteria | What to Evaluate |
|---|---|
| Color palette | Primary, secondary, accent colors. Semantic usage. Dark/light mode. |
| Typography | Typefaces, scale, hierarchy levels. Readability. |
| Iconography | Style (outline/filled/duotone), consistency, custom vs library. |
| Imagery | Photography style, illustrations, use of whitespace. |
| Density | Information density. Whitespace ratio. Breathing room. |
| Polish | Attention to detail. Micro-interactions. Transitions. |

### Navigation and Information Architecture

| Criteria | What to Evaluate |
|---|---|
| Primary navigation | Type (top/side/bottom), item count, organization. |
| Secondary navigation | Tabs, breadcrumbs, contextual nav. |
| Search | Presence, prominence, functionality (filters, suggestions). |
| IA depth | How many clicks to reach deep content. |
| Wayfinding | Current location indicators, breadcrumbs. |
| Mobile navigation | Hamburger, bottom tabs, gestures. |

### Interaction Patterns

| Criteria | What to Evaluate |
|---|---|
| Onboarding | First-run experience. Time to first value. |
| Forms | Input types, validation, progressive disclosure. |
| Feedback | Loading states, success/error messages, toasts. |
| Empty states | What shows when there is no data. Calls to action. |
| Error handling | Error message quality, recovery paths. |
| Shortcuts | Keyboard shortcuts, bulk actions, quick actions. |

### Content and Communication

| Criteria | What to Evaluate |
|---|---|
| Tone of voice | Formal/casual, friendly/professional. |
| Microcopy | Button labels, tooltips, helper text quality. |
| Onboarding copy | Clarity of instructions, jargon level. |
| Error messages | Helpful vs generic. Actionable vs vague. |
| Empty states | Encouraging vs sterile. Guidance quality. |

## Comparison Matrix

### Matrix Template

```markdown
| Dimension | Our Product | Competitor A | Competitor B | Competitor C |
|---|---|---|---|---|
| **Visual Design** | | | | |
| Color system | [Rating/Notes] | [Rating/Notes] | [Rating/Notes] | [Rating/Notes] |
| Typography | [Rating/Notes] | [Rating/Notes] | [Rating/Notes] | [Rating/Notes] |
| Iconography | [Rating/Notes] | [Rating/Notes] | [Rating/Notes] | [Rating/Notes] |
| **Navigation** | | | | |
| Primary nav type | [Type] | [Type] | [Type] | [Type] |
| Search capability | [Rating/Notes] | [Rating/Notes] | [Rating/Notes] | [Rating/Notes] |
| Mobile nav | [Type] | [Type] | [Type] | [Type] |
| **Interactions** | | | | |
| Onboarding | [Rating/Notes] | [Rating/Notes] | [Rating/Notes] | [Rating/Notes] |
| Form design | [Rating/Notes] | [Rating/Notes] | [Rating/Notes] | [Rating/Notes] |
| Error handling | [Rating/Notes] | [Rating/Notes] | [Rating/Notes] | [Rating/Notes] |
| **Content** | | | | |
| Tone | [Descriptor] | [Descriptor] | [Descriptor] | [Descriptor] |
| Microcopy quality | [Rating/Notes] | [Rating/Notes] | [Rating/Notes] | [Rating/Notes] |
```

### Rating Scale

| Rating | Meaning |
|---|---|
| -- | Significantly below standard |
| - | Below standard |
| 0 | Meets standard |
| + | Above standard |
| ++ | Best in class |

## Pattern Identification

### Pattern Extraction Template

After auditing competitors, extract common patterns:

```markdown
### Pattern: [Name]

**Observed in:** [List competitors using this pattern]
**Frequency:** [All / Most / Some / One]

**Description:** [What the pattern is]

**Variations:**
- [Competitor A]: [How they implement it]
- [Competitor B]: [How they implement it]

**Effectiveness:** [Why it works or does not]

**Applicability:** [Should we adopt this? Why/why not?]
```

### Common Patterns to Watch For

- **Navigation patterns:** How competitors structure primary/secondary navigation
- **Onboarding patterns:** Wizard vs progressive vs video vs tooltip tours
- **Dashboard patterns:** Metric cards, charts, activity feeds, task lists
- **Table patterns:** Sorting, filtering, pagination, bulk actions, inline editing
- **Form patterns:** Single page vs multi-step, validation timing, smart defaults
- **Settings patterns:** Grouped settings, search in settings, toggles vs forms
- **Empty state patterns:** Illustration + CTA, sample data, quick-start guides
- **Pricing page patterns:** Comparison tables, toggle monthly/annual, highlight recommended

## Findings Report Template

```markdown
# Competitive Analysis Report

**Date:** [Date]
**Analyst:** [Name]
**Competitors analyzed:** [List]
**Focus areas:** [What was specifically evaluated]

## Executive Summary

[3-5 sentences: key findings, biggest opportunities, recommended actions]

## Competitor Profiles

[Brief profile of each competitor - see Competitor Profile Template]

## Key Findings

### Finding 1: [Title]

**Observation:** [What was found across competitors]
**Evidence:** [Specific examples from competitor UIs]
**Opportunity:** [How this informs our design]

### Finding 2: ...

## Comparison Matrix

[Filled comparison matrix - see Matrix Template]

## Patterns Identified

[Top 3-5 patterns extracted - see Pattern Extraction Template]

## Recommendations

### Adopt

1. [Pattern/approach to adopt from competitors, with rationale]

### Differentiate

1. [Area where we should intentionally differ, with rationale]

### Investigate

1. [Pattern that needs user research before deciding]

## Appendix

[Screenshots, detailed notes, raw audit data]
```
