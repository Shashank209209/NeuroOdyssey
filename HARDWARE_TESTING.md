# NeuroOdyssey hardware verification

## Current evidence

The browser suite checks workload mechanics and genuine browser CPU inference on one development machine. Hardware benchmark results have not yet been verified. Use the same production artifact, model weights and sample inputs on every comparison device.

## Device matrix

| Device | Configuration to record | Runs to perform |
| --- | --- | --- |
| Conventional laptop with integrated graphics | Exact manufacturer model, CPU, GPU, installed RAM, OS build and browser version | Cold and warm startup, all campaigns, CPU cutout, outage recovery, audio and kiosk |
| Intel Core Ultra laptop with verified NPU | Same fields, plus exact CPU model, NPU availability, driver and compatible application version | Same browser battery, then separately test NPU with a runtime that reports the provider |
| Retail touchscreen or tablet | Device model, OS, browser, screen size, input configuration and refresh rate | Directional buttons, tap-to-move, touch selection and drop, fullscreen, exit, kiosk reset |
| Low-resolution display | Native resolution, scaling, refresh rate and browser zoom | 1280 × 720 or below, workstation scrolling, boss board, report, and readable captions |

## Procedure

1. Run `npm run build` once and record the Git or artifact revision and the SHA-256 of `public/models/chroma-v1.json`. Serve identical output on both devices via local preview.
2. Record OS power mode, battery or AC state, display refresh/brightness, driver versions, network conditions, application/runtime version and background workload. Use the same conditions on both systems.
3. Clear browser site data for each cold run. Measure from navigation until controls accept input. Record tutorial and mission times separately, including attempt count, and collect responsiveness or dropped-frame evidence with browser performance tools. Repeat at low, medium and high graphics detail. Observe first-time players separately to test whether they can find the marker, use the workstation and explain the benefit in their own words.
4. Open NeuroLab and run the bundled cutout. Record first model/input preparation and worker execution times separately. Repeat five warm runs and record median and range. Evaluate mask quality against the same reference outline or IoU if an independently labelled mask is available.
5. Test a disconnected rerun after the sample successfully loads. Check the authored fallback separately. Try touch controls, optional sound, and kiosk reset with several consecutive visitors.
6. For an accelerator comparison, use an explicitly supported model/runtime on both devices. Capture the runtime's selected provider and hardware trace for each run. Record any fallback. Leave the browser demo's provider marked CPU.
7. Collect wall-power or battery-runtime evidence only with a reproducible method and comparable conditions. Simulated energy and game scoring must never be entered as measurements.

## Evidence record

Store verified records in `src/data/benchmarks.json`. The comparison page expects `device`, `provider`, `inferenceMs` and a `source` link. Include the remaining evidence where useful so another tester can reproduce it.

```json
{
  "device": "",
  "cpu": "",
  "gpu": "",
  "npu": "",
  "ramGiB": null,
  "os": "",
  "browser": "",
  "runtimeVersion": "",
  "provider": "",
  "startupMs": null,
  "modelLoadMs": null,
  "inferenceMs": null,
  "warmInferenceRangeMs": [],
  "missionTimesSeconds": [],
  "outputQuality": "",
  "powerConditions": "",
  "methodology": "",
  "source": ""
}
```
