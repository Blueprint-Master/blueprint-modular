# JSON editor regression protocol

Freeze cases.json before editing the component. Each row specifies a label, input, expected syntactic validity and optional expected text after blur. Without a fourth value, preserve the original text. Run from a fresh page per target and width. A valid JSON document may still be unsafe to coerce to a JavaScript value. In particular a repeated key is syntactically accepted here. Never infer unique keys, business validity or numeric fidelity from syntax.

Compare the historical installed wheel with a simple baseline (parse with JSON.parse, pretty print with JSON.stringify when parsing succeeds) and the candidate. Validate the signal after editing, text after blur and absence of unexpected callbacks. Require no positive signal for the six invalid cases and no destructive changes. Keep ordinary formatting and valid scalars. Exercise actual site, app, desktop and extension exports in local Chromium at 390 and 1440 pixels. Record mismatches per case and preserve the historical evidence. Repetitions across widths and formats are not independent samples.

These are targeted regression cases, including known failures. No claims about unseen tasks, AI ranking or general preferences. The reference wheel is from workflow 49559822578. No remote services are needed.
