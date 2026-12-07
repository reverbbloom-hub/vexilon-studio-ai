# VEXILON STUDIO AI — Premiere-style workspace update

This package is an incremental browser-editor update based on the supplied VEXILON project files. It improves preview sizing and timeline usability and adds visible timeline controls.

## Included
- Responsive preview monitor with Preview Scale control (default 75%) and object-fit containment.
- Scrollable timeline lanes with duration-based clip width and adjustable timeline zoom.
- Add video/audio tracks, Split, Duplicate, Delete, Undo, Clear.
- Select media and Add to Timeline; drag media from Project Media onto matching tracks.
- In/Out trim fields and Apply Trim.
- Existing project JSON save, FFmpeg export implementation, and AI panel retained.

## Install
Replace the repository-root `index.html`, `styles.css`, `app.js`, and `README.md` with these four files, then commit to the `main` branch. Keep a backup of the previous files first. GitHub Pages may take a short time to publish; hard refresh with Ctrl+F5.

## Important limitations
This is not feature-equivalent to Adobe Premiere Pro. The update improves core timeline controls and layout, but does not yet implement multi-clip drag repositioning, keyframes, transitions, color grading, effects, captions, audio mixing, proxy media, or a fully functional natural-language AI editing model. Existing AI model loading still depends on WebGPU support and successful model download. MP4 export should be tested in the target browser with representative media before production use.
