/*
 * gen-mcq.js — cumulative Part I questions in the style of the course's Exam 1 and Exam 2 multiple-choice
 * sections: thin-airfoil theory, viscous flow read off XFLR5/FLOW5-style wall-shear and C_p plots,
 * finite-wing plots (induced angle, loads, span efficiency), delta wings, stability effect tables,
 * the tail volume coefficient, and compressible-flow curve reading. Registered with exam: "F".
 * Questions and figures are original; figures are drawn from the site's own models.
 */
(function (root) {
  "use strict";
  const GD = root.GD || require("../gasdyn.js");
  const AQ = root.AQ || require("./engine.js");
  const AQH = root.AQH || require("./gen-exam2.js");
  const R = AQ.R;
  const reg = (id, meta, gen) => AQ.register(id, Object.assign({ exam: "F", part: "I" }, meta), gen);
  const mc = (q, right, wrong, sol, pts = 2) => { const w = [...new Set(wrong.filter(x => x !== right))]; const ch = R.shuffle([right, ...w]); return { type: "mc", q, choices: ch, answer: ch.indexOf(right), sol, pts }; };
  const bank = list => () => { const it = R.pick(list); return mc(`<p>${it.q}</p>`, it.a, it.w, `<p>${it.why}</p>`); };
  const COL = ["var(--accent)", "var(--hot)", "var(--accent-2)", "var(--text)"];

  // small SVG plot: curves [{x, y, dash, color, label, lx, ly}], points [{x, y, label}]
  function plot(o) {
    const W = o.w || 300, H = o.h || 170, m = { l: 34, r: 10, t: 12, b: 30 }, [x0, x1] = o.xr, [y0, y1] = o.yr;
    const X = x => m.l + (x - x0) / (x1 - x0) * (W - m.l - m.r), Y = y => H - m.b - (y - y0) / (y1 - y0) * (H - m.t - m.b);
    let s = `<rect x="${m.l}" y="${m.t}" width="${W - m.l - m.r}" height="${H - m.t - m.b}" fill="none" stroke="var(--border)"/>`;
    if (y0 < 0 && y1 > 0) s += `<line x1="${m.l}" x2="${W - m.r}" y1="${Y(0)}" y2="${Y(0)}" stroke="var(--muted)" stroke-width="0.8"/>`;
    (o.curves || []).forEach((c, k) => {
      const lo = Math.min(y0, y1), hi = Math.max(y0, y1), d = c.x.map((x, i) => `${i ? "L" : "M"}${X(x).toFixed(1)} ${Y(Math.max(lo, Math.min(hi, c.y[i]))).toFixed(1)}`).join(" ");
      s += `<path d="${d}" fill="none" stroke="${c.color || COL[k % 4]}" stroke-width="1.8"${c.dash ? ` stroke-dasharray="${c.dash}"` : ""}/>`;
      if (c.label && o.legend) { const ly = m.t + 14 + 15 * k, lx = o.legend === "right" ? W - m.r - 70 : m.l + 8; s += `<line x1="${lx}" x2="${lx + 26}" y1="${ly - 4}" y2="${ly - 4}" stroke="${c.color || COL[k % 4]}" stroke-width="2"${c.dash ? ` stroke-dasharray="${c.dash}"` : ""}/><text x="${lx + 31}" y="${ly}" font-size="11" font-weight="700" fill="${c.color || COL[k % 4]}">${c.label}</text>`; }
      else if (c.label) s += `<text x="${X(c.lx)}" y="${Y(c.ly)}" font-size="11" font-weight="700" fill="${c.color || COL[k % 4]}">${c.label}</text>`;
    });
    (o.points || []).forEach(p => { s += `<circle cx="${X(p.x)}" cy="${Y(p.y)}" r="2.5" fill="var(--text)"/><text x="${X(p.x) + (p.dx || 3)}" y="${Y(p.y) + (p.dy || -5)}" font-size="11" font-weight="700" fill="var(--text)">${p.label}</text>`; });
    s += `<text x="${(m.l + W - m.r) / 2}" y="${H - 2}" font-size="10" text-anchor="middle" fill="var(--muted)">${o.xl || ""}</text><text x="4" y="${m.t + 4}" font-size="10" fill="var(--muted)">${o.yl || ""}</text>`;
    (o.xt || []).forEach(t => { s += `<text x="${X(t)}" y="${H - 16}" font-size="9" text-anchor="middle" fill="var(--muted)">${t}</text>`; });
    return `<svg viewBox="0 0 ${W} ${H}" class="aq-svg" style="width:${o.css || "100%"};max-width:${W * 1.6}px">${s}</svg>`;
  }
  const lin = (a, b, n) => Array.from({ length: n }, (_, i) => a + (b - a) * i / (n - 1));

  // =====================================================================================
  // Exam 1 topics: thin-airfoil theory, viscous flow, high lift
  // =====================================================================================
  reg("E1-thin", { title: "Thin-airfoil theory and circulation", group: "Exam 1 topics" }, bank([
    { q: "According to thin-airfoil theory, for a thin symmetric airfoil at a positive angle of attack…", a: "the aerodynamic center and the center of pressure are both at the quarter chord", w: ["the aerodynamic center is at the quarter chord and the center of pressure at the half chord", "the aerodynamic center is at the half chord and the center of pressure at the quarter chord", "the aerodynamic center is at the quarter chord and the center of pressure moves with α"], why: "For a symmetric airfoil c_m,c/4 = 0, so the resultant acts at c/4 at every α: center of pressure and aerodynamic center coincide. With camber they separate." },
    { q: "For a positively cambered airfoil, as the lift coefficient increases, thin-airfoil theory predicts that the center of pressure…", a: "moves forward, approaching the quarter chord", w: ["stays fixed at the quarter chord", "moves aft toward the trailing edge", "moves forward, ahead of the quarter chord"], why: "x_cp/c = 1/4 − c_m,c/4/c_l. With c_m,c/4 < 0 the center of pressure is behind c/4, and as c_l grows the second term shrinks, so x_cp moves forward toward (never past) the quarter chord." },
    { q: "According to thin-airfoil theory, adding positive camber to a symmetric airfoil…", a: "shifts the lift curve to the left (α_L=0 < 0) without changing its slope", w: ["increases the lift-curve slope", "shifts the lift curve to the right (α_L=0 > 0)", "makes c_m,c/4 positive"], why: "c_l = 2π(α − α_L=0): camber only changes α_L=0 (negative for positive camber) and makes c_m,c/4 negative; the slope stays 2π per radian." },
    { q: "For inviscid flow over an airfoil at a given angle of attack there are infinitely many potential-flow solutions, each with a different circulation. The physically realistic one is selected by…", a: "requiring the flow to leave the sharp trailing edge smoothly (the Kutta condition)", w: ["the no-slip condition on the surface", "requiring the stagnation point to be at the leading edge", "requiring the circulation to be zero"], why: "The Kutta condition fixes Γ so the rear stagnation point sits at the trailing edge (γ(TE) = 0). In reality viscosity enforces it." },
    { q: "An airfoil starts from rest and sheds a starting vortex from its trailing edge. By Kelvin's circulation theorem, the circulation around the airfoil is…", a: "equal in magnitude and opposite in direction to the starting vortex", w: ["zero", "equal in magnitude and in the same direction as the starting vortex", "twice the strength of the starting vortex"], why: "The total circulation of a curve enclosing both the airfoil and the wake stays zero (it was zero at rest), so Γ_airfoil = −Γ_starting vortex." },
    { q: "In the fundamental equation of thin-airfoil theory, V∞(α − dz_c/dx) = (1/2π)∫γ(ξ)dξ/(x − ξ), the integral on the right side represents…", a: "the velocity normal to the chord line induced at x by the vortex sheet", w: ["the component of the freestream normal to the camber line", "the total circulation around the airfoil", "the jump in tangential velocity across the vortex sheet"], why: "Each element γdξ induces γdξ/(2π(x − ξ)) normal to the chord at x; the equation says this cancels the freestream component normal to the camber line (flow tangency)." },
    { q: "A typical minimum drag coefficient for a single-element airfoil at a chord Reynolds number of about 3 × 10⁵ is about (1 count = 0.0001)…", a: "80 drag counts", w: ["8 drag counts", "800 drag counts", "8000 drag counts"], why: "Section c_d,min is typically 0.006–0.01 at moderate Reynolds numbers: tens of counts, mostly skin friction." },
    { q: "A typical maximum lift coefficient for a single-element airfoil at a chord Reynolds number of about 3 × 10⁵ is about…", a: "1.5", w: ["0.05", "0.5", "15"], why: "Clean single-element airfoils reach c_l,max ≈ 1.2–1.6; high-lift systems raise it to roughly 2.5–3.5." },
    { q: "In thin-airfoil theory, the lift coefficient depends on the Fourier coefficients A₀ and A₁ as…", a: "c_l = π(2A₀ + A₁)", w: ["c_l = πA₁", "c_l = 2πA₀", "c_l = π(A₁ − A₂)/4"], why: "c_l = π(2A₀ + A₁) and c_m,c/4 = (π/4)(A₂ − A₁), with A₀ = α − (1/π)∫(dz_c/dx)dθ and Aₙ = (2/π)∫(dz_c/dx)cos nθ dθ." },
    { q: "The wing-tip vortices of a lifting wing induce…", a: "downwash between the tips and upwash outboard of the tips", w: ["upwash between the tips and downwash outboard of them", "downwash everywhere", "upwash everywhere"], why: "Each tip vortex rotates up outboard and down inboard (as the high-pressure air from below curls up around the tip)." },
    { q: "The downwash induced by the trailing vortices of a finite wing…", a: "decreases the effective angle of attack and tilts the lift vector aft, creating induced drag", w: ["increases the effective angle of attack above the geometric angle", "decreases the effective angle of attack but has no effect on drag", "only affects the flow outboard of the wing tips"], why: "α_eff = α − α_i; the local lift is perpendicular to the local relative wind, which is tilted down by α_i, so it has a streamwise component D_i′ = L′α_i." },
    { q: "Compared with the clean airfoil, a trailing-edge flap mainly ____, while a leading-edge slat mainly ____.", a: "shifts the lift curve up and to the left; extends the lift curve to a higher stall angle", w: ["extends the lift curve to a higher stall angle; shifts the lift curve up and to the left", "increases the lift-curve slope; decreases the lift-curve slope", "decreases c_l,max; decreases the stall angle"], why: "Flaps add camber (α_L=0 more negative, higher c_l,max); slats delay leading-edge separation." },
    { q: "An airfoil whose lift curve rounds over gradually near c_l,max and decreases gently after stall is most likely…", a: "relatively thick (trailing-edge stall)", w: ["relatively thin", "a flat plate", "without boundary-layer separation"], why: "Thick sections stall from the trailing edge forward, gently; moderately thick sections show abrupt leading-edge stall (bubble bursting); very thin ones show thin-airfoil stall." },
  ]));

  // ---------- wall-shear (τ_w) plot reading ----------
  // builds one surface's τ_w(x) curve; returns {x, y, feats}
  function tauCurve(kind, sc) {
    const x = lin(0.005, 1, 240), y = [], f = {};
    if (kind === "bubble") { // laminar decay → laminar separation xs → small reversed flow → turbulent reattachment xr → peak → turbulent decay
      const xs = sc.xs, xr = sc.xr, pk = sc.pk;
      x.forEach(v => {
        if (v < xs) y.push(sc.a * Math.pow(1 - v / xs, 1.4) + 0.0006 * (1 - v / xs) * 0);
        else if (v < xr) y.push(-0.00025 * Math.sin(Math.PI * (v - xs) / (xr - xs)));
        else { const t = v - xr; y.push(pk * (1 - Math.exp(-t / 0.025)) * (1 - 0.45 * t / (1 - xr))); }
      });
      f.lamSep = xs; f.turbReatt = xr; f.turbStart = Math.min(0.98, xr + 0.08); f.lamStart = xs * 0.35;
    } else if (kind === "natural") { // laminar decay to a small positive value, then transition (sharp rise) with no separation
      const xt = sc.xt, pk = sc.pk, lo = 0.0007;
      x.forEach(v => {
        if (v < xt) y.push(lo + (sc.a - lo) * Math.pow(1 - v / xt, 1.6));
        else { const t = v - xt; y.push(lo + (pk - lo) * (1 - Math.exp(-t / 0.02)) * (1 - 0.4 * t / (1 - xt))); }
      });
      f.transition = xt; f.turbStart = Math.min(0.98, xt + 0.07); f.lamStart = xt * 0.35;
    } else { // "tsep": natural transition then turbulent separation before the TE
      const xt = sc.xt, pk = sc.pk, xsep = sc.xsep, lo = 0.0007;
      x.forEach(v => {
        if (v < xt) y.push(lo + (sc.a - lo) * Math.pow(1 - v / xt, 1.6));
        else if (v < xsep) { const t = v - xt; const base = lo + (pk - lo) * (1 - Math.exp(-t / 0.02)); y.push(base * (1 - Math.pow((v - xt) / (xsep - xt), 2))); }
        else y.push(-0.0002 * Math.sin(Math.PI * Math.min(1, (v - xsep) / (1 - xsep + 0.02))));
      });
      f.transition = xt; f.turbSep = xsep; f.turbStart = Math.min(xsep - 0.05, xt + 0.07); f.lamStart = xt * 0.35;
    }
    return { x, y, f };
  }
  reg("E1-tau", { title: "Reading a wall-shear-stress plot", group: "Exam 1 topics", maxPer: 1 }, () => {
    const kinds = R.shuffle(["bubble", "natural", "tsep", "bubble"]).slice(0, 2), surf = ["upper", "lower"];
    // the upper surface (more adverse gradient) transitions late, the lower one early, so the two curves separate clearly
    const spec = i => { const x1 = i === 0 ? R.u(0.5, 0.62, 0.01) : R.u(0.15, 0.3, 0.01); return { xs: x1, xr: x1 + R.u(0.08, 0.14, 0.01), xt: x1, pk: i === 0 ? R.u(0.0025, 0.0035, 0.0001) : R.u(0.0045, 0.0055, 0.0001), a: i === 0 ? 0.012 : 0.008, xsep: R.u(0.84, 0.92, 0.01) }; };
    const curves = kinds.map((k, i) => tauCurve(k, spec(i)));
    // number the feature points along each curve
    let n = 0; const pts = [], key = {};
    const add = (ci, name, xv, onZero) => { n++; const c = curves[ci]; let j = c.x.findIndex(v => v >= xv); if (j < 0) j = c.x.length - 1; pts.push({ x: c.x[j], y: onZero ? 0 : c.y[j], label: String(n), dy: onZero ? 12 : -6 }); key[surf[ci] + ":" + name] = String(n); };
    curves.forEach((c, ci) => {
      add(ci, "lamStart", c.f.lamStart);
      if (c.f.lamSep != null) { add(ci, "lamSep", c.f.lamSep, true); add(ci, "turbReatt", c.f.turbReatt, true); }
      if (c.f.transition != null) add(ci, "transition", c.f.transition);
      add(ci, "turbStart", c.f.turbStart);
      if (c.f.turbSep != null) add(ci, "turbSep", c.f.turbSep, true);
      add(ci, "te", 0.995);
    });
    const ask = [];
    surf.forEach(s => {
      ask.push([`Laminar separation on the ${s} surface`, key[s + ":lamSep"] || "None"]);
      ask.push([`Turbulent reattachment on the ${s} surface`, key[s + ":turbReatt"] || "None"]);
      ask.push([`Turbulent separation on the ${s} surface`, key[s + ":turbSep"] || "None"]);
      ask.push([`End of the laminar region on the ${s} surface`, key[s + ":lamSep"] || key[s + ":transition"]]);
      ask.push([`Start of the fully turbulent region on the ${s} surface`, key[s + ":turbStart"]]);
    });
    const items = [], used = new Set();
    R.shuffle(ask).forEach(a => { if (items.length < 4 && a[1] && !used.has(a[1])) { used.add(a[1]); items.push(a); } });
    if (items.length < 3) return null;
    const options = [...Array.from({ length: n }, (_, i) => String(i + 1)), "None"];
    const fig = plot({ xr: [0, 1.02], yr: [-0.001, 0.0125], w: 360, h: 210, xl: "x/c", yl: "τ_w", xt: [0, 0.5, 1], curves: [{ x: curves[0].x, y: curves[0].y, color: "var(--accent-2)", label: "upper", lx: 0.05, ly: 0.0115 }, { x: curves[1].x, y: curves[1].y, color: "var(--accent)", dash: "5 3", label: "lower (dashed)", lx: 0.12, ly: 0.0102 }], points: pts });
    const desc = { bubble: "laminar boundary layer whose τ_w falls to zero (laminar separation), a short region of slightly negative τ_w (a separation bubble), then a sharp rise where the flow becomes turbulent and reattaches, and a fully turbulent region after the peak", natural: "laminar boundary layer whose τ_w falls but stays positive, then a sharp rise (transition) with no separation, and a fully turbulent region after the peak", tsep: "laminar region, transition (sharp rise without separation), a turbulent region, and τ_w falling to zero before the trailing edge (turbulent separation)" };
    return { type: "match", pts: 4, q: `<p>The figure shows the wall shear stress τ<sub>w</sub> from XFLR5/FLOW5 for an airfoil at low speed: solid = upper surface, dashed = lower surface. Numbered points are on the curves (points drawn on the axis are where τ<sub>w</sub> = 0). Choose the point that marks each feature, or "None" if it does not occur.</p>${fig}`,
      items: items.map(i => i[0]), options, answers: items.map(i => options.indexOf(i[1])),
      sol: `<p>Upper surface: ${desc[kinds[0]]}. Lower surface: ${desc[kinds[1]]}.</p><p>Rules: τ<sub>w</sub> = 0 going negative is separation (laminar if it happens before transition, turbulent if after); τ<sub>w</sub> returning through zero with a sharp rise is turbulent reattachment; a sharp rise without a zero crossing is transition; the laminar region ends where the laminar layer separates (or transition begins); the flow is fully turbulent from about the peak after the rise.</p><p>${items.map(i => `${i[0]}: <b>${i[1]}</b>`).join("; ")}.</p>` };
  });
  reg("E1-re", { title: "Wall shear at two Reynolds numbers", group: "Exam 1 topics", maxPer: 1 }, () => {
    const early = R.u(0.25, 0.4, 0.01), late = R.u(0.55, 0.7, 0.01), first = R.pick([1, 2]);
    const c1 = tauCurve("bubble", { xs: first === 1 ? early - 0.06 : late - 0.06, xr: first === 1 ? early + 0.04 : late + 0.04, pk: 0.006, a: 0.009 });
    const c2 = tauCurve("bubble", { xs: first === 2 ? early - 0.06 : late - 0.06, xr: first === 2 ? early + 0.04 : late + 0.04, pk: 0.005, a: 0.012 });
    const fig = plot({ xr: [0, 1.02], yr: [-0.001, 0.0125], w: 340, h: 190, xl: "x/c", yl: "τ_w", xt: [0, 0.5, 1], curves: [{ x: c1.x, y: c1.y, label: "Case 1", lx: (first === 1 ? early : late) + 0.06, ly: 0.0075 }, { x: c2.x, y: c2.y, dash: "5 3", label: "Case 2", lx: (first === 2 ? early : late) + 0.06, ly: 0.0068 }] });
    return mc(`<p>The figure shows the upper-surface wall shear stress for the same airfoil at the same angle of attack at two different Reynolds numbers. Which case has the higher Reynolds number?</p>${fig}`, `Case ${first}`, [`Case ${3 - first}`, "Both have the same Reynolds number", "It cannot be determined from the plot"],
      `<p>Case ${first} transitions (and reattaches) further forward. A higher Reynolds number makes the laminar boundary layer unstable sooner, so transition moves toward the leading edge.</p>`);
  });
  reg("E1-cp", { title: "Reading a C_p plot", group: "Exam 1 topics" }, () => {
    const xs = lin(0.001, 1, 160), peak = R.u(2, 3.2, 0.1);
    const up = xs.map(x => -peak * Math.exp(-x / 0.03) * 0.75 - (peak * 0.45) * (1 - x) ** 1.3 * (1 - Math.exp(-x / 0.01)) - 0.05 * (1 - x));
    const lo = xs.map(x => 1 * Math.exp(-x / 0.02) + 0.18 * (1 - x) * (1 - Math.exp(-x / 0.02)) - 0.02);
    const ib = up.indexOf(Math.min(...up)), ia = lo.indexOf(Math.max(...lo));
    const fig = plot({ xr: [0, 1.02], yr: [1.2, -peak - 0.4], w: 340, h: 200, xl: "x/c", yl: "C_p (negative up)", xt: [0, 0.5, 1], curves: [{ x: xs, y: up, color: "var(--hot)" }, { x: xs, y: lo, color: "var(--hot)" }], points: [{ x: xs[ib], y: up[ib], label: "B" }, { x: xs[ia], y: lo[ia], label: "A", dy: 12 }, { x: 1, y: 0, label: "C", dx: -12 }] });
    const qs = [
      ["The region from A to C is…", "a favorable pressure gradient on the lower surface", ["an adverse pressure gradient on the lower surface", "an adverse pressure gradient on the upper surface", "a favorable pressure gradient on the upper surface"], "From A (C_p ≈ 1, the stagnation point on the lower surface) to the trailing edge the lower-surface C_p falls: pressure decreases in the flow direction, a favorable gradient."],
      ["The region from B to C is…", "an adverse pressure gradient on the upper surface", ["a favorable pressure gradient on the upper surface", "a favorable pressure gradient on the lower surface", "an adverse pressure gradient on the lower surface"], "Behind the suction peak B the upper-surface pressure rises toward the trailing edge: adverse gradient (where separation would start)."],
      ["Point B is…", "the minimum pressure on the upper surface", ["the maximum pressure on the upper surface", "the minimum pressure on the lower surface", "the point where the flow separates"], "B is the suction peak (most negative C_p). It also sets the critical Mach number: the flow first becomes sonic there."],
      ["Point A is…", "the stagnation point (maximum pressure), on the lower surface near the leading edge", ["the minimum pressure on the upper surface", "the trailing edge", "a separation point"], "C_p = 1 only at a stagnation point; at positive α it sits slightly aft of the leading edge on the lower surface."],
      ["Which point's pressure coefficient matters most for estimating the critical Mach number?", "B", ["A", "C", "none of them"], "M_cr is reached when the minimum C_p (the suction peak B) equals C_p,cr."],
    ];
    const it = R.pick(qs);
    return mc(`<p>The plot shows C<sub>p</sub> (negative up) from XFLR5 for a positively cambered airfoil at a positive angle of attack. ${it[0]}</p>${fig}`, it[1], it[2], `<p>${it[3]}</p>`);
  });
  reg("E1-polar", { title: "Drag bucket on an airfoil polar", group: "Exam 1 topics" }, bank([
    { q: "An XFLR5 drag polar (c_l vs c_d) of a natural-laminar-flow airfoil shows a range of c_l where c_d is very low (a 'drag bucket'). The drag is low there because…", a: "the boundary layer stays laminar over a large part of the chord", w: ["the boundary layer is turbulent over most of the chord", "there is no induced drag in that range", "the boundary layer is separated near the trailing edge"], why: "Inside the bucket the pressure distribution keeps favorable gradients over much of both surfaces, delaying transition; outside it transition jumps forward and skin friction rises." },
    { q: "Outside the drag bucket of a laminar-flow airfoil, c_d rises quickly because…", a: "transition moves forward on one surface, so more of it is turbulent", w: ["the airfoil reaches its critical Mach number", "induced drag appears", "the Kutta condition fails"], why: "At higher or lower c_l a suction peak forms near the leading edge on one surface, the gradient behind it is adverse, and transition moves forward." },
  ]));

  // =====================================================================================
  // Exam 2 topics as figures
  // =====================================================================================
  const alphaI = (A, eta) => { const t = Math.acos(-eta); return A.reduce((s, a, j) => s + (2 * j + 1) * a * Math.sin((2 * j + 1) * t), 0) / Math.sin(t); };
  reg("E2-alphai", { title: "Induced angle along the span: match the wing", group: "Exam 2 topics", maxPer: 1 }, () => {
    const AR = R.pick([6, 8, 10]), etas = lin(0, 0.97, 80);
    const rect = AQH.liftingLine({ AR, lam: 1, alphaDeg: 5, N: 20 }), tap = AQH.liftingLine({ AR, lam: 0.2, alphaDeg: 5, N: 20 });
    const CL = 0.5, s = w => CL / w.CL; // same C_L for all
    const cur = [{ n: "Rectangular planform", y: etas.map(e => alphaI(rect.A, e) * s(rect) * 180 / Math.PI) }, { n: "Elliptic planform", y: etas.map(() => CL / (Math.PI * AR) * 180 / Math.PI) }, { n: "Tapered planform, λ = 0.2", y: etas.map(e => alphaI(tap.A, e) * s(tap) * 180 / Math.PI) }];
    const order = R.shuffle([0, 1, 2]), L = ["A", "B", "C"];
    const ymax = Math.max(...cur.flatMap(c => c.y)) * 1.25;
    const fig = plot({ legend: true, xr: [0, 1], yr: [0, ymax], w: 340, h: 200, xl: "2y/b (root = 0, tip = 1)", yl: "α_i (deg)", xt: [0, 0.5, 1], curves: order.map((k, j) => ({ x: etas, y: cur[k].y, dash: ["", "6 3", "2 3"][j], label: L[j], lx: [0.85, 0.3, 0.55][j], ly: cur[k].y[[70, 25, 46][j]] + ymax * 0.04 })) });
    return { type: "match", pts: 3, q: `<p>The figure shows the induced angle of attack α<sub>i</sub> along the semispan for three untwisted wings with AR = ${AR}, the same airfoil and the same lift coefficient. Match each wing to its curve.</p>${fig}`, items: cur.map(c => c.n), options: L, answers: [0, 1, 2].map(k => order.indexOf(k)),
      sol: `<p>Elliptic loading has uniform downwash, a flat α<sub>i</sub> = C<sub>L</sub>/(πAR). A rectangular wing is overloaded toward the tips relative to elliptic, so its α<sub>i</sub> rises toward the tip. A strongly tapered wing (λ = 0.2) carries relatively more load inboard of the tips and its α<sub>i</sub> falls outboard before turning up very near the tip.</p>` };
  });
  reg("E2-cl0load", { title: "Load distribution of a twisted wing at C_L = 0", group: "Exam 2 topics", maxPer: 1 }, () => {
    const washout = R.rnd() < 0.7, e = lin(-1, 1, 101);
    const shapes = { m: e.map(x => Math.sqrt(1 - x * x) * (Math.cos(Math.PI * x) * 0.8 + 0.25) - 0.1 * Math.sqrt(1 - x * x)), w: e.map(x => -(Math.sqrt(1 - x * x) * (Math.cos(Math.PI * x) * 0.8 + 0.25) - 0.1 * Math.sqrt(1 - x * x))), z: e.map(() => 0), el: e.map(x => Math.sqrt(1 - x * x)) };
    const keys = R.shuffle(["m", "w", "z", "el"]), L = ["(a)", "(b)", "(c)", "(d)"];
    const figs = keys.map((k, j) => `<figure style="display:inline-block;width:46%;margin:.2rem">${plot({ xr: [-1, 1], yr: [-1.1, 1.2], w: 200, h: 120, yl: "L′  " + L[j], xt: [-1, 0, 1], curves: [{ x: e, y: shapes[k] }] })}</figure>`).join("");
    const right = washout ? "m" : "w";
    return mc(`<p>A tapered wing with ${washout ? "washout (tips twisted nose-down)" : "wash-in (tips twisted nose-up)"} is set to the angle of attack at which its lift coefficient is zero. Which plot shows its spanwise load distribution?</p><div>${figs}</div>`, L[keys.indexOf(right)], L.filter((_, j) => keys[j] !== right),
      `<p>At C<sub>L</sub> = 0 only the basic loading remains: it integrates to zero lift but is not zero everywhere. ${washout ? "With washout the root works at a positive and the tips at a negative angle, so the load is up inboard and down near the tips." : "With wash-in the tips are at a positive and the root at a negative angle, so the load is down inboard and up near the tips."} Because Γ(y) varies, trailing vortices are shed and C<sub>Di</sub> &gt; 0 even though C<sub>L</sub> = 0.</p>`);
  });
  reg("E2-delta-cp", { title: "Delta-wing upper-surface suction", group: "Exam 2 topics", maxPer: 1 }, () => {
    const e = lin(-1, 1, 161), L = ["(a)", "(b)", "(c)", "(d)"];
    const shapes = { hump: e.map(x => Math.sqrt(1 - x * x)), two: e.map(x => 0.25 + Math.exp(-((Math.abs(x) - 0.68) ** 2) / 0.008)), edge: e.map(x => 0.2 + 0.9 * Math.exp(-(1 - Math.abs(x)) / 0.04)), flat: e.map(() => 0.6) };
    const keys = R.shuffle(Object.keys(shapes));
    const figs = keys.map((k, j) => `<figure style="display:inline-block;width:46%;margin:.2rem">${plot({ xr: [-1, 1], yr: [0, 1.3], w: 200, h: 120, yl: "−C_p  " + L[j], xt: [-1, 0, 1], curves: [{ x: e, y: shapes[k] }] })}</figure>`).join("");
    return mc(`<p>A thin delta wing with sharp leading edges is at a moderate angle of attack (well below stall). Which plot best represents the upper-surface suction −C<sub>p</sub> across the span at one chordwise station (horizontal axis: y/(b/2), local semispan)?</p><div>${figs}</div>`, L[keys.indexOf("two")], L.filter((_, j) => keys[j] !== "two"),
      `<p>The separated leading-edge shear layers roll up into two vortices lying above the wing, inboard of the leading edges. Their low-pressure cores produce two suction peaks with weaker suction between them: this is the vortex lift.</p>`);
  });
  reg("E2-isen-curves", { title: "Identify isentropic ratio curves", group: "Exam 2 topics", maxPer: 1 }, () => {
    const M = lin(0, 3, 90), I = GD.isen, cur = [{ n: "T/T₀", y: M.map(m => 1 / I.T0_T(m, 1.4)) }, { n: "p/p₀", y: M.map(m => 1 / I.p0_p(m, 1.4)) }, { n: "ρ/ρ₀", y: M.map(m => 1 / I.rho0_rho(m, 1.4)) }];
    const order = R.shuffle([0, 1, 2]), L = ["A", "B", "C"];
    const fig = plot({ legend: "right", xr: [0, 3], yr: [0, 1.05], w: 330, h: 200, xl: "M", yl: "ratio", xt: [0, 1, 2, 3], curves: order.map((k, j) => ({ x: M, y: cur[k].y, dash: ["", "6 3", "2 3"][j], label: L[j], lx: 1.25 + 0.15 * j, ly: cur[k].y[40 + 5 * j] + 0.04 })) });
    return { type: "match", pts: 3, q: `<p>The figure shows three static-to-stagnation ratios versus Mach number for isentropic flow of air (γ = 1.4). Match each ratio to its curve.</p>${fig}`, items: cur.map(c => c.n), options: L, answers: [0, 1, 2].map(k => order.indexOf(k)),
      sol: `<p>All three fall from 1. T/T₀ = (1 + 0.2M²)⁻¹ falls slowest (0.556 at M = 2), ρ/ρ₀ = (T/T₀)<sup>2.5</sup> faster (0.230) and p/p₀ = (T/T₀)<sup>3.5</sup> fastest (0.128).</p>` };
  });
  reg("E2-cm0-table", { title: "What changes C_M at C_L = 0?", group: "Exam 2 topics", maxPer: 1 }, () => {
    const rows = R.sample([["Move the center of gravity aft", 2], ["Move the center of gravity forward", 2], ["Increase the wing incidence angle i_w", 0], ["Increase the tail incidence angle i_t (leading edge up)", 1], ["Decrease the tail incidence angle i_t (leading edge down)", 0], ["Use a wing airfoil with more positive camber (more negative c_m,ac)", 1], ["Use a reflexed wing airfoil (c_m,ac closer to zero or positive)", 0]], 4);
    return { type: "table", pts: 4, q: `<p>For a conventional wing–tail airplane, mark whether each change increases, decreases or has no effect on C<sub>M,cg</sub> at C<sub>L</sub> = 0. Only the stated variable changes.</p>`, rows: rows.map(r => r[0]), cols: ["Increase", "Decrease", "No effect"], answers: rows.map(r => r[1]),
      sol: `<p>At C<sub>L</sub> = 0 the term C<sub>L</sub>(x̄<sub>cg</sub> − x̄<sub>ac</sub>) vanishes, so the CG location has <b>no effect</b>: C<sub>M0</sub> ≈ c<sub>m,ac</sub> − V<sub>H</sub>a<sub>t</sub>(i<sub>t</sub> − i<sub>w</sub> + α<sub>0w</sub>). Raising i<sub>w</sub> means the fuselage (and tail) sits more nose-down when the wing is at zero lift, giving the tail more download: C<sub>M0</sub> <b>increases</b>. Raising i<sub>t</sub> gives the tail more lift (less download): C<sub>M0</sub> <b>decreases</b>. More camber makes c<sub>m,ac</sub> more negative: C<sub>M0</sub> decreases.</p>` };
  });
  reg("E2-vh", { title: "Circle all: tail volume coefficient", group: "Exam 2 topics", maxPer: 1 }, () => {
    const all = [["Move the horizontal tail farther aft", 1], ["Increase the wingspan while keeping the wing area fixed", 1], ["Increase the tail span while keeping the tail chord fixed", 1], ["Increase the wing chord while keeping the wingspan fixed", 0], ["Increase the wing area while keeping the wing aspect ratio fixed", 0], ["Increase the horizontal-tail area", 1], ["Move the tail closer to the wing", 0], ["Decrease the tail chord while keeping the tail span fixed", 0]];
    const pick = R.shuffle(R.sample(all.filter(a => a[1]), 3).concat(R.sample(all.filter(a => !a[1]), 3)));
    return { type: "multi", pts: 3, q: `<p>Circle <b>all</b> of the following changes that increase the horizontal-tail volume coefficient, V<sub>H</sub> = S<sub>t</sub>ℓ<sub>t</sub>/(S<sub>w</sub>c̄). Hold everything else fixed.</p>`, choices: pick.map(p => p[0]), answers: pick.map((p, i) => (p[1] ? i : -1)).filter(i => i >= 0),
      sol: `<p>V<sub>H</sub> grows with tail area S<sub>t</sub> and arm ℓ<sub>t</sub>, and falls with S<sub>w</sub>c̄. The tricky ones: a longer wingspan at fixed wing area means a smaller mean chord c̄ = S<sub>w</sub>/b, so V<sub>H</sub> <b>increases</b>; a longer wing chord at fixed span increases both S<sub>w</sub> and c̄, so V<sub>H</sub> decreases; a larger wing at fixed AR increases S<sub>w</sub> and c̄, so V<sub>H</sub> decreases.</p><p>${pick.map(p => `${p[0]}: <b>${p[1] ? "yes" : "no"}</b>`).join("; ")}.</p>` };
  });
  reg("E2-span-e", { title: "Span efficiency of a twisted wing", group: "Exam 2 topics", maxPer: 1 }, () => {
    const cl = lin(0.08, 1.2, 60), a = cl.map(c => 0.975 - 0.55 * Math.exp(-(c - 0.08) / 0.12)), b = cl.map(() => 0.975), sw = R.rnd() < 0.5;
    const fig = plot({ xr: [0, 1.25], yr: [0.35, 1.05], w: 320, h: 190, xl: "C_L", yl: "e", xt: [0, 0.4, 0.8, 1.2], curves: [{ x: cl, y: sw ? b : a, dash: sw ? "6 3" : "", label: "A", lx: sw ? 0.3 : 0.2, ly: sw ? 1.0 : 0.72 }, { x: cl, y: sw ? a : b, dash: sw ? "" : "6 3", label: "B", lx: sw ? 0.2 : 0.3, ly: sw ? 0.72 : 1.0 }] });
    const L = sw ? "B" : "A", U = sw ? "A" : "B";
    return mc(`<p>The figure shows the span efficiency e versus C<sub>L</sub> for two wings with the same aspect ratio and taper. One has 4° of washout; the other is untwisted. Which statement is correct?</p>${fig}`,
      `Curve ${L} is the wing with washout; at low C_L part of the span carries little or negative lift, so the loading is far from elliptic`,
      [`Curve ${L} is the wing with washout, because washout reduces the lift-curve slope`, `Curve ${U} is the wing with washout, because twist does not change the shape of the load as C_L changes`, `Curve ${U} is the wing with washout, because washout always makes e = 1`],
      `<p>For an untwisted wing the load shape is the same at every C<sub>L</sub>, so e is constant. With twist the basic loading is fixed while the additional loading scales with C<sub>L</sub>: at low C<sub>L</sub> the basic (zero-net-lift) part dominates and e drops sharply; at high C<sub>L</sub> it approaches the untwisted value.</p>`);
  });
  reg("E2-more", { title: "Wings, stability and shocks: quick checks", group: "Exam 2 topics" }, bank([
    { q: "Two untwisted wings have elliptic planforms and the same aspect ratio. Wing 1 has a symmetric airfoil, Wing 2 a positively cambered one. At the same lift coefficient, the induced drag coefficient of Wing 2 is…", a: "the same as that of Wing 1", w: ["larger than that of Wing 1", "smaller than that of Wing 1", "impossible to determine without the airfoil data"], why: "Both are elliptically loaded (untwisted, elliptic planform, same airfoil along the span), so C_Di = C_L²/(πAR) depends only on C_L and AR. Camber shifts α_L=0, not the load shape." },
    { q: "A wing has a rectangular planform. At a single design lift coefficient, an elliptic load distribution can be obtained by…", a: "either geometric twist or aerodynamic twist", w: ["geometric twist only", "aerodynamic twist only", "no means; it is impossible with a rectangular planform"], why: "Elliptic loading needs c(y)[α(y) − α_L=0(y)] to be elliptic: with constant chord, vary α (geometric twist) or α_L=0 (aerodynamic twist). It holds only at one C_L." },
    { q: "As the angle of attack of a delta wing increases, the location of vortex breakdown…", a: "moves upstream, toward the apex", w: ["moves downstream, past the trailing edge", "stays fixed at the trailing edge", "moves outboard, past the leading edge"], why: "Breakdown starts in the wake and moves forward over the wing as α rises; when it nears the apex, the wing stalls." },
    { q: "The wing area and airfoil are held fixed while the wing aspect ratio is increased. The downwash gradient at the tail, dε/dα,…", a: "decreases, so the tail is more effective at stabilizing the airplane", w: ["increases, so the tail is less effective", "does not change", "increases, so the tail is more effective"], why: "dε/dα = κa_w/(πAR_w): a_w rises only slowly with AR while the 1/AR factor falls, so dε/dα decreases and the tail term V_H a_t(1 − dε/dα) grows." },
    { q: "An airplane's center of gravity is behind its neutral point. A gust briefly increases the angle of attack. The resulting change in the pitching moment about the CG will…", a: "pitch the nose up, increasing the angle of attack further", w: ["pitch the nose down, returning the airplane toward its original angle", "be zero, so the airplane stays at the new angle", "depend on the airplane's weight"], why: "CG behind the NP means SM < 0 and C_Mα > 0: an increase in α produces a nose-up moment, so the airplane is statically unstable." },
    { q: "A conventional airplane (tail behind the wing) is trimmed with the tail carrying a download. The CG is moved aft (still ahead of the neutral point) and the airplane is re-trimmed at the same weight and speed. Compared with before,…", a: "the static margin decreases and the trim drag decreases", w: ["the static margin increases and the trim drag increases", "the static margin decreases and the trim drag increases", "the static margin decreases and the trim drag is unchanged"], why: "Moving the CG aft reduces SM, and less tail download is needed to balance the wing's nose-down moment, so the wing carries less extra lift and the trim drag falls." },
    { q: "An airplane climbs from sea level to 11 km and keeps the same true airspeed. Its flight Mach number…", a: "increases", w: ["decreases", "stays the same", "cannot be determined without the pressure at altitude"], why: "M = V/√(γRT); T falls from 288 K to about 217 K, so a falls and M rises." },
    { q: "Which assumption is NOT needed to conclude that the total enthalpy h₀ is constant along a streamline?", a: "Incompressible flow", w: ["Steady flow", "Adiabatic flow", "Inviscid flow (or no viscous work)"], why: "h₀ is constant for steady, adiabatic flow without viscous work or body forces; it is a compressible-flow result." },
    { q: "Which statement correctly describes the entropy change across a normal shock?", a: "Entropy increases; because the shock is adiabatic, the whole increase comes from irreversible processes (viscous stresses and heat conduction) inside it", w: ["Entropy increases because heat is added to the flow as it passes through the shock", "Entropy stays constant because the shock is adiabatic", "Entropy decreases because the flow decelerates"], why: "ds = δq/T + ds_irrev with δq = 0, so Δs = Δs_irrev > 0." },
    { q: "A Pitot tube is placed in a supersonic freestream. A normal shock stands just ahead of its opening. The pressure measured at the opening is…", a: "the stagnation pressure behind the shock, p₀₂, which is less than p₀₁", w: ["the freestream stagnation pressure p₀₁", "p₀₂, which is greater than p₀₁", "the static pressure behind the shock, p₂"], why: "The gas is brought to rest isentropically behind the shock, so the probe reads p₀₂ < p₀₁ (Rayleigh–Pitot)." },
  ]));


  // =====================================================================================
  // Final-exam Part I items in the style of the Fall 2024 and Fall 2025 finals
  // =====================================================================================
  reg("F25-concepts", { title: "Final-exam quick checks (theories, controls, nozzles)", group: "Final topics" }, bank([
    { q: "Linear supersonic airfoil theory by itself can be used to calculate…", a: "the wave drag coefficient of an airfoil", w: ["the total drag coefficient", "the viscous drag coefficient", "the induced drag coefficient", "none of the above"], why: "It is inviscid and two-dimensional: it gives the pressure (wave) drag from lift, camber and thickness, but no skin friction and no induced drag (a 3-D effect)." },
    { q: "Linear subsonic theory (Prandtl–Glauert) by itself can be used to calculate…", a: "none of these drag coefficients: inviscid 2-D subsonic flow has zero drag", w: ["the total drag coefficient", "the wave drag coefficient", "the induced drag coefficient", "the viscous drag coefficient"], why: "Subsonic linear theory is inviscid and 2-D with no shocks, so d'Alembert's paradox applies: it predicts lift and moment, not drag." },
    { q: "Deflecting the elevator of a conventional airplane trailing-edge up will…", a: "increase C_M at C_L = 0 and increase the lift coefficient at the trim point", w: ["decrease C_M at C_L = 0 and decrease the trim lift coefficient", "change the static margin", "increase dC_M/dC_L"], why: "Trailing-edge-up elevator reduces the tail lift (more download), a nose-up moment at every α: C_M0 rises, the C_M line shifts up, and the trim point moves to a higher C_L (slower flight). The slope (stability) is unchanged." },
    { q: "For viscous flow over a low-speed airfoil, boundary-layer separation happens where…", a: "the skin-friction coefficient changes from positive to negative", w: ["the boundary layer transitions from laminar to turbulent", "the skin-friction coefficient changes from negative to positive", "the pressure gradient changes from favorable to adverse"], why: "Separation is where the near-wall flow reverses: τ_w (and c_f) passes through zero going negative. A negative-to-positive crossing is reattachment. The gradient turning adverse is only a precondition." },
    { q: "Applying the transonic area rule to an airplane mainly…", a: "reduces the drag near M = 1 (a smaller transonic drag rise)", w: ["increases the lift coefficient near M = 1", "raises the critical Mach number of the wing airfoil", "increases the drag near M = 1"], why: "Smoothing the total cross-sectional area distribution (the coke-bottle fuselage) reduces the wave drag of the whole configuration near Mach 1. It does not change the airfoil's critical Mach number." },
    { q: "You can build a wing from two airfoils: airfoil P with α_L=0 = −5° and airfoil Q with α_L=0 = −1°. To get washout by aerodynamic twist (no geometric twist), you should…", a: "put airfoil P at the root and airfoil Q at the tip", w: ["put airfoil Q at the root and airfoil P at the tip", "use only airfoil P", "use only airfoil Q"], why: "Washout means the tips work at a smaller absolute angle α − α_L=0 than the root. With the same geometric α, the tip airfoil needs the zero-lift angle closer to zero (less camber): Q at the tip, P (more camber) at the root." },
    { q: "Increasing the angle of attack of an airplane (subsonic) causes its critical Mach number to…", a: "decrease", w: ["increase", "stay the same", "increase or decrease depending on the airfoil"], why: "A higher α makes the suction peak more negative (C_p,min lower), so it reaches C_p,cr at a lower freestream Mach number." },
    { q: "Increasing the angle of attack of an airplane causes the critical pressure coefficient C_p,cr to…", a: "stay the same", w: ["increase", "decrease", "change in either direction"], why: "C_p,cr depends only on M∞ and γ, not on the airfoil or its angle of attack." },
    { q: "As the Reynolds number increases (low-speed airfoil), the location of boundary-layer transition…", a: "moves toward the leading edge", w: ["moves toward the trailing edge", "does not move", "disappears because the flow becomes laminar"], why: "The laminar layer becomes unstable sooner at higher Re, so transition moves forward." },
    { q: "A subsonic flow enters a converging–diverging nozzle. Where is the formation of a normal shock impossible?", a: "in the converging section, upstream of the throat", w: ["anywhere in the diverging section", "at the nozzle exit", "nowhere; a shock can form anywhere"], why: "A normal shock needs supersonic flow ahead of it. With subsonic inflow the flow can only become supersonic downstream of a sonic throat, so shocks can stand only in the diverging section (or at or beyond the exit)." },
    { q: "Two symmetric diamond airfoils, one twice as thick as the other, are tested at the same α and Mach 2. According to linear theory,…", a: "c_l is the same for both and c_d is larger for the thicker one", w: ["c_l and c_d are both the same", "the thicker one has a larger c_l and the same c_d", "the thinner one has a larger c_d"], why: "c_l = 4α/β regardless of thickness; c_d = (4/β)[α² + (t/c)²] grows with thickness." },
    { q: "A longitudinally stable airplane must have…", a: "its center of gravity ahead of its neutral point", w: ["its neutral point ahead of its center of gravity", "its CG and neutral point at the same location", "its CG behind the tail's aerodynamic center"], why: "SM = x̄_np − x̄_cg > 0 means the CG is closer to the nose than the neutral point." },
  ]));
  reg("F-same-airfoil", { title: "Which wings have the same airfoil?", group: "Final topics", maxPer: 1 }, () => {
    const L = ["A", "B", "C", "D"], ARs = R.shuffle([4, 6, 9, 14]), a0s = R.shuffle([-4, -1, 0, -2.5]).slice(0, 3);
    const pairA = a0s[0], al0 = [pairA, pairA, a0s[1], a0s[2]], idx = R.shuffle([0, 1, 2, 3]);
    const xs = lin(-10, 15, 26), curves = idx.map((k, j) => ({ x: xs, y: xs.map(a => 2 * Math.PI / (1 + 2 / ARs[k]) * (a - al0[k]) * Math.PI / 180), dash: ["", "6 3", "2 3", "8 2 2 2"][j], label: L[j] }));
    const fig = plot({ legend: true, xr: [-10, 15], yr: [-1.2, 2.2], w: 340, h: 210, xl: "α (deg)", yl: "C_L", xt: [-10, -5, 0, 5, 10, 15], curves });
    const pos = [0, 1].map(k => idx.indexOf(k)).sort(), right = `${L[pos[0]]} & ${L[pos[1]]}`;
    const pairs = []; for (let i = 0; i < 4; i++) for (let j = i + 1; j < 4; j++) pairs.push(`${L[i]} & ${L[j]}`);
    return mc(`<p>The plot shows lift curves from lifting-line theory for four untwisted rectangular wings (no flaps or slats) of different aspect ratios. Which two wings might have the same airfoil section?</p>${fig}`, right, R.sample(pairs.filter(p => p !== right), 4),
      `<p>For an untwisted wing the zero-lift angle equals the airfoil's α<sub>L=0</sub>, whatever the aspect ratio; AR changes only the slope. So wings with the same airfoil cross C<sub>L</sub> = 0 at the same angle: ${right} (α<sub>L=0</sub> = ${pairA}°). Different slopes just mean different aspect ratios.</p>`);
  });
  reg("F-cp-pg", { title: "Rescale a measured C_p to a higher Mach number", group: "Final topics" }, () => {
    const M1 = R.pick([0.1, 0.15, 0.2]), M2 = R.pick([0.5, 0.6, 0.65, 0.7]), cp1 = -R.pick([0.5, 0.6, 0.7, 0.8, 0.9]);
    const cp0 = cp1 * Math.sqrt(1 - M1 * M1), right = cp0 / Math.sqrt(1 - M2 * M2);
    const fmt = v => v.toFixed(2);
    return mc(`<p>An airfoil's pressure distribution measured in a low-speed tunnel at M = ${M1} has a minimum pressure coefficient of ${cp1}. If the airfoil is tested at the same angle of attack at M = ${M2}, the minimum pressure coefficient will be about…</p>`, fmt(right), [fmt(cp1 * Math.sqrt(1 - M2 * M2)), fmt(cp1), fmt(cp1 / (1 - M2 * M2)), "1.00"].filter(v => v !== fmt(right)),
      `<p>Prandtl–Glauert: C<sub>p</sub>√(1 − M²) is the same at both Mach numbers. C<sub>p0</sub> = ${cp1}·√(1 − ${M1}²) = ${cp0.toFixed(3)}, so at M = ${M2}: ${cp0.toFixed(3)}/√(1 − ${M2}²) = ${right.toFixed(3)}. (The low-speed correction is tiny; the answer is essentially ${cp1}/√(1 − ${M2}²).)</p>`);
  });
  reg("F-tipstall-table", { title: "What makes tip stall more likely?", group: "Final topics", maxPer: 1 }, () => {
    const rows = R.sample([["Increasing the wing sweep (aft)", 0], ["Increasing the taper ratio λ toward 1", 1], ["Decreasing the taper ratio λ toward 0", 0], ["Adding washout", 1], ["Adding wash-in", 0], ["Adding vortex generators on the outboard wing", 1], ["Adding boundary-layer fences", 1], ["Changing the airfoil's thickness everywhere by the same small amount", 2]], 4);
    return { type: "table", pts: 4, q: "<p>Mark whether each change increases, decreases or has no effect on the likelihood of tip stall, assuming it is the only change.</p>", rows: rows.map(r => r[0]), cols: ["Increase", "Decrease", "No effect"], answers: rows.map(r => r[1]),
      sol: "<p>Tip stall comes from a high section c<sub>ℓ</sub> outboard. Aft sweep loads the tips and drives the boundary layer outboard; strong taper (λ → 0) makes the tip chords small, so c<sub>ℓ</sub> peaks outboard; wash-in raises the tip angle. A taper ratio nearer 1, washout, vortex generators and fences all reduce it.</p>" };
  });
  reg("F-tailspan-table", { title: "Effect of a bigger horizontal tail", group: "Final topics", maxPer: 1 }, () => {
    const rows = R.sample([["The horizontal-tail volume coefficient V_H", 0], ["The static margin", 0], ["The slope of the airplane lift curve, C_Lα", 0], ["The (aft) location of the neutral point", 0], ["The downwash gradient at the tail, dε/dα", 2], ["The wing's aerodynamic center location", 2]], 4);
    return { type: "table", pts: 4, q: "<p>A longitudinally stable conventional airplane has a rectangular wing and a rectangular horizontal tail. The span of the tail is increased while its chord stays the same; the CG, the wing, and the wing and tail set angles are unchanged. Mark whether each quantity increases, decreases or does not change.</p>", rows: rows.map(r => r[0]), cols: ["Increase", "Decrease", "Does not change"], answers: rows.map(r => r[1]),
      sol: "<p>A longer tail span at constant chord increases S<sub>t</sub> (and the tail's aspect ratio, so a<sub>t</sub>). Hence V<sub>H</sub> = S<sub>t</sub>ℓ<sub>t</sub>/(S<sub>w</sub>c̄) increases, C<sub>Lα</sub> = a<sub>w</sub> + (S<sub>t</sub>/S<sub>w</sub>)a<sub>t</sub>(1 − dε/dα) increases, the neutral point moves aft, and with the CG fixed the static margin increases. The downwash gradient depends on the wing only, and the wing's aerodynamic center does not move.</p>" };
  });

  if (typeof module !== "undefined" && module.exports) module.exports = { plot };
})(typeof window !== "undefined" ? window : globalThis);
