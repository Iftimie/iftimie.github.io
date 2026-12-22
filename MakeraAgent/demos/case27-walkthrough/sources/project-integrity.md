# Machining references and Studio recovery

## Auxiliary geometry

Prefer native face selection and operation boundaries. When a reference solid is necessary, preserve the original project and CAD, name the helper, and record its transform, setup, purpose and every operation that selects it. Apply the existing tab-only retention rules. Verify cutter-radius clearance around stock that must stay untouched.

Keep the helper individually selectable. Save a clean CAD view with the helper hidden and a separate cumulative stock view. Reopen the saved project and check that all consuming operations retain their references and generated motion. Compare simulated stock to the original CAD plus explicitly retained stock, with close-ups across helper boundaries. In multi-setup work transfer the actual incoming stock and inspect the same boundary in the next setup. Record unresolved erosion or excess stock before comparing efficiency metrics.

## Recover an owned session

Checkpoint to a new native project before costly calculations and Preview. Record the input identity, setup, ordered operations, outputs already verified, next stage, elapsed time and checkpoint path/hash. Keep a durable copy when running on a disposable worker.

Use the event cursor and the Preview recovery criteria in [simulation inspection](inspection.md) to distinguish slow progress from a stall. With operator authorization, inspect the identified Studio session and accept its recognized project recovery prompt. On an irrecoverable stall, close or terminate only that session's identified Studio PID, relaunch the pinned executable, and reconnect with a single bridge owner. Preserve any recoverable work before replacing the document. An unknown dialog requires its own diagnosis.

Verify recovered document identity, placement, stock, setups, operation order and generated output against the checkpoint. Reopen the verified checkpoint if Studio offers a different project. Resume at the first unfinished stage, retaining recovery time and lost work in the record. Change or isolate a repeatedly failing operation within the case's repair budget.
