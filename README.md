# Local AI Photo Organizer

A local-first **v1 source project** for a Mac mini M4 (16 GB), designed around 20,000–50,000 media files. React dashboard, NestJS HTTP API, Node 22 built-in SQLite, Ollama vision, ExifTool, FFmpeg and optional local Apple Vision OCR / face clustering. No cloud API, accounts or external geocoding. Dependency/model downloads need internet during setup.

## Setup (macOS Apple Silicon)

1. Install Homebrew from https://brew.sh and Xcode command line tools (`xcode-select --install`) if needed. Make a separate backup of your media first.
2. Extract the ZIP, open Terminal in the extracted `photo-organizer` directory, and run:

```bash
./scripts/setup-mac.sh
ollama pull qwen3-vl:4b
./scripts/start-mac.sh
```

If Ollama is not running, open another terminal and run `ollama serve` (or `brew services start ollama`). If the default model tag is unavailable, choose a compatible vision model from https://ollama.com/library and set `OLLAMA_MODEL` before launching. Face recognition uses dlib via a Python 3.11 virtual environment; native build may require command line tools and CMake. If that fails, core sorting remains available. To skip face installation use `ENABLE_FACES=0 ./scripts/setup-mac.sh`. Local OCR is compiled with Swift if available.

Open http://localhost:3000 in your browser. No external network listener is enabled. Keep only one running instance per catalog. Do not expose this app through a proxy or port forwarding. Anyone with access to your Mac account can access the SQLite database and thumbnails.

## First run

Use a **copy of 100–300 representative files** first. Enter absolute paths (Finder: Option-Command-C copies a selected folder path), e.g. `/Users/me/Pictures/Incoming` and `/Users/me/Pictures/Organized`. Source and destination must be separate, non-nested folders. The SQLite catalog and thumbnails are stored in `data/` by default; use `PHOTO_DATA=/absolute/path` to create a separate collection. Do not use the source or destination as the catalog location. Run Scan / resume. Review each proposed folder and thumbnails, rename or merge groups, select individual files to reassign, and approve only when happy. Copy approved first. The UI supports Move approved, but always keep an independent backup. Copy mode leaves originals in place and marks the item complete; to subsequently move those files, use Undo all to remove the verified copies, reapprove, and move. No automatic deletion of duplicates.

## Implementation details

- Recursively walks regular files, skips symlinks and hidden directories; file size and modification time are cached for incremental scans. Scan is sequential, with persistent results and pause between items. Interrupted scans can be resumed. Failed items are retried on rescan.
- Original EXIF capture date and GPS, coarse offline nearest-city matching (13 sample Indian cities, 30 km cutoff). Add your own JSON array `[ ["City", latitude, longitude], ... ]` and set `CITY_FILE` for additional coverage. Missing capture date stays unknown; no invented dates. Location is a proximity estimate, not an address.
- Ollama returns a controlled category, proposed event, description and heuristic confidence (not calibrated). Static categories include screenshots, quotes, memes, documents, food, selfies, pets. Wedding/travel/family proposals combine date, city and visual event name. Festival proposals combine visual event and year. Low confidence goes to Miscellaneous. Same-name groups merge automatically; multi-day events must be merged manually. Festival calendar validation and natural-language bulk instructions are not implemented.
- Optional Apple Vision OCR adds locally extracted text to the prompt. The vision model can still read visible text without it. The cached text may contain private information.
- SHA-256 exact duplicate detection; duplicates go to a review folder rather than being deleted. 64-bit difference hash supports on-demand similar-image search (distance <=8, up to 60 results); this is not a guarantee of duplicates.
- Optional local face clustering (`FACE_PYTHON` set by start script), using 128-dimensional embeddings and a conservative distance threshold. Faces are unnamed; browse clusters in the dashboard. It may split one person across clusters or group different people. No identity labeling, merging of face clusters or training. Clustering is sequential and scans known representatives; performance on very large collections is unbenchmarked.
- Learning is a persistent exact proposed-folder to approved-folder mapping when renaming with Remember mapping enabled, not model fine-tuning. Individual reassignments do not automatically become global rules.
- Photos and videos are catalogued. FFmpeg extracts the first video frame only; no audio or multi-frame scene analysis. HEIC uses macOS `sips` fallback. RAW and sidecar files are not handled. Recognized Live Photo content identifiers block move mode to reduce separation risk, but pairing is incomplete; use copy mode for Live Photos and manually preserve companions. No watched-folder automation in v1.
- Thumbnail pagination (60 items per page); face and similar views show first 60 results. Folder approval, selection approval, group rename/merge and individual reassignment. No drag-and-drop/native picker in this release.

## Safety and recovery

Originals are never changed during scanning. Copy uses exclusive creation (no overwrite) and compares SHA-256 on both sides. Move is copy → verify → journal verified state → recheck original → unlink original. Modification times are preserved approximately; embedded EXIF is unchanged. Files are revalidated before operations; symlink paths are rejected. Destination collision names receive deterministic suffixes. The app assumes no other process modifies folders while an operation runs; it is not hardened against adversarial filesystem races. Extended attributes, macOS resource forks and original creation times are not guaranteed preserved. Undo checks content and restores moved files only if the original name is free; it does not overwrite. Undo applies to **all** completed operations, newest first, and stops on a conflict. Empty directories are left intact.

The operation journal records planned, verified, done, and undone states. A power failure can leave a planned/verified row or a partial copy. Apply and Undo block if such rows exist. Recovery is intentionally manual: stop the application, back up the catalog and both folders, inspect the journal (SQLite table `operations`), compare hashes against the recorded `hash` using `shasum -a 256`, and restore from the independent backup if needed. Do not remove either copy until verified. No automated crash reconciliation is included; advanced users can resolve journal and file status in SQLite after verification. If interrupted during undo, manual reconciliation may also be necessary.

## Performance on 16 GB

Use a 4B vision model, one worker, 640px thumbnails, no parallel Ollama instances. Keep the Mac awake during scans (`caffeinate -i` in another terminal). Estimate actual throughput from the sample; e.g. at 5 seconds per file, 50,000 files take ~69 hours of inference alone (illustrative, not measured). Face extraction launches a Python process for each item and adds overhead. The SQLite catalog, thumbnails and face embeddings are sensitive; protect them with FileVault and backups. No model inference or media is sent to external services by the app.

## Development

```bash
npm install
npm run build
npm start
npm test
```

Node 22.13+ required. Environment variables: `PORT` (3000), `PHOTO_DATA` (data), `OLLAMA_MODEL`, `FACE_PYTHON`, `OCR_BIN`, `CITY_FILE`. After frontend edits rerun `npm run build`. The backend uses JS with explicit NestJS decorators (no TS compiler needed). API routes are in `server/main.js`, DB schema in `server/store.js`, processing in `server/engine.js`, filesystem safety in `server/safety.js`.

## Validation status

Node unit tests cover containment, sanitized folder names, exclusive copy, hash verification, symlink rejection and basic category naming. The supplied environment lacked cached NestJS/React npm packages and macOS/Ollama tools; full dependency install, frontend build, end-to-end server execution, actual photo accuracy and Apple Silicon performance were not verified. This is a source-code v1, not a production-certified or fully tested photo archiver. Start with disposable copies, not your only photo library.
