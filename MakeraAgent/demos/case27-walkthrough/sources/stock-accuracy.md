# Stock accuracy in the guide

Use the immutable input STEP and the final completed cumulative native stock.
`compare_stock_to_model` voxelizes the STEP on the native stock lattice using its
saved engine-to-source transform. It does not convert stock to STEP or align the
result by a best fit. The tool is offline and does not attach to Studio.

## Prepare the comparison

Finish the physical setup order and `native_stock` snapshot chain in the guide
plan. Keep the original STEP, every snapshot manifest and its compressed columns.
Reusing images, a single setup on a fresh blank or a nominal target mesh does not
establish a cumulative result. See [native stock](native-stock.md).

Write a scope JSON beside the output. Coordinates are millimetres in the scaled
source frame, before CAM placement. Use the machining scope agreed for the task;
record the evaluated region and every excluded holding-stock or tab region.
The region must contain the entire target. Masks suppress only stock outside
the target, so they cannot erase overcut into the part.

```json
{
  "id": "part-region-v1",
  "label": "Part region; holding stock and tabs excluded",
  "excluded": ["Outer holding stock", "Saved tab boxes"],
  "roi_bounds_mm": {"min": [-21, -16, -1], "max": [21, 16, 11]},
  "exclude_boxes_mm": [
    {"min": [19, -2, 0], "max": [25, 2, 2]}
  ]
}
```

The numbers above illustrate the format, not a default model or exclusion.
Omit `roi_bounds_mm` to evaluate the full blank. Do not mask all material outside
the CAD: filled holes and unfinished pockets are excess material. Retain the raw
full-blank volumes and excluded volume in the saved analysis. Across benchmark
strategies, use the same region and reporting threshold and disclose grid-pitch
differences. Upsampling cannot recover detail absent from the native simulation.
Above one billion lattice cells the comparison measures the engine-axis window
around `roi_bounds_mm`; scores are unchanged and `provenance.lattice_crop` records it.

Mixed rotary/3-axis processes cannot carry native stock across modes. Export one
unseeded result per stage and combine them in the guide plan:

```json
"native_stock": {
  "combination": "independent_stage_intersection",
  "blank_stage": "rotary",
  "results": [
    {"after_step": "end", "snapshot_file": "end-stock.json"},
    {"after_step": "rotary", "snapshot_file": "rotary-stock.json"}
  ]
}
```

`blank_stage` names the stage whose blank is the physical blank (the rotary
cylinder). Removal is subtractive. The comparison therefore intersects all stage
results, and the guide shows each setup's stock as the physical blank intersected
with the results so far. Every preview blank must enclose the physical blank, or
the comparison fails. Earlier stages are resampled at their nearest native column,
so expect up to one cell of error at stage boundaries. Use this plan for both
`compare_stock_to_model` and `build_setup_guide`.

## Compare and build

Call `compare_stock_to_model` with absolute paths:

```json
{
  "plan_path": "<output>/guide-plan.json",
  "source_step_path": "<input>/input.step",
  "scope_path": "<output>/accuracy-scope.json",
  "output_directory": "<output>/accuracy-v01",
  "tolerance_mm": 0.2
}
```

The output directory must be new. The tool saves `metrics.json`, the overlay
geometry and a standalone interactive overlay. It verifies source identity,
settled endpoints and ordered snapshot/seed lineage. A changed input requires a
new analysis; do not copy old scores into a new proposal.

Add the returned `stock_accuracy` fields to the guide plan, with file paths
relative to that plan or absolute paths:

```json
"stock_accuracy": {
  "metrics_file": "accuracy-v01/metrics.json",
  "overlay_file": "accuracy-v01/overlay.html"
}
```

Call `build_setup_guide` with the updated plan and a new HTML path. The guide
embeds the Accuracy view, including layer switches, standard views and sections;
the result remains usable as one offline HTML file. Use the shared tool/template
instead of writing an analysis page per job.

## Read the result

Show IoU, excess material, overcut, surface P95, surface fraction within the
reporting distance, native grid pitch and scope. Blue is excess, red is overcut,
and gray is excluded stock. Surface measurements cover eligible voxel surfaces;
the saved report records their coverage and sampling limitations. The default
0.2 mm reporting distance is not a machining acceptance tolerance. Simulation
transfer adjustments are recorded separately.

Inspect localized discrepancies in the overlay before changing CAM. Distinguish
sampling at the native pitch from a meaningful missing cut or gouge. Keep the
task's existing repair budget and completion requirements. Missing or unsupported
native stock produces unavailable accuracy, never an invented zero error.
