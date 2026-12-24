"""Builds specs and runs them in headless Chrome. No packages needed: python3 -m unittest discover tests

Every rule of the checker is tested by breaking tests/every-feature.js in one place and looking for the message.
"""
import re
import subprocess
import sys
import tempfile
import unittest
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path

KIT = Path(__file__).resolve().parents[1]
EXAMPLE = (KIT / "examples/web-app/diagram.js").read_text()
PIPELINE_EXAMPLE = (KIT / "examples/ai-pipeline/diagram.js")
FULL = (KIT / "tests/every-feature.js").read_text()  # the spec that the tests break

# what is broken: (text in the spec, its replacement, the message)
BROKEN = {
    "unknown icon": ("icon:'window'", "icon:'windw'", 'error: Unknown icon "windw"'),
    "unknown node in a step": ("{at:['web']}", "{at:['wbe']}", 'error: Unknown node or group "wbe"'),
    "unknown edge kind": ("kind:'async'", "kind:'asink'", 'error: Unknown edge kind "asink"'),
    "curved path": ("d:'M310 330H530'", "d:'M310 330C400 330 400 330 530 330'", 'error: Bad edge path'),
    "not JavaScript": ("nodes:{", "nodes:{{", "error: the page didn't run"),
    "misspelled field": ("tech:'React'", "teck:'React'", 'error: nodes.web has an unknown field "teck"'),
    "overlapping cards": ("x:655,  y:330", "x:990,  y:330", 'error: "web" and "api" overlap'),
    "card outside the canvas": ("canvas:[1690,900]", "canvas:[1590,900]", 'error: "store" is partly outside the canvas'),
    "half in a boundary": ("x:500, y:160, w:1130", "x:600, y:160, w:1030", 'error: "web" is half inside boundary "cloud"'),
    "loose end": ("d:'M780 330H920'", "d:'M780 330H900'", 'error: edge "call" ends at 900 330'),
    "line across a card": ("d:'M310 330H530'", "d:'M310 330H920'", 'error: edge "request" runs across "web"'),
    "diagonal line across a card": ("d:'M1045 374V600'", "d:'M310 300L1170 360'", 'error: edge "enqueue" runs across "web"'),
    "long card text": ("tech:'React'", "tech:'React with a very long list of libraries'", "doesn't fit on card"),
    "long line text": ("label:'sends it'", "label:'sends the whole order over'", 'error: the label of edge "call" covers'),
    "label off the canvas": ("lx:1246", "lx:1690", 'error: the label of edge "data" is partly outside'),
    "step missing": ("{along:['notify'],dur:1},", "", 'warning: edge "notify" is never traced'),
    "long label": ("label:'saves it'", "label:'saves it all now'", 'warning: edges.data: "saves it all now" is long'),
    "says it twice": ("label:'Web app'", "label:'React web app'", 'warning: nodes.web: "React" says the same as "React web app"'),
    "second line everywhere": ("legend:true,", "legend:true,", "warning: 5 of 5 cards have a second line"),
    "too many words": ("legend:true,", "legend:true,", "words on the drawing, aim for"),
}


def check(spec: str, *options: str) -> tuple[int, str]:
    with tempfile.TemporaryDirectory() as folder:
        file = Path(folder) / "diagram.js"
        file.write_text(spec)
        run = subprocess.run([KIT / "bin/check.sh", *options, file], capture_output=True, text=True, timeout=60)
        return run.returncode, run.stdout + run.stderr


def dom(spec: Path, query: str = "", script: str = "", theme: str = "default") -> str:
    """The page after its scripts have run, with the reduced-motion setting so that a step takes no time."""
    with tempfile.TemporaryDirectory() as folder:
        page = Path(folder) / "page.html"
        subprocess.run([sys.executable, KIT / "bin/build.py", spec, "-o", page, "--theme", theme], check=True, capture_output=True)
        page.write_text(page.read_text().replace("</body>", f"<script>{script}</script></body>"))
        chrome = subprocess.run(["bash", "-c", f'. "{KIT}/bin/find-chrome.sh"; echo "$chrome"'], capture_output=True, text=True, check=True)
        flags = ["--headless=new", "--disable-gpu", "--force-prefers-reduced-motion", "--virtual-time-budget=20000",
                 f"--user-data-dir={folder}/profile", "--dump-dom"]
        return subprocess.run([chrome.stdout.strip(), *flags, f"file://{page}?{query}".rstrip("?")],
                              capture_output=True, text=True, timeout=60).stdout


class Checker(unittest.TestCase):
    def test_the_example_and_the_starter_have_no_problems(self):
        for spec in (EXAMPLE, (KIT / "starter/diagram.js").read_text()):
            code, out = check(spec, "--strict")
            self.assertEqual(code, 0, out)
            self.assertIn("0 errors, 0 warnings", out)

    def test_every_rule_reports_its_problem(self):
        def broken(case):
            old, new, _ = case
            self.assertIn(old, FULL)
            return check(FULL.replace(old, new, 1))

        with ThreadPoolExecutor(4) as pool:
            results = list(pool.map(broken, BROKEN.values()))
        for (name, (_, _, message)), (code, out) in zip(BROKEN.items(), results):
            with self.subTest(name):
                self.assertIn(message, out)
                self.assertEqual(code, int("error: " in message or "error: " in out), out)

    def test_warnings_only_count_when_strict(self):
        spec = EXAMPLE.replace("label:'email receipt'", "label:'a receipt for the order'")
        self.assertEqual((check(spec)[0], check(spec, "--strict")[0]), (0, 1))


# One of each: stacked cards, named tiles, a picture, a diagonal line. The group sizes are left to the kit.
PICTURE = "data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHdpZHRoPSI0IiBoZWlnaHQ9IjMiLz4="
PIPELINE = """const DIAGRAM={title:'Pipeline', canvas:[1300,600],
 nodes:{a:{label:'Video',icon:'video',layout:'stacked',x:150,y:150}},
 groups:{b:{label:'analysis',x:340,y:63,join:'plus',tiles:[{icon:'opencv',label:'OpenCV'},{icon:'gemini',label:'Gemini'}]},
  c:{label:'web page',x:800,y:300,image:'%s'}},
 edges:{go:'M240 150H340', show:'M640 200L800 330'},
 steps:[{at:['a']},{along:['go']},{at:['b']},{along:['show']},{at:['c']}]};""" % PICTURE


class PipelineStyle(unittest.TestCase):
    def test_it_has_no_problems(self):
        code, out = check(PIPELINE, "--strict")
        self.assertEqual(code, 0, out)

    def test_the_example_has_no_problems(self):
        run = subprocess.run([KIT / "bin/check.sh", "--strict", PIPELINE_EXAMPLE], capture_output=True, text=True, timeout=60)
        self.assertEqual(run.returncode, 0, run.stdout + run.stderr)

    def test_every_rule_reports_its_problem(self):
        for old, new, message in (
            ("label:'OpenCV'", "label:'Image segmentation model'", 'doesn\'t fit in group "b"'),
            ("x:340,y:63,", "x:340,y:63,w:180,", 'the tiles of group "b" don\'t fit'),
            ("label:'web page',", "label:'web page',tiles:['mail'],", 'group "c" has tiles and an image'),
            (PICTURE, "missing.png", "Image not found"),
            ("M640 200L800 330", "M240 180L800 330", 'edge "show" runs across "b"'),
        ):
            with self.subTest(message):
                self.assertIn(old, PIPELINE)
                code, out = check(PIPELINE.replace(old, new, 1))
                self.assertIn(message, out)
                self.assertEqual(code, 1)

    def test_a_picture_file_is_put_into_the_page(self):
        with tempfile.TemporaryDirectory() as folder:
            (Path(folder) / "shot.svg").write_text('<svg xmlns="http://www.w3.org/2000/svg"/>')
            spec = Path(folder) / "diagram.js"
            spec.write_text(PIPELINE.replace(PICTURE, "shot.svg"))
            self.assertRegex(dom(spec), r'<image [^>]*href="data:image/svg\+xml;base64,')


class Page(unittest.TestCase):
    example = KIT / "examples/web-app/diagram.js"

    def test_the_buttons_walk_through_the_whole_story(self):
        script = """const next=document.querySelector('.controls button:last-child');let detail=0,n=0;
          const t=setInterval(()=>{next.click();detail+=!detS.classList.contains('hide');
           if(++n===60){clearInterval(t);document.body.dataset.end=[detail>0,document.querySelectorAll('#top .edge:not(.key-line):not(.done)').length,
            document.querySelectorAll('#top .dim').length,document.querySelector('#top .node.on text').textContent].join()}},100);"""
        out = dom(self.example, script=script.replace("detS.", "document.getElementById('detS')."))
        self.assertIn('data-end="true,0,0,User"', out)

    def test_a_state_from_the_url_has_no_buttons(self):
        self.assertNotIn('class="controls"', dom(self.example, "step=end"))
        self.assertIn('class="controls"', dom(self.example))

    def test_the_story_is_there_for_screen_readers(self):
        out = dom(self.example)
        self.assertRegex(out, r'role="img" aria-label="Example web app"')
        self.assertRegex(out, r"<desc>User &gt; React web app &gt; FastAPI server")

    def test_numbers_have_no_gap_for_a_connector_without_a_label(self):
        with tempfile.TemporaryDirectory() as folder:
            spec = Path(folder) / "diagram.js"
            spec.write_text(re.sub(r"call:\s+\{.*\},", "call:'M780 330H920',", FULL))
            self.assertEqual(re.findall(r'class="bnum"[^>]*>(\d+)<', dom(spec)), list("123456"))

    def test_a_spec_from_before_version_2_still_works(self):
        old = """const DIAGRAM={title:'Old',nodes:{a:{label:'A',icon:'user',x:300,y:300},b:{label:'B',icon:'server',x:700,y:300}},groups:{},
          edges:{go:'M455 300H545'},steps:[{at:['a']},{along:['go'],dur:.5},{at:['b']}],details:{}};"""
        code, out = check(old)
        self.assertEqual(code, 0, out)

    def test_themes_only_set_tokens_that_exist(self):
        known = set(re.findall(r"(--[\w-]+)\s*:", (KIT / "themes/default.css").read_text()))
        used = set(re.findall(r"var\((--[\w-]+)\)", (KIT / "src/diagram.css").read_text()))
        self.assertLessEqual(used, known)
        for theme in (KIT / "themes").glob("*.css"):
            self.assertLessEqual(set(re.findall(r"(--[\w-]+)\s*:", theme.read_text())), known, theme.name)


if __name__ == "__main__":
    unittest.main()
