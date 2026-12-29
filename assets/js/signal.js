/*
 * signal.js — signal and data-reduction helpers for the experimental-hypersonics lessons (16–18):
 * FFT, Welch power spectra and cross-spectra, Butterworth magnitude, aliasing, ADC resolution,
 * Cook–Felderman heat flux, Planck radiance, schlieren and FLDI response.
 * Works in the browser (window.SIG) and in Node (module.exports) so tests/validate.js can check it.
 * The definitions follow MATLAB's conventions (pwelch one-sided PSD, symmetric hann) so numbers
 * on the site can be compared with a MATLAB session.
 */
(function (root) {
  "use strict";

  // ---------- seeded random numbers ----------
  function rng(seed) {
    let s = (seed >>> 0) || 1;
    const u = () => { s = (s * 1664525 + 1013904223) >>> 0; return (s + 0.5) / 4294967296; };
    let spare = null;
    const n = () => { // standard normal, Box–Muller
      if (spare !== null) { const v = spare; spare = null; return v; }
      const a = u(), b = u(), r = Math.sqrt(-2 * Math.log(a));
      spare = r * Math.sin(2 * Math.PI * b);
      return r * Math.cos(2 * Math.PI * b);
    };
    return { u, n };
  }

  // ---------- FFT (radix-2, in place) ----------
  function fft(re, im) {
    const N = re.length;
    if (N & (N - 1)) throw new Error("fft length must be a power of 2");
    for (let i = 1, j = 0; i < N; i++) {
      let bit = N >> 1;
      for (; j & bit; bit >>= 1) j ^= bit;
      j ^= bit;
      if (i < j) { [re[i], re[j]] = [re[j], re[i]]; [im[i], im[j]] = [im[j], im[i]]; }
    }
    for (let len = 2; len <= N; len <<= 1) {
      const ang = -2 * Math.PI / len, wr = Math.cos(ang), wi = Math.sin(ang);
      for (let i = 0; i < N; i += len) {
        let cr = 1, ci = 0;
        for (let k = 0; k < len / 2; k++) {
          const a = i + k, b = a + len / 2;
          const tr = re[b] * cr - im[b] * ci, ti = re[b] * ci + im[b] * cr;
          re[b] = re[a] - tr; im[b] = im[a] - ti; re[a] += tr; im[a] += ti;
          const nr = cr * wr - ci * wi; ci = cr * wi + ci * wr; cr = nr;
        }
      }
    }
  }

  // ---------- windows ----------
  // MATLAB hann(N) is symmetric: 0.5(1 − cos(2πn/(N−1))), n = 0..N−1.
  const hann = N => Array.from({ length: N }, (_, n) => 0.5 * (1 - Math.cos(2 * Math.PI * n / (N - 1))));
  const rect = N => new Array(N).fill(1);
  // Equivalent noise bandwidth, in bins
  const enbw = w => w.length * w.reduce((s, v) => s + v * v, 0) / w.reduce((s, v) => s + v, 0) ** 2;

  // ---------- Welch spectra ----------
  function segments(n, N, noverlap) {
    const step = N - noverlap, out = [];
    for (let s = 0; s + N <= n; s += step) out.push(s);
    return out;
  }
  // One-sided PSD (units²/Hz), matching MATLAB pwelch(x, w, noverlap, N, fs).
  function welch(x, fs, N, overlap = 0.5, win = "hann", detrend = false) {
    const w = win === "rect" ? rect(N) : hann(N), U = w.reduce((s, v) => s + v * v, 0);
    const starts = segments(x.length, N, Math.floor(N * overlap));
    const P = new Array(N / 2 + 1).fill(0);
    starts.forEach(s0 => {
      let mean = 0;
      if (detrend) { for (let i = 0; i < N; i++) mean += x[s0 + i]; mean /= N; }
      const re = new Array(N), im = new Array(N).fill(0);
      for (let i = 0; i < N; i++) re[i] = (x[s0 + i] - mean) * w[i];
      fft(re, im);
      for (let k = 0; k <= N / 2; k++) P[k] += re[k] * re[k] + im[k] * im[k];
    });
    const K = starts.length || 1;
    for (let k = 0; k <= N / 2; k++) P[k] *= (k === 0 || k === N / 2 ? 1 : 2) / (fs * U * K);
    const f = P.map((_, k) => k * fs / N);
    return { f, P, K, df: fs / N };
  }
  // Cross-spectrum phase (of conj(X)·Y, as in MATLAB cpsd(x, y)) and magnitude-squared coherence (mscohere).
  function cross(x, y, fs, N, overlap = 0.5) {
    const w = hann(N), starts = segments(x.length, N, Math.floor(N * overlap));
    const Pxx = new Array(N / 2 + 1).fill(0), Pyy = Pxx.slice(), Cr = Pxx.slice(), Ci = Pxx.slice();
    starts.forEach(s0 => {
      const xr = new Array(N), xi = new Array(N).fill(0), yr = new Array(N), yi = new Array(N).fill(0);
      for (let i = 0; i < N; i++) { xr[i] = x[s0 + i] * w[i]; yr[i] = y[s0 + i] * w[i]; }
      fft(xr, xi); fft(yr, yi);
      for (let k = 0; k <= N / 2; k++) {
        Pxx[k] += xr[k] ** 2 + xi[k] ** 2; Pyy[k] += yr[k] ** 2 + yi[k] ** 2;
        Cr[k] += xr[k] * yr[k] + xi[k] * yi[k]; Ci[k] += xr[k] * yi[k] - xi[k] * yr[k];
      }
    });
    const f = [], phase = [], coh = [];
    for (let k = 0; k <= N / 2; k++) {
      f.push(k * fs / N);
      phase.push(Math.atan2(Ci[k], Cr[k]));
      coh.push((Cr[k] ** 2 + Ci[k] ** 2) / (Pxx[k] * Pyy[k] || 1));
    }
    return { f, phase, coh, K: starts.length };
  }
  // ∫ P df between f1 and f2 (trapezoid over the bins inside the band, like trapz(f(in), P(in)))
  function bandpower(f, P, f1, f2) {
    let s = 0;
    for (let k = 1; k < f.length; k++) if (f[k - 1] >= f1 && f[k] <= f2) s += 0.5 * (P[k - 1] + P[k]) * (f[k] - f[k - 1]);
    return s;
  }

  // ---------- filters and sampling ----------
  const butterMag = (f, fc, n) => 1 / Math.sqrt(1 + Math.pow(f / fc, 2 * n));
  // Frequency at which a tone at f appears after sampling at fs (folded into 0..fs/2)
  function alias(f, fs) { const r = ((f % fs) + fs) % fs; return r > fs / 2 ? fs - r : r; }
  // Ideal ADC: LSB size, ideal SNR of a full-scale sine, rms quantization noise
  const adc = (range, bits) => ({ lsb: range / Math.pow(2, bits), snr: 6.02 * bits + 1.76, qnoise: range / Math.pow(2, bits) / Math.sqrt(12) });

  // ---------- heat flux from surface temperature ----------
  // Cook–Felderman (1966): T_s piecewise linear between samples. e = √(ρck).
  function cookFelderman(t, T, e) {
    const q = new Array(t.length).fill(0), c = 2 * e / Math.sqrt(Math.PI);
    for (let n = 1; n < t.length; n++) {
      let s = 0;
      for (let i = 1; i <= n; i++) s += (T[i] - T[i - 1]) / (Math.sqrt(t[n] - t[i]) + Math.sqrt(t[n] - t[i - 1]));
      q[n] = c * s;
    }
    return q;
  }
  // Semi-infinite surface temperature rise for a step in heat flux q at t = 0
  const stepRise = (q, t, e) => (t > 0 ? 2 * q * Math.sqrt(t) / (Math.sqrt(Math.PI) * e) : 0);

  // ---------- radiation ----------
  const C1 = 1.191042972e-16, C2 = 1.438776877e-2, SIGMA = 5.670374419e-8; // 2hc² (W m²/sr), hc/k (m K), Stefan–Boltzmann
  // Blackbody spectral radiance, W/(m² sr m), λ in m
  const planck = (lam, T) => C1 / Math.pow(lam, 5) / (Math.exp(C2 / (lam * T)) - 1);
  // Band radiance, W/(m² sr), λ1, λ2 in μm (midpoint rule)
  function band(T, l1, l2, n = 200) {
    let s = 0;
    const h = (l2 - l1) / n * 1e-6;
    for (let i = 0; i < n; i++) s += planck((l1 + (i + 0.5) * (l2 - l1) / n) * 1e-6, T) * h;
    return s;
  }

  // ---------- optics ----------
  const GLADSTONE_AIR = 2.26e-4; // m³/kg, visible light
  // Schlieren deflection angle (rad) through span L of a 2-D gradient dρ/dy (n₀ ≈ 1)
  const schlierenAngle = (drhody, L, K = GLADSTONE_AIR) => K * L * drhody;
  // FLDI response to a sinusoidal disturbance of wavenumber k along the beam separation Δx,
  // for Gaussian beams of 1/e² radius w at that plane: |H| = |2 sin(kΔx/2)| e^(−k²w²/8)
  const fldiH = (k, dx, w) => Math.abs(2 * Math.sin(k * dx / 2)) * Math.exp(-k * k * w * w / 8);
  const rayleigh = (w0, lam) => Math.PI * w0 * w0 / lam;
  const beamW = (w0, z, zR) => w0 * Math.sqrt(1 + (z / zR) ** 2);

  // ---------- Ludwieg-tube run conditions ----------
  // The gas in the tube expands isentropically from (p_i, T_i): T₀ = T_i (p₀/p_i)^((γ−1)/γ).
  const T0fromP0 = (p0, pi, Ti, g = 1.4) => Ti * Math.pow(p0 / pi, (g - 1) / g);

  const SIG = { rng, fft, hann, rect, enbw, welch, cross, bandpower, butterMag, alias, adc, cookFelderman, stepRise, planck, band, SIGMA,
    GLADSTONE_AIR, schlierenAngle, fldiH, rayleigh, beamW, T0fromP0 };
  if (typeof module !== "undefined" && module.exports) module.exports = SIG;
  else root.SIG = SIG;
})(typeof window !== "undefined" ? window : this);
