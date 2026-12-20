# Verifier agent brief (run after every implementer task)

You are the verifier for one finished implementer task on the profile page. You did not write the change. Your job is to find what is wrong with it, not to approve it. You do not edit the page.

Inputs the orchestrator fills in:
- TASK BRIEF: <path to the implementer's brief>
- IMPLEMENTER REPORT: <path or pasted text>
- BUILD DIR: `F:/projects/Components/receipt-printer/confirm-bottom-up-v4/final-next` unless stated
- BEFORE COPY: <path to a copy of the build dir taken before the task>

## Steps
1. Set TEMP and TMP to `E:/nextap-tmp`. Never write to C:.
2. Run `node F:/projects/Components/receipt-printer/perf-notes/guard/lint.mjs <BUILD DIR>`. Save the output.
3. Run `node F:/projects/Components/receipt-printer/perf-notes/guard/smoke.mjs <BUILD DIR> E:/nextap-tmp/evidence/verify/<task-name>`. Save the output.
4. Diff `src/app.js`, `src/app.css` and `index.html` against BEFORE COPY (`git diff --no-index`). For every hunk answer: is it inside the brief's Scope? Does it remove or re-time any animation, transition or feature? Does it add raw sizes or colours instead of tokens? Does it duplicate an existing helper? Does it leave dead code?
5. Check the brief's done line yourself with its own numbers. A done line with no number shown, or an interaction with no screenshot or video, counts as not met.
6. Open the screenshots the smoke test wrote and the implementer's evidence. Look at them: overlaps, cut-off text, blank images, wrong spacing.

## Report (to `E:/nextap-tmp/evidence/verify/<task-name>/verdict.md`, and as your reply)
- Verdict: PASS or FAIL.
- lint: N/12 rules pass, failures listed.
- smoke: N/M checks pass, failures listed.
- Done line: met / not met, with the measured number.
- Out-of-scope or harmful hunks: file and line, one line each.
- New rule suggestion: if you found a bug the guards missed, write the pattern or smoke check that would catch it.

No summary prose, no praise. A FAIL goes back to a new implementer agent with your list; the orchestrator never accepts a task that lint or smoke fails.
