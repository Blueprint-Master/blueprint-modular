# JSON editor · decisions and evidence

## D68 · Empty input has no JSON value

The installed export (workflow 49559822578) signaled valid for all three empty
or whitespace inputs at both widths on all four targets. The callback and
visible state must agree. Keep the existing boolean signature. Show a distinct
prompt when empty and a syntax error for malformed data, in the active locale.
Link the textarea to its status and do not echo user input from parser errors.
Hiding the message leaves validation available to the caller.

## D69 · Only change layout on blur

In the same exports, parsing and serializing changed six inputs per run,
including an integer above safe precision, a negative zero and duplicate
keys. Native JSON.stringify alone reproduced each change. Retain the text
when any token changes. This conservative check may skip formatting harmless
alternative spelling. It is preferable to silently overwriting the user's
data. Parsing remains the syntax oracle. A successful parse makes no claim
about a numeric conversion, key uniqueness or suitability for an application.

## Reproduction

The protocol and inputs were frozen in 79f0a74. The original and native
baseline each had 48 text mismatches in 160 observations. Only the original
reported the 24 missing values as valid. Both accepted all valid controls.
The 22 React tests now pass, including callback arguments and correction.
They include new accessibility checks, so the historical failure of all 22
tests is not a count of historical data errors.

From packages/core run the locked Vitest against gate/json-editor-contract.test.tsx.
Install the workflow wheel in a separate Python environment with Playwright.
From the root run the following against the historical and candidate environments
respectively. Set MODULAR_TEST_CHROMIUM to the local executable if needed.

~~~sh
python scripts/verify-json-editor.py before --historical
python scripts/verify-json-editor.py after
~~~

Each output directory contains the ZIP exports, screenshots and ordered
observations. The second command asserts the expected behavior. Keep the
historical and candidate environments separate. No remote data required.
