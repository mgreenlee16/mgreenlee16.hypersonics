# MATLAB scripts for the experimental-hypersonics lessons

These go with Lessons 16–18 of Learn Hypersonics. Each script makes its own synthetic data if
you have none, so you can run it, see what comes out and then swap in your own files.

| File | Lesson | What it does |
|---|---|---|
| `make_synthetic_run.m` | 16 | Writes `synthetic_run.mat`: a Mach-6 Ludwieg-tube run with a reservoir transducer, two PCB sensors and a Kulite |
| `reduce_run_conditions.m` | 16 | T₀, T, p, ρ, U, μ, q and Re/m from the reservoir pressure (isentropic tube expansion) |
| `kulite_calibration.m` | 16 | In-situ linear (or polynomial) fit of a Kulite against a reference gauge |
| `pressure_spectra.m` | 16 | Volts → Pa, high-pass, Welch PSD, band amplitude, spectrogram, phase speed and coherence |
| `schlieren_processing.m` | 17 | Normalize a high-speed schlieren stack, per-pixel PSD, wavelength, phase speed, POD |
| `fldi_processing.m` | 17 | FLDI voltage → phase → density, spectrum corrected for the instrument's transfer function |
| `cook_felderman.m` | 18 | Heat flux from surface-temperature histories (vectorized over pixels) |
| `ir_heat_flux.m` | 18 | IR counts → temperature (emissivity, window, reflection) → heat flux → Stanton number |

They need the Signal Processing Toolbox (`pwelch`, `cpsd`, `mscohere`, `spectrogram`, `butter`,
`filtfilt`, `xcorr`). Before publishing, every script was run end to end in GNU Octave 8.4 with the
`signal` package, using small stand-ins for the MATLAB-only functions, and it recovered the
synthetic inputs. MIT License.
