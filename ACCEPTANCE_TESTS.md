# VEXILON STUDIO acceptance tests

Run these against the delivered app in a current Chrome or Edge browser. Record pass/fail and browser version for every test.

1. Load the site from GitHub Pages over HTTPS. No fatal console errors.
2. Import at least two videos, one audio file, and one image. Unsupported files are rejected with a clear message.
3. Select each asset and confirm correct preview/metadata. Switching assets does not leak or break playback.
4. Add assets to multiple tracks; move clips; confirm timeline positions/durations correspond to time and zoom.
5. Trim both ends; split at playhead; move clips; duplicate; delete; ripple delete. Verify exact time values.
6. Undo and redo each supported edit and confirm state restoration.
7. Play through clip boundaries with synchronized video and audio. Confirm no unintended audio overlap or desync.
8. Add a title and basic effect; verify preview and exported render match.
9. Save project, reload page, recover project, relink original media, and confirm timeline is restored.
10. Export a short test project. Confirm progress/cancel/error behavior, actual output container/codec, audio presence, and successful playback.
11. Request an AI edit. Inspect proposed action list, reject it, then approve it. Confirm destructive actions require approval and can be undone.
12. Test with WebGPU unavailable/disabled. Editor remains usable; AI reports unavailable without crashing or calling a paid API.
13. Test large/unsupported media and low-memory errors. App fails gracefully without corrupting project state.
14. Test responsive layout, keyboard navigation, visible focus, and every visible button.
15. Confirm all media processing stays local unless user explicitly opts into a disclosed external service.
