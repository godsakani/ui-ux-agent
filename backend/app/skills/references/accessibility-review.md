# Accessibility Review

Audit process, testing methodology, and report format for accessibility reviews.

## Table of Contents

- Audit Workflow
- Testing by Disability Category
- Manual Testing Procedures
- Automated Testing Tools
- Accessibility Review Report Template
- Remediation Prioritization

## Audit Workflow

```
1. Define scope
   - Which screens/flows to audit
   - Target conformance level (AA default)
   - Supported assistive technologies
   |
2. Automated scan
   - Run automated tools on all in-scope pages
   - Catalog automated findings
   |
3. Manual testing
   - Keyboard navigation walkthrough
   - Screen reader testing
   - Zoom/magnification testing
   - Color/contrast verification
   - Motion and animation check
   |
4. Document findings
   - Log each issue with WCAG criterion
   - Assign severity
   - Capture location and reproduction steps
   |
5. Write report
   - Executive summary
   - Detailed findings
   - Remediation recommendations
   |
6. Present to stakeholders
   - Discuss findings and priorities
   - Agree on remediation timeline
   |
7. Verify remediations
   - Re-test fixed issues
   - Confirm resolution
```

## Testing by Disability Category

### Visual Disabilities

| Test | Method | What to Check |
|---|---|---|
| Blindness | Screen reader | All content read aloud, logical order, interactive elements operable |
| Low vision | 200% zoom | Content reflows, no horizontal scroll, text readable |
| Color blindness | Desaturate to grayscale | Information not lost, states distinguishable without color |
| Low contrast sensitivity | Contrast checker | All text and UI meet minimum ratios |

### Motor Disabilities

| Test | Method | What to Check |
|---|---|---|
| Keyboard only | Tab through all content | All interactive elements reachable, focus visible, no traps |
| Limited dexterity | Touch target sizing | All targets >= 44x44px, adequate spacing between targets |
| Voice control | Voice navigation | Labels match visible text, all controls addressable |

### Cognitive Disabilities

| Test | Method | What to Check |
|---|---|---|
| Reading difficulty | Readability review | Plain language, short sentences, clear headings |
| Memory limitations | Task flow review | No reliance on recall, persistent navigation, clear progress |
| Attention deficit | Distraction audit | No auto-play, minimal animations, clear focus |
| Learning disability | Consistency check | Predictable patterns, consistent terminology, helpful error messages |

### Auditory Disabilities

| Test | Method | What to Check |
|---|---|---|
| Deafness | Audio content review | Captions for video, transcripts for audio, visual alternatives for sound alerts |

## Manual Testing Procedures

### Keyboard Navigation Test

```
1. Start at the top of the page
2. Press Tab repeatedly through all interactive elements:
   [ ] Every link, button, input, select is reachable
   [ ] Focus indicator is visible on each element
   [ ] Focus order matches visual order
   [ ] No focus traps (can always Tab away)
   [ ] Skip-to-content link works

3. Test specific interactions:
   [ ] Enter/Space activates buttons and links
   [ ] Arrow keys navigate within menus, tabs, radio groups
   [ ] Escape closes modals, dropdowns, popovers
   [ ] Tab moves between form fields logically

4. Test complex components:
   [ ] Modal: focus trapped inside, Escape closes, focus returns on close
   [ ] Dropdown: arrow keys navigate, Enter selects, Escape closes
   [ ] Tabs: arrow keys switch tabs, Tab moves to panel content
   [ ] Accordion: Enter/Space toggles, focus moves logically
```

### Screen Reader Test

```
Test with at least one screen reader:
  - Windows: NVDA (free) or JAWS
  - macOS: VoiceOver (built-in)
  - Mobile: TalkBack (Android) or VoiceOver (iOS)

Check:
  [ ] Page title announced on load
  [ ] Headings provide document structure (H1 > H2 > H3)
  [ ] Images announced with alt text
  [ ] Form inputs announced with labels
  [ ] Buttons and links announce their purpose
  [ ] Error messages announced when they appear
  [ ] Dynamic content changes announced (live regions)
  [ ] Tables have proper headers
  [ ] Lists are marked up as lists
```

### Zoom and Magnification Test

```
Test at these zoom levels in the browser:
  [ ] 200% - All content readable, no horizontal scroll at 320px equivalent
  [ ] 400% - Content still accessible (AAA target)
  [ ] Text-only zoom - Layout does not break when only text is enlarged

Check:
  [ ] No content clipped or hidden
  [ ] No overlapping text
  [ ] Interactive elements still usable
  [ ] Images scale appropriately
```

### Color and Contrast Test

```
  [ ] Test all text against backgrounds with contrast checker
  [ ] Test UI components (icons, borders, focus rings) for 3:1 ratio
  [ ] View design in grayscale - can you distinguish all states?
  [ ] Check link text is distinguishable from surrounding text (not just by color)
  [ ] Verify error/success/warning states have non-color indicators
```

## Automated Testing Tools

### Recommended Tools

| Tool | Type | Coverage |
|---|---|---|
| axe DevTools | Browser extension | ~30% of WCAG issues |
| Lighthouse | Built into Chrome | Basic accessibility score |
| WAVE | Browser extension | Visual overlay of issues |
| Color Contrast Analyzer | Desktop app | Precise contrast measurement |
| Stark | Figma plugin | Design-stage checks |

**Important:** Automated tools catch only ~30% of accessibility issues. Manual testing is always required.

## Accessibility Review Report Template

```markdown
# Accessibility Audit Report

**Product:** [Name]
**Version/Date:** [Version or date of design reviewed]
**Scope:** [Screens and flows audited]
**Standard:** WCAG 2.1 Level [AA/AAA]
**Auditor:** [Name]
**Date:** [Audit date]

## Executive Summary

**Overall conformance:** [Pass with issues / Partial / Fail]
**Issues found:** [Total count]
- Critical (P0): [count]
- Major (P1): [count]
- Minor (P2): [count]
- Advisory (P3): [count]

[2-3 sentence summary of key findings and recommended actions]

## Findings

### Issue 1: [Title]

- **WCAG Criterion:** [Number and name, e.g., 1.4.3 Contrast (Minimum)]
- **Level:** [A/AA/AAA]
- **Priority:** [P0/P1/P2/P3]
- **Location:** [Screen, component, or URL]
- **Description:** [What the issue is]
- **Impact:** [Which users are affected and how]
- **Reproduction:** [Steps to reproduce]
- **Recommendation:** [How to fix]
- **Reference:** [Link to WCAG understanding doc if helpful]

### Issue 2: ...

## Summary Table

| # | Issue | WCAG | Level | Priority | Location |
|---|---|---|---|---|---|
| 1 | [Title] | 1.4.3 | AA | P0 | [Location] |
| 2 | [Title] | 2.1.1 | A | P1 | [Location] |

## Passes

[List WCAG criteria that passed - confirms what was tested]

## Methodology

- Tools used: [List]
- Assistive tech tested: [List]
- Browsers tested: [List]
- Manual tests performed: [List]
```

## Remediation Prioritization

| Priority | Label | Timeline | Criteria |
|---|---|---|---|
| **P0** | Critical | Immediate | Blocks access entirely, legal risk, WCAG Level A failure |
| **P1** | Major | Within 2 weeks | Significant barrier, WCAG AA failure on core flows |
| **P2** | Minor | Within 1 month | Partial barrier, WCAG AA failure on secondary flows |
| **P3** | Advisory | Backlog | Enhancement, AAA recommendation, best practice |

### Prioritization Factors

- **User impact:** How many users affected? How severely?
- **Legal risk:** Does it violate Level A or AA on critical paths?
- **Frequency:** Is the affected element on every page or a single screen?
- **Fix complexity:** Quick CSS change vs. architectural change?
- **Dependency:** Does fixing one issue enable fixing others?
