const $ = (id) => document.getElementById(id);
let photoData = [];
let musicData = "";

function escapeHtml(value) {
  return String(value ?? "").replace(/[&<>"']/g, ch => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[ch]));
}
function selectedTheme() {
  return document.querySelector('input[name="theme"]:checked')?.value || "romantic";
}
function updatePreview() {
  $("preview").className = `gift-preview theme-${selectedTheme()}`;
  $("pRecipient").textContent = $("recipient").value || "Alguien especial";
  $("pOccasion").textContent = $("occasion").value.toUpperCase();
  $("pTitle").textContent = $("title").value || "Un regalo para vos";
  $("pMessage").textContent = $("message").value;
  $("pSurprise").textContent = $("surprise").value;
  $("pSurprise").hidden = true;
  const holder = $("photoPreview"); holder.replaceChildren();
  if (!photoData.length) holder.innerHTML = "<span>🎓</span><span>🎓</span><span>🎓</span>";
  else photoData.slice(0, 4).forEach(src => { const img=document.createElement("img"); img.src=src; img.alt="Foto del regalo"; holder.appendChild(img); });
  const date=$("specialDate").value;
  $("pDate").textContent = date ? `Un día para recordar · ${new Date(`${date}T12:00:00`).toLocaleDateString("es-AR")}` : "Un detalle hecho especialmente para vos";
}
$("photos").addEventListener("change", async e => {
  const files=[...e.target.files].slice(0,8);
  photoData=await Promise.all(files.map(file=>new Promise((resolve,reject)=>{const r=new FileReader();r.onload=()=>resolve(r.result);r.onerror=reject;r.readAsDataURL(file);} )));
  updatePreview();
});
$("musicFile").addEventListener("change",()=>{
  const file=$("musicFile").files[0]; if(!file){musicData="";return;}
  if(!file.type.startsWith("audio/")){alert("Elegí un archivo de audio, por ejemplo MP3.");$("musicFile").value="";return;}
  const reader=new FileReader(); reader.onload=()=>{musicData=reader.result;$("musicStatus").textContent=`Canción lista: ${file.name}`;}; reader.readAsDataURL(file);
});
$("giftForm").addEventListener("input",updatePreview);
$("giftForm").addEventListener("change",updatePreview);
$("giftForm").addEventListener("submit",e=>{e.preventDefault();updatePreview();});
$("openSurprise").addEventListener("click",()=>{$("pSurprise").hidden=!$("pSurprise").hidden;});
function buildGiftPage(){
 const recipient=escapeHtml($("recipient").value||"Alguien especial"), occasion=escapeHtml($("occasion").value), title=escapeHtml($("title").value||"Un regalo para vos");
 const message=escapeHtml($("message").value).replace(/\n/g,"<br>"), surprise=escapeHtml($("surprise").value).replace(/\n/g,"<br>"), signature=escapeHtml($("signature").value||"Con mucho cariño");
 const date=$("specialDate").value, theme=selectedTheme(), photos=photoData.map(src=>`<img src="${src}" alt="Recuerdo">`).join(""), audio=musicData?`<audio id="song" controls loop src="${musicData}"></audio>`:"";
 const dateText=date?new Date(`${date}T12:00:00`).toLocaleDateString("es-AR"):"";
 return `<!doctype html><html lang="es"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="theme-color" content="#170d19"><title>${title}</title><style>
 *{box-sizing:border-box}body{margin:0;min-height:100vh;background:radial-gradient(circle at top,#49304b,#170d19 65%);color:#fff7f2;font-family:Arial,sans-serif;text-align:center;padding:24px}.card{max-width:760px;margin:30px auto;padding:32px 22px;border:1px solid #ffffff30;border-radius:26px;background:#ffffff10;box-shadow:0 20px 70px #0005}.cap{font-size:76px;animation:bob 2s infinite ease-in-out}.eyebrow{letter-spacing:3px;color:#e9b8ce;font-size:12px}.photos{display:grid;grid-template-columns:repeat(auto-fit,minmax(130px,1fr));gap:10px;margin:25px 0}.photos img{width:100%;height:180px;object-fit:cover;border-radius:14px}.message{line-height:1.8;white-space:normal}.btn{border:0;border-radius:30px;padding:14px 22px;background:#e7a9c4;color:#30172a;font-weight:bold;font-size:16px;margin:12px;cursor:pointer}.surprise{display:none;margin:20px;padding:20px;background:#ffffff12;border-radius:15px}.footer{margin-top:30px;color:#e9b8ce;font-size:11px;letter-spacing:2px}audio{width:min(100%,420px);margin:18px auto} @keyframes bob{50%{transform:translateY(-10px) rotate(-4deg)}}
 </style></head><body><main class="card"><div class="cap">🎓</div><p class="eyebrow">${occasion.toUpperCase()}</p><h1>${title}</h1><p>Para <b>${recipient}</b></p><div class="photos">${photos}</div>${audio}<p class="message">${message}</p>${dateText?`<p>📅 ${dateText}</p>`:""}<button class="btn" id="reveal">🎓 Abrir mensaje sorpresa</button><div class="surprise" id="surprise">${surprise}<p><b>${signature}</b></p></div><div class="footer">CREADO CON ♥ EN DG GIFT</div></main><script>document.getElementById('reveal').addEventListener('click',()=>{const s=document.getElementById('surprise');s.style.display=s.style.display==='block'?'none':'block';});</script></body></html>`;
}
$("downloadGift").addEventListener("click",()=>{const blob=new Blob([buildGiftPage()],{type:"text/html;charset=utf-8"});const url=URL.createObjectURL(blob);const a=document.createElement("a");a.href=url;a.download="regalo-egresados-dg-gift.html";a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);});
updatePreview();
