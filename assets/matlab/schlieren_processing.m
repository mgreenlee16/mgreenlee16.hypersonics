%SCHLIEREN_PROCESSING  High-speed schlieren video: normalize, per-pixel spectra,
%   wavelength, phase speed and the dominant structures (POD).
%   With no video it makes a synthetic one: second-mode "rope" waves in a 2 mm thick
%   boundary layer, 250 kHz, convecting at 783 m/s, filmed at 1 Mfps, 0.1 mm/pixel.
%   For real data, fill I (rows x cols x frames, double) from your camera files, e.g.
%     files = dir('run042/*.tif');
%     for k = 1:numel(files), I(:,:,k) = double(imread(fullfile(files(k).folder, files(k).name))); end
%   (Photron .mraw / .cihx files: export to TIFF in PFV, or use a reader such as readmraw.)
%   Needs the Signal Processing Toolbox for pwelch.
%
%   Learn Hypersonics, Lesson 17. MIT License.

fps = 1.0e6;      % frames per second
mm  = 0.1;        % mm per pixel (from a calibration target or a known model dimension)
if ~exist('I', 'var')
    rng(2);
    nx = 256; ny = 48; nt = 2048;
    [X, Y] = meshgrid((0:nx-1)*mm, (0:ny-1)*mm);          % mm; wall at y = 0 (bottom rows)
    f0 = 250e3; c0 = 783; lam0 = c0/f0*1e3;               % lambda = 3.13 mm
    prof = (Y/2) .* exp(1 - Y/2) .* (Y < 4);              % peak near y = 2 mm (edge of the BL)
    I = zeros(ny, nx, nt);
    for k = 1:nt
        tk = (k-1)/fps;
        I(:,:,k) = 1000 * (1 + 0.05*prof .* sin(2*pi*(X/lam0 - f0*tk))) .* (1 + 0.01*randn(ny,nx));
    end
    I = I + 20*randn(size(I));                            % camera read noise (counts)
end
[ny, nx, nt] = size(I);

%% 1. Normalize: divide by the mean (or a no-flow reference) image, subtract 1
Iref = mean(I, 3);                       % or mean of frames taken before the run
J = I ./ Iref - 1;                       % removes the fixed pattern: lens vignetting, window marks

%% 2. Spectrum of every pixel (time is the 3rd dimension -> columns of a 2-D array)
Nseg = 256;                              % df = fps/Nseg = 3.9 kHz
A = reshape(permute(J, [3 1 2]), nt, []);           % nt x (ny*nx)
[P, f] = pwelch(A, hann(Nseg), Nseg/2, Nseg, fps);  % one PSD per pixel
Pm = reshape(P, numel(f), ny, nx);
row = 21;                                % a row inside the boundary layer (y = 2 mm)
Prow = squeeze(mean(Pm(:, row, :), 3));
[~, k] = max(Prow .* (f > 20e3));
fprintf('peak frequency in row %d: %.0f kHz\n', row, f(k)/1e3);
figure; semilogy(f/1e3, Prow); xlabel('Frequency (kHz)'); ylabel('PSD of I/I_{ref} - 1 (1/Hz)'); grid on
figure; imagesc((0:nx-1)*mm, (0:ny-1)*mm, squeeze(Pm(k,:,:))); axis xy image; colorbar
xlabel('x (mm)'); ylabel('y (mm)'); title(sprintf('Spectral amplitude at %.0f kHz', f(k)/1e3));

%% 3. Wavelength from a spatial FFT along the row (average over frames)
Nx = 2^nextpow2(nx); kx = (0:Nx/2)/(Nx*mm);         % cycles per mm
S = zeros(Nx/2+1, 1);
for j = 1:nt
    s = fft(squeeze(J(row,:,j)).' .* hann(nx), Nx);
    S = S + abs(s(1:Nx/2+1)).^2;
end
[~, m] = max(S(2:end)); m = m + 1;
% refine the peak with a parabola through the three highest points
d = 0.5*(log(S(m-1)) - log(S(m+1))) / (log(S(m-1)) - 2*log(S(m)) + log(S(m+1)));
lam = 1/((m-1+d)/(Nx*mm));
fprintf('wavelength %.2f mm -> phase speed f*lambda = %.0f m/s\n', lam, f(k)*lam*1e-3);

%% 4. Phase speed from the time delay between two columns dx apart
c1 = 60; c2 = 80; dxmm = (c2 - c1)*mm;
s1 = squeeze(J(row, c1, :)); s2 = squeeze(J(row, c2, :));
lags = -10:10; r = zeros(size(lags));
for q = 1:numel(lags)                                    % cross-correlation (like xcorr, 'coeff')
    L = lags(q); a = s1(max(1,1-L):min(nt,nt-L)); b = s2(max(1,1+L):min(nt,nt+L));
    r(q) = sum((a-mean(a)).*(b-mean(b))) / sqrt(sum((a-mean(a)).^2)*sum((b-mean(b)).^2));
end
[~, q] = max(r); q = min(max(q, 2), numel(lags)-1);
d = 0.5*(r(q-1) - r(q+1)) / (r(q-1) - 2*r(q) + r(q+1));  % sub-frame peak
tau = (lags(q) + d)/fps;
fprintf('delay %.2f frames over %.1f mm -> phase speed %.0f m/s\n', tau*fps, dxmm, dxmm*1e-3/tau);
% Note: with a 3.1 mm wavelength the delay is ambiguous by whole periods; keep
% dx below one wavelength or check against the f*lambda estimate above.

%% 5. Proper orthogonal decomposition (POD) of the fluctuations
B = A(1:min(nt,1024), :);  B = B - mean(B, 1);           % snapshots in rows
[U, Sg, V] = svd(B, 'econ');
energy = diag(Sg).^2 / sum(diag(Sg).^2);
fprintf('POD: modes 1+2 hold %.0f%% of the fluctuation energy\n', 100*sum(energy(1:2)));
figure; for j = 1:2, subplot(2,1,j); imagesc(reshape(V(:,j), ny, nx)); axis xy image; title(sprintf('POD mode %d', j)); end
% A travelling wave appears as a pair of modes a quarter-wavelength apart with equal energy.
