# MASTER PROMPT — Finish VEXILON STUDIO AI as a Real Browser Video Editor

You are a senior frontend/video-engine engineer. You have been given the user's existing VEXILON STUDIO AI project in the `/source` folder. Your job is to **upgrade this project in place**, not redesign it from zero. Preserve the original brand, dark UI, panel layout, media library, preview monitor, timeline concept, and all currently working interactions.

## Non-negotiable requirements
1. Deliver a complete working browser-based video editor, not a mockup or placeholder UI.
2. No paid API, paid subscription, API key, or mandatory server/backend. It must be deployable on GitHub Pages as a static site.
3. Local media must remain on the user's device. No upload of source media to external services unless the user explicitly chooses it and is clearly warned.
4. Do not represent a feature as implemented unless it actually works end-to-end and has been tested.
5. Do not delete or silently regress existing working features. Refactor carefully and keep a changelog.
6. Use progressive enhancement: unsupported browser/device features must show a clear explanation and a usable fallback where possible.
7. Use maintained, browser-compatible open-source libraries only where necessary. Pin versions; avoid fragile `latest` URLs. Explain licensing and any CDN dependency. Prefer local vendored assets where practical for GitHub Pages reliability.
8. The final app must not require Node/server at runtime. A build step is acceptable only if the delivered GitHub Pages-ready output is included.

## First: inspect and plan
- Read all four files in `/source` before editing.
- Map every existing control to its current behavior.
- Identify broken/missing handlers, accessibility issues, race conditions, resource leaks, and browser compatibility risks.
- Produce a short implementation plan, then implement; do not stop after the plan.

## Core editing engine — must work
### Media and project management
- Import multiple video, audio, and image files; validate file types and show helpful errors.
- Media bin with filters, file metadata, thumbnails where feasible, rename/remove, and duplicate-safe IDs.
- Preview video/audio/image with proper object URL cleanup.
- Project create/open/save. Save a portable project manifest and preserve/relink media safely. Explain that browser security prevents silently reopening arbitrary local paths; implement a relink-media workflow.
- Autosave project state to IndexedDB/local storage with recovery prompt. Never store huge media blobs in localStorage.

### Timeline
- Multiple video and audio tracks with add, rename, reorder, mute/lock, and delete track.
- Real clip objects with source in/out, timeline start, duration, playback rate, volume, and track association.
- Drag/drop media to tracks; move clips; snap; zoom; horizontal scroll; playhead; time ruler; selection and multi-selection.
- Trim left/right handles, split at playhead, ripple delete, normal delete, duplicate, copy/paste, undo/redo.
- No fake clip positioning: clip geometry must reflect actual time/duration and zoom scale.
- Prevent invalid overlaps where the chosen editing model does not support them; otherwise define deterministic compositing order.

### Preview and playback
- Play/pause, seek, current time, duration, frame stepping where feasible, and synchronized multi-track playback.
- Correctly composite visible video/image tracks and mix audio tracks; handle clip boundaries, trims, offsets, volume, mute, and fades.
- Show loading, decode errors, unsupported codecs, and recovery messages.

### Editing features
- Titles/text overlays with editable font, size, color, alignment, position, duration, and background options.
- Transitions (at minimum crossfade/dissolve) with adjustable duration.
- Basic effects: brightness, contrast, saturation, crop/scale/position, opacity, and simple blur if feasible.
- Audio controls: per-clip volume, fade in/out, mute, waveform display if feasible.
- Aspect ratios: 16:9, 9:16, 1:1, and custom; preview canvas should reflect export dimensions.
- Basic color correction and project settings.
- Keyboard shortcuts with an in-app shortcut reference.

### Export — genuine MP4 or clearly supported format
- Implement a real render pipeline using suitable browser-native APIs (WebCodecs where available) and/or a pinned open-source browser FFmpeg/WASM fallback. Do not merely show an alert or download project JSON while calling it video export.
- Export at selectable resolution, frame rate, and quality/bitrate where supported.
- Include timeline video, images, titles, transitions/effects, and mixed audio in the rendered result.
- Show progress, estimated state (do not invent ETA), cancel, and actionable errors.
- If MP4/H.264 encoding is unavailable in a browser, offer a real supported alternative such as WebM and explain compatibility. Never claim MP4 when output is WebM.
- Handle memory limits, large files, worker loading, cross-origin isolation requirements, and browser codec support. Do not freeze the UI during export.
- Test the produced file by checking its container/codec and playing it back in-browser.

## AI editing — meaningful and honest
- Add an AI assistant that accepts natural-language instructions and can create an edit plan from imported media metadata and the current timeline.
- Provide a local/free model option using WebGPU (for example, a compatible WebLLM model) only after feature detection and explicit model download consent. Model downloads can be large; display exact model name, approximate download size only when verified, device requirements, and storage impact.
- AI must have deterministic tool/function actions with schema validation. It may call only supported editor operations: import selection, arrange clips, trim, split, delete, duplicate, add title, adjust basic effects, set aspect ratio, add fades/transitions, and prepare export settings.
- Show a preview of proposed changes and require user approval before destructive operations or applying a full edit. Support undo.
- Never allow model output to execute arbitrary JavaScript, HTML, URLs, shell commands, or filesystem operations. Parse strict JSON against a schema; reject invalid actions.
- If WebGPU/model is unavailable, keep the editor fully usable and explain that AI is unavailable on this device. Do not silently route media or prompts to a paid/cloud API.
- Distinguish AI planning from actual rendering. Do not claim generative video creation unless an actual local model and pipeline are implemented and tested. Prefer AI-assisted editing of user's own footage as the achievable zero-cost goal.

## UI/UX quality
- Preserve VEXILON STUDIO identity and improve consistency, spacing, responsive behavior, and keyboard accessibility.
- Every visible button must work. Remove or disable unimplemented controls with an explicit “Coming later” label rather than fake functionality.
- Add empty states, tooltips, confirmation for destructive actions, progress/error states, and an accessible status area.
- Work on desktop first but remain usable on tablets; communicate mobile limitations honestly.

## Engineering quality
- Organize code into clear modules (media, project, timeline, playback, renderer/export, AI, UI) while keeping static hosting simple.
- Avoid global mutable state where possible. Use stable IDs and a single source of truth for project state.
- Clean up object URLs, event listeners, workers, media elements, and GPU resources.
- Validate user inputs and guard async operations against stale state.
- Add unit tests for timeline math, trim/split/ripple behavior, project serialization, AI action validation, and export settings. Add browser integration tests or a reproducible manual test plan.
- Add error handling and logs that do not expose private file contents.
- Update README with exact browser requirements, deployment instructions, library licenses, known limitations, and troubleshooting.

## Required delivery
Return:
1. Complete GitHub Pages-ready project files, not snippets.
2. A ZIP containing the full project.
3. A list of changed/new files.
4. A feature checklist marking each requested feature as implemented, partially implemented, or not implemented.
5. Test results from the acceptance tests; include browser/device used and known failures.
6. Exact GitHub upload/deployment steps and rollback instructions.
7. A clear statement of what is genuinely local/free and what requires a compatible browser/device or initial internet download.

## Definition of done
Do not call the project “final” unless all critical acceptance tests pass: import; preview; save/reopen/relink; multi-track arrangement; trim; split; undo/redo; synchronized playback; titles/effects; audio mixing; export; exported file playback; AI action preview/approval; graceful no-WebGPU fallback. If a requirement cannot be implemented reliably in a static browser app, explain why and provide the best honest alternative rather than faking it.
