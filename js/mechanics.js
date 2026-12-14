/* ============================================================
   mechanics.js — Stress-strain calculations (placeholder for S4)
   Full implementation will come in phase S4.
   ============================================================ */

const GRAVITY = 9.81;

/** Stress in MPa: load (g) → force (N) → N/mm² */
function stressMPa(loadG, areaMm2) {
  const forceN = (loadG * GRAVITY) / 1000;
  return forceN / areaMm2;
}

/** Strain: (L - L0) / L0 */
function strain(deformationCm, initialLengthCm) {
  return deformationCm / initialLengthCm;
}

window.BioMechanics = {
  GRAVITY,
  stressMPa,
  strain
};
