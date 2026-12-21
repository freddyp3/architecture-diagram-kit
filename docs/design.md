# Design guide

What the diagrams should look and feel like. Exact colour values are in `themes/default.css` and
component styling in `src/diagram.css`; this guide explains the intent behind them.

Reference images: `examples/web-app/flow.png` (mid-flow), `overview.png` (finished) and `detail.png`.

## The feel

Calm, friendly, product-page quality: a diagram from a well-designed SaaS landing page, not an
engineering whiteboard and not a UML tool. But an engineer must be able to review it: the finished PNG
answers the questions below without the animation and without you next to it.

## What a systems diagram must say

In the spirit of the [C4 model](https://c4model.com).

| Question | Answered by |
|---|---|
| What is this, and which version? | `title`, `subtitle`, `meta` |
| What is each box, and what is it built with? | `label`, `tech` |
| Who calls whom, for what, and how? | arrowheads, edge `label` and `tech` |
| In what order? | `numbers` |
| Who waits, and who doesn't? | `kind`: solid or dashed |
| What happens when something breaks? | `kind:'failure'` |
| What is ours, and where does the network end? | `boundaries`, `external` |
| What runs more than once? | `count` |
| How fast, how big, how reliable? | `facts` |
| What do the shapes mean? | `legend` |

Never invent an answer. Take technologies, protocols and copies from the code and its configuration, and
facts from a measurement or a stated target. Leave out what you can't find.

## Principles

1. **Lots of air.** 6-8 cards on the overview, 10 at most. Empty canvas is part of the look.
2. **One story, one accent.** The accent colour means only "the flow is here now" or "this is a
   result". Never decoration. The one exception is red for a `failure` connection.
3. **Colour lives in the icons.** Canvas, cards and lines are neutral; each icon is a small flat shape
   in one saturated colour. That contrast keeps it lively without being busy.
4. **Plain words.** Labels are 1-3 words. Title case for things ("Web app"), lowercase for group
   captions and results ("background jobs"). Labels on lines are 1-4 words and start with a verb
   ("saves the order"). No paragraphs.
5. **Soft, not flat.** Rounded corners, hairline borders, a faint shadow. The active card lifts
   slightly and glows in the accent colour.
6. **Progressive disclosure.** The overview shows who talks to whom. How a sub-system works goes on its
   detail page, where each row ends in its *output*, in the reader's words.

## Colour roles

| Role | Tokens | Where |
|---|---|---|
| Neutral | `--bg --card --border --line --ink` | canvas, cards, resting connectors, text |
| Not reached yet | `--muted --dim-fill --dim-mark` | everything the flow has not visited |
| Accent | `--accent` and the `--accent-*` family, `--tile-border` | current step, traced path, groups, results |
| Second line | `--ink-2` | technologies, protocols, key, subtitle |
| Outside | `--boundary`, `--external`, `--external-border` | boundaries, systems that aren't ours |
| Failure | `--fail` | connections used when something fails |
| Icon palette | in `src/icons.js` | emerald `#10b981`, amber `#f59e0b`, orange `#fb923c`, rose `#f43f5e`, pink `#ec4899`, sky `#0ea5e9`, indigo `#6366f1`, violet `#8b5cf6`, red `#ef4444`, lime `#a3e635`, slate `#64748b` |

A new theme should keep the neutrals quiet and pick an accent vivid enough to stand out against the
grey connectors. `themes/indigo.css` shows the six tokens to override. `themes/dark.css` replaces the
neutrals and keeps the accent.

## Layout rules

- Main flow reads **left to right** along one row. Returns and side branches go **below**.
- Snap to a grid you choose: equal spacing between card centres along a row, equal spacing between rows.
- Centre the whole drawing, with the left and right margins equal and the top and bottom margins equal.
- Lines are horizontal or vertical only, with one or two bends. If a line needs more, move a card.
- Lines never pass under a card. Lines leaving the same side of a card are at least 60 apart.
- Leave 130 or more between cards that a labelled line connects.
- A boundary keeps 30 or more around what's inside it, and never cuts through a card.
- Label too long? Shorten it first. If it is already as plain as it can be, widen the cards.

## Sizing

Sizes are yours to judge. The numbers in the example and the starter (1720 x 900 canvas, 310 x 74
cards) suit a diagram of that shape; they are defaults, not rules. Size each diagram so it
looks good for its own content, using `canvas` and `card` in the spec.

- **Fit the canvas to the drawing.** Lay the drawing out first, then set `canvas` so the drawing
  fills most of it with comfortable margins. A three-card diagram on the default canvas looks lost; a
  fourteen-card one looks crammed. A smaller canvas makes everything appear larger, a bigger one
  gives more room. The shape is free too: wide for a long pipeline, squarer for a hub.
- **Keep it readable where it will be shown.** A README shows the PNG about 800 px wide, so the wider
  the canvas, the smaller the labels end up. Past roughly 2200 wide, cut cards or move detail onto a
  detail page before growing the canvas further.
- **One size per kind of component.** Whatever size you choose, every card in the diagram is that
  size: same width, height and scale, set once in `card`. Likewise every collapsed group is one size,
  and gaps are equal. The size changes from diagram to diagram, never within one.
- **Size cards to the longest label.** Pick the width that holds it with padding to spare, and give
  every card that width.
- **Different sizes only on request.** Give a card its own `w`, `h` or `scale` (a larger hub, say)
  only when the user asks for it.
- **Space by proportion.** Gaps between cards are clearly smaller than the cards, and consistent.
  Margins are clearly larger than the gaps. Rows sit far enough apart that lines between them have
  visible length.
- **Size container groups to their contents**, with the same padding around the cards in each one.

## Checklist before delivering

- [ ] `bin/check.sh --strict` finds nothing.
- [ ] Every question under "What a systems diagram must say" has an answer, or you left it out on purpose.
- [ ] Every technology, protocol, number of copies and fact comes from the project, not from a guess.
- [ ] The steps tell the story start to finish and end back at the start, or at the output.
- [ ] Finished-flow PNG (`step=end`): nothing overlaps, no line crosses a card, margins are even.
- [ ] Sizing suits this diagram: the drawing fills the canvas without crowding it, labels are readable
      at the size it will be shown, and every label has padding.
- [ ] All cards are the same size, and so are all collapsed groups, unless the user asked otherwise.
- [ ] Mid-flow PNG: visited items in colour, unvisited greyed out, only the current item in the accent.
- [ ] Every detail-page row ends in a result pill and no label is clipped.
- [ ] The accent appears only on flow and results. Red appears only on `failure` connections.
- [ ] Neighbouring icons differ in colour.
