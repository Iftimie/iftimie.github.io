# Finish and travel optimization

Read this when the task requests optimization, or a motion report exposes a
material efficiency problem. It does not require extra trial runs for an ordinary
initial proposal. Follow the task's budget and the normal inspection workflow.

Freeze the baseline geometry, placement, stock, material, required features,
accepted approximations and protected surfaces/retention. Preserve its project
and evidence. A faster plan that omits work, changes material assumptions or cuts
farther into protected geometry is not an accepted optimization.

## Planning the first program

For bulk removal, compare the largest material-rated flat end that can enter and
clear a substantial region with the cutter needed for its restricted features.
Check flute reach, holder clearance, entry and protected stock at each depth.
Use the cutter's material profile as the starting point. Record why a setting
changes, such as long reach or limited engagement. Reserve fine finish spacing
for surfaces that need it. Where a downstream cutter requires a light engagement,
compare local preparation of the remaining stock with applying fine layers to
the entire bulk region.

Split a pocket or roughing region where its accessible cross-section or incoming
stock height changes. Start below the original stock top only with a conservative
upper bound on prior **remaining** stock throughout the intended cut and a
verified clear approach to the entry height. Include corners, passage ends and
stock left between previous tracks. A prior operation's end depth alone cannot
establish that bound. Where the incoming height is unknown, program entry from
the original stock top or split off the verified region.

For layered clearing, estimate the number of depth passes from the actual
start/end range and stepdown. Swept area divided by stepover estimates the
parallel travel per layer when the region has a nearly constant section.
Use this to spot expensive repeated coverage before calculation. In the first
calculated program, use the complete motion report to find the longest operations.
Check which material each removes and how its depth range, spacing and entry
affect travel. Resolve avoidable overlap within the task's iteration budget,
or record why that pass remains necessary before saving the proposal or recipe.

## Comparing programs

Missing metrics are unknown, not zero; dense meshes can be measured without
regeneration. Compare like representations. Displayed length includes unclassified
linking/decorations, and a nominal single-feed estimate excludes actual machine
dynamics. Rotary display length does not establish controller travel or cycle
time. Keep agent wall-clock time separate.

When programming time is requested, start a continuous elapsed-work ledger before
setup. Include reasoning, software changes, native calls, calculation failures,
corrections and simulation waits. Track shared preparation/reporting and each
candidate separately, but include them all in the overall total. A short create/
calculate window is not total agent programming time. Disclose reuse and trial
order; later replay timings are not independent first-time programming trials.

For a strict horizontal depth floor, verify generated world-Z bounds and completed
native stock below the floor. A reference floor can constrain model-following
work, but calculation success or an endDepth value alone is not proof. For stock
that must remain above excluded faces, preserve its full XY footprint through
stock top. Narrow reference columns alone have shown edge erosion in native
Relief. Use explicit cutter-centre keepouts with cutter-radius clearance and a
declared margin, then inspect the completed stock at boundary samples as well as
column cores. Keep extra corner stock visible as a limitation; do not silently
turn a coarse sampled stock check into exact geometry acceptance.

Choose a concrete hypothesis before changing CAM. Repeated coverage may justify
removing a superseded pass, but two purposeful rough/finish operations are not
redundant merely because they share a region. Prefer plane/constant-section
pockets for suitable planar regions; compare model-aware bounded clearing when
surface geometry makes a contour-offset rough inefficient. Keep islands,
allowances and the actual remaining finish engagement intact. A geometric boundary
does not provide residual-stock awareness, and a relief depth field may not clip
the selected geometry.

When fine roughing layers dominate travel, consider coarser bulk clearing followed
by one local surface-following flat-end refinement. Check the maximum material
handed to that refinement; single-depth cutting requires suitable engagement.
The bulk pass need not prepare the surface for the final small cutter when a
cheaper intermediate pass can do so. Reuse a suitable cutter where it avoids a
tool change; this is a candidate to compare, not a required sequence.

For a dominant curved finish, consider a modest spacing change using the existing
cutter before changing its geometry. Balance curvature, access and the requested
finish; an ideal ball-cusp calculation is only a screening estimate. A larger
ball can leave a larger blend or sweep farther into a shoulder/buffer even when
the main body looks correct. Compare the cutter envelope against every protected
region before accepting an upsize. Keep justified material feeds/layers rather
than inflating them to improve an estimate.

MCP synchronizes explicit flat/ball millimetre and percentage stepover edits.
Inspect returned settings and the regenerated travel: a nominal field change
that leaves the effective path unchanged is not a measured improvement. Do not
reinterpret untouched legacy parameters during unrelated edits.

Test one coherent candidate at a time. Recalculate changed output only, then
compare the complete ordered plan at the same normal simulation pitch using
matching useful stock views, including local transitions and retention. State
the quality assumption if no numerical finish target was supplied. Report
visually equivalent quality at the review resolution honestly; it is not a
physical tolerance certificate. A travel gain with a quality/protection loss is
a trade-off or rejection, not a win. Preserve the baseline when no candidate helps.

Record attempts before calculations, including failures and new baseline or
diagnostic previews. Stop at the task's cap, after two unsuccessful hypotheses,
or when no worthwhile supported candidate remains. Never use every allowed run
just because it is available. If a smaller gain is worth keeping, explain its
concrete process benefit rather than scoring operation count alone.

Promote a general rule only after evidence supports it. Check it on different
geometry in a fresh session without copying tuned face IDs, dimensions, cutter
IDs or operation recipes. Keep model-specific wins and existing limitations in
the evaluation report. An already coherent hold-out may correctly need no change.
