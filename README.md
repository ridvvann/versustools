# VersusTools

Every tool you need, versus every paywall.

A free multi-service tools platform — AI image generation, background removal, color palettes, image compression, QR codes and more, all in one dashboard. No sign-up, no paywalls.

Built by **Ridvvann Abdi**, Full-Stack Web Developer & Certified AI Engineer.
Portfolio: https://portfolio.geessitech.xyz/

## Tools

| Tool | What it does |
| --- | --- |
| ✨ AI Image Generator | Text-to-image via the free Pollinations API, with style presets, sizes, seeds, download and session history |
| 🪄 Background Remover | Removes solid/simple backgrounds in-browser (canvas flood-fill) and exports a transparent PNG |
| 🎨 Color Palette Picker | Harmonious palette generator (spacebar to regenerate, lock colors, copy HEX/RGB/CSS/JSON) plus palette extraction from an uploaded image |
| 🖼️ Image Compressor & Converter | Compress, resize and convert between PNG / JPEG / WebP with before/after sizes |
| 🔳 QR Code Generator | QR codes for text/URLs with custom size and colors, PNG download |
| 🌈 Gradient Generator | Multi-stop CSS gradients with presets, angle control and copyable CSS |
| 🔐 Password Generator | Cryptographically random passwords with a strength meter — generated locally, never stored |
| ✍️ Text Tools | Word/character/sentence counts, reading time, case converters, slug maker, duplicate-line remover |
| 🧩 JSON Formatter | Format, minify and validate JSON with line/column error reporting |
| 📐 Unit Converter | Length, weight, temperature and data size |
| ⭐ Favicon Generator | Letter/emoji favicons in rounded, circle or square shapes; 512px and 32px PNG downloads |
| ❤️ BMI Calculator | Body Mass Index with category and healthy weight range |

The dashboard supports live search, category filters and favorites (saved in `localStorage`).

## Tech

Plain HTML, CSS and JavaScript — **no build step, no dependencies**. Most tools run entirely client-side (Canvas API, Web Crypto), so user files never leave the device. Two free external APIs are used:

- [Pollinations](https://image.pollinations.ai) — AI image generation
- [QRServer](https://api.qrserver.com) — QR code rendering

## Run locally

Open `index.html` in a browser, or serve the folder:

```bash
npx serve .
```

## Deploy to Netlify

This repo is Netlify-ready (`netlify.toml` included):

1. Push this folder to GitHub.
2. In Netlify: **Add new site → Import an existing project** and pick the repo.
3. Build command: *(leave empty)* · Publish directory: `.`
4. Deploy. Every push to the main branch redeploys automatically.

## Limitations

- The background remover uses a flood-fill/chroma algorithm, so it works best on solid or simple backgrounds — it is not an AI segmentation model.
- AI image generation depends on the free Pollinations API and can be slow or briefly unavailable under load.
