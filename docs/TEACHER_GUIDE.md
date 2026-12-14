(One row per measurement, comma or semicolon separated; optional third column = observation.)

### 4.2 Analysis tab
- Table comparing all samples with at least one measurement.
- Columns: sample name, n, mean/median/mode/range of load, mean/range of deformation, and **% vs. Control**.
- Empty samples are hidden from this table to keep it readable.

### 4.3 Charts tab (available from phase S3)
- **Mean comparison** (bar chart): one bar per sample.
- **Load–deformation curve** (line chart): one line per sample.
- **Scatter by sample** (scatter chart): individual measurement points.
- Each chart has a **"Download PNG"** button.

### 4.4 σ–ε Curve tab (available from phase S4)
- Converts load–deformation to engineering stress–strain.
- Marks four critical points: **elastic limit**, **yield limit**, **maximum strength**, **break point**.
- Critical point values are shown in a table below the chart.

### 4.5 Report tab (available from phase S6)
- Generates a structured draft with:
1. Data summary
2. Descriptive statistics table
3. Percentage comparison vs. Control
4. Embedded charts
5. Critical points table
6. Automated conclusions (English templates)
- **"Download PDF"** exports the report for insertion into the article.

---

## 5. Data management for teachers

### 5.1 Collecting student data
Each team exports a JSON file (`BioEngineering_Data_YYYY-MM-DD.json`). Ask students to submit it via Google Classroom or email.

### 5.2 Consolidating data from multiple teams
There is no built-in merger, but it is straightforward:

1. Open the JSON files in a text editor.
2. Option A — **Manual merge**: copy each team's `samples` object into a new JSON file, renaming keys to include the team (e.g., `Control_Team3`).
3. Option B — **Scripted merge**: run this small Python snippet:

```python
import json, glob

merged = {"version": 1, "team": "Class", "samples": {}}
for f in glob.glob("BioEngineering_Data_*.json"):
  team = f.replace("BioEngineering_Data_", "").replace(".json", "")
  with open(f) as fh:
      data = json.load(fh)
  for name, sample in data.get("samples", {}).items():
      key = f"{name}_{team}"
      merged["samples"][key] = sample

with open("BioEngineering_Data_AllTeams.json", "w") as out:
  json.dump(merged, out, indent=2)