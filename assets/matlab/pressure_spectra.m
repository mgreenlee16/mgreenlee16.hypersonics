%PRESSURE_SPECTRA  Reduce one Ludwieg-tube run: run conditions, then PCB spectra,
%   wave amplitude, spectrogram, phase speed and coherence between two sensors.
%   Run make_synthetic_run first, or point FILE at your own run saved with the same
%   variable names (see make_synthetic_run.m for the layout).
%   Needs the Signal Processing Toolbox (pwelch, cpsd, mscohere, spectrogram, butter, filtfilt).
%
%   Learn Hypersonics, Lesson 16. MIT License.

FILE = 'synthetic_run.mat';
S = load(FILE);  t = S.t;  fs = S.fs;  info = S.info;

%% 1. Reservoir pressure and run conditions
p0 = S.V_p0 / info.p0_sens;                     % V -> Pa
[bl, al] = butter(2, 1e3/(fs/2));               % 1 kHz low-pass: p0 changes slowly
p0 = filtfilt(bl, al, p0);
c  = reduce_run_conditions(p0, info.p_i, info.T_i, 6.0);

% Analysis window: part of one cycle, after the start-up transient.
% Choose it by looking at p0(t) and the sensor traces, not by a fixed rule.
win = t > 0.10 & t < 0.20;
fprintf('window %.3f-%.3f s: p0 = %.3f MPa, T0 = %.1f K, Re = %.2f x10^6 /m\n', ...
    t(find(win,1)), t(find(win,1,'last')), mean(p0(win))/1e6, mean(c.T0(win)), mean(c.Re(win))/1e6);

%% 2. PCB sensors: volts -> Pa, high-pass, normalize
pcb = S.V_pcb ./ (info.pcb_sens * info.pcb_gain);      % Pa (fluctuations only)
[b, a] = butter(4, 10e3/(fs/2), 'high');               % PCB output is not valid below ~11 kHz
pcb = filtfilt(b, a, pcb);                             % zero phase: keeps the waveform shape

% Mean surface pressure for normalization (a Kulite here; or Taylor-Maccoll for a cone)
kul = (S.V_kul - info.kul_zero) / info.kul_sens;       % Pa
pm  = mean(kul(win));
x1  = pcb(win,1) / pm;   x2 = pcb(win,2) / pm;          % p'/p_mean

%% 3. Power spectral density (Welch)
Nseg = 2^12;                       % segment length: df = fs/Nseg = 488 Hz at 2 MS/s
[P1, f] = pwelch(x1, hann(Nseg), Nseg/2, Nseg, fs);
[P2, ~] = pwelch(x2, hann(Nseg), Nseg/2, Nseg, fs);
figure; loglog(f/1e3, P1, f/1e3, P2); grid on
xlabel('Frequency (kHz)'); ylabel('PSD of p''/p_m (1/Hz)'); legend('sensor 1', 'sensor 2');
xlim([10 1000]); title('Welch PSD, Hann window, 50% overlap');

%% 4. Wave amplitude in the second-mode band
band = [150e3 350e3];
in   = f >= band(1) & f <= band(2);
A1   = sqrt(trapz(f(in), P1(in)));        % rms of p'/p_m in the band
A2   = sqrt(trapz(f(in), P2(in)));
[~, k] = max(P1 .* in);
fprintf('peak at %.0f kHz; band rms p''/p_m = %.2f%% and %.2f%%\n', f(k)/1e3, 100*A1, 100*A2);

%% 5. Spectrogram: does the peak move as p0 (and Re) falls?
figure;
spectrogram(pcb(:,1)/pm, hann(1024), 512, 1024, fs, 'yaxis');
ylim([0 0.6]); title('Sensor 1 spectrogram');   % MATLAB labels this axis in MHz at 2 MS/s

%% 6. Phase speed and coherence between the two sensors
% (a) Time delay from the cross-correlation of band-passed signals: robust, gives one c.
[bb, ab] = butter(3, band/(fs/2), 'bandpass');
y1 = filtfilt(bb, ab, x1);  y2 = filtfilt(bb, ab, x2);
maxlag = round(2*info.dx/(0.5*info.Ue)*fs);           % search delays up to dx/(0.25 U_e)
[r, lags] = xcorr(y2, y1, maxlag, 'coeff');           % peak at +lag when sensor 2 lags
[~, j] = max(r);  tau = lags(j)/fs;
fprintf('delay %.2f us -> phase speed %.0f m/s = %.2f U_e (peak correlation %.2f)\n', ...
    1e6*tau, info.dx/tau, info.dx/tau/info.Ue, r(j));

% (b) Phase speed at each frequency from the cross-spectrum. The phase wraps every 2*pi,
%     so choose the number of whole turns m from the delay found in (a).
[Pxy, f] = cpsd(x1, x2, hann(Nseg), Nseg/2, Nseg, fs);
[C, ~]   = mscohere(x1, x2, hann(Nseg), Nseg/2, Nseg, fs);
ph  = angle(Pxy);                                     % wrapped, in (-pi, pi]; negative = sensor 2 lags
m   = round((-2*pi*f*tau - ph) / (2*pi));             % whole turns implied by the delay
cph = -2*pi*f*info.dx ./ (ph + 2*pi*m);               % phase speed at each frequency
ok  = in & C > 0.5;
fprintf('cross-spectrum: median c = %.2f U_e over %d coherent bins in the band\n', median(cph(ok))/info.Ue, nnz(ok));
figure;
subplot(2,1,1); semilogx(f/1e3, C); ylabel('Coherence'); grid on; xlim([10 1000]);
subplot(2,1,2); semilogx(f(ok)/1e3, cph(ok)/info.Ue, '.'); ylabel('c / U_e'); xlabel('Frequency (kHz)'); grid on; xlim([10 1000]);
