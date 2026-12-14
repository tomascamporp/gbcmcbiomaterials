/* ============================================================
   app.js — Main controller
   Handles: state, tabs, sample selection, form submission,
   statistics rendering, JSON import/export.
   ============================================================ */

(function () {
  'use strict';

  const SAMPLE_NAMES = ['Control', 'Coconut', 'Recycled Paper', 'Fique', 'Cotton'];

  // ---------- App state ----------
  let state = window.BioStorage.loadState();
  let currentSample = 'Control';

  // ---------- DOM refs ----------
  const $ = (sel) => document.querySelector(sel);
  const $$ = (sel) => document.querySelectorAll(sel);

  const teamInput = $('#team-input');
  const sampleSelector = $('#sample-selector');
  const currentSampleLabel = $('#current-sample-label');
  const statsSampleLabel = $('#stats-sample-label');
  const dataTableBody = $('#data-table tbody');
  const statsGrid = $('#stats-grid');
  const vsControlHint = $('#vs-control-hint');
  const measurementForm = $('#measurement-form');
  const loadInput = $('#load-input');
  const deformationInput = $('#deformation-input');
  const initialLengthInput = $('#initial-length-input');
  const areaInput = $('#area-input');
  const obsInput = $('#obs-input');
  const undoBtn = $('#undo-last');
  const importCsvBtn = $('#import-csv');
  const exportJsonBtn = $('#export-json');
  const importJsonBtn = $('#import-json-btn');
  const importJsonFile = $('#import-json-file');
  const clearAllBtn = $('#clear-all');
  const analysisTableBody = $('#analysis-table tbody');

  // ---------- Tabs ----------
  function initTabs() {
    $$('.tab').forEach((btn) => {
      btn.addEventListener('click', () => {
        $$('.tab').forEach((b) => b.classList.remove('active'));
        $$('.tab-panel').forEach((p) => p.classList.remove('active'));
        btn.classList.add('active');
        const panel = document.getElementById('tab-' + btn.dataset.tab);
        if (panel) panel.classList.add('active');
        // Re-render panels that depend on current state
        if (btn.dataset.tab === 'analysis') renderAnalysis();
      });
    });
  }

  // ---------- Sample selector ----------
  function renderSampleSelector() {
    sampleSelector.innerHTML = '';
    SAMPLE_NAMES.forEach((name) => {
      const btn = document.createElement('button');
      btn.className = 'sample-btn' + (name === currentSample ? ' active' : '');
      btn.textContent = name;
      btn.addEventListener('click', () => {
        currentSample = name;
        renderAll();
      });
      sampleSelector.appendChild(btn);
    });
  }

  // ---------- Form submission ----------
  function handleFormSubmit(e) {
    e.preventDefault();
    const load = parseFloat(loadInput.value);
    const deformation = parseFloat(deformationInput.value);
    const initialLength = parseFloat(initialLengthInput.value);
    const area = parseFloat(areaInput.value) || 100;
    const obs = obsInput.value.trim();

    if (Number.isNaN(load) || Number.isNaN(deformation) || Number.isNaN(initialLength)) {
      alert('Please enter valid numbers for load, deformation, and initial length.');
      return;
    }

    // Ensure sample exists and update metadata
    const sample = window.BioStorage.ensureSample(state, currentSample);
    sample.initial_length_cm = initialLength;
    sample.area_mm2 = area;

    window.BioStorage.addMeasurement(state, currentSample, {
      load_g: load,
      deformation_cm: deformation,
      obs: obs
    });

    // Reset numeric inputs but keep initial length/area for next entry
    loadInput.value = '';
    deformationInput.value = '';
    obsInput.value = '';
    loadInput.focus();

    renderAll();
  }

  // ---------- Undo last ----------
  function handleUndo() {
    const sample = state.samples[currentSample];
    if (!sample || sample.measurements.length === 0) return;
    if (!confirm(`Remove the last measurement of "${currentSample}"?`)) return;
    window.BioStorage.removeLastMeasurement(state, currentSample);
    renderAll();
  }

  // ---------- CSV import ----------
  function handleImportCsv() {
    const text = prompt(
      'Paste CSV data (one row per line):\nFormat: load_g,deformation_cm\nExample:\n1200,0.15\n1350,0.18'
    );
    if (!text) return;
    const lines = text.trim().split(/\r?\n/);
    let added = 0;
    let skipped = 0;
    lines.forEach((line) => {
      const parts = line.split(/[,;\t]/).map((s) => s.trim());
      if (parts.length < 2) { skipped++; return; }
      const load = parseFloat(parts[0]);
      const def = parseFloat(parts[1]);
      if (Number.isNaN(load) || Number.isNaN(def)) { skipped++; return; }
      const obs = parts[2] || '';
      window.BioStorage.addMeasurement(state, currentSample, {
        load_g: load,
        deformation_cm: def,
        obs: obs
      });
      added++;
    });
    alert(`Imported ${added} measurement(s). Skipped ${skipped} invalid line(s).`);
    renderAll();
  }

  // ---------- Data table ----------
  function renderDataTable() {
    const sample = state.samples[currentSample];
    const measurements = sample ? sample.measurements : [];
    dataTableBody.innerHTML = '';
    if (measurements.length === 0) {
      const tr = document.createElement('tr');
      tr.innerHTML = '<td colspan="4" style="text-align:center;color:#888;">No measurements yet.</td>';
      dataTableBody.appendChild(tr);
      return;
    }
    measurements.forEach((m, idx) => {
      const tr = document.createElement('tr');
      tr.innerHTML = `
        <td>${idx + 1}</td>
        <td>${window.BioStats.fmt(m.load_g, 1)}</td>
        <td>${window.BioStats.fmt(m.deformation_cm, 2)}</td>
        <td>${escapeHtml(m.obs || '')}</td>
      `;
      dataTableBody.appendChild(tr);
    });
  }

  // ---------- Statistics panel (current sample) ----------
  function renderStats() {
    const sample = state.samples[currentSample];
    const measurements = sample ? sample.measurements : [];
    const loads = measurements.map((m) => m.load_g);
    const defs = measurements.map((m) => m.deformation_cm);

    const loadStats = window.BioStats.describe(loads);
    const defStats = window.BioStats.describe(defs);

    statsGrid.innerHTML = '';
    const items = [
      { label: 'n', value: loadStats.n },
      { label: 'Mean load (g)', value: window.BioStats.fmt(loadStats.mean, 2) },
      { label: 'Median load (g)', value: window.BioStats.fmt(loadStats.median, 2) },
      { label: 'Mode load (g)', value: loadStats.mode === null ? '—' : loadStats.mode },
      { label: 'Range load (g)', value: window.BioStats.fmt(loadStats.range, 2) },
      { label: 'Mean def. (cm)', value: window.BioStats.fmt(defStats.mean, 3) },
      { label: 'Median def. (cm)', value: window.BioStats.fmt(defStats.median, 3) },
      { label: 'Range def. (cm)', value: window.BioStats.fmt(defStats.range, 3) }
    ];
    items.forEach((it) => {
      const box = document.createElement('div');
      box.className = 'stat-box';
      box.innerHTML = `<div class="label">${it.label}</div><div class="value">${it.value}</div>`;
      statsGrid.appendChild(box);
    });

    // Percentage vs Control
    if (currentSample === 'Control') {
      vsControlHint.textContent = 'This is the control sample (reference for comparisons).';
    } else {
      const control = state.samples['Control'];
      if (!control || control.measurements.length === 0) {
        vsControlHint.textContent = 'No control data yet. Add measurements to "Control" to see comparisons.';
      } else {
        const controlMean = window.BioStats.mean(control.measurements.map((m) => m.load_g));
        const pct = window.BioStats.percentVsControl(loadStats.mean, controlMean);
        if (pct === null) {
          vsControlHint.textContent = 'No comparison available.';
        } else {
          const sign = pct >= 0 ? '+' : '';
          vsControlHint.textContent = `Mean load vs. Control: ${sign}${pct.toFixed(1)}%`;
        }
      }
    }
  }

  // ---------- Analysis table (all samples) ----------
  function renderAnalysis() {
    analysisTableBody.innerHTML = '';
    const control = state.samples['Control'];
    const controlMean = control && control.measurements.length > 0
      ? window.BioStats.mean(control.measurements.map((m) => m.load_g))
      : null;

    SAMPLE_NAMES.forEach((name) => {
      const sample = state.samples[name];
      const measurements = sample ? sample.measurements : [];
      if (measurements.length === 0) return; // skip empty samples in analysis
      const loads = measurements.map((m) => m.load_g);
      const defs = measurements.map((m) => m.deformation_cm);
      const ls = window.BioStats.describe(loads);
      const ds = window.BioStats.describe(defs);
      let vsControl = '—';
      if (name !== 'Control' && controlMean !== null) {
        const pct = window.BioStats.percentVsControl(ls.mean, controlMean);
        if (pct !== null) {
          const sign = pct >= 0 ? '+' : '';
          vsControl = `${sign}${pct.toFixed(1)}%`;
        }
      }
      const tr = document.createElement('tr');
      tr.innerHTML = `
        <td>${name}</td>
        <td>${ls.n}</td>
        <td>${window.BioStats.fmt(ls.mean, 2)}</td>
        <td>${window.BioStats.fmt(ls.median, 2)}</td>
        <td>${ls.mode === null ? '—' : ls.mode}</td>
        <td>${window.BioStats.fmt(ls.range, 2)}</td>
        <td>${window.BioStats.fmt(ds.mean, 3)}</td>
        <td>${window.BioStats.fmt(ds.range, 3)}</td>
        <td>${vsControl}</td>
      `;
      analysisTableBody.appendChild(tr);
    });
    if (analysisTableBody.children.length === 0) {
      const tr = document.createElement('tr');
      tr.innerHTML = '<td colspan="9" style="text-align:center;color:#888;">No data yet. Add measurements in the Data Entry tab.</td>';
      analysisTableBody.appendChild(tr);
    }
  }

  // ---------- JSON import/export ----------
  function handleExportJson() {
    window.BioStorage.exportStateToJSON(state);
  }

  function handleImportJsonClick() {
    importJsonFile.click();
  }

  function handleImportJsonFile(e) {
    const file = e.target.files[0];
    if (!file) return;
    window.BioStorage.importStateFromJSON(file, (err, newState) => {
      if (err) {
        alert('Could not import file: ' + err.message);
        return;
      }
      state = newState;
      currentSample = 'Control';
      teamInput.value = state.team || '';
      renderAll();
      alert('Data imported successfully.');
    });
    importJsonFile.value = ''; // allow re-importing same file
  }

  function handleClearAll() {
    if (!confirm('This will delete ALL data. Are you sure?')) return;
    state = window.BioStorage.clearAllData();
    currentSample = 'Control';
    teamInput.value = '';
    renderAll();
  }

  // ---------- Team input ----------
  function initTeamInput() {
    teamInput.value = state.team || '';
    teamInput.addEventListener('input', () => {
      state.team = teamInput.value.trim();
      window.BioStorage.saveState(state);
    });
  }

  // ---------- Render everything ----------
  function renderAll() {
    currentSampleLabel.textContent = currentSample;
    statsSampleLabel.textContent = currentSample;
    renderSampleSelector();
    renderDataTable();
    renderStats();
    renderAnalysis();
  }

  // ---------- Utility ----------
  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  // ---------- Init ----------
  function init() {
    initTabs();
    initTeamInput();
    measurementForm.addEventListener('submit', handleFormSubmit);
    undoBtn.addEventListener('click', handleUndo);
    importCsvBtn.addEventListener('click', handleImportCsv);
    exportJsonBtn.addEventListener('click', handleExportJson);
    importJsonBtn.addEventListener('click', handleImportJsonClick);
    importJsonFile.addEventListener('change', handleImportJsonFile);
    clearAllBtn.addEventListener('click', handleClearAll);
    renderAll();
  }

  document.addEventListener('DOMContentLoaded', init);
})();
