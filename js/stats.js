/* ============================================================
   stats.js — Descriptive statistics
   ============================================================ */

function mean(arr) {
  if (!arr || arr.length === 0) return null;
  return arr.reduce((a, b) => a + b, 0) / arr.length;
}

function median(arr) {
  if (!arr || arr.length === 0) return null;
  const sorted = [...arr].sort((a, b) => a - b);
  const mid = Math.floor(sorted.length / 2);
  return sorted.length % 2 === 0
    ? (sorted[mid - 1] + sorted[mid]) / 2
    : sorted[mid];
}

function mode(arr) {
  if (!arr || arr.length === 0) return null;
  const freq = {};
  let maxFreq = 0;
  for (const v of arr) {
    freq[v] = (freq[v] || 0) + 1;
    if (freq[v] > maxFreq) maxFreq = freq[v];
  }
  if (maxFreq === 1) return null; // todos aparecen una vez → sin moda
  const modes = Object.keys(freq).filter(k => freq[k] === maxFreq);
  return modes.length === 1 ? Number(modes[0]) : modes.map(Number).join(', ');
}

function range(arr) {
  if (!arr || arr.length === 0) return null;
  return Math.max(...arr) - Math.min(...arr);
}

function describe(arr) {
  return {
    n: arr ? arr.length : 0,
    mean: mean(arr),
    median: median(arr),
    mode: mode(arr),
    range: range(arr)
  };
}

function percentVsControl(value, controlValue) {
  if (controlValue === null || controlValue === 0 || value === null) return null;
  return ((value - controlValue) / controlValue) * 100;
}

function fmt(value, decimals = 2) {
  if (value === null || value === undefined || Number.isNaN(value)) return '—';
  return Number(value).toFixed(decimals);
}

window.BioStats = { mean, median, mode, range, describe, percentVsControl, fmt };