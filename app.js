const $ = (id) => document.getElementById(id);
let photoData = [];
let dadAudioData = "";
let momAudioData = "";
let videoData = "";

function escapeHtml(value) {
  return String(value ?? "").replace(/[&<>"']/g, ch => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[ch]));
}
function readFile(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result);
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}
function selectedTheme() {
  return document.querySelector('input[name="theme"]:checked')?.value || "graduation";
}
function updatePreview() {
  const holder = $("photoPreview");
  holder.innerHTML = "";
  if (!photoData.length) holder.innerHTML = "<span>🎓</span><span>📸</span><span>✨</span>";
  else photoData.slice(0, 4).forEach(src => {
    const img = document.createElement("img"); img.src = src; img.alt = "Foto de egresados"; holder.appendChild(img);
  });
  $("pRecipient").textContent = $("recipient").value || "Mi egresada";
  $("pTitle").textContent = $("title").value || "¡Lo lograste!";
  $("pMessage").textContent = $("message").value;
  $("pOccasion").textContent = "UN LOGRO PARA TODA LA VIDA";
  $("pSurprise").textContent = $("surprise").value;
  $("pSurprise").hidden = true;
  $("photoCount").textContent = `${photoData.length} de 20 fotos seleccionadas`;
}

$("photos").addEventListener("change", async (event) => {
  const files = [...event.target.files].slice(0, 20);
  if (files.some(file => file.size > 5 * 1024 * 1024)) {
    alert("Para que el regalo no quede demasiado pesado, usá fotos de hasta 5 MB cada una.");
  }
  try {
    photoData = await Promise.all(files.map(readFile));
    updatePreview();
  } catch { alert("No se pudieron leer una o más fotos."); }
});

async function loadAudio(inputId, statusId, target) {
  const file = $(inputId).files[0];
  if (!file) { if (target === "dad") dadAudioData = ""; else momAudioData = ""; return; }
  if (!file.type.startsWith("audio/")) { alert("Elegí un archivo de audio, por ejemplo MP3."); $(inputId).value = ""; return; }
  if (file.size > 12 * 1024 * 1024) { alert("Elegí un audio de hasta 12 MB para que el regalo sea fácil de compartir."); $(inputId).value = ""; return; }
  const data = await readFile(file);
  if (target === "dad") dadAudioData = data; else momAudioData = data;
  $(statusId).textContent = `Audio listo: ${file.name}`;
}
$("dadAudio").addEventListener("change", () => loadAudio("dadAudio", "dadAudioStatus", "dad"));
$("momAudio").addEventListener("change", () => loadAudio("momAudio", "momAudioStatus", "mom"));
$("finalVideo").addEventListener("change", async () => {
  const file = $("finalVideo").files[0];
  if (!file) { videoData = ""; return; }
  if (!file.type.startsWith("video/")) { alert("Elegí un archivo de video MP4 o compatible."); $("finalVideo").value = ""; return; }
  if (file.size > 25 * 1024 * 1024) { alert("El video debe pesar hasta 25 MB. Si es más grande, comprimilo antes de subirlo."); $("finalVideo").value = ""; return; }
  try {
    videoData = await readFile(file);
    $("videoStatus").textContent = `Video listo: ${file.name} (${(file.size / 1024 / 1024).toFixed(1)} MB)`;
  } catch {
    videoData = "";
    $("videoStatus").textContent = "No se pudo cargar el video. Probá con un MP4 más liviano.";
    alert("No se pudo leer el video. Probá con un MP4 más liviano.");
  }
});

$("giftForm").addEventListener("input", updatePreview);
$("giftForm").addEventListener("change", updatePreview);
$("giftForm").addEventListener("submit", event => { event.preventDefault(); updatePreview(); });
$("openSurprise").addEventListener("click", () => { $("pSurprise").hidden = !$("pSurprise").hidden; });

function buildGiftPage() {
  const recipient = escapeHtml($("recipient").value || "Mi egresada");
  const title = escapeHtml($("title").value || "¡Lo lograste!");
  const message = escapeHtml($("message").value).replace(/\n/g, "<br>");
  const surprise = escapeHtml($("surprise").value).replace(/\n/g, "<br>");
  const signature = escapeHtml($("signature").value || "Con todo nuestro amor, mamá y papá");
  const photos = photoData.map((src, i) => `<button class="photo" type="button" data-photo="${i}" aria-label="Ver foto ${i+1}"><img src="${src}" alt="Recuerdo de egresados"></button>`).join("");
  const dadAudio = dadAudioData ? `<section class="voice-card"><div class="voice-icon">♥</div><div class="voice-copy"><b>Un mensaje de papá</b><small>Unas palabras desde el corazón</small></div><audio controls preload="metadata" src="${dadAudioData}"></audio></section>` : "";
  const momAudio = momAudioData ? `<section class="voice-card"><div class="voice-icon">♥</div><div class="voice-copy"><b>Un mensaje de mamá</b><small>Unas palabras desde el corazón</small></div><audio controls preload="metadata" src="${momAudioData}"></audio></section>` : "";
  const video = videoData ? `<section class="final-video"><p class="section-tag">Y ESTE ES NUESTRO RECUERDO FINAL</p><h2>Tu historia también está hecha de momentos inolvidables</h2><video controls playsinline preload="metadata" src="${videoData}"></video></section>` : "";
  return `<!doctype html><html lang="es"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="theme-color" content="#11152b"><title>${title}</title><link href="https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;700&family=Playfair+Display:ital,wght@0,500;0,600;1,500&display=swap" rel="stylesheet"><style>
  *{box-sizing:border-box}body{margin:0;min-height:100vh;background:radial-gradient(ellipse at top,#303c75,#101326 70%);color:#253052;font-family:'DM Sans',sans-serif;padding:18px}.intro{position:fixed;inset:0;z-index:10;background:radial-gradient(ellipse at center,#344783,#101326 75%);display:grid;place-items:center;text-align:center;padding:24px;color:#fff}.intro.hide{opacity:0;visibility:hidden;transition:opacity .9s,visibility .9s}.intro-inner{width:min(460px,100%)}.cap{font-size:92px;line-height:1.2;filter:drop-shadow(0 8px 20px #0005);animation:float 1.8s ease-in-out infinite;cursor:pointer;user-select:none}.intro h1{font:italic clamp(34px,8vw,52px) 'Playfair Display';margin:10px 0}.intro p{color:#d9e2ff;line-height:1.7}.tap-label{font-weight:700;letter-spacing:1px}.meter{height:10px;background:#ffffff2b;border-radius:20px;overflow:hidden;margin:20px auto 8px;max-width:300px}.meter span{display:block;height:100%;width:0;background:linear-gradient(90deg,#f5d27b,#fff1b8);border-radius:20px;transition:width .2s}.counter{font-size:12px;color:#d9e2ff}.tap-btn{border:1px solid #f4d98f;background:#f4d98f;color:#1c2548;border-radius:30px;padding:13px 25px;font-weight:700;margin-top:16px;cursor:pointer}.card{width:min(780px,100%);margin:24px auto;background:#fffaf0;border-radius:20px;padding:clamp(24px,6vw,54px);text-align:center;box-shadow:0 25px 90px #0007}.main-cap{font-size:52px}.tag,.section-tag{font-size:10px;letter-spacing:3px;color:#8b7137;font-weight:700}.title{font:600 clamp(32px,7vw,52px) 'Playfair Display';margin:12px 0;color:#27345f}.to{color:#667096}.message{font:italic 18px/1.9 'Playfair Display';margin:25px auto;max-width:600px;color:#4b567a}.photos{display:flex;flex-wrap:wrap;gap:12px;justify-content:center;margin:28px 0}.photo{border:0;padding:0;background:none;cursor:zoom-in}.photo img{width:clamp(115px,25vw,190px);height:clamp(135px,30vw,210px);object-fit:cover;border-radius:10px;box-shadow:0 8px 22px #25305222}.voices{display:grid;gap:13px;max-width:560px;margin:32px auto}.voice-card{display:flex;align-items:center;gap:13px;background:#edf0fa;padding:15px;border-radius:13px;text-align:left;flex-wrap:wrap}.voice-icon{width:42px;height:42px;border-radius:50%;display:grid;place-items:center;background:#dce3fa;color:#52659e;font-size:21px}.voice-copy{display:grid;gap:3px;flex:1;color:#34416c}.voice-copy small{font-size:11px;color:#7c86a7}.voice-card audio{width:100%;height:38px}.final-video{margin:38px auto 15px;max-width:620px}.final-video h2{font:italic 25px 'Playfair Display';color:#34416c}.final-video video{width:100%;max-height:440px;background:#111;border-radius:12px}.surprise-btn{border:0;background:#354779;color:white;padding:13px 22px;border-radius:8px;cursor:pointer}.surprise{display:none;margin:20px auto 0;padding:22px;background:#f0eddf;border-radius:12px;line-height:1.8;color:#79633c;font:italic 17px 'Playfair Display';max-width:520px}.surprise.show{display:block}.signature{font:italic 21px 'Playfair Display';color:#8b7137;margin-top:30px}.foot{margin-top:35px;font-size:9px;letter-spacing:2px;color:#9a8c68}.lightbox{display:none;position:fixed;inset:0;z-index:20;background:#080b18ed;place-items:center;padding:20px}.lightbox.show{display:grid}.lightbox img{max-width:95vw;max-height:85vh;border-radius:10px}.lightbox button{position:absolute;top:18px;right:24px;background:none;border:0;color:white;font-size:38px}@keyframes float{50%{transform:translateY(-10px) rotate(-3deg)}}@media(max-width:520px){body{padding:8px}.card{padding:27px 16px}.voice-card{gap:9px}}
  </style></head><body>
  <section class="intro" id="intro"><div class="intro-inner"><div class="cap" id="capTap" role="button" aria-label="Tocar el birrete">🎓</div><p class="tap-label">CARGÁ TODA LA ALEGRÍA DE ESTE MOMENTO</p><h1>¡Llegó tu gran día, ${recipient}!</h1><p>Este regalo está lleno de recuerdos y de todo el amor que te tenemos.</p><div class="meter"><span id="meterFill"></span></div><div class="counter" id="counter">Tocá el birrete 7 veces · 0/7</div><button class="tap-btn" id="tapButton">Cargar energía ✨</button></div></section>
  <main class="card"><div class="main-cap">🎓</div><p class="tag">UN LOGRO PARA TODA LA VIDA</p><h1 class="title">${title}</h1><p class="to">Para <b>${recipient}</b></p><p class="message">${message}</p><div class="photos">${photos}</div><div class="voices">${dadAudio}${momAudio}</div>${video}<button class="surprise-btn" id="reveal">💌 Leer un último mensaje</button><p class="surprise" id="surprise">${surprise}</p><p class="signature">${signature}</p><p class="foot">HECHO CON TODO EL AMOR · MAMÁ Y PAPÁ</p></main>
  <div class="lightbox" id="lightbox"><button id="closePhoto" aria-label="Cerrar">×</button><img id="largePhoto" alt="Foto ampliada"></div>
  <script>
  let taps=0;const total=7;const fill=document.getElementById('meterFill');const counter=document.getElementById('counter');function charge(){if(taps>=total)return;taps++;fill.style.width=(taps/total*100)+'%';counter.textContent='Cargando la sorpresa... '+taps+'/'+total;if(taps===total){counter.textContent='¡Sorpresa desbloqueada!';setTimeout(()=>document.getElementById('intro').classList.add('hide'),650)}}document.getElementById('capTap').addEventListener('click',charge);document.getElementById('tapButton').addEventListener('click',charge);
  document.getElementById('reveal').addEventListener('click',()=>document.getElementById('surprise').classList.toggle('show'));
  document.querySelectorAll('[data-photo]').forEach(b=>b.addEventListener('click',()=>{document.getElementById('largePhoto').src=b.querySelector('img').src;document.getElementById('lightbox').classList.add('show')}));document.getElementById('closePhoto').addEventListener('click',()=>document.getElementById('lightbox').classList.remove('show'));document.getElementById('lightbox').addEventListener('click',e=>{if(e.target.id==='lightbox')e.currentTarget.classList.remove('show')});
  </script></body></html>`;
}

$("downloadGift").addEventListener("click", () => {
  const blob = new Blob([buildGiftPage()], {type:"text/html;charset=utf-8"});
  const url = URL.createObjectURL(blob); const a = document.createElement("a");
  a.href = url; a.download = "regalo-egresada-dg-gift.html"; a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1500);
});
// Generador de QR: el enlace debe ser el del regalo ya publicado en Cloudflare.
let qrReady = false;
$("makeQr")?.addEventListener("click", () => {
  const publicUrl = $("publicUrl").value.trim();
  const output = $("qrOutput");
  output.innerHTML = "";
  qrReady = false;
  $("downloadQr").disabled = true;
  if (!/^https?:\/\//i.test(publicUrl)) {
    alert("Pegá primero el enlace público de tu regalo de Cloudflare.");
    return;
  }
  if (typeof QRCode === "undefined") {
    alert("No se pudo cargar el generador de QR. Revisá tu conexión a internet y volvé a intentarlo.");
    return;
  }
  new QRCode(output, { text: publicUrl, width: 240, height: 240, correctLevel: QRCode.CorrectLevel.H });
  qrReady = true;
  $("downloadQr").disabled = false;
});
$("downloadQr")?.addEventListener("click", () => {
  if (!qrReady) return;
  const output = $("qrOutput");
  const canvas = output.querySelector("canvas");
  const img = output.querySelector("img");
  const dataUrl = canvas ? canvas.toDataURL("image/png") : img?.src;
  if (!dataUrl) { alert("Primero generá el QR."); return; }
  const a = document.createElement("a");
  a.href = dataUrl;
  a.download = "QR-regalo-egresada.png";
  a.click();
});

updatePreview();
