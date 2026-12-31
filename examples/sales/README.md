# One sales review, three ways

The same figures ([`data.json`](data.json), sample data) as a React screen, a
Python app and a single HTML file. Pick the folder that matches your project.

| | Needs | What you get |
|---|---|---|
| [`react/`](react) | Core 0.4.4 or later, no Tailwind | KPIs judged against a budget, chart, sortable table, validated form |
| [`python/`](python) | Python only, no JavaScript to write | The same KPIs, chart and table, served locally |
| [`report/`](report) | Node 18 or later, no install | One HTML file that opens offline, without server, CDN or script |

```bash
# React
cd react && npm install && npm run dev

# Python, from a release later than 0.1.57
pip install blueprint-modular && bpm run python/app.py

# HTML report
curl -O https://blueprint-modular.com/artifacts/bpm-artifact.cjs
node bpm-artifact.cjs report/report.json > report.html
```

## What each one leaves out

- The Python table has no column options, and the example has no form.
- The report profile covers indicators, badges, paragraphs, trends and
  comparisons. It has no table and no form.
- `skipLibCheck` is on in the React `tsconfig.json`, as in the Vite and Next.js
  templates: the map components name Leaflet types, and Leaflet is optional.
