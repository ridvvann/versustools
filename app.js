"use strict";
/* GeessiTools — by Ridvvann Abdi. Plain JS, no build step. */
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];

const TOOLS = [
  { id: "ai-image", icon: "✨", name: "AI Image Generator", cat: "AI", desc: "Turn a text prompt into an image with styles, sizes and seeds — free, no sign-up.", keywords: "ai generate image art prompt pollinations picture" },
  { id: "bg-remover", icon: "🪄", name: "Background Remover", cat: "Image", desc: "Remove solid backgrounds in your browser and download a transparent PNG.", keywords: "background remove transparent cutout png" },
  { id: "palette", icon: "🎨", name: "Color Palette Picker", cat: "Design", desc: "Generate harmonious palettes, lock colors, export CSS/JSON, or extract colors from a photo.", keywords: "color palette picker hex rgb harmony extract" },
  { id: "image-tools", icon: "🖼️", name: "Image Compressor & Converter", cat: "Image", desc: "Compress, resize and convert images between PNG, JPEG and WebP.", keywords: "compress resize convert jpg png webp shrink" },
  { id: "qr", icon: "🔳", name: "QR Code Generator", cat: "Utility", desc: "Create QR codes for links and text, with custom colors and sizes.", keywords: "qr code barcode link scan" },
  { id: "gradient", icon: "🌈", name: "Gradient Generator", cat: "Design", desc: "Design CSS gradients with presets, angles and multi-stop colors.", keywords: "gradient css background linear" },
  { id: "password", icon: "🔐", name: "Password Generator", cat: "Utility", desc: "Strong random passwords generated locally with a strength meter.", keywords: "password secure random generate" },
  { id: "text", icon: "✍️", name: "Text Tools", cat: "Text", desc: "Word counter, case converters, slug maker and duplicate-line remover.", keywords: "text word count case slug uppercase lowercase" },
  { id: "json", icon: "🧩", name: "JSON Formatter", cat: "Developer", desc: "Format, minify and validate JSON with clear error messages.", keywords: "json format validate minify pretty" },
  { id: "units", icon: "📐", name: "Unit Converter", cat: "Utility", desc: "Convert length, weight, temperature and data sizes instantly.", keywords: "unit convert length weight temperature data mb gb" },
  { id: "favicon", icon: "⭐", name: "Favicon Generator", cat: "Design", desc: "Make a favicon from a letter or emoji and download PNG sizes.", keywords: "favicon icon logo letter emoji" },
  { id: "bmi", icon: "❤️", name: "BMI Calculator", cat: "Health", desc: "Calculate your Body Mass Index and see which range it falls in.", keywords: "bmi body mass index health weight height" },
];
const CATEGORIES = ["All", ...new Set(TOOLS.map(t => t.cat)), "★ Favorites"];

let favorites = new Set(JSON.parse(localStorage.getItem("geessitools-favorites") || "[]"));
let activeCategory = "All";
let currentTool = null;

function saveFavorites() { localStorage.setItem("geessitools-favorites", JSON.stringify([...favorites])); }
function toast(msg) {
  const el = $("#toast"); el.textContent = msg; el.classList.add("show");
  clearTimeout(toast._t); toast._t = setTimeout(() => el.classList.remove("show"), 2600);
}
async function copyText(text, label = "Copied to clipboard") {
  try { await navigator.clipboard.writeText(text); toast("✅ " + label); }
  catch {
    const ta = document.createElement("textarea"); ta.value = text; document.body.appendChild(ta);
    ta.select(); document.execCommand("copy"); ta.remove(); toast("✅ " + label);
  }
}
function downloadBlob(blob, filename) {
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob); a.download = filename;
  document.body.appendChild(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 4000);
  toast("⬇ Download started: " + filename);
}
function loadImageFile(file) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error("Could not read that image file."));
    img.src = URL.createObjectURL(file);
  });
}
const fmtBytes = b => b < 1024 ? b + " B" : b < 1048576 ? (b / 1024).toFixed(1) + " KB" : (b / 1048576).toFixed(2) + " MB";

/* ---------- Dashboard ---------- */
function renderFilters() {
  $("#categoryFilters").innerHTML = CATEGORIES.map(c =>
    `<button class="chip ${c === activeCategory ? "active" : ""}" data-cat="${c}">${c}</button>`).join("");
  $$("#categoryFilters .chip").forEach(ch => ch.addEventListener("click", () => { activeCategory = ch.dataset.cat; renderFilters(); renderGrid(); }));
}
function renderGrid() {
  const q = $("#searchInput").value.trim().toLowerCase();
  const list = TOOLS.filter(t => {
    const inCat = activeCategory === "All" || (activeCategory === "★ Favorites" ? favorites.has(t.id) : t.cat === activeCategory);
    const inSearch = !q || (t.name + " " + t.desc + " " + t.keywords).toLowerCase().includes(q);
    return inCat && inSearch;
  });
  $("#toolGrid").innerHTML = list.map(t => `
    <div class="tool-card" role="button" tabindex="0" data-tool="${t.id}" aria-label="Open ${t.name}">
      <button class="fav-star ${favorites.has(t.id) ? "on" : ""}" data-fav="${t.id}" aria-label="Toggle favorite for ${t.name}">${favorites.has(t.id) ? "★" : "☆"}</button>
      <span class="tool-icon">${t.icon}</span><h3>${t.name}</h3><p>${t.desc}</p>
      <span class="tool-cat">${t.cat}</span>
    </div>`).join("");
  $("#noResults").hidden = list.length > 0;
  $$("#toolGrid .tool-card").forEach(card => {
    card.addEventListener("click", e => { if (!e.target.closest("[data-fav]")) openTool(card.dataset.tool); });
    card.addEventListener("keydown", e => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); openTool(card.dataset.tool); } });
  });
  $$("#toolGrid [data-fav]").forEach(btn => btn.addEventListener("click", () => toggleFavorite(btn.dataset.fav)));
}
function toggleFavorite(id) {
  favorites.has(id) ? favorites.delete(id) : favorites.add(id);
  saveFavorites(); renderGrid(); syncToolFavBtn();
  toast(favorites.has(id) ? "★ Added to favorites" : "☆ Removed from favorites");
}
function syncToolFavBtn() {
  if (!currentTool) return;
  const on = favorites.has(currentTool);
  $("#toolFavBtn").textContent = on ? "★ Favorited" : "☆ Favorite";
  $("#toolFavBtn").classList.toggle("on", on);
}
function openTool(id) {
  const tool = TOOLS.find(t => t.id === id); if (!tool) return;
  currentTool = id;
  $("#view-home").hidden = true; $("#view-tool").hidden = false;
  $("#toolTitle").textContent = tool.icon + " " + tool.name;
  $("#toolDesc").textContent = tool.desc;
  $$(".panel").forEach(p => p.hidden = p.dataset.panel !== id);
  syncToolFavBtn();
  location.hash = id;
  window.scrollTo({ top: 0, behavior: "smooth" });
}
function goHome(category) {
  currentTool = null;
  if (category) activeCategory = category;
  $("#view-tool").hidden = true; $("#view-home").hidden = false;
  history.replaceState(null, "", location.pathname);
  renderFilters(); renderGrid();
  window.scrollTo({ top: 0, behavior: "smooth" });
}
$("#searchInput").addEventListener("input", renderGrid);
$("#backBtn").addEventListener("click", () => goHome());
$("#brandBtn").addEventListener("click", () => goHome("All"));
$("#toolFavBtn").addEventListener("click", () => currentTool && toggleFavorite(currentTool));
$$("[data-nav]").forEach(b => b.addEventListener("click", () => goHome(b.dataset.nav === "favorites" ? "★ Favorites" : "All")));

/* ---------- 1. AI Image Generator ---------- */
const aiHistory = [];
let aiCurrentUrl = null;
$("#aiSeedRandom").addEventListener("click", () => { $("#aiSeed").value = Math.floor(Math.random() * 999999); });
$("#aiCopyPrompt").addEventListener("click", () => {
  const p = $("#aiPrompt").value.trim();
  p ? copyText(p, "Prompt copied") : toast("Type a prompt first");
});
$("#aiGenerate").addEventListener("click", () => {
  const prompt = $("#aiPrompt").value.trim();
  if (!prompt) { toast("✏️ Describe your image first"); $("#aiPrompt").focus(); return; }
  const [w, h] = $("#aiSize").value.split("x");
  const seed = $("#aiSeed").value === "" ? Math.floor(Math.random() * 999999) : Number($("#aiSeed").value);
  const full = prompt + $("#aiStyle").value;
  const url = `https://image.pollinations.ai/prompt/${encodeURIComponent(full)}?width=${w}&height=${h}&seed=${seed}&nologo=true`;
  const img = $("#aiResult"), spin = $("#aiSpinner"), ph = $("#aiPlaceholder"), btn = $("#aiGenerate");
  img.hidden = true; ph.hidden = true; spin.hidden = false;
  btn.disabled = true; btn.textContent = "⏳ Generating…";
  $("#aiDownload").disabled = true;
  const probe = new Image();
  probe.crossOrigin = "anonymous";
  probe.onload = () => {
    spin.hidden = true; img.src = url; img.hidden = false;
    aiCurrentUrl = url; $("#aiDownload").disabled = false;
    btn.disabled = false; btn.textContent = "✨ Generate image";
    aiHistory.unshift({ url, prompt });
    renderAiHistory();
    toast("✨ Image ready");
  };
  probe.onerror = () => {
    spin.hidden = true; ph.hidden = false;
    ph.textContent = "Generation failed — the free API may be busy. Try again in a moment.";
    btn.disabled = false; btn.textContent = "✨ Generate image";
    toast("⚠️ Generation failed, please retry");
  };
  probe.src = url;
});
function renderAiHistory() {
  $("#aiHistory").innerHTML = aiHistory.slice(0, 12).map((h, i) =>
    `<img src="${h.url}" alt="${h.prompt.replace(/"/g, "&quot;")}" title="${h.prompt.replace(/"/g, "&quot;")}" data-i="${i}">`).join("");
  $$("#aiHistory img").forEach(im => im.addEventListener("click", () => {
    const h = aiHistory[Number(im.dataset.i)];
    $("#aiResult").src = h.url; $("#aiResult").hidden = false; $("#aiPlaceholder").hidden = true;
    aiCurrentUrl = h.url; $("#aiDownload").disabled = false; $("#aiPrompt").value = h.prompt;
  }));
}
$("#aiDownload").addEventListener("click", async () => {
  if (!aiCurrentUrl) return;
  try {
    const res = await fetch(aiCurrentUrl);
    if (!res.ok) throw new Error("fetch failed");
    downloadBlob(await res.blob(), "geessitools-ai-image.jpg");
  } catch { window.open(aiCurrentUrl, "_blank"); toast("Opened image in a new tab — right-click to save"); }
});

/* ---------- 2. Background Remover (flood fill from edges) ---------- */
let bgImage = null, bgDone = false;
$("#bgTolerance").addEventListener("input", e => $("#bgToleranceVal").textContent = e.target.value);
$("#bgFeather").addEventListener("input", e => $("#bgFeatherVal").textContent = e.target.value);
$("#bgFile").addEventListener("change", async e => {
  const file = e.target.files[0]; if (!file) return;
  try {
    bgImage = await loadImageFile(file); bgDone = false;
    drawToCanvas($("#bgCanvas"), bgImage);
    $("#bgCanvas").hidden = false; $("#bgPlaceholder").hidden = true;
    $("#bgRemove").disabled = false; $("#bgDownload").disabled = true;
    toast("🖼️ Image loaded — hit Remove background");
  } catch (err) { toast("⚠️ " + err.message); }
});
function drawToCanvas(canvas, img, maxDim = 1600) {
  const scale = Math.min(1, maxDim / Math.max(img.naturalWidth, img.naturalHeight));
  canvas.width = Math.round(img.naturalWidth * scale);
  canvas.height = Math.round(img.naturalHeight * scale);
  canvas.getContext("2d").drawImage(img, 0, 0, canvas.width, canvas.height);
}
$("#bgRemove").addEventListener("click", () => {
  if (!bgImage) return;
  const canvas = $("#bgCanvas");
  drawToCanvas(canvas, bgImage);
  const ctx = canvas.getContext("2d");
  const { width: W, height: H } = canvas;
  const data = ctx.getImageData(0, 0, W, H);
  const px = data.data;
  const tol = Number($("#bgTolerance").value), feather = Math.max(1, Number($("#bgFeather").value));
  // Reference background color = average of the four corners
  const corners = [0, (W - 1) * 4, (H - 1) * W * 4, ((H - 1) * W + W - 1) * 4];
  const ref = [0, 1, 2].map(c => corners.reduce((s, i) => s + px[i + c], 0) / 4);
  const dist = i => Math.hypot(px[i] - ref[0], px[i + 1] - ref[1], px[i + 2] - ref[2]);
  // Flood fill from every border pixel through background-like pixels
  const visited = new Uint8Array(W * H);
  const stack = [];
  for (let x = 0; x < W; x++) { stack.push(x, (H - 1) * W + x); }
  for (let y = 0; y < H; y++) { stack.push(y * W, y * W + W - 1); }
  while (stack.length) {
    const p = stack.pop();
    if (visited[p]) continue;
    visited[p] = 1;
    const i = p * 4, d = dist(i);
    if (d > tol + feather) continue;               // foreground: stop spreading
    px[i + 3] = d <= tol ? 0 : Math.round(255 * (d - tol) / feather); // feathered edge
    const x = p % W, y = (p / W) | 0;
    if (x > 0) stack.push(p - 1);
    if (x < W - 1) stack.push(p + 1);
    if (y > 0) stack.push(p - W);
    if (y < H - 1) stack.push(p + W);
  }
  ctx.putImageData(data, 0, 0);
  bgDone = true; $("#bgDownload").disabled = false;
  toast("🪄 Background removed — download your transparent PNG");
});
$("#bgDownload").addEventListener("click", () => {
  if (!bgDone) return;
  $("#bgCanvas").toBlob(b => downloadBlob(b, "geessitools-transparent.png"), "image/png");
});

/* ---------- 3. Color Palette ---------- */
const hslToHex = (h, s, l) => {
  s /= 100; l /= 100;
  const k = n => (n + h / 30) % 12;
  const a = s * Math.min(l, 1 - l);
  const f = n => l - a * Math.max(-1, Math.min(k(n) - 3, Math.min(9 - k(n), 1)));
  return "#" + [f(0), f(8), f(4)].map(v => Math.round(v * 255).toString(16).padStart(2, "0")).join("").toUpperCase();
};
const hexToRgb = hex => [1, 3, 5].map(i => parseInt(hex.slice(i, i + 2), 16));
const luminance = hex => { const [r, g, b] = hexToRgb(hex); return (0.299 * r + 0.587 * g + 0.114 * b) / 255; };
let palette = [], paletteLocks = [false, false, false, false, false];
function generatePalette() {
  const baseHue = Math.floor(Math.random() * 360);
  const schemes = [
    [0, 30, 60, 180, 210],        // split-complementary-ish
    [0, 40, 80, 160, 200],        // analogous + accent
    [0, 72, 144, 216, 288],       // pentadic
    [0, 0, 0, 0, 0],              // monochromatic
    [0, 120, 180, 240, 300],      // triadic+
  ];
  const scheme = schemes[Math.floor(Math.random() * schemes.length)];
  const mono = scheme.every(v => v === 0);
  palette = scheme.map((offset, i) => {
    if (paletteLocks[i] && palette[i]) return palette[i];
    const h = (baseHue + offset + Math.floor(Math.random() * 24 - 12) + 360) % 360;
    const s = mono ? 45 + Math.random() * 40 : 55 + Math.random() * 35;
    const l = mono ? 18 + i * 16 + Math.random() * 6 : 32 + Math.random() * 38;
    return hslToHex(h, s, l);
  });
  renderPalette();
}
function swatchHTML(hex, i, lockable) {
  const [r, g, b] = hexToRgb(hex);
  const fg = luminance(hex) > 0.6 ? "#141a30" : "#ffffff";
  return `<div class="swatch" data-hex="${hex}" style="background:${hex};color:${fg}" title="Click to copy ${hex}">
    ${lockable ? `<button class="lock-btn" data-lock="${i}" aria-label="Lock color ${hex}">${paletteLocks[i] ? "🔒" : "🔓"}</button>` : ""}
    <span class="hex">${hex}</span><span class="rgb">rgb(${r}, ${g}, ${b})</span></div>`;
}
function renderPalette() {
  $("#paletteRow").innerHTML = palette.map((hex, i) => swatchHTML(hex, i, true)).join("");
  $$("#paletteRow .swatch").forEach(sw => sw.addEventListener("click", e => {
    if (e.target.closest("[data-lock]")) return;
    copyText(sw.dataset.hex, sw.dataset.hex + " copied");
  }));
  $$("#paletteRow [data-lock]").forEach(btn => btn.addEventListener("click", () => {
    const i = Number(btn.dataset.lock);
    paletteLocks[i] = !paletteLocks[i]; renderPalette();
  }));
}
$("#paletteGenerate").addEventListener("click", generatePalette);
document.addEventListener("keydown", e => {
  if (currentTool === "palette" && e.code === "Space" && !/INPUT|TEXTAREA|SELECT/.test(document.activeElement.tagName)) {
    e.preventDefault(); generatePalette();
  }
});
$$("[data-copy-palette]").forEach(btn => btn.addEventListener("click", () => {
  const kind = btn.dataset.copyPalette;
  const text =
    kind === "hex" ? palette.join(", ") :
    kind === "rgb" ? palette.map(h => { const [r, g, b] = hexToRgb(h); return `rgb(${r}, ${g}, ${b})`; }).join(", ") :
    kind === "css" ? ":root {\n" + palette.map((h, i) => `  --color-${i + 1}: ${h};`).join("\n") + "\n}" :
    JSON.stringify(palette, null, 2);
  copyText(text, "Palette copied as " + kind.toUpperCase());
}));
$("#paletteFile").addEventListener("change", async e => {
  const file = e.target.files[0]; if (!file) return;
  try {
    const img = await loadImageFile(file);
    const canvas = document.createElement("canvas");
    const S = 120; canvas.width = S; canvas.height = S;
    const ctx = canvas.getContext("2d");
    ctx.drawImage(img, 0, 0, S, S);
    const px = ctx.getImageData(0, 0, S, S).data;
    const buckets = new Map();
    for (let i = 0; i < px.length; i += 16) {
      if (px[i + 3] < 200) continue;
      const key = [px[i], px[i + 1], px[i + 2]].map(v => Math.round(v / 32) * 32).join(",");
      const cur = buckets.get(key) || { n: 0, r: 0, g: 0, b: 0 };
      cur.n++; cur.r += px[i]; cur.g += px[i + 1]; cur.b += px[i + 2];
      buckets.set(key, cur);
    }
    const top = [...buckets.values()].sort((a, b) => b.n - a.n).slice(0, 6)
      .map(c => "#" + [c.r, c.g, c.b].map(v => Math.round(v / c.n).toString(16).padStart(2, "0")).join("").toUpperCase());
    $("#extractedRow").innerHTML = top.map(hex => swatchHTML(hex, 0, false)).join("");
    $$("#extractedRow .swatch").forEach(sw => sw.addEventListener("click", () => copyText(sw.dataset.hex, sw.dataset.hex + " copied")));
    toast("🎨 Extracted " + top.length + " dominant colors");
  } catch (err) { toast("⚠️ " + err.message); }
});
generatePalette();

/* ---------- 4. Image Compressor / Converter / Resizer ---------- */
let imgSource = null, imgFileSize = 0, imgBlob = null, imgExt = "jpg";
$("#imgQuality").addEventListener("input", e => $("#imgQualityVal").textContent = e.target.value + "%");
$("#imgFile").addEventListener("change", async e => {
  const file = e.target.files[0]; if (!file) return;
  try {
    imgSource = await loadImageFile(file); imgFileSize = file.size;
    $("#imgWidth").value = imgSource.naturalWidth;
    $("#imgHeight").value = imgSource.naturalHeight;
    $("#imgOriginalInfo").textContent = `Original: ${imgSource.naturalWidth}×${imgSource.naturalHeight}px · ${fmtBytes(file.size)} · ${file.type || "image"}`;
    $("#imgProcess").disabled = false;
    toast("🖼️ Image loaded");
  } catch (err) { toast("⚠️ " + err.message); }
});
function syncRatio(changed) {
  if (!imgSource || !$("#imgKeepRatio").checked) return;
  const ratio = imgSource.naturalWidth / imgSource.naturalHeight;
  if (changed === "w") $("#imgHeight").value = Math.max(1, Math.round(Number($("#imgWidth").value) / ratio));
  else $("#imgWidth").value = Math.max(1, Math.round(Number($("#imgHeight").value) * ratio));
}
$("#imgWidth").addEventListener("input", () => syncRatio("w"));
$("#imgHeight").addEventListener("input", () => syncRatio("h"));
$("#imgProcess").addEventListener("click", () => {
  if (!imgSource) return;
  const w = Math.max(1, Number($("#imgWidth").value) || imgSource.naturalWidth);
  const h = Math.max(1, Number($("#imgHeight").value) || imgSource.naturalHeight);
  const format = $("#imgFormat").value;
  const canvas = document.createElement("canvas");
  canvas.width = w; canvas.height = h;
  const ctx = canvas.getContext("2d");
  if (format === "image/jpeg") { ctx.fillStyle = "#ffffff"; ctx.fillRect(0, 0, w, h); }
  ctx.drawImage(imgSource, 0, 0, w, h);
  canvas.toBlob(blob => {
    if (!blob) { toast("⚠️ Your browser could not encode that format"); return; }
    imgBlob = blob;
    imgExt = format === "image/png" ? "png" : format === "image/webp" ? "webp" : "jpg";
    const result = $("#imgResult");
    result.src = URL.createObjectURL(blob); result.hidden = false;
    $("#imgPlaceholder").hidden = true;
    const pct = imgFileSize ? Math.round((1 - blob.size / imgFileSize) * 100) : 0;
    $("#imgResultInfo").textContent =
      `Result: ${w}×${h}px · ${fmtBytes(blob.size)} (was ${fmtBytes(imgFileSize)}${pct > 0 ? `, ${pct}% smaller` : ""})`;
    $("#imgDownload").disabled = false;
    toast("✅ Image processed");
  }, format, Number($("#imgQuality").value) / 100);
});
$("#imgDownload").addEventListener("click", () => imgBlob && downloadBlob(imgBlob, "geessitools-image." + imgExt));

/* ---------- 5. QR Code Generator ---------- */
let qrUrl = null;
$("#qrGenerate").addEventListener("click", () => {
  const text = $("#qrText").value.trim();
  if (!text) { toast("✏️ Enter text or a URL first"); return; }
  const size = $("#qrSize").value;
  const color = $("#qrColor").value.slice(1), bg = $("#qrBg").value.slice(1);
  qrUrl = `https://api.qrserver.com/v1/create-qr-code/?size=${size}x${size}&margin=12&color=${color}&bgcolor=${bg}&data=${encodeURIComponent(text)}`;
  const img = $("#qrResult");
  img.onload = () => { img.hidden = false; $("#qrPlaceholder").hidden = true; $("#qrDownload").disabled = false; toast("🔳 QR code ready"); };
  img.onerror = () => toast("⚠️ QR generation failed — check your connection");
  img.src = qrUrl;
});
$("#qrDownload").addEventListener("click", async () => {
  if (!qrUrl) return;
  try {
    const res = await fetch(qrUrl);
    if (!res.ok) throw new Error("fetch failed");
    downloadBlob(await res.blob(), "geessitools-qr.png");
  } catch { window.open(qrUrl, "_blank"); toast("Opened QR in a new tab — right-click to save"); }
});

/* ---------- 6. Gradient Generator ---------- */
let gradientColors = ["#6c5cff", "#00d4ff"];
const GRADIENT_PRESETS = [
  ["#6c5cff", "#00d4ff"], ["#ff5cc8", "#ffb020"], ["#11998e", "#38ef7d"],
  ["#fc4a1a", "#f7b733"], ["#232526", "#414345"], ["#8e2de2", "#ff6a00"],
  ["#00c9ff", "#92fe9d"], ["#ee0979", "#ff6a00"],
];
function renderGradient() {
  $("#gradientColors").innerHTML = gradientColors.map((c, i) => `
    <div class="grad-color-row">
      <div><label for="gradColor${i}">Color ${i + 1}</label><input id="gradColor${i}" type="color" value="${c}" data-grad="${i}"></div>
      ${gradientColors.length > 2 ? `<button class="btn ghost" data-grad-remove="${i}" aria-label="Remove color ${i + 1}">✕</button>` : ""}
    </div>`).join("");
  $$("[data-grad]").forEach(inp => inp.addEventListener("input", () => { gradientColors[Number(inp.dataset.grad)] = inp.value; updateGradientPreview(); }));
  $$("[data-grad-remove]").forEach(btn => btn.addEventListener("click", () => { gradientColors.splice(Number(btn.dataset.gradRemove), 1); renderGradient(); }));
  updateGradientPreview();
}
function updateGradientPreview() {
  const angle = $("#gradientAngle").value;
  $("#gradientAngleVal").textContent = angle + "°";
  const css = `linear-gradient(${angle}deg, ${gradientColors.join(", ")})`;
  $("#gradientPreview").style.background = css;
  $("#gradientCss").value = `background: ${css};`;
}
$("#gradientAngle").addEventListener("input", updateGradientPreview);
$("#gradientAdd").addEventListener("click", () => {
  if (gradientColors.length >= 6) { toast("Maximum 6 colors"); return; }
  gradientColors.push(hslToHex(Math.floor(Math.random() * 360), 80, 60)); renderGradient();
});
$("#gradientRandom").addEventListener("click", () => {
  gradientColors = gradientColors.map(() => hslToHex(Math.floor(Math.random() * 360), 75, 58));
  $("#gradientAngle").value = Math.floor(Math.random() * 360);
  renderGradient();
});
$("#gradientCopy").addEventListener("click", () => copyText($("#gradientCss").value, "Gradient CSS copied"));
$("#gradientPresets").innerHTML = GRADIENT_PRESETS.map((p, i) =>
  `<button class="preset" data-preset="${i}" style="background:linear-gradient(135deg,${p.join(",")})" aria-label="Gradient preset ${i + 1}"></button>`).join("");
$$("[data-preset]").forEach(btn => btn.addEventListener("click", () => {
  gradientColors = [...GRADIENT_PRESETS[Number(btn.dataset.preset)]]; renderGradient();
}));
renderGradient();

/* ---------- 7. Password Generator ---------- */
function generatePassword() {
  const sets = [];
  if ($("#pwLower").checked) sets.push("abcdefghijkmnopqrstuvwxyz");
  if ($("#pwUpper").checked) sets.push("ABCDEFGHJKLMNPQRSTUVWXYZ");
  if ($("#pwDigits").checked) sets.push("23456789");
  if ($("#pwSymbols").checked) sets.push("!@#$%^&*()-_=+[]{}<>?");
  if (!sets.length) { toast("Pick at least one character set"); return; }
  const length = Number($("#pwLength").value);
  const all = sets.join("");
  const rand = n => { const a = new Uint32Array(1); crypto.getRandomValues(a); return a[0] % n; };
  let pw = sets.map(s => s[rand(s.length)]);           // guarantee each chosen set appears
  while (pw.length < length) pw.push(all[rand(all.length)]);
  pw = pw.slice(0, length);
  for (let i = pw.length - 1; i > 0; i--) { const j = rand(i + 1); [pw[i], pw[j]] = [pw[j], pw[i]]; }
  $("#pwOutput").value = pw.join("");
  const poolSize = all.length;
  const entropy = Math.round(length * Math.log2(poolSize));
  const pct = Math.min(100, entropy / 1.28);
  const bar = $("#pwStrengthBar");
  bar.style.width = pct + "%";
  const [label, color] = entropy < 40 ? ["Weak", "var(--bad)"] : entropy < 65 ? ["Fair", "var(--warn)"] :
    entropy < 90 ? ["Strong", "#7ee787"] : ["Excellent", "var(--ok)"];
  bar.style.background = color;
  $("#pwStrengthText").textContent = `Strength: ${label} · ~${entropy} bits of entropy · ${length} characters`;
}
$("#pwLength").addEventListener("input", e => { $("#pwLengthVal").textContent = e.target.value; generatePassword(); });
["pwLower", "pwUpper", "pwDigits", "pwSymbols"].forEach(id => $("#" + id).addEventListener("change", generatePassword));
$("#pwGenerate").addEventListener("click", () => { generatePassword(); toast("🔐 New password generated"); });
$("#pwCopy").addEventListener("click", () => $("#pwOutput").value && copyText($("#pwOutput").value, "Password copied"));
generatePassword();

/* ---------- 8. Text Tools ---------- */
function updateTextStats() {
  const text = $("#textInput").value;
  const words = text.trim() ? text.trim().split(/\s+/).length : 0;
  const sentences = (text.match(/[^.!?]+[.!?]+/g) || []).length;
  const lines = text ? text.split("\n").length : 0;
  const reading = words ? Math.max(1, Math.round(words / 200 * 60)) : 0;
  $("#textStats").innerHTML = [
    [words, "Words"], [text.length, "Characters"], [text.replace(/\s/g, "").length, "No spaces"],
    [sentences, "Sentences"], [lines, "Lines"], [reading + "s", "Reading time"],
  ].map(([v, l]) => `<div class="stat"><b>${v}</b><span>${l}</span></div>`).join("");
}
$("#textInput").addEventListener("input", updateTextStats);
$$("[data-text-op]").forEach(btn => btn.addEventListener("click", () => {
  const op = btn.dataset.textOp;
  let text = $("#textInput").value;
  if (!text.trim()) { toast("✏️ Add some text first"); return; }
  if (op === "upper") text = text.toUpperCase();
  else if (op === "lower") text = text.toLowerCase();
  else if (op === "title") text = text.toLowerCase().replace(/\b\w/g, c => c.toUpperCase());
  else if (op === "sentence") text = text.toLowerCase().replace(/(^\s*\w|[.!?]\s*\w)/g, c => c.toUpperCase());
  else if (op === "slug") text = text.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "");
  else if (op === "dedupe") text = [...new Set(text.split("\n"))].join("\n");
  else if (op === "trim") text = text.split("\n").map(l => l.replace(/[ \t]+/g, " ").trim()).join("\n").trim();
  $("#textInput").value = text; updateTextStats();
  toast("✅ Done");
}));
$("#textCopy").addEventListener("click", () => {
  const text = $("#textInput").value;
  text ? copyText(text, "Text copied") : toast("Nothing to copy yet");
});
updateTextStats();

/* ---------- 9. JSON Formatter ---------- */
function parseJson() {
  const raw = $("#jsonInput").value.trim();
  const status = $("#jsonStatus");
  if (!raw) { status.textContent = "Paste some JSON first."; status.className = "status err"; return null; }
  try {
    const value = JSON.parse(raw);
    status.textContent = "✅ Valid JSON"; status.className = "status ok";
    return value;
  } catch (err) {
    let where = "";
    const posMatch = /position (\d+)/i.exec(err.message);
    if (posMatch) {
      const pos = Number(posMatch[1]);
      const before = raw.slice(0, pos);
      const line = before.split("\n").length;
      const col = pos - before.lastIndexOf("\n");
      where = ` (line ${line}, column ${col})`;
    }
    status.textContent = "❌ Invalid JSON" + where + ": " + err.message;
    status.className = "status err";
    return null;
  }
}
$("#jsonFormat").addEventListener("click", () => { const v = parseJson(); if (v !== null) { $("#jsonInput").value = JSON.stringify(v, null, 2); toast("🧩 JSON formatted"); } });
$("#jsonMinify").addEventListener("click", () => { const v = parseJson(); if (v !== null) { $("#jsonInput").value = JSON.stringify(v); toast("🧩 JSON minified"); } });
$("#jsonValidate").addEventListener("click", () => { if (parseJson() !== null) toast("✅ Valid JSON"); });
$("#jsonCopy").addEventListener("click", () => $("#jsonInput").value.trim() ? copyText($("#jsonInput").value, "JSON copied") : toast("Nothing to copy yet"));
$("#jsonSample").addEventListener("click", () => {
  $("#jsonInput").value = JSON.stringify({
    platform: "GeessiTools", owner: "Ridvvann Abdi", free: true,
    tools: ["AI Image Generator", "Background Remover", "Color Palette"],
    links: { portfolio: "https://portfolio.geessitech.xyz/" },
  }, null, 2);
  parseJson();
});

/* ---------- 10. Unit Converter ---------- */
const UNITS = {
  length: { base: "m", units: { mm: 0.001, cm: 0.01, m: 1, km: 1000, in: 0.0254, ft: 0.3048, yd: 0.9144, mi: 1609.344 } },
  weight: { base: "kg", units: { mg: 0.000001, g: 0.001, kg: 1, t: 1000, oz: 0.0283495, lb: 0.453592 } },
  data: { base: "B", units: { B: 1, KB: 1024, MB: 1024 ** 2, GB: 1024 ** 3, TB: 1024 ** 4, bit: 0.125 } },
  temperature: { units: { "°C": "c", "°F": "f", K: "k" } },
};
function fillUnits() {
  const cat = $("#unitCategory").value;
  const names = Object.keys(UNITS[cat].units);
  $("#unitFrom").innerHTML = names.map(n => `<option>${n}</option>`).join("");
  $("#unitTo").innerHTML = names.map(n => `<option>${n}</option>`).join("");
  $("#unitFrom").selectedIndex = Math.min(2, names.length - 1);
  $("#unitTo").selectedIndex = Math.min(3, names.length - 1);
  convertUnits();
}
function convertUnits() {
  const cat = $("#unitCategory").value;
  const value = Number($("#unitValue").value);
  const from = $("#unitFrom").value, to = $("#unitTo").value;
  if (isNaN(value)) { $("#unitResult").textContent = "Enter a number to convert."; return; }
  let result;
  if (cat === "temperature") {
    const celsius = from === "°C" ? value : from === "°F" ? (value - 32) * 5 / 9 : value - 273.15;
    result = to === "°C" ? celsius : to === "°F" ? celsius * 9 / 5 + 32 : celsius + 273.15;
  } else {
    result = value * UNITS[cat].units[from] / UNITS[cat].units[to];
  }
  const pretty = Math.abs(result) >= 0.0001 || result === 0
    ? Number(result.toPrecision(8)).toLocaleString(undefined, { maximumFractionDigits: 6 })
    : result.toExponential(4);
  $("#unitResult").textContent = `${value.toLocaleString()} ${from} = ${pretty} ${to}`;
}
$("#unitCategory").addEventListener("change", fillUnits);
["unitValue", "unitFrom", "unitTo"].forEach(id => $("#" + id).addEventListener("input", convertUnits));
$("#unitSwap").addEventListener("click", () => {
  const f = $("#unitFrom").value;
  $("#unitFrom").value = $("#unitTo").value; $("#unitTo").value = f;
  convertUnits();
});
fillUnits();

/* ---------- 11. Favicon Generator ---------- */
function drawFavicon(size) {
  const canvas = document.createElement("canvas");
  canvas.width = size; canvas.height = size;
  const ctx = canvas.getContext("2d");
  const shape = $("#favShape").value;
  ctx.fillStyle = $("#favBg").value;
  ctx.beginPath();
  if (shape === "circle") ctx.arc(size / 2, size / 2, size / 2, 0, Math.PI * 2);
  else if (shape === "rounded") ctx.roundRect(0, 0, size, size, size * 0.22);
  else ctx.rect(0, 0, size, size);
  ctx.fill();
  const text = ($("#favText").value || "G").slice(0, 2);
  ctx.fillStyle = $("#favFg").value;
  ctx.font = `800 ${size * (text.length > 1 ? 0.42 : 0.58)}px Arial, sans-serif`;
  ctx.textAlign = "center"; ctx.textBaseline = "middle";
  ctx.fillText(text, size / 2, size / 2 + size * 0.03);
  return canvas;
}
function refreshFavicon() {
  const preview = $("#favCanvas");
  preview.getContext("2d").clearRect(0, 0, 512, 512);
  preview.getContext("2d").drawImage(drawFavicon(512), 0, 0);
}
["favText", "favBg", "favFg", "favShape"].forEach(id => $("#" + id).addEventListener("input", refreshFavicon));
$("#favGenerate").addEventListener("click", () => { refreshFavicon(); toast("⭐ Favicon ready — download a size below"); });
$("#favDownload512").addEventListener("click", () => drawFavicon(512).toBlob(b => downloadBlob(b, "favicon-512.png"), "image/png"));
$("#favDownload32").addEventListener("click", () => drawFavicon(32).toBlob(b => downloadBlob(b, "favicon-32.png"), "image/png"));
refreshFavicon();

/* ---------- 12. BMI Calculator ---------- */
function calcBmi() {
  const h = Number($("#bmiHeight").value), w = Number($("#bmiWeight").value);
  if (!h || !w || h < 50 || w < 10) { $("#bmiResult").textContent = "Enter a valid height (cm) and weight (kg)."; return; }
  const bmi = w / ((h / 100) ** 2);
  const [label, emoji] = bmi < 18.5 ? ["Underweight", "🔵"] : bmi < 25 ? ["Healthy weight", "🟢"] :
    bmi < 30 ? ["Overweight", "🟠"] : ["Obese", "🔴"];
  const healthyMin = (18.5 * (h / 100) ** 2).toFixed(1), healthyMax = (24.9 * (h / 100) ** 2).toFixed(1);
  $("#bmiResult").innerHTML =
    `Your BMI is ${bmi.toFixed(1)} ${emoji}<br><span style="font-size:17px;font-weight:600">${label} · healthy range for your height: ${healthyMin}–${healthyMax} kg</span>`;
}
$("#bmiCalc").addEventListener("click", calcBmi);
["bmiHeight", "bmiWeight"].forEach(id => $("#" + id).addEventListener("keydown", e => { if (e.key === "Enter") calcBmi(); }));

/* ---------- Init ---------- */
renderFilters();
renderGrid();
const startTool = location.hash.replace("#", "");
if (TOOLS.some(t => t.id === startTool)) openTool(startTool);
