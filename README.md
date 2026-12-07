# VEXILON STUDIO AI — Browser build

This build retains the original four-file GitHub Pages structure and adds media metadata, timeline clip selection, trim in/out, split, delete, additional tracks, project manifest save, local AI planning and an FFmpeg.wasm MP4 export path.

## Requirements and honest limitations
- Use a current Chrome/Edge browser. WebGPU is required for the local AI model. The initial AI model download is large and device-dependent. AI runs locally after download; there is no paid AI API.
- MP4 export loads FFmpeg.wasm from a public CDN and processes video clips in browser memory. Large projects may run out of RAM. The current exporter is intended for standard video clips with audio streams; mixed codecs, silent clips, images, audio-only timeline mixes and advanced multi-track compositing are not fully handled.
- The AI assistant can plan/apply the supported actions (add videos/media, split, trim, delete). It is not a fully autonomous generative video system.
- Project save currently stores a JSON manifest, not the source media files. Re-import media after reopening.
- Transitions, keyframes, effects, color grading, captions, full audio mixing, undo/redo and AI video generation are not implemented.

## Deploy
Back up the GitHub repository, then upload `index.html`, `styles.css`, `app.js`, and `README.md` to its root. GitHub Pages should remain on `main` / root. Test with short MP4 clips first.


## AI assistant troubleshooting

- Basic command mode works without a model for: `add all videos`, `add selected media`, `split selected clip`, `delete selected clip`, and `trim selected clip from 2 to 8`. Select the relevant media/clip first.
- Full natural-language local AI uses WebLLM and requires a recent Chrome/Edge browser with WebGPU support, a compatible GPU/driver, internet for the initial model download, and enough available memory/storage. The model is downloaded into browser storage; the first load can take a while.
- If WebGPU is unavailable, the AI panel reports the reason and leaves basic command mode available.
- The MP4 export in this build exports video-only (no audio mix) to avoid failing on source clips without audio.
- Serve the folder from GitHub Pages or a local HTTP server; do not open `index.html` as a `file://` URL.
