function q = cook_felderman(t, T, e)
%COOK_FELDERMAN  Surface heat flux from a surface-temperature history.
%   q = cook_felderman(t, T, e) for a semi-infinite substrate with thermal effusivity
%   e = sqrt(rho*c*k). t is a vector of times starting at the start of heating, T is
%   either a vector or a matrix whose COLUMNS are temperature histories (one per pixel
%   or gauge), all sampled at t. T is treated as piecewise linear between samples
%   (Cook & Felderman 1966):
%     q(t_n) = (2e/sqrt(pi)) * sum_{i=1..n} (T_i - T_{i-1}) / (sqrt(t_n - t_i) + sqrt(t_n - t_{i-1}))
%   Differentiating amplifies noise: smooth T in time (or q afterwards) and say how.
%
%   Learn Hypersonics, Lesson 18. MIT License.
t = t(:);  if isvector(T), T = T(:); end
n = numel(t);  q = zeros(size(T));
dT = diff(T, 1, 1);
for k = 2:n
    w = 1 ./ (sqrt(t(k) - t(2:k)) + sqrt(t(k) - t(1:k-1)));   % (k-1) x 1
    q(k,:) = w.' * dT(1:k-1,:);
end
q = 2*e/sqrt(pi) * q;
end
