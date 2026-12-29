%IR_HEAT_FLUX  Infrared thermography on a low-conductivity model: camera counts ->
%   surface temperature -> heat flux (Cook-Felderman) -> Stanton number.
%   With no data it makes a synthetic PEEK cone run: laminar heating ~ x^(-1/2) that
%   rises through transition, imaged at 200 Hz for 1.5 s.
%
%   Learn Hypersonics, Lesson 18. MIT License.

% --- substrate (PEEK; use the values for your batch of material) ---
rho_s = 1320; c_s = 1340; k_s = 0.25;      % kg/m^3, J/(kg K), W/(m K)
e = sqrt(rho_s*c_s*k_s);  alpha = k_s/(rho_s*c_s);
d = 6e-3;                                   % wall thickness (m)
% --- camera radiometric calibration S = R/(exp(B/T) - F) + O (FLIR form), from a blackbody ---
R = 3.6e5; B = 1430; F = 1.0; O = 120;      % placeholders: use your camera's own fit
eps_s = 0.92;  tau_w = 0.90;                % model emissivity, window transmittance (in band)
T_amb = 295;                                % temperature of what the model reflects

frame_rate = 200;
if ~exist('S', 'var')
    rng(4);
    t = (0:1/frame_rate:1.5).';              % flow starts at t = 0
    x = linspace(0.05, 0.40, 140);           % axial positions along the cone (m)
    qlam = 1.2e3 * sqrt(0.2 ./ x);           % laminar: q ~ x^(-1/2), W/m^2
    xt = 0.28; qturb = 5.0 * qlam;           % transition onset at 0.28 m
    qx = qlam + (qturb - qlam) .* 0.5.*(1 + tanh((x - xt)/0.02));
    Tw0 = 300;
    Ts = Tw0 + 2*sqrt(t)/(sqrt(pi)*e) * qx;  % semi-infinite response to a step in q
    Sobj = @(T) R ./ (exp(B ./ T) - F) + O;
    S = tau_w*(eps_s*Sobj(Ts) + (1-eps_s)*Sobj(T_amb)) + (1 - tau_w)*Sobj(T_amb);
    S = S + 2*randn(size(S));                % detector noise (counts)
    q_true = qx;
end

%% 1. Counts -> surface temperature, correcting for emissivity, reflection and the window
Samb = R/(exp(B/T_amb) - F) + O;
Sobj = (S - (1 - tau_w)*Samb - tau_w*(1 - eps_s)*Samb) / (tau_w*eps_s);   % what a blackbody would give
T = B ./ log(R ./ (Sobj - O) + F);

%% 2. Check the semi-infinite assumption: the thermal wave must not reach the inner wall
pen = 4*sqrt(alpha*t(end));
fprintf('thermal penetration 4*sqrt(alpha*t) = %.2f mm, wall %.1f mm\n', 1e3*pen, 1e3*d);
if pen >= d, warning('wall too thin for the semi-infinite model: use a finite-slab solution'); end

%% 3. Heat flux, every pixel at once (columns of T are pixels)
Tsm = movmean(T, 5, 1);                     % light smoothing in time (5 frames)
q = cook_felderman(t, Tsm - Tsm(1,:), e);
qbar = mean(q(t > 0.5 & t < 1.0, :), 1);    % average over a steady part of the run

%% 4. Stanton number based on freestream conditions and T0 (as in many Ludwieg-tube papers)
c = reduce_run_conditions(0.95e6, 1.0e6, 433, 6.0);
cp = 1004.5;
St = qbar ./ (c.rho * c.U * cp * (c.T0 - mean(Tsm(t > 0.5 & t < 1.0, :), 1)));
figure; plot(x, St*1e4); xlabel('x (m)'); ylabel('St x 10^4'); grid on
if exist('q_true', 'var')
    fprintf('heat flux error vs synthetic input: median %.1f%%\n', 100*median(abs(qbar - q_true) ./ q_true));
end
[~, j] = max(diff(St)); fprintf('steepest rise of St (transition) near x = %.3f m\n', x(j));

