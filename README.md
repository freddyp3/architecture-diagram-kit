# Architecture Diagram Kit

A small kit for making clean, interactive architecture diagrams. You describe a system in one spec
file; the kit builds a single self-contained HTML page (no server, no dependencies), checks the drawing for
mistakes, and exports PNGs.

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="examples/web-app/overview-dark.png">
  <img alt="Example web app" src="examples/web-app/overview.png">
</picture>

- **Quick to read**: one plain name per card ("Redis job queue") and few labels. `bin/check.sh` warns when there is too much text.
- **Interactive**: step through the request with the arrow keys or the buttons, and open a sub-system.
- **Checked**: overlaps, lines across cards and text that doesn't fit are errors, also in CI.
- **Precise when asked**: async and failure paths, boundaries, technologies and numbered steps are there for formal reviews.

The accent line traces the request through the system:

![A diagram mid-flow](examples/web-app/flow.png)

Sub-systems open their own page:

![Detail page](examples/web-app/detail.png)

For a chain of tools, a stage can name its tools, and a group can show a picture of the output:

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="examples/ai-pipeline/overview-dark.png">
  <img alt="Example AI pipeline" src="examples/ai-pipeline/overview.png">
</picture>

It is also an agent skill.

## Quick start

Requires Python 3 for building, and Chrome or Chromium for checking and PNG export.

```bash
cp starter/diagram.js ~/my-project/docs/architecture.diagram.js    # 1. copy the starter spec
#                                                                    2. edit it (docs/spec.md)
bin/build.py ~/my-project/docs/architecture.diagram.js              # 3. build -> architecture.diagram.html
bin/check.sh ~/my-project/docs/architecture.diagram.js              # 4. check it
bin/export-png.sh ~/my-project/docs/architecture.diagram.html       # 5. optional PNG
```

Open the HTML in a browser. Right arrow / Space steps forward, Left steps back, Esc leaves a detail page.

To see it working first: `bin/build.py examples/web-app/diagram.js -o /tmp/demo.html && open /tmp/demo.html`

## How it is organised

Each file has one job. A diagram is `spec + theme + styles + icons + engine`, joined by the build script.

| Path | Its one job | Depends on |
|---|---|---|
| `starter/diagram.js` | Blank-ish spec to copy into a project | spec format |
| `themes/default.css` | Design tokens: every colour and the font | nothing |
| `themes/indigo.css` | Example alternative theme (overrides the accent only) | token names |
| `src/diagram.css` | How components look (cards, lines, groups, pills), using tokens only | token names |
| `src/icons.js` | The icon library | nothing |
| `src/engine.js` | Draws a spec and runs the step-through interaction; holds default shape sizes (`GEOMETRY`) | spec format, CSS class names |
| `themes/dark.css` | Dark theme | token names |
| `src/lint.js` | The checks: measures the drawing in the browser | spec format, CSS class names |
| `src/gallery.js` | The icon gallery page | icon library |
| `src/shell.html` | Page skeleton the build fills in | nothing |
| `bin/build.py` | Joins the pieces into one HTML file | file layout |
| `bin/export-png.sh` | Screenshots a built HTML with headless Chrome | nothing |
| `bin/check.sh` | Runs the checks and prints the problems | `src/lint.js` |
| `bin/find-chrome.sh` | Finds Chrome for the other scripts | nothing |
| `tests/` | Breaks a spec once per rule, and steps through the page | everything |
| `docs/spec.md` | Reference for the spec format | |
| `docs/design.md` | The look: principles, layout rules, checklist | |
| `docs/icons.md` | How to draw and add an icon | |
| `examples/web-app/` | Generic example spec and the reference PNGs | |
| `examples/ai-pipeline/` | Example in the pipeline style: named tools, stacked cards, output picture | |
| `examples/icons.png` | Every icon with its name | |
| `SKILL.md` | Workflow for AI agents | |

## Changing things

| I want to... | Change |
|---|---|
| Use different colours for one diagram | Add `themes/<name>.css` overriding tokens, build with `--theme <name>` (or `--theme path/to.css`) |
| Change the default colours or font everywhere | `themes/default.css` |
| Change how a component looks (border weight, text size, shadow, hover lift) | `src/diagram.css` |
| Size one diagram differently (canvas, card size) | `canvas` and `card` in that diagram's spec |
| Make one card a different size from the rest | `w`, `h`, `scale` on that card in the spec |
| Change the default shape sizes or detail-page layout | `GEOMETRY` at the top of `src/engine.js` |
| Add an icon for one diagram | `icons:{...}` in that diagram's spec |
| Add an icon for everyone | `src/icons.js`, then `bin/build.py --icons -o /tmp/icons.html && bin/export-png.sh /tmp/icons.html examples/icons.png ""` |
| Change keyboard behaviour or animation | `src/engine.js` |
| Change the design guidance agents follow | `docs/design.md` |

After changing anything in `src/` or `themes/`, run the tests, then rebuild the example and look at it:

```bash
python3 -m unittest discover tests
bin/build.py examples/web-app/diagram.js -o /tmp/demo.html
bin/export-png.sh /tmp/demo.html /tmp/demo.png "step=10&u=0.55"
bin/export-png.sh /tmp/demo.html /tmp/demo-detail.png "view=jobs&dstep=end"
```

## Using it as an agent skill

Link the folder into your tools' global skills directories, and the skill is available in every repo:

```bash
ln -s "$(pwd)" ~/.claude/skills/architecture-diagram-creator    # Claude Code
ln -s "$(pwd)" ~/.agents/skills/architecture-diagram-creator    # Devin, Codex and others
```

Then ask for "an architecture diagram of this project" in any repo. The agent keeps the spec and the
built HTML in that repo; the kit itself stays here and is never copied.

## Note on logos

The product logos in `src/icons.js` belong to their owners. Use them only to refer to those products.
The Groq path is from [Lobe Icons](https://github.com/lobehub/lobe-icons) (MIT). The Redis, PostgreSQL, Celery, Ollama, React, FastAPI, OpenCV,
OpenAI, Docker, AWS, Supabase, Slack, Gmail, Notion, FFmpeg and scikit-learn paths are from [Simple Icons](https://simpleicons.org) (CC0).
