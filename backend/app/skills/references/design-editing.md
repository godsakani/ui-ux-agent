# Design Editing

Workflow and guidance for reviewing, modifying, and fixing existing designs through iterative human approval.

## Table of Contents

- Editing Workflow
- Design Audit Process
- Issue Identification and Cataloging
- Fix Proposal Format
- Modification Categories
- Change Impact Assessment
- Before/After Documentation
- Incremental vs Redesign Decision

## Editing Workflow

Follow this sequence when editing existing designs. Never skip the audit or approval steps.

```
1. Audit existing design
   |
2. Catalog all issues found
   |
3. Prioritize issues (severity + effort)
   |
4. Present findings to user for review
   |
5. User selects which issues to fix
   |
6. Propose specific fixes (one at a time or grouped)
   |
7. User approves / requests changes / rejects each fix
   |
8. Apply approved fixes
   |
9. Verify fixes against original issue list
   |
10. Present final state for sign-off
```

**Critical rules:**
- Never apply changes without presenting them first
- Always show what will change and why
- Preserve the user's original design intent
- Document every change made

## Design Audit Process

### Step 1: Full Visual Scan

Review every screen systematically:

```
For each screen:
  [ ] Identify the primary purpose
  [ ] Check visual hierarchy (heading, content, actions)
  [ ] Check component consistency (buttons, inputs, cards)
  [ ] Check spacing and alignment
  [ ] Check color usage and contrast
  [ ] Check typography usage
  [ ] Check responsive behavior
  [ ] Check interactive states (hover, active, disabled)
  [ ] Check edge cases (empty, loading, error, overflow)
```

### Step 2: Cross-Screen Consistency

```
Across all screens:
  [ ] Same components used for same purposes
  [ ] Consistent spacing system
  [ ] Consistent color roles
  [ ] Consistent typography scale
  [ ] Consistent navigation patterns
  [ ] Consistent interaction patterns
  [ ] Consistent terminology
```

### Step 3: Flow Validation

```
For each user flow:
  [ ] Can the task be completed without confusion?
  [ ] Are there dead ends or missing states?
  [ ] Is progress clear throughout?
  [ ] Can the user go back or undo?
  [ ] Are error paths handled?
```

## Issue Identification and Cataloging

### Issue Log Format

```markdown
| ID | Screen | Element | Issue | Category | Severity | Notes |
|---|---|---|---|---|---|---|
| 001 | Dashboard | Metric cards | Inconsistent padding (16px vs 24px) | Consistency | S2 | Cards in row 1 differ from row 2 |
| 002 | Login | Error message | No error state for invalid email | Missing State | S0 | Form submits without validation |
| 003 | Settings | Toggle labels | Labels truncate on mobile | Responsive | S1 | Text overflow not handled |
```

### Issue Categories

- **Consistency** - Inconsistent use of components, spacing, colors, or patterns
- **Missing State** - Absent error, empty, loading, or edge-case states
- **Hierarchy** - Unclear visual priority, competing focal points
- **Spacing** - Misaligned elements, inconsistent padding/margins
- **Accessibility** - Contrast failures, missing labels, small touch targets
- **Responsive** - Broken layouts, overflow, missing mobile adaptations
- **Interaction** - Missing feedback, unclear affordances, broken flows
- **Content** - Unclear labels, jargon, inconsistent terminology
- **Visual** - Color misuse, inconsistent icon style, poor imagery

## Fix Proposal Format

Present each proposed fix in this structure:

```markdown
### Fix #[ID]: [Short title]

**Issue:** [What is wrong and where]
**Severity:** [S0/S1/S2/S3]

**Current state:**
[Description or wireframe of current design]

**Proposed fix:**
[Description or wireframe of proposed change]

**Rationale:**
[Why this fix is appropriate - reference design principle]

**Ripple effects:**
[Other screens or components affected by this change]

**Status:** [ ] Pending approval
```

### Batch Fix Proposals

Group related fixes when they share a common root cause:

```markdown
### Fix Batch: [Theme - e.g., "Spacing Consistency"]

**Root cause:** [Common underlying issue]
**Affected locations:** [List of screens/components]

**Proposed changes:**
1. [Change A] - [Location]
2. [Change B] - [Location]
3. [Change C] - [Location]

**Rationale:** [Why fixing these together is efficient]

**Status:** [ ] Approve all  [ ] Approve individually  [ ] Reject
```

## Modification Categories

### Visual Fixes

- **Spacing:** Align to grid, normalize padding/margins, fix alignment
- **Color:** Fix contrast ratios, normalize semantic color usage, fix inconsistencies
- **Typography:** Normalize to type scale, fix weight/size inconsistencies, fix line heights
- **Border/Radius:** Normalize border radius, fix inconsistent borders
- **Shadow/Elevation:** Normalize elevation scale, fix inconsistent depths

### Interaction Fixes

- **Feedback:** Add missing hover/active/focus states
- **Affordance:** Make interactive elements look interactive
- **Flow:** Fix dead ends, add missing navigation, clarify CTAs
- **States:** Add missing loading, error, empty, disabled states

### Structural Fixes

- **Layout:** Fix grid alignment, responsive breakpoints, content overflow
- **Hierarchy:** Reorder content priority, adjust size/weight/color emphasis
- **Navigation:** Fix wayfinding, add breadcrumbs, clarify active states
- **Grouping:** Improve proximity grouping, add section separators

### Consistency Fixes

- **Component reuse:** Replace one-off elements with existing components
- **Token alignment:** Map ad-hoc values to design token system
- **Pattern normalization:** Ensure same interaction pattern for same action type
- **Terminology:** Normalize labels and copy across screens

## Change Impact Assessment

Before applying any fix, assess its ripple effects:

```markdown
### Impact Assessment: [Fix Title]

**Direct change:** [What specifically changes]
**Affected screens:** [List screens that use the changed element]
**Affected components:** [List components that inherit the change]
**Design token changes:** [Any token values being modified]
**Behavioral changes:** [Any interaction pattern changes]
**Risk level:** [Low = isolated change / Medium = 3-5 screens / High = system-wide]
```

### Risk Levels

| Risk | Scope | Review Needed |
|---|---|---|
| Low | Single screen, single component | Minimal - standard approval |
| Medium | 3-5 screens, shared component | Review affected screens before/after |
| High | System-wide, design token change | Full regression review of all screens |

## Before/After Documentation

After fixes are applied, document what changed:

```markdown
## Change Log

**Design:** [Name/Version]
**Date:** [Date]
**Changes Applied:** [Count]

### Change 1: [Title]
- **Screen:** [Location]
- **Before:** [Description]
- **After:** [Description]
- **Reason:** [Why]
- **Approved by:** [User confirmation reference]

### Change 2: ...
```

## Incremental vs Redesign Decision

### When to Patch (Incremental Fixes)

- Issues are isolated to specific components or screens
- The overall layout and structure are sound
- Fixes can be applied without breaking existing patterns
- User requests specific fixes rather than overall improvement
- Time/budget constraints favor targeted changes

### When to Recommend Redesign

- Systemic inconsistencies across most screens (>60% of screens affected)
- Fundamental layout or navigation problems
- Design system is absent or severely fragmented
- User feedback indicates widespread confusion
- Accumulation of patches would create more inconsistency

### How to Recommend Redesign

When redesign is warranted, present the case:

```markdown
### Redesign Recommendation

**Assessment:** Incremental fixes insufficient due to [reason].

**Systemic issues:**
1. [Issue spanning multiple screens]
2. [Fundamental structural problem]
3. [Inconsistency too widespread to patch]

**Recommended approach:**
1. Establish design system foundations (tokens, components)
2. Redesign core templates (3-5 key screens)
3. Apply system to remaining screens
4. Validate with user testing

**Estimated scope:** [Small / Medium / Large]

**User decision needed:** Proceed with patches (faster, less effective) or invest in redesign (slower, more effective)?
```
