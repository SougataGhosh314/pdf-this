# PDF Merge Tool

A small, fast, and friendly web tool to combine JPEG/PNG images and PDF files into one merged PDF. It converts images to PDF pages, appends PDF pages in the selected order, and automatically reduces very large images for easier sharing.

## Highlights

- **Multiple files**: Upload any combination of images and PDFs.
- **Order control**: Reorder files in the browser before merging.
- **Smart image sizing**: Large images are resized and centered on a standard page so output pages remain consistent.
- **Zero-install client**: Simple static frontend served by the Node.js backend.

## Quick Start

1. Install dependencies:

```bash
cd e:\code\pdf-this
npm install
```

2. Start the app:

```bash
npm start
```

3. Open your browser at `http://localhost:3000`, add files, reorder if needed, and click **Create merged PDF**.

## Files of note

- [server.js](server.js) — Express server and merge logic
- [public/index.html](public/index.html) — Minimal frontend UI
- [public/script.js](public/script.js) — File list, reorder UI, upload flow

## Deployment & Maintenance

- This app is lightweight and easy to deploy anywhere Node.js is supported. For production, consider a process manager (PM2) or a container.
- To run in Docker, build a small image with Node.js and expose port 3000.

## Notes

- PDFs are appended with their original pages. Images are embedded on a standard A4-like page (595×842 points) and centered to avoid overly wide pages.
- Uploaded files are processed in memory. For very large production workloads, consider streaming or temporary disk storage.

## License

This project is provided as-is. Feel free to adapt it for your needs.
