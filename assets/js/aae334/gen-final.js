/*
 * gen-final.js — AAE 334 Final Exam generators (registered with exam: "F"): supersonic linearized airfoil
 * theory, shock-expansion theory, oblique shocks and reflections, Prandtl–Meyer expansions, nozzle flow
 * regimes and rockets, subsonic compressibility corrections and critical Mach number, plus the final-exam
 * style stability problem and Part I questions on boundary layers, stall, wings and transonic flow.
 * Questions are original, written in the style of the course's homework and exams.
 * Linear-theory conventions (x and y in units of c): θ_u = dy_u/dx − α, θ_l = α − dy_l/dx,
 * C_p,u = 2θ_u/β, C_p,l = 2θ_l/β, β = √(M∞² − 1); c_l = ∫(C_p,l − C_p,u)dx, c_d = ∫(C_p,u θ_u + C_p,l θ_l)dx,
 * c_m,LE = ∫(C_p,u − C_p,l)x dx (nose-up positive).
 */
(function (root) {
  "use strict";
  const GD = root.GD || require("../gasdyn.js");
  const AQ = root.AQ || require("./engine.js");
  const AQH = root.AQH || require("./gen-exam2.js");
  const R = AQ.R;
  const D = Math.PI / 180, G = 1.4, Rs = 287, g0 = 9.80665;
  const f = (x, s = 4) => (root.UI ? root.UI.fmt(x, s) : String(+x.toPrecision(s)));
  const reg = (id, meta, gen) => AQ.register(id, Object.assign({ exam: "F" }, meta), gen);
  const mc = (q, right, wrong, sol, pts = 2) => { const w = [...new Set(wrong.filter(x => x !== right))]; const ch = R.shuffle([right, ...w]); return { type: "mc", q, choices: ch, answer: ch.indexOf(right), sol, pts }; };
  const bank = list => () => { const it = R.pick(list); return mc(`<p>${it.q}</p>`, it.a, it.w, `<p>${it.why}</p>`); };
  const steps = rows => `<table class="data text ex">${rows.map(r => `<tr><td>${r[0]}</td><td>${r[1]}</td><td>${typeof r[2] === "number" ? f(r[2]) : r[2]}</td></tr>`).join("")}</table>`;
  const I = GD.isen, NS = GD.normalShock;
  const bta = M => Math.sqrt(M * M - 1);
  const cpOf = (pr, M) => 2 / (G * M * M) * (pr - 1);

  // =====================================================================================
  // PART I — qualitative (2 pts each)
  // =====================================================================================
  reg("F-linear-c", { title: "Supersonic thin-airfoil theory", group: "Supersonic airfoils", part: "I" }, bank([
    { q: "A thin airfoil is in a supersonic stream. If its thickness is increased, linear theory predicts that the lift coefficient will…", a: "remain the same", w: ["increase", "decrease"], why: "In linear theory c_l = 4(α + Δα)/√(M∞² − 1): thickness adds equal and opposite pressures on the two surfaces, so it changes the drag (wave drag due to thickness) but not the lift." },
    { q: "For a supersonic airfoil (below about Mach 4), increasing the freestream Mach number will…", a: "decrease the slope of the lift curve", w: ["increase the slope of the lift curve", "have no effect on the slope of the lift curve"], why: "dc_l/dα = 4/√(M∞² − 1), which falls as M∞ increases." },
    { q: "For subsonic flow (below about Mach 0.8), increasing the freestream Mach number will…", a: "increase the slope of the lift curve", w: ["decrease the slope of the lift curve", "have no effect on the slope of the lift curve"], why: "Prandtl–Glauert: dc_l/dα = (dc_l/dα)₀/√(1 − M∞²), which grows with M∞." },
    { q: "According to linear supersonic theory, the center of pressure of a flat plate at angle of attack is at…", a: "the mid-chord", w: ["the quarter chord", "the leading edge", "the three-quarter chord"], why: "The pressure difference ΔC_p = 4α/β is uniform along the chord, so the resultant acts at x = c/2 and c_m,LE = −c_l/2 = −2α/β. (In subsonic flow the aerodynamic center is at the quarter chord.)" },
    { q: "In linear supersonic theory, the wave drag of a symmetric airfoil at zero angle of attack is…", a: "proportional to (t/c)² and to 1/√(M∞² − 1)", w: ["zero, as in subsonic inviscid flow", "proportional to t/c", "independent of the Mach number"], why: "c_d = (4/β)·K₃ with K₃ = ∫(dy_t/dx)²dx ∝ (t/c)²: (t/c)² for a diamond and (4/3)(t/c)² for a parabolic (biconvex) section." },
    { q: "For a given thickness ratio, which symmetric section has the least supersonic wave drag in linear theory?", a: "the double wedge (diamond)", w: ["the parabolic (biconvex) section", "a section with a rounded leading edge", "all have the same wave drag"], why: "K₃ = ∫(dy_t/dx)²dx is minimized for a given maximum thickness by a constant slope magnitude: the diamond gives (t/c)², the biconvex (4/3)(t/c)². Blunt leading edges cause detached bow shocks and large drag." },
    { q: "For a flat plate at a positive angle of attack in a supersonic stream, shock-expansion theory puts…", a: "an expansion fan at the leading edge of the upper surface and an oblique shock at the leading edge of the lower surface", w: ["oblique shocks on both surfaces at the leading edge", "expansion fans on both surfaces at the leading edge", "a normal shock ahead of the leading edge"], why: "The upper surface turns away from the flow (expansion, low pressure); the lower surface turns into it (shock, high pressure). At the trailing edge the roles reverse to bring the two streams back to a common direction and pressure." },
    { q: "Linear supersonic airfoil theory becomes inaccurate…", a: "near M∞ = 1 (transonic) and at hypersonic Mach numbers", w: ["only below M∞ = 2", "only for flat plates", "whenever α > 0"], why: "It assumes small disturbances, |θ| ≪ 1 and M∞ not close to 1 (β → 0 makes C_p blow up); at high Mach numbers shocks are strong and nonlinear effects dominate." },
  ]));
  reg("F-critical", { title: "Critical Mach number and transonic flow", group: "Compressibility", part: "I" }, bank([
    { q: "Which of the following will increase the critical Mach number of a wing?", a: "Increase the wing sweep", w: ["Increase the airfoil thickness", "Increase the airfoil camber", "Use the area rule", "None of the above"], why: "Sweep reduces the velocity component normal to the leading edge, so a higher freestream Mach number is needed before the flow first reaches M = 1. More thickness or camber increases the local peak velocity (more negative C_p,min) and lowers M_cr. The area rule reduces transonic wave drag, not M_cr." },
    { q: "A supercritical airfoil is designed to…", a: "increase the drag-divergence Mach number", w: ["decrease the critical pressure coefficient", "increase the critical pressure coefficient", "decrease the drag-divergence Mach number", "decrease the drag coefficient at Mach 1"], why: "Its flat upper surface keeps the supersonic pocket weak and ends it with a weak shock, so the large drag rise is pushed to a higher Mach number. C_p,cr depends only on M∞ and γ." },
    { q: "The critical Mach number of an airfoil is the freestream Mach number at which…", a: "the local Mach number first reaches 1 somewhere on the surface", w: ["the drag coefficient starts to rise sharply", "a normal shock first forms on the lower surface", "the freestream itself becomes sonic"], why: "At M_cr the minimum-pressure point is just sonic: C_p,min(M_cr) = C_p,cr(M_cr). Drag divergence happens at a somewhat higher Mach number." },
    { q: "To estimate the critical Mach number from a measured pressure distribution, the most important value is…", a: "the minimum (most negative) pressure coefficient on the airfoil", w: ["the pressure coefficient at the stagnation point", "the pressure coefficient at the trailing edge", "the average pressure coefficient"], why: "The flow first becomes sonic where the velocity is highest, i.e. where C_p is most negative." },
    { q: "Two C_p distributions are measured on the same airfoil at the same angle of attack at two subsonic Mach numbers. The one with the larger peak suction (more negative C_p,min) was measured at…", a: "the larger Mach number", w: ["the smaller Mach number", "the same Mach number"], why: "Compressibility amplifies pressure coefficients: Prandtl–Glauert C_p = C_p0/√(1 − M∞²)." },
    { q: "For the same incompressible C_p0 < 0, which compressibility correction predicts the most negative C_p at M∞ = 0.7?", a: "Laitone's rule", w: ["the Prandtl–Glauert rule", "the Kármán–Tsien rule", "all three give the same value"], why: "Kármán–Tsien and Laitone add nonlinear terms that strengthen the correction for suction peaks; Laitone's is the largest, then Kármán–Tsien, then Prandtl–Glauert." },
    { q: "As the freestream Mach number increases (subsonic), the critical pressure coefficient C_p,cr…", a: "becomes less negative (moves toward zero)", w: ["becomes more negative", "stays the same", "becomes positive"], why: "C_p,cr = (2/γM²)[((2 + (γ−1)M²)/(γ+1))^(γ/(γ−1)) − 1] is about −1.29 at M = 0.6 and 0 at M = 1: at higher speed only a small acceleration is needed to reach sonic flow." },
  ]));
  reg("F-nozzle-c", { title: "Nozzle flow regimes", group: "Nozzles", part: "I" }, bank([
    { q: "In which case is the Mach number at the exit of a converging–diverging nozzle supersonic?", a: "When the nozzle is underexpanded", w: ["When the flow is unchoked", "When there is a normal shock in the nozzle", "When the back pressure equals the stagnation pressure"], why: "Under- and overexpanded nozzles (and the design case) have fully supersonic isentropic flow in the diverging section. A shock inside the nozzle makes the exit subsonic; an unchoked nozzle is subsonic everywhere." },
    { q: "For choked flow in a converging–diverging nozzle, the mass flow rate can be increased by…", a: "increasing the stagnation pressure", w: ["decreasing the back pressure", "both increasing p₀ and decreasing p_b", "neither"], why: "ṁ = 0.0404 p₀A*/√T₀ (SI, air) depends on p₀, T₀ and the throat area only; once the throat is sonic, the back pressure cannot influence the flow upstream of it." },
    { q: "A converging nozzle is supplied from a tank at p₀. The exit flow first becomes sonic when the back pressure falls to about…", a: "0.528 p₀", w: ["0.833 p₀", "0.634 p₀", "zero"], why: "p*/p₀ = (2/(γ + 1))^(γ/(γ−1)) = 0.5283 for air." },
    { q: "An overexpanded nozzle has…", a: "p_e < p_b, so oblique shocks form at the exit to raise the pressure", w: ["p_e > p_b, with expansion fans at the exit", "p_e = p_b exactly", "a normal shock at the throat"], why: "Overexpanded: the isentropic exit pressure is below the ambient pressure. Underexpanded: above it (expansion fans outside, always the case in space)." },
    { q: "With a normal shock standing in the diverging section, lowering the back pressure moves the shock…", a: "downstream, toward the exit", w: ["upstream, toward the throat", "nowhere: its position is fixed by the area ratio"], why: "A lower p_b requires a weaker total pressure recovery, i.e. a stronger shock at a higher Mach number, which occurs further down the diverging section; at a particular p_b it reaches the exit plane." },
    { q: "A rocket nozzle designed to be perfectly expanded at sea level is operated in vacuum. Its exhaust is…", a: "underexpanded, with expansion fans at the exit", w: ["overexpanded, with oblique shocks at the exit", "perfectly expanded", "choked at the exit"], why: "In vacuum p_b = 0 < p_e, so the jet keeps expanding outside the nozzle. The extra (p_e − p_a)A_e term still adds thrust." },
  ]));
  reg("F-oblique-c", { title: "Oblique shocks and reflections", group: "Oblique shocks and expansions", part: "I" }, bank([
    { q: "For a given upstream Mach number and wedge angle below θ_max, the oblique shock that normally occurs in external flow is…", a: "the weak solution, with (usually) supersonic flow behind it", w: ["the strong solution, with subsonic flow behind it", "a normal shock", "either, chosen at random"], why: "The θ–β–M relation has two solutions; nature picks the weak one unless the downstream pressure is forced high (e.g. a blocked duct)." },
    { q: "If the wedge angle exceeds θ_max for the upstream Mach number,…", a: "the shock detaches and stands ahead of the body as a curved bow shock", w: ["an expansion fan forms instead", "the shock becomes a Mach wave", "the strong solution is chosen with an attached shock"], why: "No attached solution exists above θ_max; the shock moves upstream and becomes a detached bow shock, normal on the stagnation streamline." },
    { q: "Compared with a wedge of the same half-angle at the same Mach number, the shock on a cone is…", a: "weaker, at a smaller wave angle, with a lower surface pressure", w: ["stronger, at a larger wave angle", "identical", "always detached"], why: "Flow around a cone is three-dimensional: the streamlines can spread around the body (the 3-D relieving effect), so the cone shock is weaker and the flow continues to compress isentropically between the shock and the surface." },
    { q: "An oblique shock from a compression corner hits the opposite straight wall. The reflected shock must…", a: "turn the flow back parallel to the wall, by the same angle θ", w: ["turn the flow further toward the wall", "be an expansion fan", "always be a normal shock"], why: "The wall forces the flow to be parallel to it, so the reflected shock deflects the flow back by θ. Its upstream Mach number is M₂ < M₁." },
    { q: "A regular reflection becomes a Mach reflection when…", a: "θ exceeds θ_max for the Mach number M₂ behind the incident shock", w: ["M₂ exceeds M₁", "the incident shock angle exceeds 45°", "the flow behind the reflected shock is supersonic"], why: "The reflected shock must turn the flow by θ at Mach M₂. If θ > θ_max(M₂) no attached reflected shock exists, and a nearly normal Mach stem forms at the wall." },
    { q: "Across an oblique shock, the velocity component tangent to the shock…", a: "is unchanged", w: ["increases", "decreases", "becomes zero"], why: "Tangential momentum is conserved (no pressure gradient along the shock), so only the normal component, M_n = M sin β, goes through the normal-shock jump." },
  ]));
  reg("F-expansion-c", { title: "Expansion fans and Prandtl–Meyer flow", group: "Oblique shocks and expansions", part: "I" }, bank([
    { q: "Flow through a Prandtl–Meyer expansion fan is…", a: "isentropic, so the stagnation pressure is unchanged", w: ["adiabatic but irreversible, so p₀ falls", "isothermal", "subsonic downstream"], why: "The fan is a continuous succession of infinitely weak Mach waves; each is isentropic, so p₀ and T₀ are constant, while M increases and p, T, ρ decrease." },
    { q: "A supersonic stream at M₁ is turned 15° by a compression corner and then turned back 15° by an expansion corner. Compared with M₁, the final Mach number is…", a: "slightly lower, with a lower stagnation pressure", w: ["exactly M₁", "higher, because the expansion is stronger", "subsonic"], why: "The shock loses stagnation pressure while the expansion is isentropic, so the flow does not return to its original state; turning back through the same angle gives a slightly lower Mach number and lower p₀." },
    { q: "The leading and trailing Mach lines of an expansion fan make angles with the local flow direction of…", a: "μ₁ = sin⁻¹(1/M₁) and μ₂ = sin⁻¹(1/M₂), with μ₂ < μ₁", w: ["both 90°", "μ₂ > μ₁", "the corner angle θ"], why: "Each wave is a Mach wave at the local Mach angle. The Mach number increases through the fan, so the Mach angle decreases." },
    { q: "Using the Prandtl–Meyer function, the Mach number after an expansion through an angle θ is found from…", a: "ν(M₂) = ν(M₁) + θ", w: ["ν(M₂) = ν(M₁) − θ", "M₂ = M₁ + θ", "the θ–β–M chart"], why: "Each degree of expansion adds one degree to ν; read M₂ from the table at ν₁ + θ (closest entry)." },
  ]));
  reg("F-viscous", { title: "Boundary layers, transition and stall", group: "Viscous flow and stall", part: "I" }, bank([
    { q: "On a plot of wall shear stress τ_w from XFLR5, flow separation occurs where…", a: "τ_w passes through zero and becomes negative (reversed flow)", w: ["τ_w reaches its maximum", "τ_w jumps suddenly upward", "τ_w is positive and constant"], why: "τ_w = μ(∂u/∂y)_w changes sign where the near-wall flow reverses. A laminar separation followed by a sudden rise in τ_w indicates transition and turbulent reattachment (a separation bubble)." },
    { q: "On a τ_w plot, a sudden rise in wall shear stress along the surface usually indicates…", a: "transition from laminar to turbulent flow", w: ["laminar separation", "the stagnation point", "the trailing edge"], why: "Turbulent mixing brings fast fluid near the wall, so the velocity gradient and skin friction are much larger than for a laminar boundary layer." },
    { q: "Compared with a laminar boundary layer, a turbulent boundary layer has…", a: "higher skin friction but is more resistant to separation", w: ["lower skin friction and separates more easily", "lower skin friction and is more resistant to separation", "the same skin friction"], why: "Mixing gives a fuller velocity profile: more momentum near the wall (resists adverse pressure gradients) and a larger wall shear." },
    { q: "Where along an airfoil's C_p curve is the pressure gradient adverse?", a: "where C_p increases (pressure rises) in the flow direction, e.g. behind the suction peak", w: ["where C_p decreases in the flow direction", "only at the stagnation point", "only on the lower surface"], why: "Adverse: dp/dx > 0, the flow decelerates, the boundary layer thickens and may separate. Favorable gradients (pressure falling) damp disturbances and delay transition." },
    { q: "The drag coefficient of a sphere drops sharply near Re ≈ 3 × 10⁵ (the drag crisis) because…", a: "the boundary layer becomes turbulent and separates further aft, shrinking the wake", w: ["the flow becomes compressible", "skin friction disappears", "the boundary layer becomes laminar"], why: "The turbulent boundary layer resists the adverse gradient longer; the smaller wake reduces pressure (form) drag far more than the rise in skin friction." },
    { q: "Deflecting a trailing-edge flap mainly…", a: "shifts the lift curve up (more negative α_L=0) and raises c_l,max, with about the same slope", w: ["extends the lift curve to a much higher stall angle without shifting it", "reduces c_l,max", "increases the lift slope a lot"], why: "A flap adds camber. A leading-edge slat or Krueger flap instead delays leading-edge separation and extends the lift curve to a higher stall angle." },
    { q: "A natural laminar flow (NLF) airfoil is designed to…", a: "keep a favorable pressure gradient over much of the chord to delay transition and reduce skin friction", w: ["trip the boundary layer near the leading edge", "maximize c_l,max at the expense of drag", "eliminate pressure drag at transonic speeds"], why: "Laminar boundary layers have lower skin friction; a long favorable gradient delays transition, as in the NACA 6-series and the NLF designs of the 1970s." },
    { q: "Thin airfoils (like a flat plate) typically stall by…", a: "a leading-edge separation bubble that grows aft with α (thin-airfoil stall)", w: ["trailing-edge separation creeping forward", "a shock on the upper surface", "never stalling"], why: "Thick sections stall from the trailing edge (gentle), moderately thick sections by bubble bursting at the leading edge (abrupt), very thin ones by a long bubble growing over the chord." },
  ]));
  reg("F-wings-c", { title: "Wings: twist, tip stall, sweep", group: "Wings and stability", part: "I" }, bank([
    { q: "What characteristic of a wing may result in an induced drag coefficient that is not zero at a lift coefficient of zero?", a: "Twist", w: ["Wing sweep", "Taper ratio between 0 and 1", "Aspect ratio larger than 50"], why: "With twist the basic loading is up on part of the span and down on the rest: zero net lift, but trailing vorticity and induced drag." },
    { q: "Which of the following might help alleviate tip stall?", a: "Washout", w: ["Wash-in", "Downwash", "Upwash"], why: "Washout lowers the tip incidence and so the tip c_ℓ, making the root stall first." },
    { q: "You can increase the static margin of an airplane by (select the best answer)…", a: "moving the tail further back and increasing the tail planform area", w: ["moving the tail toward the wing trailing edge", "decreasing the tail planform area", "moving the tail forward and decreasing its area"], why: "Both raise the tail volume coefficient V_H = S_tℓ_t/(S_wc̄), which moves the neutral point aft." },
    { q: "Three untwisted wings with the same airfoil: rectangular AR 10, rectangular AR 20 and elliptic AR 10. At the same C_L, which has the least induced drag?", a: "the rectangular AR 20 wing", w: ["the elliptic AR 10 wing", "the rectangular AR 10 wing", "all three are equal"], why: "C_Di = C_L²(1 + δ)/(πAR). Doubling AR halves C_Di, while going from rectangular to elliptic at fixed AR only removes δ ≈ 0.05–0.09. Order (largest to smallest): rectangular AR 10, elliptic AR 10, rectangular AR 20." },
  ]));
  // trend table: oblique shock or expansion fan
  const TQ = { M: ["Mach number", 1, 0], p: ["Static pressure", 0, 1], T: ["Static temperature", 0, 1], rho: ["Density", 0, 1], p0: ["Stagnation pressure", 1, 2], T0: ["Stagnation temperature", 2, 2], s: ["Entropy", 0, 2], u: ["Velocity magnitude", 1, 0], ut: ["Velocity component tangent to the shock", 2, null] };
  reg("F-trend", { title: "Oblique shock vs expansion fan trends", group: "Oblique shocks and expansions", part: "I", maxPer: 1 }, () => {
    const shock = R.rnd() < 0.5, keys = R.sample(Object.keys(TQ).filter(k => shock || TQ[k][2] !== null), 6);
    const answers = keys.map(k => shock ? TQ[k][1] : TQ[k][2]);
    return { type: "table", q: `<p>Going from upstream (1) to downstream (2) across ${shock ? "an attached weak oblique shock" : "a Prandtl–Meyer expansion fan"}, mark whether each quantity increases, decreases or stays the same.</p>`, rows: keys.map(k => TQ[k][0]), cols: ["Increase", "Decrease", "Same"], answers, pts: 6,
      sol: `<p>${shock ? "An oblique shock compresses the flow (p, T, ρ, s rise; M and |V| fall; it is adiabatic so T₀ is constant but p₀ falls). Only the normal component jumps; the tangential velocity is unchanged." : "An expansion fan is isentropic: M and V increase, p, T and ρ fall, and p₀, T₀ and s are unchanged."}</p>${steps(keys.map((k, i) => [TQ[k][0], "", ["increases", "decreases", "same"][answers[i]]]))}` };
  });
  // subcritical or supercritical?
  reg("F-cpcr", { title: "Subcritical or supercritical?", group: "Compressibility", part: "I" }, () => {
    const Cp0 = -R.pick([0.4, 0.5, 0.6, 0.7, 0.8, 0.9, 1.0]), M = R.pick([0.55, 0.6, 0.65, 0.7, 0.75, 0.8]), b = Math.sqrt(1 - M * M);
    const cp = Cp0 / b, cr = 2 / (G * M * M) * (Math.pow((2 + 0.4 * M * M) / 2.4, 3.5) - 1), sup = cp < cr;
    return mc(`<p>The minimum pressure coefficient on an airfoil in low-speed flow is C<sub>p0,min</sub> = ${Cp0}. Using the Prandtl–Glauert rule, at M∞ = ${M} the flow over the airfoil is…</p>`, sup ? "supercritical (locally supersonic somewhere)" : "subcritical (subsonic everywhere)", [sup ? "subcritical (subsonic everywhere)" : "supercritical (locally supersonic somewhere)", "exactly critical"],
      `<p>C<sub>p,min</sub> = ${Cp0}/√(1 − ${M}²) = ${f(cp)}. C<sub>p,cr</sub>(M = ${M}) = (2/γM²)[((2 + 0.4M²)/2.4)<sup>3.5</sup> − 1] = ${f(cr)}. ${sup ? "C<sub>p,min</sub> is more negative than C<sub>p,cr</sub>, so the local Mach number at the suction peak exceeds 1." : "C<sub>p,min</sub> is less negative than C<sub>p,cr</sub>, so the peak velocity is still subsonic."}</p>`);
  });

  // =====================================================================================
  // PART II — quantitative
  // =====================================================================================
  // ---------- linearized supersonic airfoil (20 pts) ----------
  // dyu, dyl: surface slopes (x in units of c)
  function linearAirfoil(dyu, dyl, M, al) {
    const b = bta(M), N = 4000, h = 1 / N;
    let cl = 0, cd = 0, cm = 0;
    for (let i = 0; i < N; i++) { // midpoint rule (slopes may jump at a ridge)
      const x = (i + 0.5) * h, tu = dyu(x) - al, tl = al - dyl(x), cu = 2 * tu / b, cL = 2 * tl / b;
      cl += cL - cu; cd += cu * tu + cL * tl; cm += (cu - cL) * x;
    }
    return { cl: cl * h, cd: cd * h, cm: cm * h, b };
  }
  const integ = (fn, n = 4000) => { let t = 0; for (let i = 0; i < n; i++) t += fn((i + 0.5) / n); return t / n; };
  reg("p2f-linear", { title: "Linearized supersonic airfoil", group: "Supersonic airfoils", part: "II" }, () => {
    const M = R.pick([1.8, 2, 2.1, 2.2, 2.5, 3]), b = bta(M), al = R.pick([0, 1, 2, 3, 4]) * D;
    const style = R.pick(["sym", "sym", "piece", "piece"]);
    let dyu, dyl, q;
    if (style === "piece") {
      // upper: parabola to a peak H at mid-chord, then a straight line to the trailing edge; lower: straight line −δx
      const H = R.pick([0.06, 0.08, 0.1, 0.12]), del = R.pick([0.02, 0.03, 0.04, 0.05]), k = 4 * H, m2 = (-del - H) / 0.5;
      dyu = x => (x < 0.5 ? k * (1 - 2 * x) : m2); dyl = () => -del;
      q = `<p>An airfoil has the upper surface</p>
      $$\\frac{y_u}{c} = \\begin{cases} ${f(k, 3)}\\,\\frac xc\\left(1 - \\frac xc\\right) & 0 \\le \\frac xc < 0.5\\\\ ${f(H, 3)} ${m2 < 0 ? "-" : "+"} ${f(Math.abs(m2), 3)}\\left(\\frac xc - \\frac12\\right) & 0.5 \\le \\frac xc \\le 1 \\end{cases}$$
      <p>and the lower surface y<sub>l</sub>/c = −${del}(x/c). It is at α = ${f(al / D, 2)}° in a supersonic stream with M∞ = ${M}. Using supersonic linear theory, find (a) the sectional lift coefficient, (b) the sectional drag coefficient and (c) the moment coefficient about the leading edge.</p>`;
    } else {
      const th = R.pick(["par", "dia"]), cam = R.pick(["lin", "par", "none", "lin"]);
      const A = R.pick([0.06, 0.08, 0.1, 0.12]), tdia = R.pick([0.04, 0.05, 0.06]), del = R.pick([0.01, 0.015, 0.02, 0.03]), hc = R.pick([0.01, 0.02, 0.03]);
      const dyt = th === "par" ? x => A * (1 - 2 * x) : x => (x < 0.5 ? tdia : -tdia);
      const dyc = cam === "lin" ? () => -del : cam === "par" ? x => 4 * hc * (1 - 2 * x) : () => 0;
      dyu = x => dyc(x) + dyt(x); dyl = x => dyc(x) - dyt(x);
      const tS = th === "par" ? "A\\,\\tfrac xc\\left(1 - \\tfrac xc\\right)" : "y_t";
      const camTxt = cam === "lin" ? "- \\delta\\,\\tfrac xc" : cam === "par" ? "+ 4h\\,\\tfrac xc\\left(1 - \\tfrac xc\\right)" : "";
      const ytLine = th === "dia" ? `$$y_t = \\begin{cases} (t/c)\\,x/c & x \\le c/2\\\\ (t/c)\\,(1 - x/c) & x > c/2 \\end{cases}$$` : "";
      const vals = [th === "par" ? `A = ${A}` : `t/c = ${tdia} (a symmetric double wedge with its maximum thickness t at mid-chord)`, cam === "lin" ? `δ = ${del}` : cam === "par" ? `h = ${hc}` : null].filter(Boolean).join(", ");
      q = `<p>A two-dimensional airfoil is in a supersonic stream at M∞ = ${M}. Its upper and lower surfaces are</p>
      $$\\frac{y_u}{c} = ${tS} ${camTxt},\\qquad \\frac{y_l}{c} = -${tS} ${camTxt}$$${ytLine}
      <p>with ${vals}, where x is measured along the chord from the leading edge. The angle of attack is α = ${f(al / D, 2)}°. Use supersonic linear airfoil theory to find (a) the lift coefficient, (b) the drag coefficient and (c) the moment coefficient about the leading edge.</p>`;
    }
    const dyc = x => (dyu(x) + dyl(x)) / 2, dyt = x => (dyu(x) - dyl(x)) / 2;
    const Dal = -integ(dyc), K1 = integ(x => dyc(x) * x), K2 = integ(x => dyc(x) ** 2), K3 = integ(x => dyt(x) ** 2);
    const cl = 4 * (al + Dal) / b, cdSheet = 4 / b * ((al + Dal) ** 2 + K2 + K3), cm = 4 / b * (K1 - al / 2), r = linearAirfoil(dyu, dyl, M, al);
    const tilted = Math.abs(Dal) > 1e-9;
    const sol = `<p>Split into camber and thickness: y<sub>c</sub> = (y<sub>u</sub> + y<sub>l</sub>)/2 and y<sub>t</sub> = (y<sub>u</sub> − y<sub>l</sub>)/2, so dy<sub>c</sub>/dx = (y<sub>u</sub>′ + y<sub>l</sub>′)/2 and dy<sub>t</sub>/dx = (y<sub>u</sub>′ − y<sub>l</sub>′)/2 on each piece. β = √(M∞² − 1) = ${f(b)}, α = ${f(al, 4)} rad.</p>` +
      steps([["Δα", "−∫₀¹(dy<sub>c</sub>/dx)dx = −(y<sub>TE</sub> − y<sub>LE</sub>)", Dal], ["K₁", "∫₀¹(dy<sub>c</sub>/dx)x dx", K1], ["K₂", "∫₀¹(dy<sub>c</sub>/dx)²dx (split the integral at any kink)", K2], ["K₃", "∫₀¹(dy<sub>t</sub>/dx)²dx", K3],
        ["(a) c<sub>l</sub>", "4(α + Δα)/β", cl], ["(b) c<sub>d</sub>", "(4/β)[(α + Δα)² + K₂ + K₃] (equation sheet)", cdSheet], ["(c) c<sub>m,LE</sub>", "(4/β)[−α/2 + K₁]", cm]]) +
      (tilted ? `<p><b>Grading note.</b> The official keys (e.g. Fall 2025) use the equation-sheet form above, so that is the answer to give on the exam. Integrating C<sub>p</sub>θ over the actual surfaces gives ${f(r.cd)} instead, because the sheet counts Δα² inside both (α + Δα)² and K₂ when the trailing edge is off the chord line. Both values are accepted here.</p>` : `<p>Here Δα = 0, so the equation-sheet form and direct integration agree.</p>`) +
      `<p>Thickness adds only drag. The aerodynamic center is at mid-chord: c<sub>m,ac</sub> = 4(K₁ + Δα/2)/β = ${f(4 / b * (K1 + Dal / 2))}.</p>`;
    return { type: "num", q, pts: 20, parts: [{ label: "(a) c<sub>l</sub>", ans: cl, pts: 5, tol: 0.02 }, { label: "(b) c<sub>d</sub>", ans: cdSheet, pts: 11, tol: 0.02, alt: tilted ? [r.cd] : undefined }, { label: "(c) c<sub>m,LE</sub>", ans: cm, pts: 4, tol: 0.03 }], sol,
      verify: () => Math.abs(r.cl - cl) < 1e-5 && Math.abs(r.cm - cm) < 1e-5 && Math.abs(r.cd - 4 / b * (al * al + 2 * al * Dal + K2 + K3)) < 1e-5 };
  });

  // ---------- shock-expansion airfoil (20 pts) ----------
  reg("p2f-shockexp", { title: "Shock-expansion theory airfoil", group: "Supersonic airfoils", part: "II" }, () => {
    const M = R.pick([2, 2.2, 2.4, 2.5, 2.8, 3]), al = R.pick([2, 3, 4, 5, 6]) * D, shape = R.pick(["tri", "bent", "dia", "plate", "bent", "tri"]);
    const q2 = 0.5 * G * M * M;
    if (shape === "plate") {
      const u = GD.turn(M, -al, G), l = GD.turn(M, al, G), cpu = cpOf(u.p_ratio, M), cpl = cpOf(l.p_ratio, M), cl = (cpl - cpu) * Math.cos(al), cd = (cpl - cpu) * Math.sin(al), lin = 4 * al / bta(M);
      return { type: "num", pts: 20, q: `<p>A flat-plate airfoil is at α = ${f(al / D, 2)}° in a supersonic stream with M∞ = ${M} (γ = 1.4). Use shock-expansion theory to find (a) the Mach numbers and pressure coefficients on the upper and lower surfaces, (b) the lift and drag coefficients. (c) Compare c<sub>l</sub> with linear theory.</p>`,
        parts: [{ label: "(a) M<sub>u</sub>", ans: u.M, pts: 2, tol: 0.02 }, { label: "(a) C<sub>p,u</sub>", ans: cpu, pts: 4, tol: 0.04 }, { label: "(a) M<sub>l</sub>", ans: l.M, pts: 2, tol: 0.02 }, { label: "(a) C<sub>p,l</sub>", ans: cpl, pts: 4, tol: 0.04 }, { label: "(b) c<sub>l</sub>", ans: cl, pts: 3, tol: 0.04 }, { label: "(b) c<sub>d</sub>", ans: cd, pts: 3, tol: 0.05 }, { label: "(c) c<sub>l</sub> linear", ans: lin, pts: 2 }],
        sol: steps([["Upper surface", `expansion by α: ν(M∞) = ${f(GD.nu(M, G) / D)}°, ν<sub>u</sub> = ν∞ + α`, `M<sub>u</sub> = ${f(u.M)}, p<sub>u</sub>/p∞ = ${f(u.p_ratio)}`], ["Lower surface", `oblique shock θ = α: β = ${f(l.beta / D)}°, M<sub>n1</sub> = ${f(M * Math.sin(l.beta))}`, `M<sub>l</sub> = ${f(l.M)}, p<sub>l</sub>/p∞ = ${f(l.p_ratio)}`],
          ["C<sub>p</sub>", "2(p/p∞ − 1)/(γM∞²)", `C<sub>p,u</sub> = ${f(cpu)}, C<sub>p,l</sub> = ${f(cpl)}`], ["(b) c<sub>l</sub>, c<sub>d</sub>", "c<sub>n</sub> = C<sub>p,l</sub> − C<sub>p,u</sub>; c<sub>l</sub> = c<sub>n</sub>cos α, c<sub>d</sub> = c<sub>n</sub>sin α", `${f(cl)}, ${f(cd)}`], ["(c) linear", "4α/β", lin]]) };
    }
    if (shape === "bent") {
      // both surfaces bend upward: upper faces at ±θu, lower faces at ±θl (θl < θu), apex at mid-chord
      const tu = R.pick([8, 10, 12, 14]) * D, tl = R.pick([2, 3, 4, 5, 6]) * D;
      if (Math.abs(tu - al) < 1.5 * D || tl >= tu - 3 * D) return null;
      const s1 = GD.turn(M, tu - al, G), s2 = s1 && GD.turn(s1.M, -2 * tu, G), s3 = GD.turn(M, al - tl, G), s4 = s3 && GD.turn(s3.M, 2 * tl, G);
      if (!s1 || !s2 || !s3 || !s4) return null;
      const p1 = s1.p_ratio, p2 = p1 * s2.p_ratio, p3 = s3.p_ratio, p4 = p3 * s4.p_ratio, c = [p1, p2, p3, p4].map(pr => cpOf(pr, M));
      const cn = 0.5 * (-c[0] - c[1] + c[2] + c[3]), ca = 0.5 * ((c[0] - c[1]) * Math.tan(tu) + (c[3] - c[2]) * Math.tan(tl)), cl = cn * Math.cos(al) - ca * Math.sin(al), cd = cn * Math.sin(al) + ca * Math.cos(al);
      const kind3 = Math.abs(al - tl) < 1e-9 ? "no turn: a Mach wave, p₃ = p∞" : al > tl ? `turned ${f((al - tl) / D, 3)}° into the flow: oblique shock` : `turned ${f((tl - al) / D, 3)}° away from the flow: expansion`;
      return { type: "num", pts: 25, q: `<p>A thin airfoil has both surfaces bent upward: the upper surface rises from the leading edge at θ<sub>u</sub> = ${f(tu / D, 3)}° to a peak at mid-chord and falls back at θ<sub>u</sub> to the trailing edge (surfaces 1 and 2); the lower surface does the same at θ<sub>l</sub> = ${f(tl / D, 3)}° (surfaces 3 and 4). Each surface spans half the chord. At α = ${f(al / D, 2)}° (measured from the chord joining the leading and trailing edges) and M∞ = ${M}, use shock-expansion theory to find (a) C<sub>p</sub> on surfaces 1–4 and (b) the sectional lift coefficient.</p>`,
        parts: [...c.map((v, i) => ({ label: `(a) C<sub>p${i + 1}</sub>`, ans: v, pts: 5, tol: Math.abs(v) < 0.02 ? 1 : 0.08 })), { label: "(b) c<sub>l</sub>", ans: cl, pts: 5, tol: 0.05 }],
        sol: steps([["Surface 1", `turned θ<sub>u</sub> − α = ${f((tu - al) / D, 3)}° ${tu > al ? "into the flow: oblique shock" : "away: expansion"}${s1.beta ? `, β = ${f(s1.beta / D)}°, M<sub>n</sub> = ${f(M * Math.sin(s1.beta))}` : ""}`, `M₁ = ${f(s1.M)}, p₁/p∞ = ${f(p1)}`],
          ["Surface 2", `expansion by 2θ<sub>u</sub> = ${f(2 * tu / D, 3)}° from M₁: ν₂ = ν(M₁) + 2θ<sub>u</sub> = ${f((GD.nu(s1.M, G) + 2 * tu) / D)}°`, `M₂ = ${f(s2.M)}, p₂/p∞ = ${f(p2)}`],
          ["Surface 3", `the lower front face is at θ<sub>l</sub> above the chord, so the lower flow is ${kind3}`, `M₃ = ${f(s3.M)}, p₃/p∞ = ${f(p3)}`],
          ["Surface 4", `turned 2θ<sub>l</sub> = ${f(2 * tl / D, 3)}° into the lower flow: oblique shock from M₃${s4.beta ? `, β = ${f(s4.beta / D)}°` : ""}`, `M₄ = ${f(s4.M)}, p₄/p∞ = ${f(p4)}`],
          ["(a) C<sub>p</sub>", "2(p/p∞ − 1)/(γM∞²)", c.map(v => f(v)).join(", ")],
          ["Normal force", "c<sub>n</sub> = ½(−C<sub>p1</sub> − C<sub>p2</sub> + C<sub>p3</sub> + C<sub>p4</sub>) (each face projects onto c/2)", cn],
          ["Axial force", "c<sub>a</sub> = ½[(C<sub>p1</sub> − C<sub>p2</sub>)tan θ<sub>u</sub> + (C<sub>p4</sub> − C<sub>p3</sub>)tan θ<sub>l</sub>]", ca],
          ["(b) c<sub>l</sub>", "c<sub>n</sub>cos α − c<sub>a</sub>sin α", cl]]) + `<p>(c<sub>d</sub> = c<sub>n</sub>sin α + c<sub>a</sub>cos α = ${f(cd)}.) With table and chart values your answers may differ by a few percent; the official keys accept nearby table entries.</p>`,
        verify: () => isFinite(cl) && p2 < p1 && p4 > p3 };
    }
    if (shape === "dia") {
      const tc = R.pick([0.05, 0.06, 0.08, 0.1]), eps = Math.atan(tc), r = GD.diamondAirfoil(M, al, tc, G);
      if (!r) return null;
      const fc = r.faces, cps = fc.map(x => cpOf(x.p, M));
      return { type: "num", pts: 20, q: `<p>A symmetric diamond (double-wedge) airfoil with t/c = ${tc} (maximum thickness at mid-chord) is at α = ${f(al / D, 2)}° in a stream with M∞ = ${M}. Use shock-expansion theory to find (a) the pressure coefficients on the four faces and (b) the lift and drag coefficients.</p>`,
        parts: [...fc.map((x, i) => ({ label: `(a) C<sub>p</sub>, ${x.name}`, ans: cps[i], pts: 3, tol: Math.abs(cps[i]) < 0.02 ? 1 : 0.08 })), { label: "(b) c<sub>l</sub>", ans: r.CL, pts: 4, tol: 0.04 }, { label: "(b) c<sub>d</sub>", ans: r.CD, pts: 4, tol: 0.05 }],
        sol: `<p>Half-angle ε = tan⁻¹(t/c) = ${f(eps / D)}°. Upper front face: flow turned by ε − α = ${f((eps - al) / D)}° (${eps > al ? "shock" : "expansion"}); lower front: ε + α = ${f((eps + al) / D)}° (shock); both rear faces: expansion by 2ε from the front-face Mach numbers.</p>` +
          steps(fc.map((x, i) => [x.name, `${x.type}, M = ${f(x.M)}`, `p/p∞ = ${f(x.p)}, C<sub>p</sub> = ${f(cps[i])}`]).concat([["Forces", "integrate C<sub>p</sub> over each face (length c/(2cos ε)) and resolve normal/parallel to V∞", `c<sub>l</sub> = ${f(r.CL)}, c<sub>d</sub> = ${f(r.CD)}`]])),
        verify: () => isFinite(r.CL) && isFinite(r.CD) && Math.abs(r.CL - r.linear.CL) / r.linear.CL < 0.25 };
    }
    // triangle with flat lower surface (surface 3), apex at x = k
    const k = R.pick([0.25, 0.3, 0.35, 0.4, 0.5]), tc = R.pick([0.05, 0.06, 0.07, 0.08]), e1 = Math.atan(tc / k), e2 = Math.atan(tc / (1 - k));
    if (Math.abs(e1 - al) < 1.5 * D) return null;
    const s1 = GD.turn(M, e1 - al, G), s2 = s1 && GD.turn(s1.M, -(e1 + e2), G), s3 = GD.turn(M, al, G);
    if (!s1 || !s2 || !s3) return null;
    const p1 = s1.p_ratio, p2 = s1.p_ratio * s2.p_ratio, p3 = s3.p_ratio, c1 = cpOf(p1, M), c2 = cpOf(p2, M), c3 = cpOf(p3, M);
    const cn = c3 - (c1 * k + c2 * (1 - k)), ca = tc * (c1 - c2), cl = cn * Math.cos(al) - ca * Math.sin(al), cd = cn * Math.sin(al) + ca * Math.cos(al);
    return { type: "num", pts: 20, q: `<p>An airfoil has a flat lower surface (surface 3, of length c) and an upper surface made of two flat faces that meet at the point of maximum thickness t, located a distance k behind the leading edge (surface 1 from the leading edge to the peak, surface 2 from the peak to the trailing edge). M∞ = ${M}, γ = 1.4, k/c = ${k}, t/c = ${tc} and α = ${f(al / D, 2)}°, measured from surface 3. Use shock-expansion theory to compute (a) the pressure coefficients on surfaces 1, 2 and 3 and (b) the lift coefficient.</p>`,
      parts: [{ label: "(a) C<sub>p1</sub>", ans: c1, pts: 5, tol: 0.08 }, { label: "(a) C<sub>p2</sub>", ans: c2, pts: 5, tol: 0.08 }, { label: "(a) C<sub>p3</sub>", ans: c3, pts: 5, tol: 0.08 }, { label: "(b) c<sub>l</sub>", ans: cl, pts: 5, tol: 0.04 }],
      sol: steps([["Face angles", "ε₁ = tan⁻¹(t/k), ε₂ = tan⁻¹(t/(c − k))", `${f(e1 / D)}°, ${f(e2 / D)}°`],
        ["Surface 1", `turn by ε₁ − α = ${f((e1 - al) / D)}°: ${s1.type}${s1.beta ? `, β = ${f(s1.beta / D)}°` : ""}`, `M₁ = ${f(s1.M)}, p₁/p∞ = ${f(p1)}`],
        ["Surface 2", `expansion by ε₁ + ε₂ = ${f((e1 + e2) / D)}° from M₁: ν₂ = ν(M₁) + ε₁ + ε₂ = ${f((GD.nu(s1.M, G) + e1 + e2) / D)}°`, `M₂ = ${f(s2.M)}, p₂/p∞ = ${f(p2)}`],
        ["Surface 3", `oblique shock, θ = α = ${f(al / D, 2)}°, β = ${f(s3.beta / D)}°`, `M₃ = ${f(s3.M)}, p₃/p∞ = ${f(p3)}`],
        ["(a) C<sub>p</sub>", "2(p/p∞ − 1)/(γM∞²)", `${f(c1)}, ${f(c2)}, ${f(c3)}`],
        ["Normal force (⊥ surface 3)", "c<sub>n</sub> = C<sub>p3</sub> − [C<sub>p1</sub>(k/c) + C<sub>p2</sub>(1 − k/c)]", cn], ["Axial force (∥ surface 3)", "c<sub>a</sub> = (t/c)(C<sub>p1</sub> − C<sub>p2</sub>)", ca],
        ["(b) c<sub>l</sub>", "c<sub>n</sub>cos α − c<sub>a</sub>sin α", cl]]) + `<p>(c<sub>d</sub> = c<sub>n</sub>sin α + c<sub>a</sub>cos α = ${f(cd)}.) Use the closest table entries for ν and the shock ratios; the θ–β–M chart gives β.</p>`,
      verify: () => isFinite(cl) && p2 < p1 && p3 > 1 };
  });

  // ---------- oblique shock and reflection (20 pts) ----------
  reg("p2f-oblique", { title: "Oblique shock and its reflection", group: "Oblique shocks and expansions", part: "II" }, () => {
    const M1 = R.pick([2, 2.5, 3, 3.5, 4]), th = R.pick([8, 10, 12, 14, 15, 16]) * D, p1 = R.pick([20, 50, 101.325]), T1 = R.pick([216.7, 250, 288]);
    const a = GD.obliqueShock(M1, th, G); if (!a) return null;
    const b = GD.obliqueShock(a.M2, th, G);
    const T2 = T1 * a.T2_T1, p2 = p1 * a.p2_p1, T0 = T1 * I.T0_T(M1, G), p01 = p1 * I.p0_p(M1, G);
    if (!b) { // Mach reflection version
      return { type: "num", pts: 20, q: `<p>Air at M₁ = ${M1}, p₁ = ${p1} kPa and T₁ = ${T1} K flows along the lower wall of a channel and meets a ${f(th / D, 3)}° compression corner. The oblique shock travels to the straight upper wall. Find (a) β, M₂, p₂ and T₂ behind the incident shock and (b) p₀₂. (c) θ<sub>max</sub> at M₂: will the reflection be regular? Enter 1 for regular, 0 for Mach reflection.</p>`,
        parts: [{ label: "(a) β (deg)", ans: a.beta / D, pts: 3, tol: 0.02 }, { label: "(a) M₂", ans: a.M2, pts: 3, tol: 0.02 }, { label: "(a) p₂ (kPa)", ans: p2, pts: 3, tol: 0.03 }, { label: "(a) T₂ (K)", ans: T2, pts: 3, tol: 0.02 }, { label: "(b) p₀₂ (kPa)", ans: p01 * a.p02_p01, pts: 3, tol: 0.03 }, { label: "(c) θ<sub>max</sub>(M₂) (deg)", ans: GD.betaMax(a.M2, G).theta / D, pts: 3, tol: 0.03 }, { label: "(c) regular? (1/0)", ans: 0, pts: 2, tol: 0.01 }],
        sol: steps([["β (θ–β–M chart)", `M₁ = ${M1}, θ = ${f(th / D, 3)}°`, a.beta / D], ["M<sub>n1</sub>", "M₁ sin β", a.Mn1], ["Shock table at M<sub>n1</sub>", "M<sub>n2</sub>, p₂/p₁, T₂/T₁, p₀₂/p₀₁", `${f(a.Mn2)}, ${f(a.p2_p1)}, ${f(a.T2_T1)}, ${f(a.p02_p01)}`], ["M₂", "M<sub>n2</sub>/sin(β − θ)", a.M2], ["p₂, T₂", "", `${f(p2)} kPa, ${f(T2)} K`], ["p₀₂", "p₁(p₀/p)<sub>M₁</sub>(p₀₂/p₀₁)", p01 * a.p02_p01], ["θ<sub>max</sub>(M₂)", "chart", GD.betaMax(a.M2, G).theta / D]]) + `<p>The reflected shock must turn the flow back by ${f(th / D, 3)}°, more than θ<sub>max</sub> at M₂, so no attached reflected shock exists: a Mach reflection (with a nearly normal Mach stem at the wall) forms.</p>` };
    }
    const Phi = b.beta - th, p3 = p2 * b.p2_p1, T3 = T2 * b.T2_T1, p03 = p01 * a.p02_p01 * b.p02_p01;
    return { type: "num", pts: 20, q: `<p>Air at M₁ = ${M1}, p₁ = ${p1} kPa and T₁ = ${T1} K flows along the lower wall of a channel and meets a ${f(th / D, 3)}° compression corner. The oblique shock reflects from the straight upper wall. Using the θ–β–M chart and the shock tables, find (a) β, M₂, p₂ and T₂ behind the incident shock; (b) M₃, p₃, T₃ and p₀₃ behind the reflected shock; (c) the angle Φ between the reflected shock and the upper wall; (d) T₀₃.</p>`,
      parts: [{ label: "(a) β (deg)", ans: a.beta / D, pts: 2, tol: 0.02 }, { label: "(a) M₂", ans: a.M2, pts: 2, tol: 0.02 }, { label: "(a) p₂ (kPa)", ans: p2, pts: 2, tol: 0.03 }, { label: "(a) T₂ (K)", ans: T2, pts: 2, tol: 0.02 },
        { label: "(b) M₃", ans: b.M2, pts: 2, tol: 0.02 }, { label: "(b) p₃ (kPa)", ans: p3, pts: 2, tol: 0.03 }, { label: "(b) T₃ (K)", ans: T3, pts: 2, tol: 0.02 }, { label: "(b) p₀₃ (kPa)", ans: p03, pts: 2, tol: 0.03 }, { label: "(c) Φ (deg)", ans: Phi / D, pts: 2, tol: 0.04 }, { label: "(d) T₀₃ (K)", ans: T0, pts: 2, tol: 0.01 }],
      sol: steps([["Incident: β", `chart, M₁ = ${M1}, θ = ${f(th / D, 3)}°`, a.beta / D], ["M<sub>n1</sub> = M₁ sin β", "", a.Mn1], ["Table at M<sub>n1</sub>", "M<sub>n2</sub>, p₂/p₁, T₂/T₁, p₀₂/p₀₁", `${f(a.Mn2)}, ${f(a.p2_p1)}, ${f(a.T2_T1)}, ${f(a.p02_p01)}`], ["M₂", "M<sub>n2</sub>/sin(β − θ)", a.M2],
        ["Reflected: β′", `chart, M₂ = ${f(a.M2)}, θ = ${f(th / D, 3)}° (turns the flow back parallel to the wall)`, b.beta / D], ["M<sub>n2</sub>′ = M₂ sin β′", "", b.Mn1], ["Table at M<sub>n2</sub>′", "M<sub>n3</sub>, p₃/p₂, T₃/T₂, p₀₃/p₀₂", `${f(b.Mn2)}, ${f(b.p2_p1)}, ${f(b.T2_T1)}, ${f(b.p02_p01)}`],
        ["M₃", "M<sub>n3</sub>/sin(β′ − θ)", b.M2], ["p₃, T₃", "", `${f(p3)} kPa, ${f(T3)} K`], ["p₀₃", "p₀₁(p₀₂/p₀₁)(p₀₃/p₀₂), with p₀₁ = " + f(p01) + " kPa", p03], ["(c) Φ", "β′ − θ (the upper wall is parallel to the incoming flow)", Phi / D], ["(d) T₀₃", "T₀₁ = T₁(1 + 0.2M₁²): adiabatic", T0]]) +
        `<p>The reflected shock is at a smaller angle to the wall than the incident shock (Φ = ${f(Phi / D)}° vs β = ${f(a.beta / D)}°) but is stronger in pressure ratio, because M₂ &lt; M₁ is closer to θ<sub>max</sub>.</p>` };
  });

  // ---------- compression + expansion turns (20 pts) ----------
  reg("p2f-pm", { title: "Shock and expansion: turning a supersonic stream", group: "Oblique shocks and expansions", part: "II" }, () => {
    const M1 = R.pick([2, 2.5, 3, 3.5]), th = R.pick([10, 12, 15, 18, 20]) * D, p1 = R.pick([1, 101.325]), unit = p1 === 1 ? "atm" : "kPa", first = R.pick(["shock", "exp"]);
    let s1, s2;
    if (first === "shock") { s1 = GD.turn(M1, th, G); if (!s1) return null; s2 = GD.turn(s1.M, -th, G); }
    else { s1 = GD.turn(M1, -th, G); if (!s1) return null; s2 = GD.turn(s1.M, th, G); }
    if (!s1 || !s2) return null;
    const p2 = p1 * s1.p_ratio, p3 = p2 * s2.p_ratio, p01 = p1 * I.p0_p(M1, G), p02 = p01 * s1.p0_ratio, p03 = p02 * s2.p0_ratio;
    const desc = first === "shock" ? `is turned ${f(th / D, 3)}° by a compression corner and then turned back parallel to its original direction by an expansion corner` : `is turned ${f(th / D, 3)}° around an expansion corner and then turned back parallel to its original direction by a compression corner`;
    return { type: "num", pts: 20, q: `<p>A supersonic stream of air at M₁ = ${M1} and p₁ = ${p1} ${unit} ${desc}. Using the θ–β–M chart, the shock tables and the Prandtl–Meyer table, find M₂, M₃, p₂, p₃, p₀₂ and p₀₃. (Region 2 is between the corners, region 3 after the second corner.)</p>`,
      parts: [{ label: "M₂", ans: s1.M, pts: 4, tol: 0.02 }, { label: "M₃", ans: s2.M, pts: 4, tol: 0.02 }, { label: `p₂ (${unit})`, ans: p2, pts: 3, tol: 0.03 }, { label: `p₃ (${unit})`, ans: p3, pts: 3, tol: 0.03 }, { label: `p₀₂ (${unit})`, ans: p02, pts: 3, tol: 0.03 }, { label: `p₀₃ (${unit})`, ans: p03, pts: 3, tol: 0.03 }],
      sol: steps([["p₀₁", "p₁(p₀/p)<sub>M₁</sub>", p01],
        first === "shock" ? ["1 → 2: oblique shock", `β = ${f(s1.beta / D)}°, M<sub>n1</sub> = ${f(M1 * Math.sin(s1.beta))}`, `M₂ = ${f(s1.M)}, p₂/p₁ = ${f(s1.p_ratio)}, p₀₂/p₀₁ = ${f(s1.p0_ratio)}`] : ["1 → 2: expansion", `ν(M₁) = ${f(GD.nu(M1, G) / D)}°, ν₂ = ν₁ + θ = ${f((GD.nu(M1, G) + th) / D)}°`, `M₂ = ${f(s1.M)}, p₂ = p₀₁/(p₀/p)<sub>M₂</sub>, p₀₂ = p₀₁`],
        first === "shock" ? ["2 → 3: expansion", `ν(M₂) = ${f(GD.nu(s1.M, G) / D)}°, ν₃ = ν₂ + θ = ${f((GD.nu(s1.M, G) + th) / D)}°`, `M₃ = ${f(s2.M)}, p₃ = p₀₂/(p₀/p)<sub>M₃</sub>, p₀₃ = p₀₂`] : ["2 → 3: oblique shock", `β = ${f(s2.beta / D)}°, M<sub>n2</sub> = ${f(s1.M * Math.sin(s2.beta))}`, `M₃ = ${f(s2.M)}, p₃/p₂ = ${f(s2.p_ratio)}, p₀₃/p₀₂ = ${f(s2.p0_ratio)}`],
        ["Results", "", `p₂ = ${f(p2)}, p₃ = ${f(p3)}, p₀₂ = ${f(p02)}, p₀₃ = ${f(p03)} ${unit}`]]) +
        `<p>The flow does not return to state 1 (M₃ = ${f(s2.M)} ≠ ${M1}): the shock is irreversible and loses stagnation pressure, while the expansion is isentropic.</p>` };
  });

  // ---------- nozzle back-pressure ranges (16 pts) ----------
  reg("p2f-nozzle", { title: "C–D nozzle: design and back-pressure ranges", group: "Nozzles", part: "II" }, () => {
    const style = R.pick(["design", "design", "plenum", "unchoked"]);
    if (style === "plenum") {
      const AR = R.pick([3, 4, 5, 6, 8, 10]), pb = 101.3, p0b = R.pick([1000, 1500, 2000, 3000]);
      const Msub = I.M_from_A_Astar(AR, G, "sub"), Msup = I.M_from_A_Astar(AR, G, "sup"), p0min = pb * I.p0_p(Msub, G), pd = p0b / I.p0_p(Msup, G), pex = pd * NS(Msup, G).p2_p1;
      return { type: "num", pts: 16, q: `<p>A converging–diverging nozzle has an area ratio A<sub>e</sub>/A<sub>t</sub> = ${AR} and operates with air (γ = 1.4). (a) If the back pressure is atmospheric, p<sub>b</sub> = ${pb} kPa, what is the minimum plenum pressure at which the throat is choked? (b) If the plenum pressure is p₀ = ${p0b} kPa, what back pressure gives perfectly expanded flow, and what is the exit Mach number? (c) For p₀ = ${p0b} kPa, at what back pressure does a normal shock stand at the exit?</p>`,
        parts: [{ label: "(a) p₀,min (kPa)", ans: p0min, pts: 5 }, { label: "(b) p<sub>b</sub> (kPa)", ans: pd, pts: 3 }, { label: "(b) M<sub>e</sub>", ans: Msup, pts: 3 }, { label: "(c) p<sub>b</sub> (kPa)", ans: pex, pts: 5 }],
        sol: steps([["(a)", `throat just sonic with subsonic flow everywhere else: subsonic solution of A/A* = ${AR}`, `M<sub>e</sub> = ${f(Msub)}, p₀/p<sub>e</sub> = ${f(I.p0_p(Msub, G))}`], ["p₀,min", "p<sub>b</sub>(p₀/p)<sub>M<sub>e</sub></sub>", p0min],
          ["(b) M<sub>e</sub>", `supersonic solution of A/A* = ${AR}`, Msup], ["p<sub>b</sub>", "p₀/(p₀/p)<sub>M<sub>e</sub></sub>", pd], ["(c)", `p<sub>e</sub>(p₂/p₁) at M<sub>e</sub> = ${f(Msup)}: p₂/p₁ = ${f(NS(Msup, G).p2_p1)}`, pex]]) +
          `<p>Any plenum pressure above ${f(p0min)} kPa chokes the throat; below it the flow is subsonic everywhere and the throat Mach number is less than 1.</p>` };
    }
    if (style === "unchoked") {
      const AR = R.pick([1.5, 2, 2.5, 3]), p0 = R.pick([105, 110, 115, 120]), pb = 101.3, At = R.pick([0.01, 0.02, 0.05]), T0 = R.pick([288, 293, 300]);
      const Me = I.M_from_p0_p(p0 / pb, G), AeAs = I.A_Astar(Me, G), AtAs = AeAs / AR, Mt = I.M_from_A_Astar(AtAs, G, "sub"), pt = p0 / I.p0_p(Mt, G), Te = T0 / I.T0_T(Me, G), Ve = Me * Math.sqrt(G * Rs * Te);
      const Msub = I.M_from_A_Astar(AR, G, "sub");
      if (p0 / pb >= I.p0_p(Msub, G) || Mt >= 0.99) return null;
      const mdot = (pb * 1000 / (Rs * Te)) * Ve * At * AR;
      return { type: "num", pts: 16, q: `<p>A converging–diverging nozzle with A<sub>e</sub>/A<sub>t</sub> = ${AR} and throat area ${At} m² is fed from a plenum at p₀ = ${p0} kPa and T₀ = ${T0} K and exhausts to the atmosphere at ${pb} kPa. (a) Show that the flow is not choked. Find (b) the exit Mach number, (c) the Mach number and pressure at the throat, and (d) the mass flow rate.</p>`,
        parts: [{ label: "(a) p₀,min to choke (kPa)", ans: pb * I.p0_p(Msub, G), pts: 3 }, { label: "(b) M<sub>e</sub>", ans: Me, pts: 3 }, { label: "(c) M<sub>t</sub>", ans: Mt, pts: 4 }, { label: "(c) p<sub>t</sub> (kPa)", ans: pt, pts: 3 }, { label: "(d) ṁ (kg/s)", ans: mdot, pts: 3 }],
        sol: steps([["(a)", `choking needs p₀ ≥ p<sub>b</sub>(p₀/p) at the subsonic M for A/A* = ${AR} (M = ${f(Msub)})`, `${f(pb * I.p0_p(Msub, G))} kPa > ${p0} kPa: not choked`], ["(b) M<sub>e</sub>", "subsonic exit: p<sub>e</sub> = p<sub>b</sub>, p₀/p<sub>e</sub> = " + f(p0 / pb), Me],
          ["A<sub>e</sub>/A*", "isentropic table at M<sub>e</sub> (A* is now a fictitious area smaller than A<sub>t</sub>)", AeAs], ["A<sub>t</sub>/A*", "(A<sub>e</sub>/A*)/(A<sub>e</sub>/A<sub>t</sub>)", AtAs], ["(c) M<sub>t</sub>", "subsonic solution of A<sub>t</sub>/A*", Mt], ["p<sub>t</sub>", "p₀/(p₀/p)<sub>M<sub>t</sub></sub>", pt],
          ["(d) ṁ", `ρ<sub>e</sub>V<sub>e</sub>A<sub>e</sub>: T<sub>e</sub> = ${f(Te)} K, V<sub>e</sub> = ${f(Ve)} m/s`, mdot]]) };
    }
    const p0 = R.pick([500, 600, 700, 800, 1000]), T0c = R.pick([20, 25, 40, 60]), T0 = T0c + 273.15, Me = R.pick([1.8, 2, 2.2, 2.4, 2.5, 2.7, 3]), At = R.pick([0.01, 0.02, 0.05, 0.08]);
    const AR = I.A_Astar(Me, G), Ae = At * AR, mdot = p0 * 1000 * At * Math.sqrt(G / (Rs * T0)) * Math.pow(2 / 2.4, 3), pd = p0 / I.p0_p(Me, G), Msub = I.M_from_A_Astar(AR, G, "sub"), psub = p0 / I.p0_p(Msub, G), pex = pd * NS(Me, G).p2_p1;
    const Te = T0 / I.T0_T(Me, G), Ve = Me * Math.sqrt(G * Rs * Te);
    return { type: "num", pts: 16, q: `<p>A converging–diverging nozzle expands air from a chamber at ${p0} kPa and ${T0c} °C to a design exit Mach number of ${Me}. The throat area is ${At} m². Find (a) the exit area, (b) the mass flow rate at design conditions, (c) the design back pressure and exit velocity, (d) the lowest back pressure for which the flow is subsonic everywhere except possibly at the throat, (e) the back pressure for a normal shock at the exit plane. (f) Over what range of back pressure are there oblique shocks just downstream of the exit, and below what back pressure are there expansion waves?</p>`,
      parts: [{ label: "(a) A<sub>e</sub> (m²)", ans: Ae, pts: 2 }, { label: "(b) ṁ (kg/s)", ans: mdot, pts: 2 }, { label: "(c) p<sub>b,design</sub> (kPa)", ans: pd, pts: 2 }, { label: "(c) V<sub>e</sub> (m/s)", ans: Ve, pts: 2 }, { label: "(d) p<sub>b</sub> (kPa)", ans: psub, pts: 3 }, { label: "(e) p<sub>b</sub> (kPa)", ans: pex, pts: 3 }, { label: "(f) upper limit for oblique shocks (kPa)", ans: pex, pts: 1 }, { label: "(f) expansion waves below (kPa)", ans: pd, pts: 1 }],
      sol: steps([["(a) A<sub>e</sub>/A*", `isentropic table at M = ${Me}`, AR], ["A<sub>e</sub>", "A<sub>t</sub>(A<sub>e</sub>/A*)", Ae], ["(b) ṁ", "p₀A*√(γ/RT₀)(2/(γ+1))<sup>3</sup> = 0.0404p₀A*/√T₀", mdot], ["(c) p<sub>e</sub>", "p₀/(p₀/p)<sub>M<sub>e</sub></sub>", pd], ["V<sub>e</sub>", `M<sub>e</sub>√(γRT<sub>e</sub>), T<sub>e</sub> = ${f(Te)} K`, Ve],
        ["(d) subsonic solution", `A/A* = ${f(AR)} on the subsonic branch: M = ${f(Msub)}`, psub], ["(e) exit shock", `p<sub>e</sub>(p₂/p₁) at M = ${Me}: p₂/p₁ = ${f(NS(Me, G).p2_p1)}`, pex],
        ["(f)", "overexpanded with oblique shocks for p<sub>design</sub> < p<sub>b</sub> < p<sub>exit shock</sub>; underexpanded (expansion fans) for p<sub>b</sub> < p<sub>design</sub>", `${f(pd)} < p<sub>b</sub> < ${f(pex)} kPa; p<sub>b</sub> < ${f(pd)} kPa`]]) +
        `<p>Between ${f(psub)} and ${f(pex)} kPa a normal shock stands inside the diverging section; below ${f(pex)} kPa there are no shocks inside the nozzle.</p>` };
  });

  // ---------- rocket (16 pts) ----------
  reg("p2f-rocket", { title: "Rocket nozzle thrust and Isp", group: "Nozzles", part: "II" }, () => {
    const g = R.pick([1.2, 1.22, 1.25]), Rg = R.pick([400, 450, 520]), p0atm = R.pick([20, 30, 35, 50, 70]), T0 = R.pick([3000, 3300, 3500]), At = R.pick([0.01, 0.02, 0.05]);
    const alt = R.pick([[0, 101325], [10, 26436], [15, 12045], [20, 5475], [24, 2955.4]]), pa = alt[1], p0 = p0atm * 101325;
    const Me = I.M_from_p0_p(p0 / pa, g), Te = T0 / I.T0_T(Me, g), Ve = Me * Math.sqrt(g * Rg * Te), mdot = p0 * At * Math.sqrt(g / (Rg * T0)) * Math.pow(2 / (g + 1), (g + 1) / (2 * (g - 1))), Ae = At * I.A_Astar(Me, g), T = mdot * Ve, Isp = T / (mdot * g0);
    return { type: "num", pts: 16, q: `<p>A rocket nozzle is designed to be perfectly expanded at ${alt[0]} km, where p<sub>a</sub> = ${pa} Pa. The chamber conditions are p₀ = ${p0atm} atm and T₀ = ${T0} K; the exhaust has γ = ${g} and R = ${Rg} J/(kg K). The throat area is ${At} m². Assuming steady isentropic flow, find (a) the exit Mach number, (b) the mass flow rate, (c) the exit velocity, (d) the thrust and the specific impulse I<sub>sp</sub> = T/(ṁg₀), and (e) the exit area and diameter.</p>`,
      parts: [{ label: "(a) M<sub>e</sub>", ans: Me, pts: 3 }, { label: "(b) ṁ (kg/s)", ans: mdot, pts: 3 }, { label: "(c) V<sub>e</sub> (m/s)", ans: Ve, pts: 3 }, { label: "(d) thrust (N)", ans: T, pts: 2 }, { label: "(d) I<sub>sp</sub> (s)", ans: Isp, pts: 1 }, { label: "(e) A<sub>e</sub> (m²)", ans: Ae, pts: 2 }, { label: "(e) d<sub>e</sub> (m)", ans: Math.sqrt(4 * Ae / Math.PI), pts: 2 }],
      sol: steps([["(a) M<sub>e</sub>", `p₀/p<sub>e</sub> = (1 + (γ−1)M²/2)<sup>γ/(γ−1)</sup> with γ = ${g} (the air tables do not apply)`, Me], ["T<sub>e</sub>", "T₀/(1 + (γ−1)M<sub>e</sub>²/2)", Te], ["(b) ṁ", "p₀A<sub>t</sub>√(γ/RT₀)(2/(γ+1))<sup>(γ+1)/(2(γ−1))</sup>", mdot], ["(c) V<sub>e</sub>", "M<sub>e</sub>√(γRT<sub>e</sub>)", Ve],
        ["(d) thrust", "ṁV<sub>e</sub> + (p<sub>e</sub> − p<sub>a</sub>)A<sub>e</sub>, with p<sub>e</sub> = p<sub>a</sub>", T], ["I<sub>sp</sub>", "T/(ṁg₀) = V<sub>e</sub>/g₀", Isp], ["(e) A<sub>e</sub>", `A<sub>t</sub>(A/A*) at M<sub>e</sub>, γ = ${g}`, Ae], ["d<sub>e</sub>", "√(4A<sub>e</sub>/π)", Math.sqrt(4 * Ae / Math.PI)]]) };
  });

  // ---------- compressibility corrections (16 pts) ----------
  reg("p2f-pg", { title: "Compressibility corrections and critical Mach", group: "Compressibility", part: "II" }, () => {
    if (R.rnd() < 0.45) {
      const M1 = R.pick([0.1, 0.15, 0.2]), M2 = R.pick([0.5, 0.6, 0.65, 0.7]), a0 = -R.pick([1, 1.5, 2, 2.5]), al = R.pick([2, 3, 4, 5]), cm0 = -R.pick([0.02, 0.03, 0.04, 0.05]);
      const cl0 = 2 * Math.PI * (al - a0) * D, b1 = Math.sqrt(1 - M1 * M1), b2 = Math.sqrt(1 - M2 * M2), cl1 = cl0 / b1, cl2 = cl0 / b2, slope2 = 2 * Math.PI * D / b2;
      return { type: "num", pts: 16, q: `<p>A thin cambered airfoil with α<sub>L=0</sub> = ${a0}° and c<sub>m,c/4</sub> = ${cm0} (incompressible values) is tested in a low-speed wind tunnel at M = ${M1}. (a) What lift coefficient does thin-airfoil theory predict at α = ${al}° in incompressible flow, and (b) what would the tunnel measure at M = ${M1}? (c) Approximate c<sub>l</sub> and c<sub>m,c/4</sub> for the same airfoil at α = ${al}° and M∞ = ${M2}, and (d) its lift slope (per degree) at M∞ = ${M2}.</p>`,
        parts: [{ label: "(a) c<sub>l,0</sub>", ans: cl0, pts: 3 }, { label: "(b) c<sub>l</sub> at M = " + M1, ans: cl1, pts: 3 }, { label: "(c) c<sub>l</sub> at M = " + M2, ans: cl2, pts: 4 }, { label: "(c) c<sub>m,c/4</sub>", ans: cm0 / b2, pts: 3 }, { label: "(d) dc<sub>l</sub>/dα (per deg)", ans: slope2, pts: 3 }],
        sol: steps([["(a) c<sub>l,0</sub>", "2π(α − α<sub>L=0</sub>), angles in radians", cl0], ["(b)", "c<sub>l,0</sub>/√(1 − M²) (barely different from (a))", cl1], ["(c) c<sub>l</sub>", "c<sub>l,0</sub>/√(1 − M∞²), or rescale the measured value by √(1 − M₁²)/√(1 − M₂²)", cl2], ["(c) c<sub>m,c/4</sub>", "c<sub>m,0</sub>/√(1 − M∞²)", cm0 / b2], ["(d) slope", "2π/√(1 − M∞²), per degree", slope2]]) +
          `<p>Prandtl–Glauert does not change α<sub>L=0</sub> or the aerodynamic center (the quarter chord); it only scales the coefficients. A common slip is using α + α<sub>L=0</sub> instead of α − α<sub>L=0</sub>.</p>` };
    }
    const Cp0 = -R.pick([0.35, 0.45, 0.5, 0.55, 0.6, 0.7, 0.8]), M = R.pick([0.5, 0.55, 0.6, 0.65, 0.7]), M1 = R.pick([0.2, 0.3, 0.4]), a1 = R.pick([0.1, 0.105, 0.11, 0.12]), b = Math.sqrt(1 - M * M);
    const pg = Cp0 / b, kt = Cp0 / (b + M * M / (1 + b) * Cp0 / 2), la = Cp0 / (b + M * M * (1 + 0.2 * M * M) / (2 * b) * Cp0);
    const cr = 2 / (G * M * M) * (Math.pow((2 + 0.4 * M * M) / 2.4, 3.5) - 1), slope = a1 * Math.sqrt(1 - M1 * M1) / b;
    const Mcr = GD.bisect(m => Cp0 / Math.sqrt(1 - m * m) - 2 / (G * m * m) * (Math.pow((2 + 0.4 * m * m) / 2.4, 3.5) - 1), 0.2, 0.99, 1e-10);
    return { type: "num", pts: 16, q: `<p>In low-speed flow the minimum pressure coefficient on an airfoil is C<sub>p0,min</sub> = ${Cp0}, and its lift slope measured at M = ${M1} is ${a1} per degree. For M∞ = ${M}, find (a) C<sub>p,min</sub> using the Prandtl–Glauert, Kármán–Tsien and Laitone rules; (b) the critical pressure coefficient C<sub>p,cr</sub>; (c) whether the flow is subcritical (enter 0) or supercritical (enter 1) by Prandtl–Glauert; (d) the lift slope per degree at M∞ = ${M}. (e) The critical Mach number from Prandtl–Glauert is about…</p>`,
      parts: [{ label: "(a) Prandtl–Glauert", ans: pg, pts: 2 }, { label: "(a) Kármán–Tsien", ans: kt, pts: 3 }, { label: "(a) Laitone", ans: la, pts: 3 }, { label: "(b) C<sub>p,cr</sub>", ans: cr, pts: 3 }, { label: "(c) supercritical? (1/0)", ans: pg < cr ? 1 : 0, pts: 1, tol: 0.01 }, { label: "(d) dc<sub>l</sub>/dα (per deg)", ans: slope, pts: 2 }, { label: "(e) M<sub>cr</sub>", ans: Mcr, pts: 2, tol: 0.01 }],
      sol: steps([["β", "√(1 − M∞²)", b], ["(a) PG", "C<sub>p0</sub>/β", pg], ["(a) KT", "C<sub>p0</sub>/[β + (M∞²/(1 + β))(C<sub>p0</sub>/2)]", kt], ["(a) Laitone", "C<sub>p0</sub>/[β + (M∞²(1 + (γ−1)M∞²/2)/(2β))C<sub>p0</sub>]", la],
        ["(b) C<sub>p,cr</sub>", "(2/γM∞²)[((2 + (γ−1)M∞²)/(γ+1))<sup>γ/(γ−1)</sup> − 1]", cr], ["(c)", `C<sub>p,min</sub> (PG) = ${f(pg)} vs C<sub>p,cr</sub> = ${f(cr)}`, pg < cr ? "supercritical" : "subcritical"],
        ["(d) slope", `(dc<sub>l</sub>/dα)₁·√(1 − M₁²)/√(1 − M²)`, slope], ["(e) M<sub>cr</sub>", "solve C<sub>p0</sub>/√(1 − M²) = C<sub>p,cr</sub>(M) (trial and error)", Mcr]]) +
        `<p>Laitone's correction is the strongest, then Kármán–Tsien, then Prandtl–Glauert. On the exam you would not have to solve for M<sub>cr</sub>, only compare C<sub>p,min</sub> with C<sub>p,cr</sub> at a given Mach number.</p>`,
      verify: () => la < kt && kt < pg };
  });

  // ---------- final-exam-style stability problem (16 pts) ----------
  reg("p2f-stab", { title: "Stability in a maneuver: α_a and C_M,cg", group: "Wings and stability", part: "II" }, () => {
    const c = R.pick([3, 4, 5]), xcgft = R.pick([0.8, 1, 1.2, 1.5]), xcg = xcgft / c, ARw = R.pick([6, 7, 8]), ARt = R.pick([3, 4]), a0 = 2 * Math.PI, Sw = R.pick([150, 180, 200]), St = R.pick([30, 36, 40, 45]), lt = R.pick([12, 14, 16, 18]);
    const de = R.pick([0.25, 0.3, 0.35]) , e0 = R.pick([0.01, 0.015, 0.02]), CM0 = +R.u(0.1, 0.3, 0.001).toFixed(3), CL = R.pick([0.2, 0.3, 0.4, 0.5]);
    const aw = a0 / (1 + 2 / ARw), at = a0 / (1 + 2 / ARt), r = St / Sw, VH = r * lt / c, CLa = aw + r * at * (1 - de), CMa = CLa * (xcg - 0.25) - VH * at * (1 - de), aa = CL / CLa, CM = CM0 + CMa * aa;
    return { type: "num", pts: 16, q: `<p>An airplane, simplified to a wing and a horizontal tail, performs a maneuver at an airplane lift coefficient of ${CL}. The wing has S<sub>w</sub> = ${Sw} ft², AR<sub>w</sub> = ${ARw} and a mean chord of ${c} ft, with its aerodynamic center at the quarter chord; the tail has S<sub>t</sub> = ${St} ft², AR<sub>t</sub> = ${ARt}, and its aerodynamic center is ${lt} ft behind the wing's. Both use thin airfoils (a₀ = 2π) and have elliptic lift distributions. The CG is ${xcgft} ft behind the wing leading edge. The downwash at the tail is ε = ${e0} + ${de}α<sub>a</sub> (radians), and C<sub>M0</sub> = ${CM0}. Determine (a) the absolute angle of attack α<sub>a</sub> during the maneuver (degrees), (b) the pitching-moment coefficient about the CG, and (c) the static margin.</p>`,
      parts: [{ label: "(a) α<sub>a</sub> (deg)", ans: aa / D, pts: 8 }, { label: "(b) C<sub>M,cg</sub>", ans: CM, pts: 6, tol: 0.03 }, { label: "(c) SM", ans: -CMa / CLa, pts: 2, tol: 0.03 }],
      sol: steps([["Wing slope", "a<sub>w</sub> = 2π/(1 + 2/AR<sub>w</sub>)", aw], ["Tail slope", "a<sub>t</sub> = 2π/(1 + 2/AR<sub>t</sub>)", at], ["dε/dα", "from the given downwash", de], ["C<sub>Lα</sub>", "a<sub>w</sub> + (S<sub>t</sub>/S<sub>w</sub>)a<sub>t</sub>(1 − dε/dα)", CLa], ["(a) α<sub>a</sub>", "C<sub>L</sub>/C<sub>Lα</sub> (α<sub>a</sub> from the airplane's zero-lift line)", aa / D],
        ["x̄<sub>cg</sub>, V<sub>H</sub>", "x<sub>cg</sub>/c̄; (S<sub>t</sub>/S<sub>w</sub>)(ℓ<sub>t</sub>/c̄)", `${f(xcg)}, ${f(VH)}`], ["C<sub>Mα</sub>", "C<sub>Lα</sub>(x̄<sub>cg</sub> − x̄<sub>ac</sub>) − V<sub>H</sub>a<sub>t</sub>(1 − dε/dα)", CMa], ["(b) C<sub>M,cg</sub>", "C<sub>M0</sub> + C<sub>Mα</sub>α<sub>a</sub>", CM], ["(c) SM", "−C<sub>Mα</sub>/C<sub>Lα</sub>", -CMa / CLa]]) +
        `<p>ε₀ does not enter: it is already inside C<sub>M0</sub>, and C<sub>L</sub> = C<sub>Lα</sub>α<sub>a</sub> because α<sub>a</sub> is measured from the airplane's zero-lift line. ${CM > 0.001 ? "C<sub>M,cg</sub> > 0: the airplane is not trimmed here (nose-up moment); it would pitch up toward the trim C<sub>L</sub>." : CM < -0.001 ? "C<sub>M,cg</sub> < 0: nose-down moment; the trim C<sub>L</sub> is lower." : ""}</p>` };
  });


  // ---------- review-slide topics: connect ideas across the course ----------
  reg("F-connect", { title: "Connecting ideas across the course", group: "Supersonic airfoils", part: "I" }, bank([
    { q: "According to thin-airfoil theory, the aerodynamic center of an airfoil is at…", a: "the quarter chord in subsonic flow and the mid-chord in supersonic flow", w: ["the quarter chord in both subsonic and supersonic flow", "the mid-chord in both", "the leading edge in supersonic flow"], why: "Subsonic thin-airfoil theory gives c_m,c/4 independent of α; supersonic linear theory gives c_m,LE = (4/β)(K₁ − α/2), so moments about x = c/2 do not depend on α: x_ac/c = 1/2." },
    { q: "The center of pressure is…", a: "the point where the resultant aerodynamic force acts (zero moment); it moves with α for a cambered airfoil", w: ["the point about which the moment does not change with α", "always at the quarter chord", "the point of minimum pressure"], why: "The aerodynamic center is the point where the moment is independent of α. The center of pressure is where the moment is zero; for a cambered airfoil it moves as α changes (and runs off to infinity as c_l → 0)." },
    { q: "Increasing an airfoil's thickness (thin-airfoil theory) changes its lift…", a: "in neither subsonic nor supersonic flow; it adds wave drag only in supersonic flow", w: ["in subsonic flow only", "in supersonic flow only", "in both, increasing c_l"], why: "In both linear theories thickness gives symmetric pressure changes that cancel in the lift. Subsonic inviscid flow has no drag (d'Alembert), while supersonic flow has a thickness wave drag (4/β)K₃. Real subsonic airfoils see thickness mainly through viscous effects and c_l,max." },
    { q: "Compared with a mostly turbulent boundary layer, keeping laminar flow over much of an airfoil…", a: "lowers skin-friction drag but makes separation (and stall) more likely", w: ["raises skin-friction drag and delays separation", "has no effect on drag", "lowers both skin friction and the risk of separation"], why: "Laminar layers have lower wall shear but less near-wall momentum, so they separate more easily in adverse gradients (pressure drag, laminar bubbles, earlier stall). Transition shows up on a τ_w plot as a sudden rise in shear stress." },
    { q: "Increasing a wing's aspect ratio in incompressible flow…", a: "increases the lift slope and decreases the induced drag at a given C_L", w: ["decreases the lift slope and increases induced drag", "does not change the lift slope", "increases induced drag but raises C_L,max"], why: "a = a₀/(1 + a₀/(πeAR)) rises toward a₀, and C_Di = C_L²/(πeAR) falls as AR grows." },
    { q: "For a flight vehicle to be in (longitudinal) equilibrium,…", a: "the sum of the forces and the moment about the CG must both be zero (C_M,cg = 0, lift = weight, thrust = drag)", w: ["only lift must equal weight", "the static margin must be positive", "C_Mα must be zero"], why: "Equilibrium (trim) means no net force and no net moment. Stability is a separate question: whether a disturbance produces a restoring moment (C_Mα < 0)." },
    { q: "Compared with the clean airfoil, deflecting a leading-edge slat…", a: "extends the lift curve to a higher stall angle and c_l,max with little change at low α", w: ["shifts the whole lift curve up with the same stall angle", "reduces c_l,max", "makes α_L=0 more negative"], why: "Slats delay leading-edge separation. A trailing-edge flap instead adds camber: the lift curve shifts up and left (α_L=0 more negative) and stalls at a slightly lower α." },
    { q: "Which theory would you use for a thin airfoil at M∞ = 2.5 if you need accurate pressures on the faces of a diamond airfoil at α = 8°?", a: "shock-expansion theory (oblique shocks and Prandtl–Meyer expansions)", w: ["the Prandtl–Glauert rule", "thin-airfoil theory with c_l = 2πα", "Newtonian theory"], why: "Shock-expansion theory is exact for inviscid flow with attached shocks; linear theory is its small-angle approximation, and Newtonian theory is for hypersonic flow (not on the final)." },
  ]));

  // which faces must be above / below freestream pressure? (linear-theory sign of the net turning angle)
  reg("F-surface-sign", { title: "Which surfaces are above or below p∞?", group: "Oblique shocks and expansions", part: "I", maxPer: 1 }, () => {
    const shapes = [
      { n: "a symmetric hexagonal airfoil: front and rear wedges of half-angle ε on both surfaces, with flat sections parallel to the chord in between", f: [["upper front", [-1, 1, 0]], ["upper middle (flat)", [-1, 0, 0]], ["upper rear", [-1, -1, 0]], ["lower front", [1, 1, 0]], ["lower middle (flat)", [1, 0, 0]], ["lower rear", [1, -1, 0]]] },
      { n: "a trapezoidal airfoil with a flat lower surface; its upper surface has a front face at ε to the chord, a flat top, and a rear face at ε", f: [["upper front", [-1, 1, 0]], ["upper top (flat)", [-1, 0, 0]], ["upper rear", [-1, -1, 0]], ["lower (flat)", [1, 0, 0]]] },
      { n: "a hexagonal airfoil whose front wedges have half-angle ε but whose rear wedges have a different half-angle ε₂ (no relation to α given)", f: [["upper front", [-1, 1, 0]], ["upper middle (flat)", [-1, 0, 0]], ["upper rear", [-1, 0, -1]], ["lower front", [1, 1, 0]], ["lower middle (flat)", [1, 0, 0]], ["lower rear", [1, 0, -1]]] },
      { n: "a symmetric diamond airfoil of half-angle ε", f: [["upper front", [-1, 1, 0]], ["upper rear", [-1, -1, 0]], ["lower front", [1, 1, 0]], ["lower rear", [1, -1, 0]]] },
    ];
    const sh = R.pick(shapes);
    // sign of k_a α + k_e ε + k_2 ε₂ for all α > ε > 0, ε₂ > 0
    const sign = k => { let pos = false, neg = false; for (let i = 0; i < 400; i++) { const e = Math.random() * 0.2, a = e + Math.random() * 0.2 + 1e-4, e2 = Math.random() * 0.4; const v = k[0] * a + k[1] * e + k[2] * e2; if (v > 1e-9) pos = true; if (v < -1e-9) neg = true; } return pos && neg ? 2 : pos ? 0 : 1; };
    const answers = sh.f.map(x => sign(x[1]));
    const net = k => [k[0] ? (k[0] > 0 ? "α" : "−α") : "", k[1] ? (k[1] > 0 ? "+ ε" : "− ε") : "", k[2] ? "− ε₂" : ""].filter(Boolean).join(" ").replace(/^\+ /, "");
    return { type: "table", pts: 2 * sh.f.length / 2, q: `<p>Consider ${sh.n}, in a supersonic stream at angle of attack α &gt; ε. For each surface, is the pressure above the freestream pressure, below it, or can't you tell without numbers?</p>`, rows: sh.f.map(x => x[0]), cols: ["Above p∞", "Below p∞", "Can't tell"], answers,
      sol: `<p>The pressure on a face is set by the net angle through which the flow has been turned into itself to reach that face (to first order, C<sub>p</sub> = 2θ<sub>net</sub>/β): positive means compression (above p∞), negative means expansion (below). With α &gt; ε, the upper front face is turned away from the flow, so even the leading edge of the upper surface expands.</p>${steps(sh.f.map((x, i) => [x[0], `θ<sub>net</sub> = ${net(x[1])}`, ["above p∞", "below p∞", "can't tell (depends on ε₂ vs α)"][answers[i]]]))}` };
  });

  // match p(x) sketches to nozzle regimes
  reg("F-nozzle-sketch", { title: "Match nozzle pressure distributions", group: "Nozzles", part: "I", maxPer: 1 }, () => {
    const Ae = 2.5, Ai = 3, A = x => (x < 0 ? 1 + (Ai - 1) * x * x : 1 + (Ae - 1) * x * x), pr = M => 1 / I.p0_p(M, G), Msub = r => I.M_from_A_Astar(r, G, "sub"), Msup = r => I.M_from_A_Astar(r, G, "sup");
    const xs = Array.from({ length: 61 }, (_, i) => -1 + i / 30), p1 = pr(Msub(Ae)), p3 = pr(Msup(Ae)), p2 = p3 * NS(Msup(Ae), G).p2_p1;
    const prof = pb => {
      if (pb >= p1) { const Me = I.M_from_p0_p(1 / pb, G), As = Ae / I.A_Astar(Me, G); return xs.map(x => pr(Msub(A(x) / As))); }
      if (pb >= p2) { const pe = a => { const s = NS(Msup(a), G); return s.p02_p01 * pr(Msub(Ae * s.p02_p01)); }; const As = GD.bisect(a => pe(a) - pb, 1 + 1e-9, Ae, 1e-9), s = NS(Msup(As), G), xsh = Math.sqrt((As - 1) / (Ae - 1));
        return xs.map(x => (x <= 0 ? pr(Msub(A(x))) : x < xsh ? pr(Msup(A(x))) : s.p02_p01 * pr(Msub(A(x) * s.p02_p01)))); }
      return xs.map(x => (x <= 0 ? pr(Msub(A(x))) : pr(Msup(A(x)))));
    };
    const cases = [["Subsonic everywhere (not choked)", (1 + p1) / 2], ["Choked, subsonic exit", p1], ["Normal shock inside the nozzle", (p1 + p2) / 2], ["Normal shock at the exit", p2], ["Overexpanded", (p2 + p3) / 2], ["Underexpanded", p3 / 2]];
    const pickC = R.sample(cases, 4), order = R.shuffle([0, 1, 2, 3]), labels = ["A", "B", "C", "D"];
    const svg = (pb, lab) => { const pts = prof(pb), W = 150, H = 100, X = x => 10 + (x + 1) / 2 * 130, Y = v => 88 - v * 78;
      return `<figure style="display:inline-block;margin:.2rem"><svg viewBox="0 0 ${W} ${H}" class="aq-svg" style="width:150px"><line x1="10" x2="140" y1="88" y2="88" stroke="var(--muted)"/><line x1="${X(0)}" x2="${X(0)}" y1="6" y2="88" stroke="var(--muted)" stroke-dasharray="2 3"/><path d="${pts.map((v, i) => `${i ? "L" : "M"}${X(xs[i]).toFixed(1)} ${Y(v).toFixed(1)}`).join(" ")}" fill="none" stroke="var(--accent)" stroke-width="2"/><line x1="128" x2="148" y1="${Y(pb)}" y2="${Y(pb)}" stroke="var(--hot)" stroke-width="2"/><text x="12" y="14" font-size="11">${lab}</text></svg></figure>`; };
    const figs = order.map((k, j) => svg(pickC[k][1], labels[j])).join("");
    return { type: "match", pts: 4, q: `<p>Each sketch shows p/p₀ along a converging–diverging nozzle (throat at the dotted line) with the back pressure p<sub>b</sub> marked in red at the right. Match each flow regime to its sketch.</p><div>${figs}</div>`, items: pickC.map(c => c[0]), options: labels, answers: [0, 1, 2, 3].map(k => order.indexOf(k)),
      sol: `<p>Subsonic, unchoked: the pressure dips at the throat and recovers to p<sub>b</sub>. Choked with subsonic exit: the throat just reaches p* = 0.528p₀, then recovers. Shock inside: supersonic expansion, a sudden jump, then subsonic recovery to p<sub>b</sub>. Shock at the exit: full supersonic expansion inside, with p<sub>b</sub> well above p<sub>e</sub>. Overexpanded: full expansion inside, p<sub>e</sub> &lt; p<sub>b</sub> but p<sub>b</sub> below the exit-shock value. Underexpanded: full expansion, p<sub>e</sub> &gt; p<sub>b</sub>.</p>` };
  });

  // a plot-identification question: C_Di vs C_L lines
  reg("F-polar-id", { title: "Identify C_Di–C_L lines", group: "Wings and stability", part: "I", maxPer: 1 }, () => {
    const dl = AR => AQH.liftingLine({ AR, lam: 1, alphaDeg: 5, N: 20 }).delta;
    const wings = [{ n: "Rectangular planform, AR = 10", k: (1 + dl(10)) / (Math.PI * 10) }, { n: "Rectangular planform, AR = 20", k: (1 + dl(20)) / (Math.PI * 20) }, { n: "Elliptic planform, AR = 10", k: 1 / (Math.PI * 10) }];
    const order = R.shuffle([0, 1, 2]), cls = Array.from({ length: 21 }, (_, i) => i * 0.06);
    const W = 260, H = 170, m = 26, X = v => m + v / 0.13 * (W - 2 * m), Y = v => H - m - v / 1.2 * (H - 2 * m);
    const lines = order.map((w, i) => `<path d="${cls.map((c, j) => `${j ? "L" : "M"}${X(wings[w].k * c * c).toFixed(1)} ${Y(c).toFixed(1)}`).join(" ")}" fill="none" stroke="${["var(--accent)", "var(--hot)", "var(--accent-2)"][i]}" stroke-width="2"/><text x="${X(wings[w].k * 1.2 * 1.2) + 4}" y="${Y(1.2) + 12 * i}" font-size="11">#${i + 1}</text>`).join("");
    const svg = `<svg viewBox="0 0 ${W} ${H}" class="aq-svg"><line x1="${m}" x2="${W - m}" y1="${H - m}" y2="${H - m}" stroke="var(--muted)"/><line x1="${m}" x2="${m}" y1="${m - 10}" y2="${H - m}" stroke="var(--muted)"/><text x="${W - m}" y="${H - 8}" font-size="11" text-anchor="end">C_Di</text><text x="${m + 4}" y="${m - 12}" font-size="11">C_L</text>${lines}</svg>`;
    return { type: "match", q: `<p>The plot shows C<sub>Di</sub> versus C<sub>L</sub> from a lifting-line analysis of three untwisted wings with the same airfoil. Identify each line.</p>${svg}`, items: wings.map(w => w.n), options: ["line #1", "line #2", "line #3"], answers: [0, 1, 2].map(w => order.indexOf(w)), pts: 6,
      sol: `<p>C<sub>Di</sub> = C<sub>L</sub>²(1 + δ)/(πAR). The AR 20 wing has the steepest line in this plot (least drag for a given C<sub>L</sub>); of the two AR 10 wings the elliptic one (δ = 0) has slightly less drag than the rectangular one (δ ≈ 0.09 from lifting-line theory).</p>` };
  });

  if (typeof module !== "undefined" && module.exports) module.exports = { linearAirfoil };
  else root.AQF = { linearAirfoil };
})(typeof window !== "undefined" ? window : globalThis);
