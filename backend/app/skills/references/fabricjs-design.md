# Fabric.js Design Canvas Reference

This app renders visual designs using an interactive Fabric.js canvas. When you create or update any visual design, output a `fabricjs` code block containing JSON. The frontend renders it as an interactive, editable canvas — NOT as code text.

## JSON Format

Output a JSON object with an `objects` array and optional `background`:

```fabricjs
{"objects":[...],"background":"#ffffff"}
```

Each object in the array has a `type` and properties. Coordinates use absolute pixels with origin at top-left (0,0).

## Element Types Reference

### Rectangle (`rect`)

```json
{
  "type": "rect",
  "x": 0, "y": 0,
  "width": 200, "height": 60,
  "fill": "#2563eb",
  "stroke": "#1d4ed8",
  "strokeWidth": 1,
  "borderRadius": 8,
  "opacity": 1,
  "shadow": {"color": "rgba(0,0,0,0.1)", "blur": 8, "offsetX": 0, "offsetY": 2}
}
```

### Text (`text` or `textbox`)

```json
{
  "type": "text",
  "x": 20, "y": 15,
  "text": "Button Label",
  "fontSize": 16,
  "fontWeight": "600",
  "fontFamily": "Inter, system-ui, sans-serif",
  "color": "#ffffff",
  "textAlign": "center",
  "width": 160
}
```

Font weights: `"normal"` (400), `"500"`, `"600"`, `"bold"` (700).
Text align: `"left"`, `"center"`, `"right"`.

### Circle (`circle`)

```json
{
  "type": "circle",
  "x": 100, "y": 100,
  "radius": 24,
  "fill": "#e0e7ff",
  "stroke": "#6366f1",
  "strokeWidth": 2
}
```

### Line (`line`)

```json
{
  "type": "line",
  "x1": 0, "y1": 64,
  "x2": 1440, "y2": 64,
  "stroke": "#e2e8f0",
  "strokeWidth": 1
}
```

### Group (`group`)

Groups bundle related elements. Children are positioned relative to the group.

```json
{
  "type": "group",
  "x": 100, "y": 200,
  "children": [
    {"type": "rect", "x": 0, "y": 0, "width": 300, "height": 200, "fill": "#ffffff", "borderRadius": 12, "shadow": {"color": "rgba(0,0,0,0.08)", "blur": 12, "offsetX": 0, "offsetY": 4}},
    {"type": "text", "x": 20, "y": 20, "text": "Card Title", "fontSize": 18, "fontWeight": "600", "color": "#1e293b"},
    {"type": "text", "x": 20, "y": 48, "text": "Card description text here", "fontSize": 14, "color": "#64748b", "width": 260}
  ]
}
```

### Image Placeholder

Use a rect with light fill and a text label to represent images:

```json
[
  {"type": "rect", "x": 0, "y": 0, "width": 400, "height": 250, "fill": "#f1f5f9", "stroke": "#cbd5e1", "strokeWidth": 1, "borderRadius": 8},
  {"type": "text", "x": 200, "y": 125, "text": "Hero Image", "fontSize": 14, "color": "#94a3b8", "textAlign": "center", "width": 400}
]
```

## Design System Conventions

### Standard Canvas Sizes

| Device | Width | Height |
|--------|-------|--------|
| Desktop | 1440 | 900 |
| Laptop | 1280 | 800 |
| Tablet | 768 | 1024 |
| Mobile | 390 | 844 |

### Color Palette (use these or derive from them)

| Role | Color | Hex |
|------|-------|-----|
| Primary | Blue | `#2563eb` |
| Primary Dark | | `#1d4ed8` |
| Primary Light | | `#dbeafe` |
| Background | White | `#ffffff` |
| Surface | Gray 50 | `#f8fafc` |
| Border | Gray 200 | `#e2e8f0` |
| Text Primary | Gray 900 | `#1e293b` |
| Text Secondary | Gray 500 | `#64748b` |
| Text Muted | Gray 400 | `#94a3b8` |
| Success | Green | `#16a34a` |
| Error | Red | `#dc2626` |
| Warning | Amber | `#d97706` |
| Accent | Indigo | `#6366f1` |

### Typography Scale

| Role | Size | Weight | Color |
|------|------|--------|-------|
| Page title | 28-32px | 700 | `#1e293b` |
| Section heading | 20-24px | 600 | `#1e293b` |
| Card title | 16-18px | 600 | `#1e293b` |
| Body text | 14-16px | 400 | `#334155` |
| Caption / label | 12-13px | 500 | `#64748b` |
| Small / helper | 11-12px | 400 | `#94a3b8` |
| Button text | 14-16px | 500-600 | depends on button style |

### Spacing

Use multiples of 4px: 4, 8, 12, 16, 20, 24, 32, 40, 48, 64.

### Shadows

| Level | Shadow |
|-------|--------|
| Small (cards) | `{"color": "rgba(0,0,0,0.06)", "blur": 6, "offsetX": 0, "offsetY": 2}` |
| Medium (dropdowns) | `{"color": "rgba(0,0,0,0.1)", "blur": 12, "offsetX": 0, "offsetY": 4}` |
| Large (modals) | `{"color": "rgba(0,0,0,0.15)", "blur": 24, "offsetX": 0, "offsetY": 8}` |

### Border Radius

| Element | Radius |
|---------|--------|
| Buttons | 6-8px |
| Cards | 8-12px |
| Inputs | 6px |
| Modals | 12-16px |
| Avatars | 50% (use circle) |
| Chips/tags | 16-20px |

## Common UI Component Patterns

### Navigation Bar

```json
[
  {"type": "rect", "x": 0, "y": 0, "width": 1440, "height": 64, "fill": "#ffffff", "shadow": {"color": "rgba(0,0,0,0.06)", "blur": 6, "offsetX": 0, "offsetY": 2}},
  {"type": "text", "x": 32, "y": 20, "text": "AppName", "fontSize": 20, "fontWeight": "700", "color": "#2563eb"},
  {"type": "text", "x": 200, "y": 22, "text": "Dashboard", "fontSize": 14, "fontWeight": "500", "color": "#1e293b"},
  {"type": "text", "x": 300, "y": 22, "text": "Projects", "fontSize": 14, "fontWeight": "500", "color": "#64748b"},
  {"type": "text", "x": 400, "y": 22, "text": "Settings", "fontSize": 14, "fontWeight": "500", "color": "#64748b"},
  {"type": "circle", "x": 1370, "y": 12, "radius": 20, "fill": "#e0e7ff"},
  {"type": "text", "x": 1378, "y": 24, "text": "JD", "fontSize": 13, "fontWeight": "600", "color": "#4f46e5", "textAlign": "center", "width": 24}
]
```

### Primary Button

```json
[
  {"type": "rect", "x": 0, "y": 0, "width": 160, "height": 44, "fill": "#2563eb", "borderRadius": 8, "shadow": {"color": "rgba(37,99,235,0.3)", "blur": 8, "offsetX": 0, "offsetY": 2}},
  {"type": "text", "x": 0, "y": 12, "text": "Get Started", "fontSize": 15, "fontWeight": "600", "color": "#ffffff", "textAlign": "center", "width": 160}
]
```

### Text Input Field

```json
[
  {"type": "text", "x": 0, "y": 0, "text": "Email Address", "fontSize": 13, "fontWeight": "500", "color": "#374151"},
  {"type": "rect", "x": 0, "y": 24, "width": 360, "height": 44, "fill": "#ffffff", "stroke": "#d1d5db", "strokeWidth": 1, "borderRadius": 6},
  {"type": "text", "x": 14, "y": 36, "text": "you@example.com", "fontSize": 14, "color": "#9ca3af"}
]
```

### Card

```json
{
  "type": "group",
  "x": 0, "y": 0,
  "children": [
    {"type": "rect", "x": 0, "y": 0, "width": 360, "height": 280, "fill": "#ffffff", "borderRadius": 12, "stroke": "#e2e8f0", "strokeWidth": 1, "shadow": {"color": "rgba(0,0,0,0.06)", "blur": 8, "offsetX": 0, "offsetY": 2}},
    {"type": "rect", "x": 0, "y": 0, "width": 360, "height": 160, "fill": "#f1f5f9", "borderRadius": 12},
    {"type": "text", "x": 180, "y": 75, "text": "Image", "fontSize": 14, "color": "#94a3b8", "textAlign": "center", "width": 360},
    {"type": "text", "x": 20, "y": 176, "text": "Card Title", "fontSize": 17, "fontWeight": "600", "color": "#1e293b"},
    {"type": "text", "x": 20, "y": 200, "text": "A brief description of this card content goes here.", "fontSize": 14, "color": "#64748b", "width": 320},
    {"type": "rect", "x": 20, "y": 236, "width": 100, "height": 32, "fill": "#2563eb", "borderRadius": 6},
    {"type": "text", "x": 20, "y": 244, "text": "View More", "fontSize": 13, "fontWeight": "500", "color": "#ffffff", "textAlign": "center", "width": 100}
  ]
}
```

### Sidebar

```json
[
  {"type": "rect", "x": 0, "y": 0, "width": 260, "height": 900, "fill": "#f8fafc", "stroke": "#e2e8f0", "strokeWidth": 1},
  {"type": "text", "x": 24, "y": 24, "text": "Navigation", "fontSize": 12, "fontWeight": "600", "color": "#94a3b8"},
  {"type": "rect", "x": 12, "y": 48, "width": 236, "height": 40, "fill": "#e0e7ff", "borderRadius": 8},
  {"type": "text", "x": 44, "y": 58, "text": "Dashboard", "fontSize": 14, "fontWeight": "600", "color": "#4f46e5"},
  {"type": "text", "x": 44, "y": 100, "text": "Projects", "fontSize": 14, "fontWeight": "400", "color": "#64748b"},
  {"type": "text", "x": 44, "y": 136, "text": "Team", "fontSize": 14, "fontWeight": "400", "color": "#64748b"},
  {"type": "text", "x": 44, "y": 172, "text": "Analytics", "fontSize": 14, "fontWeight": "400", "color": "#64748b"},
  {"type": "text", "x": 44, "y": 208, "text": "Settings", "fontSize": 14, "fontWeight": "400", "color": "#64748b"}
]
```

## Complete Example: Login Page (Desktop)

```fabricjs
{"objects":[{"type":"rect","x":0,"y":0,"width":1440,"height":900,"fill":"#f8fafc"},{"type":"rect","x":0,"y":0,"width":660,"height":900,"fill":"#1e293b"},{"type":"text","x":80,"y":340,"text":"Welcome Back","fontSize":36,"fontWeight":"700","color":"#ffffff","width":500},{"type":"text","x":80,"y":390,"text":"Sign in to your account to continue managing your projects and team.","fontSize":16,"color":"#94a3b8","width":500,"lineHeight":1.6},{"type":"text","x":80,"y":800,"text":"AppName","fontSize":18,"fontWeight":"700","color":"#3b82f6"},{"type":"rect","x":810,"y":160,"width":420,"height":540,"fill":"#ffffff","borderRadius":16,"shadow":{"color":"rgba(0,0,0,0.08)","blur":24,"offsetX":0,"offsetY":8}},{"type":"text","x":850,"y":200,"text":"Sign In","fontSize":24,"fontWeight":"700","color":"#1e293b"},{"type":"text","x":850,"y":232,"text":"Enter your credentials to access your account","fontSize":14,"color":"#64748b","width":340},{"type":"text","x":850,"y":284,"text":"Email","fontSize":13,"fontWeight":"500","color":"#374151"},{"type":"rect","x":850,"y":306,"width":340,"height":44,"fill":"#ffffff","stroke":"#d1d5db","strokeWidth":1,"borderRadius":8},{"type":"text","x":864,"y":318,"text":"you@company.com","fontSize":14,"color":"#9ca3af"},{"type":"text","x":850,"y":370,"text":"Password","fontSize":13,"fontWeight":"500","color":"#374151"},{"type":"rect","x":850,"y":392,"width":340,"height":44,"fill":"#ffffff","stroke":"#d1d5db","strokeWidth":1,"borderRadius":8},{"type":"text","x":864,"y":404,"text":"Enter your password","fontSize":14,"color":"#9ca3af"},{"type":"text","x":1090,"y":448,"text":"Forgot password?","fontSize":13,"fontWeight":"500","color":"#2563eb","width":100,"textAlign":"right"},{"type":"rect","x":850,"y":484,"width":340,"height":46,"fill":"#2563eb","borderRadius":8,"shadow":{"color":"rgba(37,99,235,0.3)","blur":8,"offsetX":0,"offsetY":2}},{"type":"text","x":850,"y":496,"text":"Sign In","fontSize":15,"fontWeight":"600","color":"#ffffff","textAlign":"center","width":340},{"type":"line","x1":850,"y1":554,"x2":1190,"y2":554,"stroke":"#e2e8f0","strokeWidth":1},{"type":"text","x":850,"y":564,"text":"or continue with","fontSize":13,"color":"#94a3b8","textAlign":"center","width":340},{"type":"rect","x":850,"y":594,"width":160,"height":42,"fill":"#ffffff","stroke":"#d1d5db","strokeWidth":1,"borderRadius":8},{"type":"text","x":850,"y":606,"text":"Google","fontSize":14,"fontWeight":"500","color":"#374151","textAlign":"center","width":160},{"type":"rect","x":1030,"y":594,"width":160,"height":42,"fill":"#ffffff","stroke":"#d1d5db","strokeWidth":1,"borderRadius":8},{"type":"text","x":1030,"y":606,"text":"GitHub","fontSize":14,"fontWeight":"500","color":"#374151","textAlign":"center","width":160},{"type":"text","x":850,"y":660,"text":"Don't have an account? Sign up","fontSize":13,"color":"#64748b","textAlign":"center","width":340}],"background":"#f8fafc"}
```

## Complete Example: Dashboard Cards (Desktop)

```fabricjs
{"objects":[{"type":"rect","x":0,"y":0,"width":1440,"height":900,"fill":"#f1f5f9"},{"type":"rect","x":0,"y":0,"width":1440,"height":64,"fill":"#ffffff","shadow":{"color":"rgba(0,0,0,0.05)","blur":4,"offsetX":0,"offsetY":2}},{"type":"text","x":32,"y":18,"text":"Dashboard","fontSize":22,"fontWeight":"700","color":"#1e293b"},{"type":"text","x":32,"y":100,"text":"Overview","fontSize":20,"fontWeight":"600","color":"#1e293b"},{"type":"text","x":32,"y":128,"text":"Here is what is happening with your projects today.","fontSize":14,"color":"#64748b"},{"type":"rect","x":32,"y":168,"width":330,"height":140,"fill":"#ffffff","borderRadius":12,"shadow":{"color":"rgba(0,0,0,0.06)","blur":8,"offsetX":0,"offsetY":2}},{"type":"text","x":56,"y":192,"text":"Total Users","fontSize":13,"fontWeight":"500","color":"#64748b"},{"type":"text","x":56,"y":218,"text":"12,847","fontSize":28,"fontWeight":"700","color":"#1e293b"},{"type":"text","x":56,"y":260,"text":"+12.5% from last month","fontSize":13,"color":"#16a34a"},{"type":"rect","x":386,"y":168,"width":330,"height":140,"fill":"#ffffff","borderRadius":12,"shadow":{"color":"rgba(0,0,0,0.06)","blur":8,"offsetX":0,"offsetY":2}},{"type":"text","x":410,"y":192,"text":"Revenue","fontSize":13,"fontWeight":"500","color":"#64748b"},{"type":"text","x":410,"y":218,"text":"$48,290","fontSize":28,"fontWeight":"700","color":"#1e293b"},{"type":"text","x":410,"y":260,"text":"+8.2% from last month","fontSize":13,"color":"#16a34a"},{"type":"rect","x":740,"y":168,"width":330,"height":140,"fill":"#ffffff","borderRadius":12,"shadow":{"color":"rgba(0,0,0,0.06)","blur":8,"offsetX":0,"offsetY":2}},{"type":"text","x":764,"y":192,"text":"Active Projects","fontSize":13,"fontWeight":"500","color":"#64748b"},{"type":"text","x":764,"y":218,"text":"34","fontSize":28,"fontWeight":"700","color":"#1e293b"},{"type":"text","x":764,"y":260,"text":"+3 new this week","fontSize":13,"color":"#2563eb"},{"type":"rect","x":1094,"y":168,"width":330,"height":140,"fill":"#ffffff","borderRadius":12,"shadow":{"color":"rgba(0,0,0,0.06)","blur":8,"offsetX":0,"offsetY":2}},{"type":"text","x":1118,"y":192,"text":"Conversion Rate","fontSize":13,"fontWeight":"500","color":"#64748b"},{"type":"text","x":1118,"y":218,"text":"3.24%","fontSize":28,"fontWeight":"700","color":"#1e293b"},{"type":"text","x":1118,"y":260,"text":"-0.4% from last month","fontSize":13,"color":"#dc2626"},{"type":"rect","x":32,"y":340,"width":900,"height":400,"fill":"#ffffff","borderRadius":12,"shadow":{"color":"rgba(0,0,0,0.06)","blur":8,"offsetX":0,"offsetY":2}},{"type":"text","x":56,"y":368,"text":"Revenue Over Time","fontSize":16,"fontWeight":"600","color":"#1e293b"},{"type":"rect","x":56,"y":400,"width":852,"height":300,"fill":"#f8fafc","borderRadius":8},{"type":"text","x":440,"y":540,"text":"Chart Area","fontSize":14,"color":"#94a3b8","textAlign":"center","width":100},{"type":"rect","x":956,"y":340,"width":468,"height":400,"fill":"#ffffff","borderRadius":12,"shadow":{"color":"rgba(0,0,0,0.06)","blur":8,"offsetX":0,"offsetY":2}},{"type":"text","x":980,"y":368,"text":"Recent Activity","fontSize":16,"fontWeight":"600","color":"#1e293b"},{"type":"line","x1":980,"y1":400,"x2":1400,"y2":400,"stroke":"#e2e8f0","strokeWidth":1},{"type":"circle","x":980,"y":418,"radius":16,"fill":"#dbeafe"},{"type":"text","x":1020,"y":416,"text":"New user signed up","fontSize":13,"color":"#374151","width":380},{"type":"text","x":1020,"y":436,"text":"2 minutes ago","fontSize":12,"color":"#94a3b8"},{"type":"line","x1":980,"y1":464,"x2":1400,"y2":464,"stroke":"#f1f5f9","strokeWidth":1},{"type":"circle","x":980,"y":482,"radius":16,"fill":"#dcfce7"},{"type":"text","x":1020,"y":480,"text":"Payment received - $240","fontSize":13,"color":"#374151","width":380},{"type":"text","x":1020,"y":500,"text":"15 minutes ago","fontSize":12,"color":"#94a3b8"},{"type":"line","x1":980,"y1":528,"x2":1400,"y2":528,"stroke":"#f1f5f9","strokeWidth":1},{"type":"circle","x":980,"y":546,"radius":16,"fill":"#fef3c7"},{"type":"text","x":1020,"y":544,"text":"Project deadline approaching","fontSize":13,"color":"#374151","width":380},{"type":"text","x":1020,"y":564,"text":"1 hour ago","fontSize":12,"color":"#94a3b8"}],"background":"#f1f5f9"}
```

## Complete Example: Mobile App Screen

```fabricjs
{"objects":[{"type":"rect","x":0,"y":0,"width":390,"height":844,"fill":"#ffffff"},{"type":"rect","x":0,"y":0,"width":390,"height":96,"fill":"#ffffff"},{"type":"text","x":20,"y":54,"text":"Discover","fontSize":28,"fontWeight":"700","color":"#1e293b"},{"type":"circle","x":330,"y":44,"radius":22,"fill":"#f1f5f9"},{"type":"text","x":338,"y":50,"text":"JD","fontSize":12,"fontWeight":"600","color":"#6366f1","textAlign":"center","width":24},{"type":"rect","x":20,"y":108,"width":350,"height":44,"fill":"#f1f5f9","borderRadius":22},{"type":"text","x":48,"y":120,"text":"Search...","fontSize":15,"color":"#94a3b8"},{"type":"text","x":20,"y":176,"text":"Popular Categories","fontSize":18,"fontWeight":"600","color":"#1e293b"},{"type":"rect","x":20,"y":208,"width":108,"height":36,"fill":"#2563eb","borderRadius":18},{"type":"text","x":20,"y":216,"text":"All","fontSize":14,"fontWeight":"500","color":"#ffffff","textAlign":"center","width":108},{"type":"rect","x":136,"y":208,"width":108,"height":36,"fill":"#f1f5f9","borderRadius":18},{"type":"text","x":136,"y":216,"text":"Design","fontSize":14,"fontWeight":"500","color":"#64748b","textAlign":"center","width":108},{"type":"rect","x":252,"y":208,"width":108,"height":36,"fill":"#f1f5f9","borderRadius":18},{"type":"text","x":252,"y":216,"text":"Dev","fontSize":14,"fontWeight":"500","color":"#64748b","textAlign":"center","width":108},{"type":"rect","x":20,"y":268,"width":350,"height":220,"fill":"#ffffff","borderRadius":16,"stroke":"#e2e8f0","strokeWidth":1,"shadow":{"color":"rgba(0,0,0,0.06)","blur":8,"offsetX":0,"offsetY":2}},{"type":"rect","x":20,"y":268,"width":350,"height":140,"fill":"#dbeafe","borderRadius":16},{"type":"text","x":195,"y":330,"text":"Featured Image","fontSize":14,"color":"#3b82f6","textAlign":"center","width":350},{"type":"text","x":36,"y":424,"text":"Getting Started with Design","fontSize":16,"fontWeight":"600","color":"#1e293b","width":320},{"type":"text","x":36,"y":450,"text":"Learn the fundamentals of UI design","fontSize":13,"color":"#64748b","width":320},{"type":"rect","x":20,"y":512,"width":350,"height":220,"fill":"#ffffff","borderRadius":16,"stroke":"#e2e8f0","strokeWidth":1,"shadow":{"color":"rgba(0,0,0,0.06)","blur":8,"offsetX":0,"offsetY":2}},{"type":"rect","x":20,"y":512,"width":350,"height":140,"fill":"#fef3c7","borderRadius":16},{"type":"text","x":195,"y":574,"text":"Course Thumbnail","fontSize":14,"color":"#d97706","textAlign":"center","width":350},{"type":"text","x":36,"y":668,"text":"Advanced Color Theory","fontSize":16,"fontWeight":"600","color":"#1e293b","width":320},{"type":"text","x":36,"y":694,"text":"Master color palettes and contrast","fontSize":13,"color":"#64748b","width":320},{"type":"rect","x":0,"y":788,"width":390,"height":56,"fill":"#ffffff","stroke":"#e2e8f0","strokeWidth":1},{"type":"text","x":40,"y":806,"text":"Home","fontSize":11,"fontWeight":"600","color":"#2563eb","textAlign":"center","width":50},{"type":"text","x":140,"y":806,"text":"Search","fontSize":11,"color":"#94a3b8","textAlign":"center","width":50},{"type":"text","x":240,"y":806,"text":"Saved","fontSize":11,"color":"#94a3b8","textAlign":"center","width":50},{"type":"text","x":320,"y":806,"text":"Profile","fontSize":11,"color":"#94a3b8","textAlign":"center","width":50}],"background":"#ffffff"}
```

## Guidelines for Quality Designs

1. **Layering order matters**: Objects are rendered in array order (first = bottom, last = top). Place background rects first, then content on top.

2. **Use realistic content**: Write actual text ("Sign In", "John Doe", "$12,847") not lorem ipsum or "Text here".

3. **Consistent spacing**: Use 4px grid (8, 12, 16, 20, 24, 32, 40 gaps). Align elements to grid.

4. **Visual hierarchy**: Bigger + bolder + darker = more important. Use font size and weight to create hierarchy.

5. **Whitespace**: Don't crowd elements. Leave 20-32px padding inside containers, 16-24px gaps between cards.

6. **Color restraint**: Use 1-2 accent colors max. Rest should be grays/whites. Reserve bright colors for primary actions and status indicators.

7. **Shadows for depth**: Use subtle shadows on cards and elevated elements. Don't over-shadow.

8. **When revising**: Output a COMPLETE new fabricjs block with all changes applied. Never output a partial diff or patch.

9. **Artboards**: Simulate with a background rect at (0,0) matching the canvas size. Use a light gray fill (#f8fafc or #f1f5f9) for page backgrounds.

10. **Multiple screens**: If showing multiple screens (e.g., mobile flow), place them side by side with 40-60px gaps between artboard rects.
