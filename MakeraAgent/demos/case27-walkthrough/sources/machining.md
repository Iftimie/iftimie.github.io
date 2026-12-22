# Native machining notes

Read the sections relevant to your operations. These describe one pinned Studio build; calculation alone does not validate the simulated stock.

## Geometry and selection

### Model preparation

`get_model_transform` returns native-world matrices, center and tessellated dimensions. Choose orientation from intended machining faces, hole axes, support/retention and reach; the smallest thickness axis alone does not establish a usable setup. Preserve specified datums and dimension/scale policy. A rigid rotation changes pose without changing part dimensions; rotating the camera does not.

`rotate_model` applies a right-handed rotation about one world axis through the part's bounding-box center. `move_model` takes relative world XYZ millimetres, not absolute UI field values. `scale_model` takes a uniform factor about that center and changes holes, radii and thickness too; it does not resize stock. These tools require a fresh absolute backup path and reject Preview, any setup's existing CAM and imported/derived 2D outlines. Prepare pose before those dependencies. Do not retry a failed mutation blindly; inspect its readback and preserved project.

After a pose change, use the returned native-world stock/model bounds and refreshed feature axes to check stock fit, entry faces and tool access. Native world is centered on rectangular stock: its top is +height/2 and bottom is -height/2. This differs from cutting depths measured down from stock top. Use actual current bounds to calculate any translation. Follow specified stock constraints and the [stock alignment and finished-dimension policy](../SKILL.md#stock-alignment-and-finished-dimensions); authorized setup choices must preserve the agreed target geometry. A model transform is not machine-envelope validation. Re-extract outlines using the new mesh matrix. Record the chosen pose, scale and placement briefly in plan.json. One verification view is usually sufficient; add another only for remaining ambiguity.

For reoriented/scaled models, `extract_planar_boundaries` can select a horizontal face by world_plane_z_mm after applying the actual mesh transform. Use a world coordinate from the chosen face's bounds, not a depth below stock top. Legacy plane_z_mm still means source Z. Choose exactly one height mode and use the active setup mesh matrix; never substitute an old pose to bypass transform checks.

Use source/world coordinates explicitly. World bounds and the supplied mesh transform determine stock-top depths, entry planes and floors. Model-through is not stock-through. Relief targets whole imported meshes; model group IDs are accepted aliases and resolved by the bridge to actual STEP mesh IDs. Pocket3D/surface_finish/drill3d use mesh IDs plus explicit saved face selections. Relief is not a face-restricted strategy.

Derive operation start depths from verified preceding clearing and remaining stock. A CAD entry plane alone does not establish that overlying stock has been removed. Avoid redundant air travel where clearing is established, while accounting for stock left at the next cutter's entry. Preserve the user's accepted depth edits in the current job and check their prerequisites; do not reuse another feature's or job's depth as a default.

### 2D artwork placement

Import supported source files unchanged, then read `get_layer_transforms` for active-setup layer IDs, object counts and bounds. `detail="full"` adds object matrices. These are native **world** coordinates, matching `list_objects`, with zero at stock centre. Bottom setup coordinates mirror world X; `move_layers` performs that conversion internally. Camera movement does not position artwork.

Choose a single relative `delta_mm=[world X,world Y]` for related layers. For a requested centre `c`, calculate `delta=c−(bounds.min+bounds.max)/2` from the controlling outline or datum, rather than centring each layer separately. Include every related layer, including separate pad/drill layers created by one import. Check stock margins against the outline plus cutter overtravel, retention and fixtures. A separate fixture drawing can remain unselected.

Call `move_layers` with those `layer_ids` and a new absolute `.mks` `backup_path`. When a reflection is needed, `mirror_layers(axis="x")` negates world X about stock-centre zero; `axis="y"` negates world Y. It transforms the complete selected layer group in place, without copies, and leaves Z unchanged. Translation and reflection both preserve source files and verify object matrices/bounds, other layers, models, stock and other setups. They support active 3-axis Top/Bottom and refuse Preview or CAM in any setup. Finish importing and positioning every setup before creating CAM. Layer rotation, scaling and automatic centring are not exposed.

For multiple sides, use `list_setups` to distinguish native world coordinates from machining coordinates. Bottom maps world to setup as (-X,Y,-Z); raw 2D import interprets source XY as active-setup XY. Thus common unmirrored CAD/world-XY artwork imported on Bottom has world X negated. Where that source convention is established, mirror its related Bottom layers in world X about zero, then apply the common world placement offset. Artwork already exported in Bottom setup coordinates does not need that extra reflection. Verify several asymmetric shared landmarks in world XY across setups, then convert them to the intended machining frame; centring alone cannot repair reversed ordering. A STEP model uses its rigid setup frame and is not mirrored with these layer tools.

Inspect returned bounds and one useful view before selecting objects for CAM. Use current object IDs and depths. If a transform fails verification, inspect the current state and preserved backup before doing anything else; a verification error can follow a native mutation. Moves accumulate and a second identical mirror undoes the first; do not retry blindly or fall back to broad text replacement in Gerber/Excellon/DXF files.

## Cutter discovery

Use list_tools with cutter type, actual cutting diameter, required reach and material filters. Follow next_offset until the relevant results are accounted for. A missing or invalid dimension remains unknown; cutter labels and shank diameter do not establish cutting diameter or flute reach.

Fetch get_tool_details only for selected candidates and choose an explicit returned material profile ID for tool_property_id. Catalog search and profile pages are separate. Reuse the results while the catalog and task remain unchanged.

For custom or modified cutters, verify that profile feeds, depth steps and stepover suit the numeric cutting geometry; a copied profile may belong to a larger cutter.

For a conical engraving cutter, compare the effective width at the cutting depth,
not its shank diameter or tip alone: `tip_diameter + 2 * depth * tan(half_angle)`.
Check that envelope against aperture walls and internal radii. Compare suitable
installed alternatives and cutter reuse before declaring a region tool-limited;
a dedicated tool's name does not establish the best fit. Preserve the target and
identify any remaining mismatch rather than silently accepting it.

## Strategy and cutter access

For a 2D pocket or contour, `entry_ramp` can spread entry along the path when
the cutter and geometry allow it. Supply `angle_deg` (fixed, or `"auto"`),
`distance_mm` for the available traversal and `start_height_mm` for the first
entry offset. Studio may reverse along the path to reach the next layer.
Inspect the generated entry against available space and the cutter's ramp
rating. Use `false` to explicitly turn ramping off. Omitting the option keeps
Studio's native setting. On readback, `settings.Ramping_clear` belongs to a 2D
pocket and `settings.ramping` to a 2D contour. Use these controls at
creation or on an uncalculated path. [Makera's illustrated ramping guide](https://wiki.makera.com/en/software/MakeraCAM_userguide)

For planar floors and vertical walls, prefer explicit pocket regions and protected islands. A contour finish needs a reason such as residual wall stock or required finish; it cannot restore material removed by a gouging rougher. If the required outlines or selections are unavailable through MCP, report that capability gap rather than assuming a whole-model surface strategy is equivalent.

Choose operations by what material they must remove:

A ball nose cannot finish a sharp internal cone apex without either leaving stock
or cutting the conical wall. For a live-centre seat, retained apex stock can make
the tip bottom before the intended cone band contacts; it is not merely cosmetic.
Check actual tool angle, usable envelope and any designed pilot relief. Clear an
existing pilot first, then finish the accessible contact band. If the supplied
design lacks needed relief/tooling, report the limitation; do not silently add a
hole, invent tooling, or mark the seat covered from a reasonable-looking mouth.

| Region / purpose | Starting approach |
|---|---|
| Bulk stock | A clearing operation with intentional allowance; avoid repeating it as a finish. |
| Flat floor / ledge | Pocket with protected islands; a final floor pass only if clearing left allowance or insufficient finish. |
| Constant-section vertical wall | Correctly compensated contour when accessible and needed. |
| Drafted / curved surface | Model-aware coverage; assess steep walls separately from floors. |
| Holes / small transitions | Match diameter, bottom shape and access; keep inaccessible residuals explicit. |

Many small face IDs can describe one continuous machining region. Keep their identities for coverage, but do not automatically give every blend its own cutter or operation.

Face-only Pocket3D can return empty or **rim-only** output on steep drafted walls, even with zero allowance and a small stepDown. This was reproduced on the pinned build; do not call it a wall finish merely because calculation succeeded. `surface_finish` requires a ball nose; `pocket3d` also accepts flat cutters. Pocket endDepth is not a proven hard Z clip, and `boundary_object_ids` is Relief-only.

A pinned-build correction: Relief `pocket_strategy:0` means **Offset**, and `1` means **Parallel**. `parallel_angle` controls Parallel; changing it in Offset does not establish a rotated raster. Inspect generated direction rather than trusting an operation name.

For bounded steep-wall Relief, keep the original model as target and choose the pass direction as well as spacing. Parallel sweeps across the slope can avoid the tiny transverse XY increments needed by sweeps along a nearly vertical wall. For ordinary 3D finishing, start around 0.1–0.3 mm spacing where cutter geometry and required finish permit; do not use ultra-fine spacing as a workaround for unsuitable direction or strategy. Keep `stepOverMM` and percentage `stepOver` consistent. This is not a dedicated constant-Z finishing capability; this Relief route does not establish coverage of exactly vertical walls or undercuts. Reassess such regions in another accessible pose using the manual-setup guidance.

Compare generated travel and completed stock before keeping a replacement. A short path can omit most of a wall; min/max Z can come from a linking move. Restrict the region to avoid recutting floors or climbing adjoining walls, and remove superseded paths after backup. Prefer a ball nose for suitable curved contact geometry, not by default: check its radius, reach and residual blends against a flat-end alternative. If coverage is unsuitable, retain evidence and report the region unresolved rather than stacking whole-model rasters.

Before final simulation, request `get_toolpath_geometry({include_motion_metrics:true})` once for the completed plan and retain the compact report with the run. Review the largest contributors for redundant coverage, unsuitable direction or excessive pass density; necessary roughing can legitimately dominate. Use `{id,include_motion_metrics:true}` for a selected operation. Repeat only after a meaningful optimization. Report displayed length and nominal feed time as estimates with their returned limitations, not actual cycle time. Missing/stale output is incomplete, not free machining. A shorter replacement must still cover every intended feature instance and pass stock review.

For a model perimeter, `create_toolpath(kind:"contour3d")` can trace one outer outline from a visible STEP model with a single native face mesh. Supply its model group or face-mesh ID, a flat endmill, `settings.contourPosition:0` (Outside), and the desired depth from the active stock face in `parameters.endDepth`. The bridge derives the native offset from the projected outline and checks generated depth. Optional automatic tabs use the same count/width/height input as a 2D contour. Use `get_contour_tabs` and cumulative stock to check retention. Inner contours, individual STEP edges and manual tab creation require other workflows.

Both a fixed 2D outline and a model-derived outer silhouette cut a perimeter over a depth interval. Check the cross-section down that interval on drafted walls or widening flanges. Choose surface-following machining where a fixed outline would gouge or leave stock. Judge broad wall finish separately from inaccessible corner/fillet radii.

Check passage widths and internal radii against the selected cutter. Bounds alone may not establish the narrowest local width; fetch detail for the constrained region and state uncertainty if unresolved. A smaller cutter may improve access but does not guarantee correct linking, containment or finish. Do not resize the supplied part without authorization.

Reach below a previously cleared entry requires evidence of that clearing and adequate flute/shoulder clearance. Some native routes still enforce conservative stock-top reach: distinguish a bridge limitation from absent tooling, and never invent cutter dimensions or bypass the guard. A catalog profile for another material is not a validated substitute; disclose suitability and parameter assumptions.

Before declaring a small blend tool-limited, consider relevant available cutter
families, not just drills or flat ends. Check ball radius against the concave
radius and flute/shoulder/shank access separately. A carving/engraving cutter's
small tip does not establish a matching rounded profile or clearance: inspect
its actual tip radius/diameter, taper and supported strategy. Report what was
checked and what remains unknown; do not equate all curved faces with a tooling
blocker or silently accept a different shape.

## Planar outlines for pockets and contours

Use extract_planar_boundaries with the supplied source STEP, a new DXF path, the actual world_matrix_column_major from list_features and either world_plane_z_mm or source plane_z_mm. It uses STEP BRep wires rather than reconstructing outlines from screenshots or tessellation. World-plane selection supports arbitrary rigid pose and uniform positive scale; nonuniform scale, shear and reflection are rejected, and selected faces must end horizontal within 0.001 mm. Missing Python/build123d is a capability blocker, not evidence that a surface raster is equivalent.

The result lists one-based source_face_index values and named outer/inner-loop layers with world bounds. Source BRep indices are a separate index space from Studio face IDs: never copy native face IDs into source_face_indices. Select by source plane height first; if needed, export a subset using returned source indices. The DXF is projected to Z=0; Studio may place vectors at stock-top Z when importing. Derive cutting depths from the model/setup, not vector Z.

Import once through import_file and inspect list_objects for native IDs, layers and XY placement. Choose loops for the removal volume: an outer clearing rectangle plus projected raised-feature outlines can protect islands, with nested inner loops allowing their counters to clear. For recessed regions, their floor outlines define the pockets and retained internal islands. A source plane's complete set of loops can include unrelated holes; exporting loops does not automatically choose which material to remove. For contour finishes, outside a raised island and inside a recess are different compensation choices. Keep model geometry as a reference and verify protected regions in the preview. Adjacent faces are not unioned and boundaries do not imply rest machining or tool clearance.

## Local clearing and borders

Relief with a closed vector uses boundary_object_ids, bounding=2, bound_offset=0 and toolcontainment=2 (tool-centre containment). create_machining_boundary writes a world-XY DXF; import it once and verify placement. Keep the original model as target, not a helper solid. Hidden helper solids can still affect CAM. Cutter edges can extend beyond a centre boundary.

Do not treat nested Relief boundary objects as protected islands: a pinned-build
trial followed both the outer region and inner hole instead of excluding the
hole. Use a verified removal footprint/strategy and inspect actual generated
depth and entry/reach; nesting alone does not establish an exclusion.

Neither Relief nor Pocket3D endDepth is an established hard Z clip. Do not use unbounded Relief as a top-band-only rougher if its output descends into deferred exterior walls. Local regions must exclude unwanted geometry. Bounded Relief can legitimately follow a hole below the plane; inspect the intended coverage rather than judging global Z bounds alone.

Clear excess stock above the surrounding plane out to the stock edges when requested. Deferring release/lower exterior walls does not mean leaving a raised rim. Depth-limited 2D edge pockets on sufficiently wide, overlapping rectangles can clear this border; use their vectors as object_ids. Edge overtravel needs the case setup's permission.

## Curves and finishing

Use bulk clearing before ball finishing when required. Relief uses finishing:[true]; native Pocket uses the spelling finshing:[true] (surface_finish sets it). Choose stepover/step-down intentionally. A ball cutter does not select finishing mode by itself. A flat pocket may instead use one depth-layer operation at zero allowance if that meets the intended finish.

After prior roughing, consider single-depth surface-following refinement with flat or ball cutters. Choose Multiple Depths from remaining material and cutter engagement, not the operation's roughing/finishing role. Single-depth mode can serve intermediate refinement or the final cut when it meets the target. Zero allowance still leaves possible sampling terraces and cutter-radius residuals; assess their significance against the requested quality before adding another pass.

### Material handed to the next pass

A valid toolpath can still overload its cutter. For each operation after the
first, estimate the material it actually meets. That is what earlier operations
left: allowance, depth-layer stair-steps, stepover scallops and regions the
earlier cutter could not reach, such as valleys, corners and narrow slots. Its
own stepDown setting is not that estimate. Report the maximum and its location;
an average hides the problem.

Account also for stock above raised features and inside enclosed regions that
earlier face selections may have excluded. Reuse adequate existing clearing;
add a separate cap-clearing pass only when needed to keep the next operation
within its cutter's load limit.

Derive each cutter's limit; do not assume a fixed number. Start from the
cutter's catalog profile for the stock material. Its stepDown is the most the
cutter should take in one full-feed cut in that material. A finishing pass
should take only a fraction of that limit. Scale the fraction by cutter diameter,
required surface quality and stickout. Reduce it further for long reach and
heat-sensitive materials such as acrylic. Without a profile for the material,
choose a conservative fraction of the cutter diameter. Record the value and the
reason in the assumptions. A V-bit or engraver should meet only the depth it is
meant to sharpen or engrave.

When the measured maximum exceeds the derived limit, correct it before handover.
Add an intermediate pass with lighter allowance, use smaller roughing layers or
a smaller roughing cutter for unreachable regions, or give the finishing
operation multiple depths. A lower feed alone is not a correction. Completed
simulation does not prove an acceptable load. Measure leftover from the stock
between operations, or from the model and roughing parameters.

Example: a 3.175 mm flat roughed V grooves in 1 mm layers. A 2 mm ball finish
then met about 2.2 mm in the valleys. The ball's acrylic profile stepDown is
1 mm, so this exceeded even its full single-cut limit. The pass vibrated during
the physical job.

Pocket containment is 0=Inside, 1=Outside, 2=OnLine. Internal flat-milled holes normally start with Inside; avoid inheriting Outside. A convex foot may need targeted flat-end contour cleanup after ball finishing. Native 2D contourPosition is a different enumeration: 0=Outside, 1=Inside, 2=OnLine. An inside contour around a dome can destroy it. Do not automatically add a redundant flat pass to a concave bowl. A whole-plane flat finish is not proven targeted foot cleanup.

Always specify `settings.contourPosition` for a new contour; the MCP rejects an
omitted choice because Studio's native constructor inherits Inside. For release,
choose Outside explicitly and verify the generated cutter centre lies outside
the silhouette by the cutter radius plus any requested allowance. A valid,
nonempty contour can still cut into protected geometry with wrong compensation.

Prefer a matching chamfer cutter for a conical countersink over scanning many
small cone faces. Compute tip depth from the actual tip diameter, included angle
and required mouth diameter, and check the pre-cleared bore and flute reach.
A constant-radius floor fillet may instead admit a matching ball boundary pass
on an exact floor wire; verify the wire's offset, ball contact height and reach
before using this shortcut. These are geometry-specific strategies, not defaults
for arbitrary curved faces. Inspect their generated spans and completed stock.

Do not assume a model-following rougher cleared waste beneath projected holes or
other voids. Inspect those entry regions before a short tool descends to a deep
flange. An explicit floor pocket around a protected body can clear that waste;
bound the remaining model roughing to the body to avoid repeating the whole blank.

## Holes and reach

Distinguish entry, model exit, stock bottom, full-diameter breakthrough and drill-tip allowance. Drill3D currently supports one inferred accessible vertical model-through hole and a diameter-matched drill. Keep start/end at inferred model entry/exit; settings.offset adds skin, allowed breakthrough and point allowance. Verify flute/shoulder reach and declare prior entry clearing. Planned drills are procurement proposals, not catalog edits.

When blind-hole inference is unavailable, verified circle vectors in the actual
setup can drive an explicit-depth `drill` operation. Derive the entry, full-diameter
floor and tip from source geometry; a circle alone does not establish termination.
If the task permits hypothetical tooling, `planned_drill` works with `drill` or
`drill3d`, including optional `diameter_mm` plus explicit point/reach dimensions.
It clones a catalog material profile into a labelled project tool; feeds, physical
availability and suitability still need verification. Keep procurement unresolved,
and verify native tool readback, generated depth and completed stock. Do not silently
substitute a nearby catalog diameter. Cleared entry can reduce cutting engagement;
it does not eliminate the required stickout or holder clearance.

For explicit milling breakthrough use stock_breakthrough_mm, endDepth = stock height plus that allowance, matching negative axial_allowance relative to model bottom, and stepDown reaching the final layer exactly. Choose enough cutter reach; never shorten a required cut simply to fit the catalog. Do not invent permission to penetrate backing: use the case policy or ask.

## Plan and handoff

feature_coverage uses the expected task's IDs, not replacement IDs invented by the agent. A record such as {"feature_id":"dome","status":"covered","operation_ids":["rough-id","finish-id"]} declares the operation assignment; simulation quality remains pending. If the feature is unresolved, set status="unresolved", explain why and add a blocker. Explicitly deferred tasks may be documented as deferred, but cannot satisfy the mandatory expected_feature_ids supplied to validation.

Minimal final-check inputs are recommended_sequence, rejected_ids, dependencies, expected_feature_ids, feature_coverage and blockers. Use the same normalized coverage table in plan.json. The runner compares it with the frozen case inventory and validated actual operation IDs. A clean subset of the job is incomplete even when its configuration checks pass.
