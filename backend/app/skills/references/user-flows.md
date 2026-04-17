# User Flows & Journey Maps

## Table of Contents

- User Flow Diagrams (Mermaid)
- Journey Map Templates
- Information Architecture
- Task Flow Patterns
- Sitemap Diagrams

## User Flow Diagrams (Mermaid)

### Basic User Flow

```mermaid
flowchart TD
    A[Entry Point] --> B{Decision}
    B -->|Option A| C[Screen A]
    B -->|Option B| D[Screen B]
    C --> E[Outcome]
    D --> E
```

### Authentication Flow Example

```mermaid
flowchart TD
    START[Landing Page] --> AUTH{Authenticated?}
    AUTH -->|Yes| DASH[Dashboard]
    AUTH -->|No| LOGIN[Login Screen]
    LOGIN --> CRED[Enter Credentials]
    CRED --> VALIDATE{Valid?}
    VALIDATE -->|Yes| MFA{MFA Enabled?}
    VALIDATE -->|No| ERR[Show Error]
    ERR --> CRED
    MFA -->|Yes| CODE[Enter MFA Code]
    MFA -->|No| DASH
    CODE --> VERIFY{Code Valid?}
    VERIFY -->|Yes| DASH
    VERIFY -->|No| CODE
    LOGIN --> FORGOT[Forgot Password]
    FORGOT --> RESET[Reset Email Sent]
    RESET --> LOGIN
    LOGIN --> SIGNUP[Sign Up]
    SIGNUP --> ONBOARD[Onboarding Flow]
    ONBOARD --> DASH
```

### E-Commerce Checkout Flow Example

```mermaid
flowchart TD
    CART[Shopping Cart] --> REVIEW[Review Items]
    REVIEW --> MODIFY{Modify Cart?}
    MODIFY -->|Update Qty| REVIEW
    MODIFY -->|Remove Item| REVIEW
    MODIFY -->|Proceed| SHIP[Shipping Info]
    SHIP --> ADDR{Saved Address?}
    ADDR -->|Yes| SELECT[Select Address]
    ADDR -->|No| NEW[Enter New Address]
    SELECT --> PAY[Payment]
    NEW --> PAY
    PAY --> METHOD{Payment Method}
    METHOD -->|Card| CARD[Enter Card]
    METHOD -->|Wallet| WALLET[Select Wallet]
    CARD --> CONFIRM[Order Summary]
    WALLET --> CONFIRM
    CONFIRM --> PROCESS{Payment OK?}
    PROCESS -->|Yes| SUCCESS[Confirmation]
    PROCESS -->|No| FAIL[Payment Error]
    FAIL --> PAY
```

### Mermaid Syntax Quick Reference

```
flowchart TD          - Top-down flow
flowchart LR          - Left-to-right flow
[Text]                - Rectangle (screen/page)
{Text}                - Diamond (decision)
([Text])              - Stadium (start/end)
[(Text)]              - Cylinder (database)
((Text))              - Circle (connector)
-->                   - Arrow
-->|label|            - Labeled arrow
:::className          - Apply CSS class
```

### State Diagram for UI Components

```mermaid
stateDiagram-v2
    [*] --> Default
    Default --> Hover: mouse enter
    Hover --> Default: mouse leave
    Hover --> Active: mouse down
    Active --> Hover: mouse up
    Default --> Focused: tab/focus
    Focused --> Default: blur
    Focused --> Active: enter/space
    Default --> Disabled: disable()
    Disabled --> Default: enable()
    Active --> Loading: submit
    Loading --> Success: resolve
    Loading --> Error: reject
    Error --> Default: dismiss
    Success --> Default: reset
```

## Journey Map Templates

### Journey Map Structure

```markdown
## Journey Map: [Persona Name] - [Goal/Task]

**Persona:** [Name, role, key characteristics]
**Scenario:** [What they are trying to accomplish]
**Duration:** [Time span of the journey]

| Stage | Awareness | Consideration | Decision | Onboarding | Usage | Advocacy |
|---|---|---|---|---|---|---|
| **Actions** | What user does | ... | ... | ... | ... | ... |
| **Touchpoints** | Where interaction happens | ... | ... | ... | ... | ... |
| **Thoughts** | What user thinks | ... | ... | ... | ... | ... |
| **Emotions** | +/- sentiment | ... | ... | ... | ... | ... |
| **Pain Points** | Frustrations | ... | ... | ... | ... | ... |
| **Opportunities** | Improvements | ... | ... | ... | ... | ... |
```

### Emotion Mapping Scale

Use a simple scale for journey map emotions:

```
++  Delighted / Exceeded expectations
+   Satisfied / Positive
0   Neutral / Indifferent
-   Frustrated / Confused
--  Angry / Abandoned task
```

## Information Architecture

### Card Sorting Results Template

```markdown
## Card Sort Results

**Method:** [Open / Closed / Hybrid]
**Participants:** [Number]
**Cards:** [Number of items sorted]

### Resulting Categories

1. **[Category Name]** (agreement: X%)
   - Item A
   - Item B
   - Item C

2. **[Category Name]** (agreement: X%)
   - Item D
   - Item E
```

### Navigation Structure Template

```mermaid
graph TD
    HOME[Home] --> CAT1[Category 1]
    HOME --> CAT2[Category 2]
    HOME --> CAT3[Category 3]
    CAT1 --> SUB1A[Subcategory 1A]
    CAT1 --> SUB1B[Subcategory 1B]
    CAT2 --> SUB2A[Subcategory 2A]
    CAT3 --> SUB3A[Subcategory 3A]
    CAT3 --> SUB3B[Subcategory 3B]
    CAT3 --> SUB3C[Subcategory 3C]
```

### IA Depth Guidelines

| Depth | Max Items Per Level | Best For |
|---|---|---|
| 2 levels | 5-7 top, 5-10 sub | Simple apps, marketing sites |
| 3 levels | 5-7 top, 5-10 sub, 5-10 leaf | Medium apps, e-commerce |
| 4+ levels | Avoid if possible | Enterprise apps (use search/filters instead) |

## Task Flow Patterns

### Linear Task Flow

```
Step 1 -> Step 2 -> Step 3 -> Complete
```

Use for: Onboarding wizards, checkout, guided setup.

### Branching Task Flow

```
Start -> Decision Point
  |-> Path A -> Step A1 -> Step A2 -> Merge
  |-> Path B -> Step B1 -> Merge
Merge -> Complete
```

Use for: Conditional forms, role-based flows, A/B experiences.

### Hub-and-Spoke

```
Hub (Dashboard)
  |-> Task A -> return to Hub
  |-> Task B -> return to Hub
  |-> Task C -> return to Hub
```

Use for: Dashboards, settings pages, admin panels.

### Recursive/Loop

```
List -> Detail -> Edit -> Save -> List
          |-> Delete -> Confirm -> List
```

Use for: CRUD operations, content management.

## Sitemap Diagrams

### Sitemap Template (Mermaid)

```mermaid
graph TD
    HP[Home Page]
    HP --> ABOUT[About]
    HP --> PRODUCTS[Products]
    HP --> BLOG[Blog]
    HP --> CONTACT[Contact]
    HP --> ACCOUNT[Account]

    PRODUCTS --> PLIST[Product List]
    PRODUCTS --> PDETAIL[Product Detail]
    PDETAIL --> CART[Cart]
    CART --> CHECKOUT[Checkout]
    CHECKOUT --> CONFIRM[Confirmation]

    BLOG --> BLIST[Blog List]
    BLOG --> BPOST[Blog Post]

    ACCOUNT --> LOGIN[Login]
    ACCOUNT --> REGISTER[Register]
    ACCOUNT --> PROFILE[Profile]
    ACCOUNT --> ORDERS[Order History]
    ORDERS --> ODETAIL[Order Detail]
```
