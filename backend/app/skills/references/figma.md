# Figma

Figma best practices, API integration, plugin guidance, and design-to-dev handoff.

## Table of Contents

- Figma File Organization
- Auto Layout Best Practices
- Component and Variant Naming
- Figma REST API
- Recommended Plugins
- Design-to-Dev Handoff

## Figma File Organization

### File Structure

```
Project File
  |-- Cover Page (thumbnail, version, status)
  |-- Design System
  |     |-- Colors
  |     |-- Typography
  |     |-- Icons
  |     |-- Components
  |-- Wireframes
  |     |-- Flow A
  |     |-- Flow B
  |-- Designs
  |     |-- Desktop
  |     |-- Tablet
  |     |-- Mobile
  |-- Prototypes
  |-- Archive (old versions)
```

### Page Naming Convention

```
[Status Emoji] Page Name
Examples:
  Design System
  Wireframes
  Desktop - v2
  Mobile - v2
  Archive
```

### Frame Naming

```
[Screen Name] / [State] / [Variant]
Examples:
  Dashboard / Default
  Dashboard / Loading
  Dashboard / Empty
  Login / Default
  Login / Error
  Login / Mobile
```

## Auto Layout Best Practices

### When to Use Auto Layout

- **Always** for: Buttons, cards, form fields, navigation bars, list items
- **Usually** for: Page sections, content blocks, modals
- **Optional** for: Hero sections with absolute-positioned elements, complex illustrations

### Key Settings

| Property | Recommendation |
|---|---|
| Direction | Vertical for page sections, Horizontal for inline elements |
| Spacing | Use consistent values from spacing scale (8, 12, 16, 24, 32) |
| Padding | Use consistent values, set independently per side when needed |
| Alignment | Match intended CSS behavior (stretch for responsive, hug for intrinsic) |
| Sizing | Fixed for icons/avatars, Fill for responsive containers, Hug for text |

### Common Patterns

**Responsive container:**
```
Frame (Auto Layout Vertical)
  - Width: Fill container
  - Min/Max width: Set for responsive bounds
  - Padding: 24px
  - Gap: 16px
  - Children: Fill container width
```

**Inline button group:**
```
Frame (Auto Layout Horizontal)
  - Width: Hug contents
  - Gap: 8px
  - Alignment: Center vertical
  - Children: Hug contents
```

**Card component:**
```
Frame (Auto Layout Vertical)
  - Width: Fill or Fixed
  - Padding: 16px
  - Gap: 12px
  - Fill: White
  - Stroke: 1px neutral-200
  - Corner radius: 8px
  - Children:
    - Image (Fill width, Fixed height)
    - Title (Fill width, Hug height)
    - Description (Fill width, Hug height)
    - Button group (Auto Layout Horizontal)
```

## Component and Variant Naming

### Component Naming Convention

```
Category / Component Name
Examples:
  Button / Primary
  Button / Secondary
  Button / Ghost
  Input / Text Field
  Input / Select
  Input / Checkbox
  Card / Default
  Card / Compact
  Navigation / Top Bar
  Navigation / Sidebar
  Feedback / Toast
  Feedback / Modal
```

### Variant Properties

Name variant properties clearly for the properties panel:

| Property | Values | Example |
|---|---|---|
| Size | sm, md, lg | Button size options |
| State | default, hover, active, focus, disabled | Interactive states |
| Type/Variant | primary, secondary, ghost, danger | Visual variants |
| Has Icon | true, false | Optional icon presence |
| Orientation | horizontal, vertical | Layout direction |

### Boolean Properties

Use for show/hide toggles:
```
Show Icon = true/false
Show Badge = true/false
Show Helper Text = true/false
Has Error = true/false
Is Loading = true/false
```

## Figma REST API

### Authentication

Set the `FIGMA_ACCESS_TOKEN` environment variable. Generate a personal access token from Figma Settings > Account > Personal Access Tokens.

### Key Endpoints

| Endpoint | Method | Purpose |
|---|---|---|
| `/v1/files/:file_key` | GET | Get file metadata, pages, components |
| `/v1/files/:file_key/nodes?ids=:ids` | GET | Get specific nodes by ID |
| `/v1/files/:file_key/images` | GET | Export nodes as images |
| `/v1/files/:file_key/styles` | GET | Get published styles |
| `/v1/files/:file_key/components` | GET | Get published components |
| `/v1/files/:file_key/component_sets` | GET | Get component sets (variant groups) |

### File Key Extraction

From a Figma URL: `https://www.figma.com/file/ABC123/File-Name`
The file key is: `ABC123`

### Common API Tasks

**Get file structure:**
```
GET /v1/files/:file_key?depth=1
Returns: pages and top-level frames
```

**Extract colors from styles:**
```
GET /v1/files/:file_key/styles
Returns: published color, text, effect, and grid styles
```

**Export a frame as PNG:**
```
GET /v1/images/:file_key?ids=:node_id&format=png&scale=2
Returns: URL to download the rendered image
```

**Get component details:**
```
GET /v1/files/:file_key/components
Returns: all published components with metadata
```

### Web App Figma Integration

The app provides a built-in Figma panel — **do not suggest CLI commands or scripts.** Guide users to the app's UI instead:

**Setup:**
- Users add their Figma Personal Access Token in the Settings modal (gear icon in the header).
- The token is encrypted and stored securely per user.

**Figma Panel (right sidebar):**
- Open via the "Figma" tab on the right edge of the chat page.
- Paste a full Figma URL (e.g., `https://www.figma.com/design/ABC123/My-File`) or just the file key — the app extracts the key automatically.
- If the URL contains a `node-id` parameter, the app highlights that specific node for quick export.

**Available actions in the panel:**
| Tab | What it shows |
|---|---|
| Info | File name, last modified, version, page count |
| Pages | All pages with export buttons (PNG/SVG) |
| Components | Published library components with export buttons |
| Tokens | Extracted design tokens — colors (with swatches) and typography styles |

**Export to Chat:**
- Click "Export" on any page or component in the panel.
- The exported image is stored in the app and can be attached to chat messages.
- Once attached, the AI can visually analyze the design using vision capabilities.

**Other ways to share designs:**
- Paperclip button in chat input — upload screenshots or mockups.
- Drag-and-drop images onto the chat area.
- Paste images from clipboard (Ctrl+V / Cmd+V).

## Recommended Plugins

| Plugin | Purpose | When to Use |
|---|---|---|
| **Stark** | Accessibility checker | During design review - contrast, vision simulation |
| **Content Reel** | Placeholder content | Populating designs with realistic data |
| **Iconify** | Icon library | Finding and inserting icons |
| **Unsplash** | Stock photos | Adding placeholder imagery |
| **A11y - Focus Order** | Focus order annotation | Documenting keyboard navigation for handoff |
| **Figma Tokens** | Design token management | Syncing tokens between Figma and code |
| **Autoflow** | Flow arrows | Creating user flow diagrams within Figma |

## Design-to-Dev Handoff

### Handoff Checklist

```
Design Completeness:
  [ ] All screens designed for all breakpoints (or behavior documented)
  [ ] All component states designed (default, hover, active, focus, disabled, error, loading, empty)
  [ ] Design tokens documented (colors, typography, spacing, shadows)
  [ ] Interactions annotated (what happens on click, hover, scroll)
  [ ] Animations specified (duration, easing, properties)
  [ ] Content finalized (not lorem ipsum)
  [ ] Edge cases addressed (long text, empty data, error states)

Figma Organization:
  [ ] Components use auto layout (translates to CSS flexbox/grid)
  [ ] Layers and frames named clearly
  [ ] Components use variants properly
  [ ] Consistent spacing values from token system
  [ ] Styles published for colors, typography, effects

Annotations:
  [ ] Spacing and dimensions annotated for non-obvious values
  [ ] Responsive behavior documented
  [ ] Interaction flows linked or annotated
  [ ] Accessibility requirements noted (focus order, ARIA roles)

Developer Communication:
  [ ] Walkthrough of key flows completed
  [ ] Design decisions and rationale documented
  [ ] Known constraints and trade-offs noted
  [ ] Acceptance criteria defined
```

### What Developers Need from Figma

| Need | Where to Find in Figma |
|---|---|
| Exact colors | Inspect panel > Fill/Stroke (use tokens, not raw hex) |
| Typography | Inspect panel > Text properties |
| Spacing | Measure between elements (use token values) |
| Border radius | Inspect panel > Corner radius |
| Shadows | Inspect panel > Effects |
| Layout behavior | Auto layout settings (maps to flexbox) |
| Responsive rules | Check frame constraints and auto layout resize behavior |
| Assets (icons, images) | Export from Figma (SVG for icons, PNG/WebP for images) |
