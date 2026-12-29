function c = reduce_run_conditions(p0, p_i, T_i, M, gam, R)
%REDUCE_RUN_CONDITIONS  Freestream conditions in a Ludwieg tube from the reservoir pressure.
%   c = reduce_run_conditions(p0, p_i, T_i, M) returns a struct with T0, T, p, rho, U,
%   mu, q and the unit Reynolds number Re (1/m) for each reservoir pressure p0 (Pa,
%   vector OK). p_i and T_i are the initial driver-tube pressure and temperature;
%   M is the calibrated test-section Mach number (in the BAM6QT about 6.0 with quiet
%   flow and 5.8 with noisy flow).
%
%   The tube gas expands isentropically from (p_i, T_i), so T0 = T_i (p0/p_i)^((g-1)/g).
%   Viscosity from Sutherland's law (S = 110.4 K). The test-section static temperature
%   (~55 K) is below the law's usual range; this is common practice, but say so when
%   you report Re.
%
%   Learn Hypersonics, Lesson 16. MIT License.
if nargin < 5, gam = 1.4; end
if nargin < 6, R = 287.05; end
c.T0  = T_i .* (p0 ./ p_i).^((gam - 1)/gam);
c.T   = c.T0 ./ (1 + (gam - 1)/2 .* M.^2);
c.p   = p0 ./ (1 + (gam - 1)/2 .* M.^2).^(gam/(gam - 1));
c.rho = c.p ./ (R .* c.T);
c.U   = M .* sqrt(gam .* R .* c.T);
c.mu  = 1.458e-6 .* c.T.^1.5 ./ (c.T + 110.4);
c.Re  = c.rho .* c.U ./ c.mu;            % unit Reynolds number, 1/m
c.q   = 0.5 .* c.rho .* c.U.^2;          % dynamic pressure, Pa
end
