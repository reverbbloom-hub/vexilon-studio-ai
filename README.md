# VEXILON STUDIO AI — Phase 2 merged build

This package upgrades the supplied Phase 1 repository while retaining its core workspace concepts and restoring key Phase 1 controls.

## Retained from the supplied repository
- VEXILON branding and dark editing workspace concept
- Local import of video, image and audio files
- Media type filters (Media, Audio, Video, Images)
- Video/image preview and selected-media workflow
- Video and audio timeline tracks, drag-and-drop placement, and add-track controls
- Project metadata JSON download
- AI Assistant prompt area (preparation only; no AI execution)

## Added in this Phase 2 build
- Timeline clip selection and trim in/out points
- Split selected video clip at the preview playhead
- Remove selected clips and clear timeline
- Browser-based MP4 export for video clips using FFmpeg WebAssembly
- Project edit-list JSON download

## Important export limitations
- Export currently renders video clips only, in their timeline insertion order. Audio tracks, image clips, transitions, titles, effects and multi-track compositing are not included in the MP4 yet.
- FFmpeg WebAssembly is loaded from public CDNs at export time, so an internet connection is required to load the engine. Processing is performed locally in the browser after loading.
- Large files may exceed available browser/device memory. MP4 export must be tested on the target browser/device before relying on it.
- The project JSON stores an edit list and media metadata, not the media files. Re-import source files after reopening a project.
- AI execution, undo/redo, transitions, effects, audio mixing, image-to-video rendering and full project restoration are not implemented yet.

## Publish with GitHub Pages
1. Keep a backup of your current repository.
2. Upload the four files in this package to the repository root, replacing the matching files.
3. In GitHub, open Settings → Pages and confirm `main` branch and `/ (root)`.
4. Wait for GitHub Pages to redeploy, then test media import, trimming, splitting and export with a short sample video.

No paid API or subscription is required by this build. CDN availability and GitHub Pages availability are subject to their providers.
