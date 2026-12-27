# Samsher Residence — Interactive Architectural Presentation

A React + Three.js architectural concept viewer for Samsher Residence (G+2). It includes interactive exterior views, floor plans, interior concepts, and preliminary engineering reference information.

> **Important:** This is an architectural concept/presentation tool. Dimensions, quantities, structural information, and construction details must be checked and issued by qualified local professionals after site verification. Do not use this website as a substitute for signed construction drawings.

## Requirements

- Node.js 20.19+ or 22.12+ (Node.js 22 LTS recommended)
- npm 10+
- A modern browser with WebGL enabled for the 3D viewer

## Run locally

```bash
npm ci
npm run dev
```

Open the local URL printed by Vite (normally http://localhost:5173).

## Production build

```bash
npm ci
npm run build
npm run preview
```

The production site is generated in `dist/`.

## Publish with GitHub Pages

1. Create a GitHub repository (for example, `samsher-house-3d`).
2. Upload/push the **contents** of this project folder to the repository root. The `package.json` file must be at the repository root, not inside another nested folder.
3. Push the default branch named `main`.
4. In GitHub, open **Settings → Pages** and set **Build and deployment → Source** to **GitHub Actions**.
5. Open the **Actions** tab and wait for **Deploy static website to GitHub Pages** to finish successfully.
6. Open the Pages URL shown in the deployment summary.

The Vite configuration uses relative asset paths so the site can deploy under a GitHub Pages project URL without hard-coding the repository name.

## Export checks before sharing

- Use **PNG** and confirm the downloaded image opens.
- Use **PDF** and choose **Print / Save as PDF** in the opened presentation tab.
- Check the **3D & 2D View** mode and confirm the 2D panel is the actual Ground Floor plan.
- Test the site on desktop and mobile, and confirm WebGL is available.

## Available scripts

- `npm run dev` — local development server
- `npm run build` — optimized production build
- `npm run preview` — preview the production build locally
