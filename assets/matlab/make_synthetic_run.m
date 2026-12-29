%MAKE_SYNTHETIC_RUN  Write a synthetic Mach-6 Ludwieg-tube run to synthetic_run.mat.
%   The file has the layout the other scripts expect, so you can run every script
%   on the site before you have tunnel data:
%     t        time (s), sampled at fs
%     fs       sample rate (Hz)
%     V_p0     reservoir (contraction) transducer, volts
%     V_pcb    [N x 2] two PCB 132-series sensors 25 mm apart on a cone, volts (AC-coupled)
%     V_kul    one Kulite on the cone, volts (DC)
%     info     struct: sensor sensitivities, gains, spacing, initial tube conditions
%   The run: driver tube at p_i = 1.0 MPa, T_i = 433 K, diaphragms burst at t = 0.05 s,
%   then the reservoir pressure falls a few percent per expansion-wave cycle (0.2 s each).
%   The cone signals hold second-mode wave packets near 250 kHz that convect at
%   0.9 U_e, plus sensor and electronic noise.
%
%   Learn Hypersonics, Lesson 16. MIT License.

rng(1);                                   % repeatable noise
fs   = 2e6;                               % 2 MS/s
Tend = 0.6;                               % record length (s)
t    = (0:1/fs:Tend - 1/fs).';
N    = numel(t);

% ---- reservoir pressure: a step down each cycle, slight droop within a cycle ----
info.p_i = 1.0e6;  info.T_i = 433;        % initial driver-tube state
tb = 0.05; cyc = 0.2; drop = 0.96;        % burst time, cycle time, p0 ratio per cycle
p0 = info.p_i * ones(N,1);
for k = 0:3
    in = t >= tb + k*cyc & t < tb + (k+1)*cyc;
    p0(in) = info.p_i * drop^(k+1) * (1 - 0.01*(t(in) - tb - k*cyc)/cyc);
end
info.p0_sens = 1e-6;                      % reservoir transducer: 1 V per MPa
V_p0 = p0 * info.p0_sens + 0.002*randn(N,1);

% ---- model surface: mean pressure follows p0; second-mode packets ----
pm  = 1.05e-3 * p0;                       % mean cone pressure ~1 kPa at p0 = 1 MPa
info.dx = 0.025;                          % sensor spacing (m)
info.Ue = 870;                            % edge velocity (m/s)
c   = 0.9 * info.Ue;                      % phase speed of the waves
f2  = 250e3;                              % second-mode frequency (Hz)
running = t > tb + 0.01;                  % flow established
amp = 0.03 * pm .* running;               % wave amplitude ~3% of p_mean
wave = @(tt) amp .* (0.6 + 0.4*sin(2*pi*180*tt).^2) .* sin(2*pi*f2*tt + 0.3*sin(2*pi*9e3*tt));
sig1 = wave(t);
sig2 = 1.4 * wave(t - info.dx/c);          % 40% larger downstream, delayed by dx/c

info.pcb_sens = [20.5e-3 19.8e-3] / 1e3;  % V/Pa (20.5 and 19.8 mV/kPa from the calibration sheets)
info.pcb_gain = 10;                       % signal-conditioner gain
pcb   = [sig1 sig2] + 4*randn(N,2);       % 4 Pa rms sensor + electronics noise
V_pcb = pcb .* info.pcb_sens * info.pcb_gain;   % AC-coupled: no mean

info.kul_sens = 1.0e-3;                   % V/Pa: bridge ~1 uV/Pa at 10 V excitation x gain 1000
info.kul_zero = 0.012;                    % bridge output (V) at zero pressure
V_kul = info.kul_zero + pm * info.kul_sens + 0.002*randn(N,1);

save('synthetic_run.mat', 't', 'fs', 'V_p0', 'V_pcb', 'V_kul', 'info');
fprintf('wrote synthetic_run.mat: %d samples at %.1f MS/s\n', N, fs/1e6);
