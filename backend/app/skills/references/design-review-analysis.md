# Design Review Analysis

Structured framework for performing deep design analysis with scoring, reporting, and prioritized recommendations.

## Table of Contents

- Analysis Methodology
- UI Pattern Analysis
- UX Analysis
- Severity Rating System
- Findings Report Template
- Before/After Comparison
- Prioritization Matrix

## Analysis Methodology

Perform analysis in this order:

1. **First impression scan** (5 seconds) - Note initial reactions, visual hierarchy, clarity
2. **Task-based walkthrough** - Walk through 3-5 core user tasks mentally
3. **Systematic element review** - Audit navigation, forms, feedback, content, layout
4. **Cross-screen consistency check** - Compare patterns across screens
5. **Edge case review** - Empty states, error states, loading, overflow, long text

## UI Pattern Analysis

### Navigation Analysis

| Criteria | Evaluate |
|---|---|
| Pattern type | Top bar / sidebar / bottom tabs / hamburger - appropriate for content? |
| Discoverability | Can users find all primary sections within 2 clicks? |
| Current location | Is the active page/section clearly indicated? |
| Breadcrumbs | Present for deep hierarchies (3+ levels)? |
| Search | Available and prominent for large content sets? |
| Mobile adaptation | How does navigation transform on small screens? |

### Layout Analysis

| Criteria | Evaluate |
|---|---|
| Grid consistency | Are elements aligned to a visible grid system? |
| Content density | Appropriate whitespace-to-content ratio? |
| Responsive behavior | Graceful degradation across breakpoints? |
| Scroll depth | Critical content above the fold? |
| Content grouping | Related items visually grouped, unrelated separated? |

### Interaction Pattern Analysis

| Criteria | Evaluate |
|---|---|
| Affordance | Do interactive elements look interactive? |
| Feedback | Visible response to every user action? |
| Predictability | Do similar interactions behave consistently? |
| Reversibility | Can users undo or go back from any action? |
| Progressive disclosure | Complex options revealed only when needed? |

### Visual Design Analysis

| Criteria | Evaluate |
|---|---|
| Color usage | Semantic and consistent? Contrast sufficient? |
| Typography | Hierarchy clear? Readable at all sizes? |
| Iconography | Consistent style? Universally understood? Labels present? |
| Imagery | Purposeful? Consistent style/quality? |
| Whitespace | Functional (grouping/hierarchy) not just decorative? |

## UX Analysis

### Cognitive Load Assessment

| Factor | Low Load (Good) | High Load (Bad) |
|---|---|---|
| Choices | 3-5 options per decision | 10+ options, no grouping |
| Information | Scannable, chunked | Wall of text, no hierarchy |
| Memory | Recognition-based UI | Recall-dependent (codes, IDs) |
| Steps | 3-5 steps to complete task | 8+ steps, unclear progress |
| Language | Plain, familiar terms | Jargon, abbreviations, ambiguity |

### Learnability Assessment

- Time to first successful task completion
- Discoverability of features without instruction
- Consistency with established platform patterns
- Quality of onboarding or first-run experience
- Availability of contextual help

### Efficiency Assessment

- Steps required for frequent tasks (fewer is better)
- Availability of shortcuts for power users
- Batch operation support for repetitive tasks
- Smart defaults reducing input effort
- Autosave and state preservation

### Error Handling Assessment

- Prevention mechanisms (constraints, confirmations, smart defaults)
- Error message clarity (what happened, why, how to fix)
- Input preservation (user data not lost on error)
- Recovery paths (clear next steps from error state)
- Graceful degradation (partial functionality when errors occur)

## Severity Rating System

| Severity | Label | Definition | Example |
|---|---|---|---|
| S0 | **Critical** | Blocks task completion, causes data loss, or is inaccessible | Form submits without validation, no error states |
| S1 | **Major** | Significantly impairs usability, workaround exists | Confusing navigation, inconsistent button behavior |
| S2 | **Minor** | Causes minor friction, does not block task | Misaligned elements, suboptimal whitespace |
| S3 | **Cosmetic** | Aesthetic issue, no usability impact | Inconsistent border radius, color shade mismatch |

## Findings Report Template

```markdown
# Design Analysis Report

**Design:** [Name/Version]
**Analyst:** [Name]
**Date:** [Date]
**Scope:** [Screens/flows analyzed]

## Executive Summary

[2-3 sentence overview: overall assessment, critical count, top recommendation]

## Findings

### Finding 1: [Short title]

- **Severity:** [S0/S1/S2/S3]
- **Category:** [Navigation / Layout / Interaction / Visual / Content / Accessibility]
- **Location:** [Screen/component where issue occurs]
- **Description:** [What the issue is]
- **Impact:** [How it affects users]
- **Recommendation:** [Specific fix]
- **Effort:** [Low / Medium / High]

### Finding 2: ...

## Summary Table

| # | Finding | Severity | Category | Effort |
|---|---|---|---|---|
| 1 | [Title] | S0 | [Cat] | Low |
| 2 | [Title] | S1 | [Cat] | Med |
| ... | ... | ... | ... | ... |

## Strengths

- [What the design does well - list 3-5 positives]

## Recommendations Priority

1. [Most critical fix first]
2. [Second priority]
3. [Third priority]
```

## Before/After Comparison

When proposing changes, use this format:

```markdown
### Change: [Title]

**Current (Before):**
[Description or wireframe of current state]

**Proposed (After):**
[Description or wireframe of proposed state]

**Rationale:**
- [Why this change improves the design]
- [What user problem it solves]
- [What design principle it addresses]

**Impact:**
- Affected screens: [list]
- Affected components: [list]
- Estimated effort: [Low/Medium/High]
```

## Prioritization Matrix

Plot findings on an Impact vs Effort matrix:

```
High Impact
    |
    |  Quick Wins       Major Projects
    |  (Do First)       (Plan Carefully)
    |
    |----------------------------------
    |
    |  Fill-Ins         Avoid / Defer
    |  (Do If Time)     (Low Priority)
    |
    +-------------------> High Effort
Low Impact
```

### Decision Guide

| Impact | Effort | Action |
|---|---|---|
| High | Low | Do immediately (quick win) |
| High | High | Plan and schedule (strategic) |
| Low | Low | Do when convenient (fill-in) |
| Low | High | Defer or skip (not worth it) |
