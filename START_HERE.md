# VEXILON STUDIO AI — Complete Build Handoff

This package is a handoff for an AI coding agent to finish the existing VEXILON STUDIO project. It is **not** a claim that the editor is already complete. The original project files are preserved unchanged in `/source` and must be treated as the baseline.

## What to do
1. Give the entire ZIP to a coding-capable AI agent (one that can edit multiple project files and run tests).
2. Paste the complete instructions from `MASTER_BUILD_PROMPT.md` into that agent.
3. Ask it to return a complete, tested project ZIP and a concise deployment guide.
4. Do not replace the live GitHub Pages files until the AI has run the acceptance tests in `ACCEPTANCE_TESTS.md` and provided the test results.

## Project constraints
- Browser-based editor, hosted as a static GitHub Pages site.
- No paid APIs, subscriptions, API keys, or mandatory backend.
- Editing and rendering should run locally in the user's browser/device.
- Optional free/open-source local AI may be used when supported by the device. AI must gracefully fall back when WebGPU/model loading is unavailable.
- Do not claim that free cloud AI is unlimited. Do not send user media to a remote service without explicit consent.
- Preserve the original VEXILON branding, layout, dark visual design, and existing working features.

## Original baseline
The four files in `/source` came from the user's uploaded repository ZIP. The baseline currently supports media import, preview, media filters, basic track creation/drop, and downloading project metadata. Its README explicitly states that real AI execution, trimming/splitting, effects, audio mixing, and MP4 export are not yet implemented.
