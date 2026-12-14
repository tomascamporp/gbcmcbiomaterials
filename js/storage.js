/* ============================================================
   storage.js — LocalStorage persistence + JSON import/export
   Single source of truth for data structure.
   ============================================================ */

const STORAGE_KEY = 'bioengineering_station_data_v1';

/** Default empty state */
function defaultState() {
  return {
    version: 1,
    lastUpdated: new Date().toISOString(),
    team: '',
    samples: {}
  };
}

/** Load state from localStorage (or return default) */
function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return defaultState();
    const parsed = JSON.parse(raw);
    // Basic validation
    if (!parsed.samples) parsed.samples = {};
    return parsed;
  } catch (e) {
    console.warn('Could not parse saved data, starting fresh.', e);
    return defaultState();
  }
}

/** Save state to localStorage */
function saveState(state) {
  state.lastUpdated = new Date().toISOString();
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  return state;
}

/** Ensure a sample exists in the state */
function ensureSample(state, sampleName) {
  if (!state.samples[sampleName]) {
    state.samples[sampleName] = {
      initial_length_cm: 5.0,
      area_mm2: 100,
      measurements: []
    };
  }
  return state.samples[sampleName];
}

/** Add a measurement to a sample */
function addMeasurement(state, sampleName, measurement) {
  const sample = ensureSample(state, sampleName);
  sample.measurements.push(measurement);
  return saveState(state);
}

/** Remove the last measurement of a sample */
function removeLastMeasurement(state, sampleName) {
  const sample = state.samples[sampleName];
  if (!sample || sample.measurements.length === 0) return state;
  sample.measurements.pop();
  return saveState(state);
}

/** Clear all data */
function clearAllData() {
  localStorage.removeItem(STORAGE_KEY);
  return defaultState();
}

/** Export state as downloadable JSON file */
function exportStateToJSON(state) {
  const blob = new Blob([JSON.stringify(state, null, 2)], {
    type: 'application/json'
  });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  const date = new Date().toISOString().slice(0, 10);
  a.href = url;
  a.download = `BioEngineering_Data_${date}.json`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

/** Import state from a JSON file */
function importStateFromJSON(file, onDone) {
  const reader = new FileReader();
  reader.onload = (e) => {
    try {
      const parsed = JSON.parse(e.target.result);
      if (!parsed.samples) throw new Error('Invalid file: missing "samples".');
      saveState(parsed);
      onDone(null, parsed);
    } catch (err) {
      onDone(err, null);
    }
  };
  reader.readAsText(file);
}

// Expose globally (no modules, simpler for GitHub Pages)
window.BioStorage = {
  STORAGE_KEY,
  defaultState,
  loadState,
  saveState,
  ensureSample,
  addMeasurement,
  removeLastMeasurement,
  clearAllData,
  exportStateToJSON,
  importStateFromJSON
};
