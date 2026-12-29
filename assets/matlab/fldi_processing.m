%FLDI_PROCESSING  Focused laser differential interferometer: photodetector voltage ->
%   phase difference -> density difference -> density-fluctuation spectrum, with the
%   instrument's spatial transfer function removed.
%   With no data it makes a synthetic signal: a 250 kHz disturbance convecting at
%   783 m/s through the focus, plus detector noise.
%   Needs the Signal Processing Toolbox for pwelch.
%
%   Learn Hypersonics, Lesson 17. MIT License.

lam = 532e-9;      % laser wavelength (m)
K   = 2.26e-4;     % Gladstone-Dale constant of air (m^3/kg)
dx  = 150e-6;      % beam separation at the focus (m), set by the Wollaston prism and lens
w0  = 10e-6;       % 1/e^2 beam radius at the focus (m), ~ lambda*f_lens/(pi*W_beam)
L   = 0.02;        % length of the disturbed region along the beams (m); an estimate!
U   = 783;         % convection speed of the disturbances (m/s)
fs  = 10e6;        % digitizer rate

if ~exist('V', 'var')
    rng(3);
    t = (0:2^18-1).'/fs;
    % Calibration: translate the Wollaston prism (or a phase plate) through a fringe and
    % record the maximum and minimum detector voltage.
    Vmax = 2.0; Vmin = 0.2;
    rho1 = 2e-4;                                   % density-fluctuation amplitude (kg/m^3)
    f0 = 250e3; k0 = 2*pi*f0/U;
    Hk = abs(2*sin(k0*dx/2)) * exp(-k0^2*w0^2/8);  % what the instrument passes
    drho = rho1 * Hk * cos(2*pi*f0*t) .* (1 + 0.3*sin(2*pi*5e3*t));
    dphi = 2*pi*K*L/lam * drho;
    V = (Vmax + Vmin)/2 + (Vmax - Vmin)/2 * sin(dphi) + 2e-3*randn(size(t));   % biased at quadrature
    truth = rho1;
end

%% 1. Voltage -> phase difference (detector biased at the middle of a fringe)
Vbar = (Vmax + Vmin)/2;  Vamp = (Vmax - Vmin)/2;
s = (V - Vbar) / Vamp;
if any(abs(s) > 1), warning('signal leaves the fringe: phase wraps, asin is not valid'); end
dphi = asin(max(min(s, 1), -1));

%% 2. Phase -> density difference between the two beams, integrated along the beam path
drho = lam * dphi / (2*pi*K*L);      % kg/m^3 (only as good as the estimate of L)

%% 3. Spectrum, then remove the spatial transfer function (assumes convection at U)
Nseg = 2^12;
[P, f] = pwelch(drho - mean(drho), hann(Nseg), Nseg/2, Nseg, fs);
k  = 2*pi*f/U;
H2 = (2*sin(k*dx/2)).^2 .* exp(-k.^2*w0^2/4);       % |H|^2
Prho = P ./ max(H2, 1e-3);                           % do not divide by (near) zero
f_null = U/dx;                                       % first null of the response
fprintf('first null of the FLDI response at %.2f MHz; correct only well below it\n', f_null/1e6);
band = f > 150e3 & f < 350e3;
rms_meas = sqrt(trapz(f(band), P(band)));
rms_rho  = sqrt(trapz(f(band), Prho(band)));
fprintf('rms density difference %.3g kg/m^3; corrected rms density fluctuation %.3g kg/m^3\n', rms_meas, rms_rho);
if exist('truth', 'var'), fprintf('(synthetic input: %.3g kg/m^3 rms)\n', truth/sqrt(2)*sqrt(1+0.3^2/2)); end
figure; loglog(f/1e3, P, f/1e3, Prho); grid on; xlim([10 fs/2e3]);
xlabel('Frequency (kHz)'); ylabel('PSD (kg^2 m^{-6} Hz^{-1})'); legend('measured \Delta\rho', 'corrected \rho''');
