function [cal, res] = kulite_calibration(V, p_ref, order)
%KULITE_CALIBRATION  In-situ calibration of a piezoresistive (Kulite) transducer.
%   [cal, res] = kulite_calibration(V, p_ref) fits p = polyval(cal, V) to readings taken
%   while the tunnel is pumped down or filled in steps. V is the averaged bridge output
%   (V) at each step and p_ref the reference pressure (Pa) from a calibrated gauge
%   (e.g. a Paroscientific or a capacitance manometer). order defaults to 1.
%   res is the residual (Pa) at each point: check it is small and shows no trend.
%   Calibrate on the day, with the same cable, amplifier and excitation, because
%   the zero drifts with temperature.
%
%   Learn Hypersonics, Lesson 16. MIT License.
if nargin < 3, order = 1; end
cal = polyfit(V(:), p_ref(:), order);
res = p_ref(:) - polyval(cal, V(:));
fprintf('sensitivity %.4g Pa/V, offset %.4g Pa, rms residual %.3g Pa\n', cal(end-1), cal(end), sqrt(mean(res.^2)));
end
