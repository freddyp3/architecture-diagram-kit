# Spec reference

A spec is a JavaScript file that defines one object, `DIAGRAM`. It holds a diagram's content and
positions, and nothing about colours or styling.

```js
const DIAGRAM={
 title:'Project name',
 canvas:[1720,900], card:{w:310,h:74},   // optional sizing, defaults shown
 nodes:{...}, groups:{...}, edges:{...}, steps:[...], details:{...},
 icons:{...}, glyphs:{...},   // optional
 // for formal reviews only: subtitle, meta, facts, legend, numbers, boundaries
};
```

All positions and sizes are in canvas units, origin top-left. Every size on this page is a default:
choose what looks right for the diagram (`docs/design.md`, "Sizing").

## `canvas`, `card`: sizing

```js
canvas:[1300,700], card:{w:260}
```

| Field | Meaning |
|---|---|
| `canvas` | `[width, height]` of the overview, default `[1720,900]`. Write it as two whole numbers. The page scales it to fit the window, so a smaller canvas makes everything look larger, and the PNG export is twice this size |
| `card` | the default for every card in `nodes`: any of `w`, `h`, `scale`, `layout`. A card can override each of them |

Detail pages are laid out automatically on their own 1720 x 900 canvas, whatever `canvas` is.

## `title`, `subtitle`, `facts`, `legend`, `numbers`, `meta`: the frame

Leave these out, except `title`, unless the picture has to stand on its own in a formal review (`docs/design.md`, "Say less").

| Field | Meaning |
|---|---|
| `title` | browser tab, and back link on detail pages. With a `subtitle` it is also drawn at the top left |
| `subtitle` | what the system does, in one line |
| `facts` | up to 4 `{value, label}` pairs at the top right: measured numbers or targets. Say which one it is |
| `legend` | `true` draws a key along the bottom, for the line styles this diagram uses |
| `numbers` | `true` numbers the connections in the order in which `steps` first traces them. One that is just a path gets no number |
| `meta` | version, date or owner, at the bottom right |

They need the top 130 and the bottom 80 of the canvas.

## `nodes`: cards

```js
nodes:{ api:{label:'API', icon:'server', x:860, y:330} }
```

| Field | Meaning |
|---|---|
| key (`api`) | id used by `steps` |
| `label` | text on the card, 1-3 words |
| `tech` | second line, for the rare card whose name can't say it all (`optional`) |
| `count` | number of copies that run side by side: draws a stack and `×3` |
| `external` | `true` for a system that isn't yours: a grey card |
| `icon` | icon name (see `examples/icons.png`); omit for a centred text-only card |
| `x`, `y` | **centre** of the card |
| `layout` | `'stacked'` puts a large logo above the name (default 180 x 140). Without it the icon is on the left |
| `w`, `h` | width and height of this card only, overriding `card` (default 310 x 74) |
| `scale` | size of the icon and label inside this card only, overriding `card` (default 1) |

Cards may differ in size when it looks better: a wider card for a long name, a larger one for the hub.

A card's borders are at `x ± w/2` and `y ± h/2`. A label needs a width of about
`(94 + 10 per character) x scale` with an icon, so the default card holds about 22 characters.
A stacked card needs about `30 + 10 per character`.

## `groups`: tinted containers

```js
groups:{ jobs:{label:'background jobs', x:675, y:510, w:350, h:130, tiles:['queue','gear']} }
```

`x`, `y` is the **top-left** corner. Four uses:

- **Container around cards.** Position the cards inside it yourself, leaving the top 40 for the
  caption and equal padding on the other sides. With default cards: 20 side padding, first card centre
  at `group.y + 77`, each next card 90 lower, so a group of two cards is 350 x 224.
- **Collapsed sub-system.** Give it `tiles` (icon names) and an entry with the same id in `details`.
  It then opens a detail page on click or via an `open` step. Tiles are a fixed size, laid out from
  the left 77 apart: 130 high, and 350 wide for four tiles (77 less for each tile fewer).

- **Stage with named tools.** Give the tiles a name:
  `{label:'video analysis', x:320, y:83, join:'plus', tiles:[{icon:'opencv',label:'OpenCV'}, {icon:'gemini',label:'Gemini'}]}`.
  `join` draws a mark between them: `'plus'` for tools that work together, `'arrow'` for steps in order.
  Without `w` and `h` the group is `40 + 130 per tile` wide and 174 high. A tile name holds about 14 characters; a larger `w` gives more room.
- **Picture of the output.** `image:'screenshot.png'`, a path relative to the spec, or a data URI. The build puts
  the file into the page. Default 360 x 260. The picture fills `w - 32` by `h - 62` and is cropped at the bottom or the sides
  if its shape differs. Use a real screenshot and check that it shows nothing private.

## `boundaries`: where something ends

```js
boundaries:{ cloud:{label:'Our cloud', tech:'private network', x:500, y:160, w:1130, h:620} }
```

A dashed outline behind everything: a network, an account, a machine, a team. `x`, `y` is the **top-left**
corner. Leave the top 45 for its caption. A boundary isn't part of the story, so `steps` can't name it.

## `edges`: connectors

```js
edges:{
 ask:  'M290 137H350',
 retry:{d:'M1045 130V70H465V130', label:'requeue after crash', kind:'failure'},
}
```

| Field | Meaning |
|---|---|
| `d` | the path, see below. A connector that is only a path needs no object |
| `label` | what travels, or when: `job id`, `if unsure` |
| `tech` | second line: a protocol, if the review is about protocols |
| `kind` | `sync` (default, solid: waits for the answer), `async` (dashed) or `failure` (dotted red: used when something fails) |
| `both` | `true` for an arrowhead at each end |
| `at` | place of the label on the longest stretch, 0 to 1 (default 0.5) |
| `lx`, `ly` | centre of the label, if `at` isn't enough |

A card needs about `90 + 13 per character` of its longest name, so that it also fits in the wider fonts of other systems.
A label needs about `12 + 7.5 per character`.

Each `d` is an SVG path using only `M` (start), `H` (horizontal to x), `V` (vertical to y) and `L` (straight to x y, for a diagonal).
Draw it **in the direction the flow travels**: the accent line animates from the path's start to its end.
Start and end exactly on a card or group border. The copies behind a card with a `count` stick out 7 to the
right and the bottom: start there instead.

## `steps`: the story

An ordered list. Each press of the right arrow advances to the next `at`.

| Step | Effect |
|---|---|
| `{at:['api']}` | highlight these nodes/groups. For a container group, list it with its cards: `{at:['store','db','cache']}` |
| `{along:['ask'], dur:.9}` | trace these edges with the accent line over `dur` seconds; several edges animate together |
| `{open:'jobs'}` | enter the detail page of group `jobs`; when it ends, the overview continues |

Alternate `at` and `along`. Anything the flow has not reached yet is shown greyed out.

## `details`: drill-down pages

```js
details:{ jobs:{ title:'background jobs', input:{label:'Job request', icon:'list'}, rows:[
  {steps:[{label:'Queue', icon:'queue'}, {label:'Worker', icon:'gear'}],
   result:'receipts · reports · exports', glyph:'doc'},
]}}
```

A left-to-right pipeline: one `input` card, then each row's `steps` cards, ending in a `result` pill
with a `glyph`. Steps take the same `tech`, `count` and `external` as cards. Layout and step-through are automatic. Limits: 1-4 rows, 1-3 steps per row, result text
at most about 45 characters.

## `icons`, `glyphs`: per-diagram additions

```js
icons:{ rocket:'<path d="..." fill="#8b5cf6"/>' }
```

SVG markup added to (or overriding) the library for this diagram only. Drawing rules: `docs/icons.md`.

## URL parameters

For checking a state or exporting it.

| Parameter | Meaning |
|---|---|
| `?step=N`, `?step=end` | overview at step N (index into `steps`), or the last one |
| `?step=done` | everything drawn and nothing lit: the still picture for a README |
| `&u=0.5` | with an `along` step: line half drawn |
| `?view=<groupId>` | open that detail page |
| `&dstep=N`, `&dstep=end` | detail page at step N |
| `?check=1` | list the problems on the page (`bin/check.sh` reads this) |

Without parameters the page has step buttons, for mouse and touch.

## Errors

`bin/check.sh diagram.js` draws the spec in headless Chrome and measures it. **Errors** (exit code 1): unknown ids and
fields, overlaps, lines across cards, lines that end in the air, text that doesn't fit, labels that cover something.
**Warnings**: too much to read (long labels, words that repeat each other, second lines on more than a third of the cards, over 50 words or 10 boxes), and cards and lines
that no step reaches. `--strict` makes warnings fail too.

A wrong id or icon name shows "Diagram spec error" on the page with the bad name and the valid ones.
