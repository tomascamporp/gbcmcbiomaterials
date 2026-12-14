# BioEngineering Testing Station

Web tool for 6th-grade students at Gimnasio Bilingüe Campestre Marie Curie to record, analyze, and report data from the **BioStrength Tester** (ESP32 + HX711) used to evaluate biocomposite strength.

## Features
- ✅ Data entry for load (g) and deformation (cm)
- ✅ Automatic statistics: mean, median, mode, range, % vs. control
- ✅ CSV import (paste ESP32 serial output)
- ✅ JSON import/export for backups and teacher consolidation
- ⏳ Charts (Chart.js) — coming in phase S3
- ⏳ Stress–strain curve and critical points — phase S4
- ⏳ CSV/Excel/PDF export — phase S5
- ⏳ Automated report — phase S6

## Run locally
No server needed. Open `index.html` in any modern browser.

## Deploy with GitHub Pages
1. Push to `main`.
2. Repo **Settings → Pages** → Source: `main` branch, `/root` folder.
3. Site is live at `https://<user>.github.io/bioengineering-testing-station/`.

## Data & privacy
All data stays in your browser (`localStorage`). No server, no accounts, no tracking. See `docs/PRIVACY_POLICY.md`.

## License
MIT — see `LICENSE`.
