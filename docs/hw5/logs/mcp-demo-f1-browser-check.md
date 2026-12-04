# MCP demo: Playwright browser check of F1

Readable version of the raw `claude -p --output-format stream-json` log (raw log kept locally, not committed). Tool results are trimmed to 40 lines.

**Session start.** Model `claude-opus-5-5`, cwd `ocarina-coach`, MCP servers used: ['playwright']

**Tool: ToolSearch**

```json
{
 "query": "select:mcp__playwright__browser_navigate,mcp__playwright__browser_snapshot,mcp__playwright__browser_click,mcp__playwright__browser_take_screenshot,mcp__playwright__browser_resize,mcp__playwright__browser_evaluate,mcp__playwright__browser_console_messages"
}
```

<details><summary>Result</summary>

```






```
</details>

**Tool: mcp__playwright__browser_navigate**

```json
{
 "url": "http://localhost:3000/chart"
}
```

<details><summary>Result</summary>

```
### Ran Playwright code
ʼʼʼjs
await page.goto('http://localhost:3000/chart');
ʼʼʼ
### Page
- Page URL: http://localhost:3000/chart
- Page Title: Fingering chart · Ocarina Coach
### Snapshot
- [Snapshot](docs/hw5/screenshots/page-2026-12-04T18-10-58-547Z.yml)
### Events
- New console entries: docs/hw5/screenshots/console-2026-12-04T18-10-58-344Z.log#L1-L2
```
</details>

**Tool: mcp__playwright__browser_snapshot**

```json
{}
```

<details><summary>Result</summary>

```
### Page
- Page URL: http://localhost:3000/chart
- Page Title: Fingering chart · Ocarina Coach
### Snapshot
ʼʼʼyaml
- generic [active] [ref=e1]:
  - main [ref=e2]:
    - generic [ref=e3]:
      - heading "Fingering chart" [level=1] [ref=e4]
      - paragraph [ref=e5]: 12-hole Alto C ocarina. Filled holes are covered, empty holes are open. Thumb holes are on the back, drawn below the body.
    - navigation "Pick a note" [ref=e7]:
      - list [ref=e8]:
        - listitem [ref=e9]:
          - link "A4" [ref=e10] [cursor=pointer]:
            - /url: /chart?note=A4
        - listitem [ref=e11]:
          - link "A#4 / Bb4" [ref=e12] [cursor=pointer]:
            - /url: /chart?note=A%234
        - listitem [ref=e13]:
          - link "B4" [ref=e14] [cursor=pointer]:
            - /url: /chart?note=B4
        - listitem [ref=e15]:
          - link "C5" [ref=e16] [cursor=pointer]:
            - /url: /chart?note=C5
        - listitem [ref=e17]:
          - link "C#5 / Db5" [ref=e18] [cursor=pointer]:
            - /url: /chart?note=C%235
        - listitem [ref=e19]:
          - link "D5" [ref=e20] [cursor=pointer]:
            - /url: /chart?note=D5
        - listitem [ref=e21]:
          - link "D#5 / Eb5" [ref=e22] [cursor=pointer]:
            - /url: /chart?note=D%235
        - listitem [ref=e23]:
          - link "E5" [ref=e24] [cursor=pointer]:
            - /url: /chart?note=E5
        - listitem [ref=e25]:
          - link "F5" [ref=e26] [cursor=pointer]:
            - /url: /chart?note=F5
        - listitem [ref=e27]:
... (43 more lines)
```
</details>

**Tool: mcp__playwright__browser_console_messages**

```json
{
 "level": "info"
}
```

<details><summary>Result</summary>

```
### Result
Total messages: 2 (Errors: 0, Warnings: 0)

[INFO] %cDownload the React DevTools for a better development experience: https://react.dev/link/react-devtools font-weight:bold @ http://localhost:3000/_next/static/chunks/node_modules_next_dist_1bjkg68unqmjx._.js:761
[LOG] [HMR] connected @ http://localhost:3000/_next/static/chunks/node_modules_next_dist_1bjkg68unqmjx._.js:761
```
</details>

**Tool: mcp__playwright__browser_click**

```json
{
 "target": "e16",
 "element": "C5 note link"
}
```

<details><summary>Result</summary>

```
### Ran Playwright code
ʼʼʼjs
await page.getByRole('link', { name: 'C5' }).click();
ʼʼʼ
### Page
- Page URL: http://localhost:3000/chart?note=C5
- Page Title: Fingering chart · Ocarina Coach
### Snapshot
- [Snapshot](docs/hw5/screenshots/page-2026-12-04T18-11-02-986Z.yml)
```
</details>

## Claude

Now let me inspect the drawing's holes to count filled vs empty.

**Tool: mcp__playwright__browser_evaluate**

```json
{
 "function": "() => { const svg = document.querySelector('svg[role=\"img\"], svg[aria-label]'); if (!svg) return 'no svg'; const circles=[...svg.querySelectorAll('circle, ellipse')]; return { label: svg.getAttribute('aria-label'), title: svg.querySelector('title')?.textContent, count: circles.length, holes: circles.map(c=>({id:c.id||c.dataset.hole||c.getAttribute('data-hole-id'), fill:c.getAttribute('fill')||getComputedStyle(c).fill, cls:c.getAttribute('class')})) , hz: document.querySelector('h2 + p')?.textContent, url: location.href}; }"
}
```

<details><summary>Result</summary>

```
### Result
{
  label: 'C5 fingering. Covered: left thumb, left index, left middle, left ring, left pinky, right thumb, right index, right middle, right ring, right pinky.',
  title: undefined,
  count: 12,
  holes: [
    {
      id: 'L-thumb',
      fill: '#1f2937',
      cls: null
    },
    {
      id: 'L-index',
      fill: '#1f2937',
      cls: null
    },
    {
      id: 'L-middle',
      fill: '#1f2937',
      cls: null
    },
    {
      id: 'L-ring',
      fill: '#1f2937',
      cls: null
    },
    {
      id: 'L-pinky',
      fill: '#1f2937',
      cls: null
    },
    {
      id: 'L-sub',
      fill: '#ffffff',
      cls: null
    },
    {
      id: 'R-thumb',
      fill: '#1f2937',
      cls: null
... (34 more lines)
```
</details>

**Tool: mcp__playwright__browser_take_screenshot**

```json
{
 "scale": "css",
 "filename": "docs/hw5/screenshots/f1-c5.png",
 "fullPage": true
}
```

<details><summary>Result</summary>

```
### Result
- [Screenshot of full page](docs/hw5/screenshots/f1-c5.png)
### Ran Playwright code
ʼʼʼjs
// Screenshot full page and save it as docs/hw5/screenshots/f1-c5.png
await page.screenshot({
  fullPage: true,
  path: 'docs/hw5/screenshots/f1-c5.png',
  scale: 'css',
  type: 'png'
});
ʼʼʼ
```
</details>

**Tool: Read**

```json
{
 "file_path": "/Users/nicholas/Documents/NEU/Fall '26/AI Coding/Projects/Project 3/ocarina-coach/docs/hw5/screenshots/f1-c5.png"
}
```

<details><summary>Result</summary>

```

```
</details>

**Tool: mcp__playwright__browser_click**

```json
{
 "target": "e50",
 "element": "F6 note link"
}
```

<details><summary>Result</summary>

```
### Ran Playwright code
ʼʼʼjs
await page.getByRole('link', { name: 'F6' }).click();
ʼʼʼ
### Page
- Page URL: http://localhost:3000/chart?note=F6
- Page Title: Fingering chart · Ocarina Coach
### Snapshot
- [Snapshot](docs/hw5/screenshots/page-2026-12-04T18-11-12-610Z.yml)
```
</details>

**Tool: mcp__playwright__browser_evaluate**

```json
{
 "function": "() => { const svg=document.querySelector('svg[aria-label]'); return { h2: document.querySelector('h2')?.textContent, hz: document.querySelector('h2 + p')?.textContent, label: svg?.getAttribute('aria-label'), covered: [...svg.querySelectorAll('circle')].filter(c=>c.getAttribute('fill')!=='#ffffff').map(c=>c.id), ariaCurrent: [...document.querySelectorAll('nav a')].filter(a=>a.getAttribute('aria-current')).map(a=>a.textContent+':'+a.getAttribute('aria-current')) }; }"
}
```

<details><summary>Result</summary>

```
### Result
{
  "h2": "F6",
  "hz": "1396.9 Hz",
  "label": "F6 fingering. All holes open.",
  "covered": [],
  "ariaCurrent": [
    "F6:page"
  ]
}
### Ran Playwright code
ʼʼʼjs
await page.evaluate('() => { const svg=document.querySelector(\'svg[aria-label]\'); return { h2: document.querySelector(\'h2\')?.textContent, hz: document.querySelector(\'h2 + p\')?.textContent, label: svg?.getAttribute(\'aria-label\'), covered: [...svg.querySelectorAll(\'circle\')].filter(c=>c.getAttribute(\'fill\')!==\'#ffffff\').map(c=>c.id), ariaCurrent: [...document.querySelectorAll(\'nav a\')].filter(a=>a.getAttribute(\'aria-current\')).map(a=>a.textContent+\':\'+a.getAttribute(\'aria-current\')) }; }');
ʼʼʼ
```
</details>

**Tool: mcp__playwright__browser_take_screenshot**

```json
{
 "scale": "css",
 "filename": "docs/hw5/screenshots/f1-f6.png",
 "fullPage": true
}
```

<details><summary>Result</summary>

```
### Result
- [Screenshot of full page](docs/hw5/screenshots/f1-f6.png)
### Ran Playwright code
ʼʼʼjs
// Screenshot full page and save it as docs/hw5/screenshots/f1-f6.png
await page.screenshot({
  fullPage: true,
  path: 'docs/hw5/screenshots/f1-f6.png',
  scale: 'css',
  type: 'png'
});
ʼʼʼ
```
</details>

**Tool: mcp__playwright__browser_click**

```json
{
 "target": "e10",
 "element": "A4 note link"
}
```

<details><summary>Result</summary>

```
### Ran Playwright code
ʼʼʼjs
await page.getByRole('link', { name: 'A4' }).click();
ʼʼʼ
### Page
- Page URL: http://localhost:3000/chart?note=A4
- Page Title: Fingering chart · Ocarina Coach
### Snapshot
- [Snapshot](docs/hw5/screenshots/page-2026-12-04T18-11-18-425Z.yml)
```
</details>

## Claude

Checked C5 and F6 so far (both pass); now on A4, then the invalid notes and mobile.

**Tool: mcp__playwright__browser_evaluate**

```json
{
 "function": "() => { const svg=document.querySelector('svg[aria-label]'); return { h2: document.querySelector('h2')?.textContent, hz: document.querySelector('h2 + p')?.textContent, label: svg?.getAttribute('aria-label'), covered: [...svg.querySelectorAll('circle')].filter(c=>c.getAttribute('fill')!=='#ffffff').length, total: svg.querySelectorAll('circle').length }; }"
}
```

**Tool: mcp__playwright__browser_take_screenshot**

```json
{
 "scale": "css",
 "filename": "docs/hw5/screenshots/f1-a4.png",
 "fullPage": true
}
```

<details><summary>Result</summary>

```
### Result
{
  "h2": "A4",
  "hz": "440.0 Hz",
  "label": "A4 fingering. Covered: left thumb, left index, left middle, left ring, left pinky, left sub-hole, right thumb, right index, right middle, right ring, right pinky, right sub-hole.",
  "covered": 12,
  "total": 12
}
### Ran Playwright code
ʼʼʼjs
await page.evaluate('() => { const svg=document.querySelector(\'svg[aria-label]\'); return { h2: document.querySelector(\'h2\')?.textContent, hz: document.querySelector(\'h2 + p\')?.textContent, label: svg?.getAttribute(\'aria-label\'), covered: [...svg.querySelectorAll(\'circle\')].filter(c=>c.getAttribute(\'fill\')!==\'#ffffff\').length, total: svg.querySelectorAll(\'circle\').length }; }');
ʼʼʼ
```
</details>

<details><summary>Result</summary>

```
### Result
- [Screenshot of full page](docs/hw5/screenshots/f1-a4.png)
### Ran Playwright code
ʼʼʼjs
// Screenshot full page and save it as docs/hw5/screenshots/f1-a4.png
await page.screenshot({
  fullPage: true,
  path: 'docs/hw5/screenshots/f1-a4.png',
  scale: 'css',
  type: 'png'
});
ʼʼʼ
```
</details>

**Tool: Read**

```json
{
 "file_path": "/Users/nicholas/Documents/NEU/Fall '26/AI Coding/Projects/Project 3/ocarina-coach/docs/hw5/screenshots/f1-f6.png"
}
```

<details><summary>Result</summary>

```

```
</details>

**Tool: mcp__playwright__browser_navigate**

```json
{
 "url": "http://localhost:3000/chart?note=G4"
}
```

**Tool: mcp__playwright__browser_snapshot**

```json
{}
```

<details><summary>Result</summary>

```
### Ran Playwright code
ʼʼʼjs
await page.goto('http://localhost:3000/chart?note=G4');
ʼʼʼ
### Page
- Page URL: http://localhost:3000/chart?note=G4
- Page Title: Fingering chart · Ocarina Coach
### Snapshot
- [Snapshot](docs/hw5/screenshots/page-2026-12-04T18-11-23-728Z.yml)
### Events
- New console entries: docs/hw5/screenshots/console-2026-12-04T18-11-23-623Z.log#L1-L2
```
</details>

<details><summary>Result</summary>

```
### Page
- Page URL: http://localhost:3000/chart?note=G4
- Page Title: Fingering chart · Ocarina Coach
### Snapshot
ʼʼʼyaml
- generic [active] [ref=f1e1]:
  - main [ref=f1e2]:
    - generic [ref=f1e3]:
      - heading "Fingering chart" [level=1] [ref=f1e4]
      - paragraph [ref=f1e5]: 12-hole Alto C ocarina. Filled holes are covered, empty holes are open. Thumb holes are on the back, drawn below the body.
    - navigation "Pick a note" [ref=f1e6]:
      - list [ref=f1e7]:
        - listitem [ref=f1e8]:
          - link "A4" [ref=f1e9] [cursor=pointer]:
            - /url: /chart?note=A4
        - listitem [ref=f1e10]:
          - link "A#4 / Bb4" [ref=f1e11] [cursor=pointer]:
            - /url: /chart?note=A%234
        - listitem [ref=f1e12]:
          - link "B4" [ref=f1e13] [cursor=pointer]:
            - /url: /chart?note=B4
        - listitem [ref=f1e14]:
          - link "C5" [ref=f1e15] [cursor=pointer]:
            - /url: /chart?note=C5
        - listitem [ref=f1e16]:
          - link "C#5 / Db5" [ref=f1e17] [cursor=pointer]:
            - /url: /chart?note=C%235
        - listitem [ref=f1e18]:
          - link "D5" [ref=f1e19] [cursor=pointer]:
            - /url: /chart?note=D5
        - listitem [ref=f1e20]:
          - link "D#5 / Eb5" [ref=f1e21] [cursor=pointer]:
            - /url: /chart?note=D%235
        - listitem [ref=f1e22]:
          - link "E5" [ref=f1e23] [cursor=pointer]:
            - /url: /chart?note=E5
        - listitem [ref=f1e24]:
          - link "F5" [ref=f1e25] [cursor=pointer]:
            - /url: /chart?note=F5
        - listitem [ref=f1e26]:
... (39 more lines)
```
</details>

**Tool: mcp__playwright__browser_take_screenshot**

```json
{
 "scale": "css",
 "filename": "docs/hw5/screenshots/f1-invalid-g4.png",
 "fullPage": true
}
```

<details><summary>Result</summary>

```
### Result
- [Screenshot of full page](docs/hw5/screenshots/f1-invalid-g4.png)
### Ran Playwright code
ʼʼʼjs
// Screenshot full page and save it as docs/hw5/screenshots/f1-invalid-g4.png
await page.screenshot({
  fullPage: true,
  path: 'docs/hw5/screenshots/f1-invalid-g4.png',
  scale: 'css',
  type: 'png'
});
ʼʼʼ
```
</details>

**Tool: mcp__playwright__browser_navigate**

```json
{
 "url": "http://localhost:3000/chart?note=banana"
}
```

<details><summary>Result</summary>

```
### Ran Playwright code
ʼʼʼjs
await page.goto('http://localhost:3000/chart?note=banana');
ʼʼʼ
### Page
- Page URL: http://localhost:3000/chart?note=banana
- Page Title: Fingering chart · Ocarina Coach
### Snapshot
- [Snapshot](docs/hw5/screenshots/page-2026-12-04T18-11-26-153Z.yml)
### Events
- New console entries: docs/hw5/screenshots/console-2026-12-04T18-11-26-079Z.log#L1-L2
```
</details>

**Tool: mcp__playwright__browser_evaluate**

```json
{
 "function": "() => ({ alerts: [...document.querySelectorAll('[role=alert]')].map(a=>a.textContent), svg: !!document.querySelector('main svg[aria-label]'), hzText: /\\d+\\.\\d\\s*Hz/.test(document.querySelector('main').innerText), h2: document.querySelector('main h2')?.textContent ?? null })"
}
```

<details><summary>Result</summary>

```
### Result
{
  "alerts": [
    "\"banana\" is not a note name. Use a letter A to G, an optional # or b, and an octave, like C5 or Bb4."
  ],
  "svg": false,
  "hzText": false,
  "h2": null
}
### Ran Playwright code
ʼʼʼjs
await page.evaluate('() => ({ alerts: [...document.querySelectorAll(\'[role=alert]\')].map(a=>a.textContent), svg: !!document.querySelector(\'main svg[aria-label]\'), hzText: /\\d+\\.\\d\\s*Hz/.test(document.querySelector(\'main\').innerText), h2: document.querySelector(\'main h2\')?.textContent ?? null })');
ʼʼʼ
```
</details>

**Tool: Read**

```json
{
 "file_path": "/Users/nicholas/Documents/NEU/Fall '26/AI Coding/Projects/Project 3/ocarina-coach/docs/hw5/screenshots/f1-invalid-g4.png"
}
```

<details><summary>Result</summary>

```

```
</details>

**Tool: mcp__playwright__browser_resize**

```json
{
 "width": 390,
 "height": 844
}
```

<details><summary>Result</summary>

```
### Ran Playwright code
ʼʼʼjs
await page.setViewportSize({ width: 390, height: 844 });
ʼʼʼ
```
</details>

**Tool: mcp__playwright__browser_navigate**

```json
{
 "url": "http://localhost:3000/chart?note=C5"
}
```

<details><summary>Result</summary>

```
### Ran Playwright code
ʼʼʼjs
await page.goto('http://localhost:3000/chart?note=C5');
ʼʼʼ
### Page
- Page URL: http://localhost:3000/chart?note=C5
- Page Title: Fingering chart · Ocarina Coach
### Snapshot
- [Snapshot](docs/hw5/screenshots/page-2026-12-04T18-11-31-066Z.yml)
### Events
- New console entries: docs/hw5/screenshots/console-2026-12-04T18-11-30-982Z.log#L1-L2
```
</details>

**Tool: mcp__playwright__browser_take_screenshot**

```json
{
 "scale": "css",
 "filename": "docs/hw5/screenshots/f1-c5-mobile.png",
 "fullPage": true
}
```

<details><summary>Result</summary>

```
### Result
- [Screenshot of full page](docs/hw5/screenshots/f1-c5-mobile.png)
### Ran Playwright code
ʼʼʼjs
// Screenshot full page and save it as docs/hw5/screenshots/f1-c5-mobile.png
await page.screenshot({
  fullPage: true,
  path: 'docs/hw5/screenshots/f1-c5-mobile.png',
  scale: 'css',
  type: 'png'
});
ʼʼʼ
```
</details>

**Tool: mcp__playwright__browser_evaluate**

```json
{
 "function": "() => { const svg=document.querySelector('svg[aria-label]').getBoundingClientRect(); const links=[...document.querySelectorAll('nav a')].map(a=>a.getBoundingClientRect()); return { innerWidth, scrollWidth: document.documentElement.scrollWidth, svg: {w:svg.width,h:svg.height,left:svg.left,right:svg.right,top:svg.top}, minLinkH: Math.min(...links.map(r=>r.height)), minLinkW: Math.min(...links.map(r=>r.width)), navBottom: document.querySelector('nav').getBoundingClientRect().bottom, docH: document.documentElement.scrollHeight }; }"
}
```

<details><summary>Result</summary>

```
### Result
{
  "innerWidth": 390,
  "scrollWidth": 390,
  "svg": {
    "w": 358,
    "h": 212.5625,
    "left": 16,
    "right": 374,
    "top": 498
  },
  "minLinkH": 34,
  "minLinkW": 42.34375,
  "navBottom": 390,
  "docH": 844
}
### Ran Playwright code
ʼʼʼjs
await page.evaluate('() => { const svg=document.querySelector(\'svg[aria-label]\').getBoundingClientRect(); const links=[...document.querySelectorAll(\'nav a\')].map(a=>a.getBoundingClientRect()); return { innerWidth, scrollWidth: document.documentElement.scrollWidth, svg: {w:svg.width,h:svg.height,left:svg.left,right:svg.right,top:svg.top}, minLinkH: Math.min(...links.map(r=>r.height)), minLinkW: Math.min(...links.map(r=>r.width)), navBottom: document.querySelector(\'nav\').getBoundingClientRect().bottom, docH: document.documentElement.scrollHeight }; }');
ʼʼʼ
```
</details>

**Tool: Read**

```json
{
 "file_path": "/Users/nicholas/Documents/NEU/Fall '26/AI Coding/Projects/Project 3/ocarina-coach/docs/hw5/screenshots/f1-c5-mobile.png"
}
```

<details><summary>Result</summary>

```

```
</details>

**Tool: mcp__playwright__browser_navigate**

```json
{
 "url": "http://localhost:3000/chart"
}
```

<details><summary>Result</summary>

```
### Ran Playwright code
ʼʼʼjs
await page.goto('http://localhost:3000/chart');
ʼʼʼ
### Page
- Page URL: http://localhost:3000/chart
- Page Title: Fingering chart · Ocarina Coach
### Snapshot
- [Snapshot](docs/hw5/screenshots/page-2026-12-04T18-11-41-562Z.yml)
### Events
- New console entries: docs/hw5/screenshots/console-2026-12-04T18-11-41-473Z.log#L1-L2
```
</details>

**Tool: mcp__playwright__browser_evaluate**

```json
{
 "function": "() => ({ current: [...document.querySelectorAll('nav a[aria-current]')].map(a=>a.textContent), h2: document.querySelector('main h2')?.textContent, svgTitleChildren: document.querySelector('svg[aria-label]')?.getAttribute('role') })"
}
```

<details><summary>Result</summary>

```
### Result
{
  "current": [
    "C5"
  ],
  "h2": "C5",
  "svgTitleChildren": "img"
}
### Ran Playwright code
ʼʼʼjs
await page.evaluate('() => ({ current: [...document.querySelectorAll(\'nav a[aria-current]\')].map(a=>a.textContent), h2: document.querySelector(\'main h2\')?.textContent, svgTitleChildren: document.querySelector(\'svg[aria-label]\')?.getAttribute(\'role\') })');
ʼʼʼ
```
</details>

## Claude

All browser checks done; writing the report now.

**Tool: Bash**

```bash
cd "/Users/nicholas/Documents/NEU/Fall '26/AI Coding/Projects/Project 3/ocarina-coach" && ls docs/hw5 docs/hw5/screenshots && git status --short
```

<details><summary>Result</summary>

```
docs/hw5:
logs
screenshots
skill-iteration.md

docs/hw5/screenshots:
console-2026-12-04T18-10-58-344Z.log
console-2026-12-04T18-11-23-623Z.log
console-2026-12-04T18-11-26-079Z.log
console-2026-12-04T18-11-30-982Z.log
console-2026-12-04T18-11-41-473Z.log
f1-a4.png
f1-c5-mobile.png
f1-c5.png
f1-f6.png
f1-invalid-g4.png
page-2026-12-04T18-10-58-547Z.yml
page-2026-12-04T18-11-02-986Z.yml
page-2026-12-04T18-11-12-610Z.yml
page-2026-12-04T18-11-18-425Z.yml
page-2026-12-04T18-11-23-728Z.yml
page-2026-12-04T18-11-26-153Z.yml
page-2026-12-04T18-11-31-066Z.yml
page-2026-12-04T18-11-41-562Z.yml
?? .mcp.json
?? docs/hw5/screenshots/
```
</details>

**Tool: Write**

`docs/hw5/mcp-demo-report.md`

```
# F1 browser acceptance check (Playwright MCP)

Date: 2026-12-04. Dev server: `http://localhost:3000`. Tool: Playwright MCP browser tools only
(navigate, click, accessibility snapshot, evaluate, screenshot, resize). No code in `src/` was changed.

Screenshots are in `docs/hw5/screenshots/`. The MCP server also saved one accessibility
snapshot (`page-*.yml`) and one console log (`console-*.log`) per navigation in the same folder.

## Results

| AC | Result | Evidence seen in the browser |
|---|---|---|
| **F1 AC1** All 21 notes A4–F6 in order | **PASS** | `/chart` snapshot: `navigation "Pick a note"` holds a list of 21 links, in order: A4, A#4 / Bb4, B4, C5, C#5 / Db5, D5, D#5 / Eb5, E5, F5, F#5 / Gb5, G5, G#5 / Ab5, A5, A#5 / Bb5, B5, C6, C#6 / Db6, D6, D#6 / Eb6, E6, F6. |
| **F1 AC2** 12 holes, covered filled, open empty | **PASS** | After clicking the C5 link (URL became `/chart?note=C5`), the SVG has 12 `circle` elements. C5: 10 filled `#1f2937`, both sub-holes (`L-sub`, `R-sub`) white. A4: all 12 filled. F6: all 12 white. Matches `f1-c5.png`, `f1-a4.png`, `f1-f6.png`. |
| **F1 AC3** Accessible name names note and covered holes | **PASS** | Snapshot shows `img "C5 fingering. Covered: left thumb, left index, left middle, left ring, left pinky, right thumb, right index, right middle, right ring, right pinky."` A4 label lists all 12 including both sub-holes. F6 label: `"F6 fingering. All holes open."` |
| **F1 AC4** Fingerings stored as data, not images | **PASS (indirect)** | Not fully checkable from a browser. What the browser shows is consistent with it: the drawing is an inline SVG with per-hole IDs (`L-thumb` … `R-sub`), no `<img>` fingering files. |
| **F1 AC5** Out-of-range / invalid notes rejected with clear message | **PASS** | `/chart?note=G4` → `alert`: "G4 is outside the Alto C range (A4 to F6)." `/chart?note=banana` → `alert`: "\"banana\" is not a note name. Use a letter A to G, an optional # or b, and an octave, like C5 or Bb4." No drawing shown in either case. See `f1-invalid-g4.png`. |
| **F1 AC6** Target pitch in Hz, one decimal; none for invalid | **PASS** | C5 → "523.3 Hz", A4 → "440.0 Hz", F6 → "1396.9 Hz". For G4 and banana: no `h2`, no SVG, and no "Hz" text anywhere in `<main>`. |

**Responsive check (390×844, `f1-c5-mobile.png`): no blocking problems.** Page width = viewport width
(no sideways scroll). Note buttons wrap to 5 rows. The drawing scales to 358 px wide and fits on
screen without scrolling.

No console errors or warnings on any page (only the React DevTools info line and `[HMR] connected`).

## Bugs and UX issues

No bugs found against the F1 ACs. Minor UX notes:

1. **Note buttons are small for touch on mobile.** They are 34 px tall (smallest is ~42 px wide).
   This is above the WCAG 2.2 AA minimum (24 px) but under the common 44 px touch-target guideline.
2. **On mobile the drawing sits below the fold of the note grid.** The 5-row note picker pushes the
   drawing down to ~500 px from the top. It still fits on a 844 px screen, but on shorter phones the
   learner would have to scroll after every tap to see the result.
3. **`/chart` with no note silently shows C5.** It is marked as current (`aria-current="page"`) and
   highlighted, so this is fine, but the URL stays `/chart`, so the default is not obvious from a
   shared link.
4. **Error page offers no next step.** The G4 message is clear, but it could point to the nearest
   playable note (A4) or say "pick a note above".
5. **Sub-holes are drawn smaller** than the main holes. Good for realism; when open they are small
   white circles that are easy to miss next to filled holes (see C5). Not a defect.
6. The Next.js dev-tools button overlaps the bottom-left corner on mobile. Dev-only, won't ship.

```

<details><summary>Result</summary>

```
File created successfully at: /Users/nicholas/Documents/NEU/Fall '26/AI Coding/Projects/Project 3/ocarina-coach/docs/hw5/mcp-demo-report.md (file state is current in your context — no need to Read it back)
```
</details>

## Claude

**F1 passes every check in the browser. I found no bugs, only a few small usability notes.** The report is at `docs/hw5/mcp-demo-report.md`. I didn't touch any code in `src/` and didn't commit anything.

| AC | Result | What the browser showed |
|---|---|---|
| AC1 | PASS | All 21 note links, A4 to F6, in order |
| AC2 | PASS | 12 holes drawn. C5: 10 filled, 2 small holes open. A4: all 12 filled. F6: all 12 open |
| AC3 | PASS | The drawing's screen-reader name lists the note and each covered hole, e.g. "C5 fingering. Covered: left thumb, …" |
| AC4 | PASS (indirect) | A browser can't fully prove this. The drawing is code-drawn with an ID on each hole, not an image file |
| AC5 | PASS | G4: "G4 is outside the Alto C range (A4 to F6)." banana: an "is not a note name" message with examples |
| AC6 | PASS | 523.3 / 440.0 / 1396.9 Hz. No Hz shown for G4 or banana |

**Phone size (390×844): no layout breakage.** Nothing scrolls sideways and the drawing fits the screen. No console errors on any page.

**Usability notes (in the report):**
- On a phone, the note buttons are 34 px tall. That's below the usual 44 px size for touch targets.
- The note picker wraps to 5 rows on a phone, which pushes the drawing about halfway down. On a shorter phone you'd scroll after every tap.
- Plain `/chart` quietly shows C5 while the address stays `/chart`.
- The out-of-range message doesn't suggest what to do next, like trying A4.

**Extra files to know about:** the browser tool also saved 13 `.yml` and `.log` files into `docs/hw5/screenshots/` next to the 5 screenshots. These are its page records and console logs from each visit. Keep them as evidence or delete them before you commit.

---

**Run finished.** 31 turns, 78 s.
