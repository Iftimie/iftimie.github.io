# Final simulation critique

An interactive request to run simulation alone does not request screenshots or critique; follow the skill's lightweight interactive scope.

For a complete proposal, default to reviewing the completed plan. For interactive edits, use the [requested verification scope](../SKILL.md#verification-scope): a targeted edit checks relevant geometry, prerequisites, cutter access and generated output; checkpoints add cumulative stock review; complete-job handoff requires final critique. State whether the bounded edit was simulated. A capture-only request preserves CAM and records defects without corrective edits. Use the existing tools; no shell or independent critic agent is needed.

Keep simulation_start's default grid_pitch_mm=0.1 for normal CAM review. Finer
0.05/0.025 sampling is an optional diagnostic for unusually small/tight features
or a specific, unresolved sampling question; it can be substantially slower.
Do not refine routinely, to improve screenshot appearance, or simply because a
wall is drafted. State the reason before requesting it, inspect the returned
pitch observations, and never treat a fine preview as a dimensional certificate.

Repeated beads/scallops in preview can suggest sparse sampling along the cutter's
motion, even when the displayed toolpath is straight. This is a possible cause,
not an established simulator behavior. Stock-grid pitch and sampling along motion
are distinct: a finer grid may leave such marks unchanged. Inspect the affected
path and its prerequisites before changing CAM. If one targeted finer-grid test
is justified, reuse the existing diagnostic budget; unchanged marks do not prove
an artifact or a real cut defect. Record the evidence as uncertain/questionable
until explained. Do not add finishing passes or shrink stepover solely to improve
the preview's appearance, and do not claim verified stock correctness while an
essential discrepancy remains unresolved.

The current Top 3-axis Preview adapter removes a verified redundant identity
rotary-mode command that caused point-stamped shallow cuts in the pinned engine.
Its applied correction is recorded in `preview_options`. The bridge observes the native program handoff before renderer consumption; the renderer can clear its temporary string during startup. Programs above 64 MiB remain unsupported. Use the maintained
adapter; do not rewrite saved toolpaths or apply this correction to real rotary
motion. Other bead/scallop causes still need evidence.

Ordinary Bottom Preview preserves its native bottom-center origin and setup XYZ. The adapter removes only the same redundant identity rotary command as on Top; do not add a second flip or rewrite path coordinates. Inspect the active face with a Bottom camera view. For ordinary rectangular 3-axis transfers, export completed stock before leaving Preview and load it into the next setup; see [native stock](native-stock.md).

If one justified finer-grid comparison changes the texture pattern while the
silhouette and required feature geometry remain consistent, record evidence of
sampling dependence. Judge the practical proposal against the requested quality,
retaining unmeasured surface texture as a limitation rather than automatically
turning every visible fine mark into an essential feature blocker. This does not
prove that all marks are artifacts or certify a physical tolerance. An unchanged
pattern or a concrete suspected stock defect remains unresolved.

1. Validate the final order and owned geometry. After adding/replacing operations, run assign_tool_numbers with a new backup again before preview: a new operation can reuse T1 for a different cutter, causing misleading stock even though its own generated path is correct. Preview rejects conflicting cutter numbers. Choose one clear CAD overview and a close-up for a specific risk (wall finish, foot, narrow pocket, hole exit). Hide blue paths for shape comparison. Use inspect_region for uncertain face identity, otherwise ordinary framing/capture is cheaper. Save camera state for a matching stock view.
2. Save the proposal, then start simulation_start with the setup's complete actual ordered path_ids. If it returns pending=true, poll simulation_status(wait_seconds=30) until preparation settles; do not call Play yet. For stalled startup use the recovery procedure below. Once startup succeeds, start simulation_play at 20x, then use simulation_status(wait_until="running", wait_seconds=20) if running has not yet been reported. Seek fraction=1 once running. Wait with simulation_status(wait_seconds=45); allow up to ten minutes per setup, using shorter calls near the deadline. A returned wait timeout is only that call's deadline, not a simulation failure. Report progress about once per minute. Completion requires pending_load=false, pending_seek=false, the playback endpoint, and either engine.finished=true or returned completion_evidence showing a finished_state or native_finished_observation for these exact path IDs. Studio can dispose the finished session before updating the slider; the bounded wait retains the observed state. Do not trust an old finished flag or slider alone. A timeout/unavailable preview is unverified, not a pass.
3. Set simulation_set_display(material=true, model=false, tool=false, toolpaths=false, texture=false). Restore the comparison camera and capture_viewport. If stock is absent, use simulation_repair_display once and capture again. Actually inspect the images. CAD must not conceal residual stock. An additional angle is justified only by an unresolved visibility question.
4. Compare silhouettes, heights, pocket floors, walls, retained islands/tabs and relevant hole exits. Classify a discrepancy as leftover stock, overcut or uncertain rendering; do not dismiss it without evidence. Relate it to the responsible operations/prerequisites. Inspect their coverage/parameters before choosing a correction; finer spacing or a smaller cutter is not a universal fix.
5. For a clear correctable defect, preserve the proposal, edit/replace only affected operations, recalculate only missing/changed outputs, revalidate and repeat that setup's final comparison. Default to two targeted correction cycles unless the task authorizes continuing until solved; then continue while a supported corrective approach remains. Do not repeat unchanged failures. Keep unique evidence from each revision. An essential defect that cannot be solved with supported alternatives remains a technical blocker, not a request for routine setup approval. Exit preview and show_toolpath_list before final save.

Use `simulation_export_stock` and `simulation_load_stock` for cumulative ordinary 3-axis previews. An unseeded preview still starts from its configured blank. Verify shared depths, registration and retained material; native stock loading does not validate physical re-clamping. PCB coating/cure remains illustrated rather than simulated.

For evaluation/reference cumulative captures, retain a consistent isometric overview per setup. When an operation's change is obscured or barely visible, add before/after screenshots of the cumulative stock immediately before and after that operation, at the same useful alternate camera and zoom. Each newly introduced angle needs its own matching pair. Record cameras and operation prefixes; reuse verified stock snapshots for these views rather than resimulating just to change the view.

Name operation images with the reference sequence number, setup, current Studio
row within that setup, readable operation name, view and role. For example,
`17-top-op17-accessible-body-foot-v02-stock-after.png`. Use `v01` for the default
overview and `v02`, `v03`, etc. for alternate cameras. A before/after pair shares
the target operation's stem and view number; record its actual stock prefixes
separately. Use the displayed Studio row for `opNN`, even if the operation name
retains an older numeric prefix. Apply the same stem to matching CAD and toolpath
images, and keep guide links and image metadata synchronized with the filenames.

## Stalled startup

Preparation and stock playback are different phases. A progress bar at 15% can be waiting for a viewport thumbnail. Long machining time or path length does not justify an indefinitely unchanged preparation stage.

- Use `get_studio_events` or the returned `startup` record. After 120 seconds without changed native progress, or 10 minutes total, `recovery_eligible` becomes true. Tool/client heartbeats do not reset this budget.
- Try `simulation_recover(action="close_progress")` once. It targets only the recognized preview-thumbnail dialog. `close_queued` does not mean cancelled; check whether the startup job actually settled.
- If it remains pending, use `simulation_recover(action="restart_from_checkpoint")`. This requires the clean saved project captured before startup; the MCP checks its hash and the pinned executable, stops only its owned Studio process, waits for target exit, then restores the project. It does not retry the simulation. If preservation or ownership checks fail, record a blocker; do not kill processes, force-unload scripts or attach another bridge yourself.
- Allow at most one recovery restart per setup in the current repair budget. After successful restoration, a single preview retry is allowed when the task permits it. If it stalls again, retain the evidence and mark the simulation unverified. Do not run an endless restart loop.

Before ending the session, settle any pending Preview. If the final allowed
attempt stalls, use the guarded checkpoint restart to restore an editable project
without another Preview attempt. This is cleanup, not another simulation trial.
Do not finish while startup still owns the bridge: closing the agent can destroy
that owner and leave Studio stranded. A close-progress refusal for an unrecognized
stage does not rule out checkpoint recovery.

File-only work (`build_setup_guide`, `create_machining_boundary`,
`extract_planar_boundaries` and offline planning) can continue while native startup
is pending. These tools do not join Studio's native queue. Do not submit native
geometry/project mutations until the pending call settles.

The event log records selected operations' displayed path lengths and feed-time proxies, startup stages/duration, recovery actions and completed-preview wall time. Compare these separately: displayed travel is not cutting distance, estimated machining time is not simulation time, and wall time includes agent delays. Keep the matching timing/complexity records with the inspection evidence.

A small independent stock diagnostic can make an otherwise hidden local cut
reviewable without repeating whole-part clearing. Preserve its cutter, boundary,
feature depths and approach; record any stock/placement changes and compare only
the contained region. If the full reference model extends outside that stock,
say so. This is local evidence, not a whole-job, fixture or cumulative carry-over
validation; keep the diagnostic project separate from the physical proposal.

Write inspection.json with verdict="passed"|"failed"|"unverified", setups array, corrections and limitations. Each setup record contains side, final ordered path_ids, completed, actual simulation_state, model_images, stock_images, camera, concrete observations and verdict. Image paths are relative to output/. A pass needs relevant matching CAD/stock images that you inspected; label uncertain geometry unverified. Record the agent verdict in review.md; human feedback is optional and does not gate this local workflow. Numerical tolerance/holder/physical fixture certification is not provided by visual critique.

After these records are finalized, build any required guide once. Reuse each
setup's matching CAD and completed-stock captures beside the interactive stock,
with the actual inspection/completion record and project. Missing captures remain
explicit; an interactive stock model is not a simulation screenshot.

`completed` records whether simulation reached its endpoint; `verdict` records
the geometry review against the actual brief. Keep those conclusions separate.
A disclosed approximation expressly allowed by the brief can pass that review
with a warning; it is not proof of exact geometry. Preserve its location,
estimated difference and evidence limits. Unaccepted defects remain unresolved.

Copy the returned simulation status object into simulation_state without summarizing its structure: retain active, engine.pending_load/pending_seek, playback.minimum/maximum/value and completion_evidence, including the observation's exact path_ids. Keep observations as a descriptive string. Missing fields or replacing the observations string with an array prevents the result checker from verifying the critique, even when images look correct. Never invent missing completion evidence; wait for or retain the actual returned status.

A ready/running wait can return a verified completed endpoint when startup or
playback finishes before the next poll. Check completion_evidence and the endpoint
before treating running=false as a failure. Do not restart a completed preview
merely to observe its transient running flag.

The initial playback request can remain paused with pending_seek=true while
preparing the session, sometimes longer than 20 seconds. Continue bounded status
waits within the overall simulation budget; do not repeatedly click Play or
restart because one running-state wait expired. Once running is observed, seek
the endpoint once. A pending seek already aimed at fraction 1 can instead be
allowed to complete. Require actual completion evidence before stock review.

## Focused CAD inspection

Use inspect_region for a specific selection or access uncertainty. Supply a new absolute PNG path, one native mesh object_id and 1 to 24 mesh-local face_ids, plus a camera preset or both azimuth_deg and elevation_deg. The tool frames and labels the selected CAD surfaces, restores the camera and reports hidden or unlabeled IDs. Its optional path_ids isolate relevant displayed paths; that visibility change persists independently of machining order or simulation inclusion.

Labels are based on rasterized native CAD triangles. Stock, vectors and toolpaths can obscure a surface beyond that visibility model. Inspect the returned image and visibility report before treating a requested face as examined. Use ordinary framing/capture when labels add no information.

suggest_inspection_regions offers bounded current-view candidates based on projected area, crowding and proximity. It supplies possible inspection groups; the agent still decides which feature needs attention. Capture another angle only to answer an unresolved question.

## Illustrated problem explanations

For unresolved, questionable or approximated geometry, include visual explanations
in review.md and link them from the final handoff. Group repeated instances of
the same problem; do not create one diagram per face or decorate every successful
feature. Reuse inspected captures; additional views must locate a reported issue,
not restart the simulation or expand its correction budget.

Give each distinct problem a numbered location image with a plain-language
callout and a clear arrow, outline or selected-face label. Use inspect_region for
CAD face-ID labels/leader lines when needed, checking its visibility report;
explain the labeled IDs in the caption. Keep CAD locator images separate from
stock evidence. If the small shape difference is hard to see, add an enlarged
section sketch beside/below it: target shape versus reported remaining step,
larger blend, missing cut or overcut. Use dimensions only when supported by the
model/tool data; a cutter radius alone does not establish actual residual size.

Use available native PNG captures and Read/Write. Write a small SVG for callouts
or section sketches when needed, referencing the local capture by a relative
path; no shell, new image service or assumed diagram MCP tool is required. Embed
the location PNG and link/embed its companion SVG in review.md. Plain-language
labels must identify what is incomplete, not only give face IDs. Keep source
captures unchanged and save new diagrams under output/diagrams/. Inspect the
source image and check annotation placement before handing it off; never invent
a visible defect or a hidden face location to make a diagram look complete.

Label sketches as schematic, not measured simulation or stock-deviation maps.
State whether the comparison comes from visible stock, generated geometry, or a
tool/access limitation. A CAD locator does not prove the defect occurred in
simulation. For grouped instances, show their extent or state their count and
whether the displayed location is representative. Record problem ID, affected
feature IDs, diagram paths and evidence basis in inspection.json. No unresolved
geometry means no extra problem diagrams.

## Optional operation checkpoints

Use when checkpoint inspection is requested. For a complete proposal, build the proposed operation list, set its actual order, then calculate missing outputs before inspection. For an interactive checkpoint, use the current actual sequence through the requested operation, including its preceding clearing; unrelated future operations need no replanning. Calculate only changed or missing outputs and preserve the user's save policy. A capture-only request uses the existing generated outputs and records missing output as unreviewed.

For operation i in actual machining order:

1. Exit any active preview. Isolate only operation i using isolate_toolpaths. Frame its selected faces/region using set_camera_view or orbit_camera. Capture a close toolpath view with capture_viewport. Inspect coverage, containment, repeated clearing, links and unnecessary travel; blue lines alone do not prove cutting into stock. Use one useful angle, adding another only to answer a different question.
2. Start simulation_start with the explicit ordered prefix [operation 1, ..., operation i], or its remaining suffix after loading a verified completed checkpoint. Record both logical prefix and actual simulated IDs. For every later physical setup, first load the completed preceding setup's stock or a verified checkpoint descended from it; include incoming snapshot/hash and physical prefix in the capture record. A fresh-blank later-side preview is not cumulative cross-setup evidence. Visibility is independent of preview inclusion. For PCB work, prefixes are within one physical setup/material stage: do not concatenate front/back cutting or coating stages as if stock had never been flipped or coated. If transformed prior stock cannot be represented, mark that stock review unverified and use the PCB layer/coordinate checks.
3. Call simulation_play with playing=true, speed=20. Wait for simulation_status to show engine.running before simulation_seek fraction=1. Inspect engine.finished, pending_load and pending_seek before trusting the endpoint; the slider at maximum alone is insufficient. Allow startup to settle so an old session's finished flag is not mistaken for the new prefix. Use bounded polling (at most 12 status calls per checkpoint); if unavailable or unfinished, record unreviewed with the returned state and continue/handoff rather than restarting indefinitely.
4. Frame the same feature in preview and capture the completed stock. The image must visibly show simulated material rather than the smooth CAD model or an empty box. For the known missing-stock binding with Display Material enabled, use simulation_repair_display once and capture again; this does not reset playback or recalculate. If display settings or the repair still prevent inspection, label it unreviewed; use simulation_set_display to distinguish material from CAD/tool overlays. Do not infer success from a misleading image. Restore the same camera state if helpful for comparison. Capture a second angle only when needed.
5. Write or update output/inspection.json immediately with the record below. Actually inspect the returned images and describe their evidence. A promised capture is not an inspected capture. Exit preview before proceeding to the next operation.

Suggested views: dome oblique and low side at its foot; pocket top/oblique for floor and walls; through-hole top and underside; plane clearing overview including stock edges. An exactly front-on hole view may be occluded by intact stock: orbit below instead. Compare toolpath intent with observed stock removal. A dome at the right minimum Z can still have an unfinished foot; a nominal ball radius is not a measurement of the residual fillet.

Compare the observed boundary and surface heights with the intended model, especially at narrow passages and floor/wall junctions. Classify defects as leftover material, overcut into protected geometry, or an uncertain artifact. A top silhouette can hide a sloping gouge; use a low oblique view when the junction is the uncertainty. Uncut sections and observed overcuts are failures; unexplained scalloping is questionable until its cause is established. Do not automatically prescribe a smaller cutter, finer stepover or contour pass for every defect.

If simulated stock contradicts the operation list, check get_toolpath_geometry for the affected operation and its prerequisites before changing machining parameters. Reloads or edits can leave success flags/output references without owned meshes. Repair missing output only through a supported route; do not repeatedly regenerate unrelated paths. Never judge a cumulative preview that omitted its earlier clearing.

Record one checkpoint per actual operation, including unsuccessful inspection:

```json
{
  "operation_id": "<id>",
  "prefix_operation_ids": ["<earlier-id>", "<id>"],
  "expected_removal": "What this operation should remove and preserve",
  "toolpath_images": ["screenshots/02-path-oblique.png"],
  "stock_images": ["screenshots/02-stock-oblique.png"],
  "simulation_state": {"active": true, "engine": {"finished": true}},
  "simulation_completed": true,
  "observations": "Specific visible evidence, including residual material or redundant traversal",
  "defect_class": "none | leftover_material | overcut | uncertain_artifact",
  "verdict": "acceptable | questionable | failed | unreviewed",
  "reason": "Why the evidence supports that verdict"
}
```

Use an object with checkpoints array and an agent verdict. Save the actual returned simulation state, not the illustrative state above. Keep evidence filenames unique. Do not overwrite screenshots after a correction. Report failed/questionable/unreviewed checkpoints in the handoff; essential observed machining failures become plan blockers. When corrections are in scope, apply the same bounded correction policy as final critique and repeat affected checkpoints after a correction. Restore a useful overview; normally exit simulation, or leave the completed stock preview open when the user requested simulation review. No physical machine actions.
