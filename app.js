const API_ENDPOINT="/api/chat";const STORAGE_KEY="astronexx_v2_sessions";const state={workspace:"assistant",accuracyMode:"high",sessions:[],activeSessionId:null,chatAttachments:[],isGenerating:false,sidebarCollapsed:false,bg:{preset:"nebula",intensity:1,paused:window.matchMedia&&window.matchMedia("(prefers-reduced-motion: reduce)").matches,mouseX:window.innerWidth*0.5,mouseY:window.innerHeight*0.5,}};function showToast(message,type="info"){const container=document.getElementById("toast-container");const toast=document.createElement("div");const colors={info:"border-cyan-400/35 text-cyan-100 bg-slate-900/90",success:"border-emerald-400/40 text-emerald-100 bg-slate-900/90",error:"border-rose-400/45 text-rose-100 bg-slate-900/90",};toast.className=`pointer-events-auto glass-elevated px-3.5 py-2.5 rounded-xl border text-xs font-medium flex items-center gap-2 animate-fade-up shadow-xl ${colors[type]||colors.info}`;toast.textContent=message;container.appendChild(toast);setTimeout(()=>{toast.style.opacity="0";toast.style.transition="opacity 0.25s ease";setTimeout(()=>toast.remove(),260);},2800);}
function copyTextToClipboard(text,label="Copied to clipboard"){const ta=document.createElement("textarea");ta.value=text;ta.style.position="fixed";ta.style.opacity="0";document.body.appendChild(ta);ta.select();try{document.execCommand("copy");showToast(label,"success");}catch(e){showToast("Unable to copy text","error");}
document.body.removeChild(ta);}
function uid(){return Date.now().toString(36)+Math.random().toString(36).slice(2,7);}
function fileToBase64(file){return new Promise((resolve,reject)=>{const reader=new FileReader();reader.onload=()=>{const rawUrl=reader.result;const fallback=()=>resolve({dataUrl:rawUrl,base64:rawUrl.split(",")[1],mimeType:file.type||"image/png",name:file.name||"image.png",});if(!file.size||file.size<=700*1024||file.type==="image/gif"){fallback();return;}
const img=new Image();img.onload=()=>{try{const maxDim=1600;let w=img.width;let h=img.height;if(w>maxDim||h>maxDim){const scale=maxDim/Math.max(w,h);w=Math.round(w*scale);h=Math.round(h*scale);}
const canvas=document.createElement("canvas");canvas.width=w;canvas.height=h;const ctx=canvas.getContext("2d");ctx.drawImage(img,0,0,w,h);const compressedUrl=canvas.toDataURL("image/jpeg",0.84);resolve({dataUrl:compressedUrl,base64:compressedUrl.split(",")[1],mimeType:"image/jpeg",name:file.name||"image.jpg",});}catch{fallback();}};img.onerror=fallback;img.src=rawUrl;};reader.onerror=reject;reader.readAsDataURL(file);});}
const bgCanvas=document.getElementById("live-bg");const bgCtx=bgCanvas.getContext("2d");let bgWidth=0,bgHeight=0,bgNodes=[],bgStars=[],bgTime=0,resizeTimer=null;function initLiveBackground(){const resize=()=>{const dpr=Math.min(window.devicePixelRatio||1,2);bgWidth=window.innerWidth;bgHeight=window.innerHeight;bgCanvas.width=Math.floor(bgWidth*dpr);bgCanvas.height=Math.floor(bgHeight*dpr);bgCtx.setTransform(dpr,0,0,dpr,0,0);const isMobile=bgWidth<640;const nodeCount=isMobile
?Math.min(34,Math.max(20,Math.floor((bgWidth*bgHeight)/20000)))
:Math.min(72,Math.max(36,Math.floor((bgWidth*bgHeight)/22000)));const starCount=isMobile?65:130;bgNodes=Array.from({length:nodeCount},()=>({x:Math.random()*bgWidth,y:Math.random()*bgHeight,vx:(Math.random()-0.5)*0.42,vy:(Math.random()-0.5)*0.42,r:Math.random()*1.8+1.0,hue:Math.random()<0.45?190:Math.random()<0.78?235:272,}));bgStars=Array.from({length:starCount},()=>({x:Math.random()*bgWidth,y:Math.random()*bgHeight,z:Math.random()*1.6+0.3,phase:Math.random()*Math.PI*2,size:Math.random()*1.35+0.35,}));};const debouncedResize=()=>{clearTimeout(resizeTimer);resizeTimer=setTimeout(resize,120);};resize();window.addEventListener("resize",debouncedResize);window.addEventListener("orientationchange",debouncedResize);window.addEventListener("mousemove",(e)=>{state.bg.mouseX=e.clientX;state.bg.mouseY=e.clientY;},{passive:true});if(state.bg.paused){document.getElementById("bg-pause-btn").textContent="Paused";}
renderLiveBackground();}
function renderLiveBackground(){if(!state.bg.paused)bgTime+=0.008*state.bg.intensity;bgCtx.fillStyle="#04060d";bgCtx.fillRect(0,0,bgWidth,bgHeight);const preset=state.bg.preset;const g1x=bgWidth*(0.22+Math.sin(bgTime*0.7)*0.08);const g1y=bgHeight*(0.25+Math.cos(bgTime*0.5)*0.06);const g2x=bgWidth*(0.78+Math.cos(bgTime*0.6)*0.09);const g2y=bgHeight*(0.68+Math.sin(bgTime*0.8)*0.07);const drawGlow=(x,y,radius,color)=>{const grad=bgCtx.createRadialGradient(x,y,0,x,y,radius);grad.addColorStop(0,color);grad.addColorStop(1,"rgba(4,6,13,0)");bgCtx.fillStyle=grad;bgCtx.fillRect(0,0,bgWidth,bgHeight);};if(preset==="nebula"){drawGlow(g1x,g1y,Math.max(bgWidth,bgHeight)*0.48,"rgba(34, 211, 238, 0.11)");drawGlow(g2x,g2y,Math.max(bgWidth,bgHeight)*0.52,"rgba(168, 85, 247, 0.12)");drawGlow(state.bg.mouseX,state.bg.mouseY,340,"rgba(99, 102, 241, 0.11)");}else if(preset==="aurora"){drawGlow(bgWidth*0.5+Math.sin(bgTime)*200,bgHeight*0.2,Math.max(bgWidth,bgHeight)*0.6,"rgba(34, 211, 238, 0.16)");drawGlow(bgWidth*0.4-Math.cos(bgTime*0.8)*180,bgHeight*0.82,Math.max(bgWidth,bgHeight)*0.55,"rgba(168, 85, 247, 0.16)");drawGlow(state.bg.mouseX,state.bg.mouseY,300,"rgba(16, 185, 129, 0.08)");}else{bgCtx.strokeStyle="rgba(34, 211, 238, 0.055)";bgCtx.lineWidth=1;const step=64;const offX=(bgTime*18)%step;const offY=(bgTime*18)%step;for(let x=-step;x<bgWidth+step;x+=step){bgCtx.beginPath();bgCtx.moveTo(x+offX,0);bgCtx.lineTo(x+offX,bgHeight);bgCtx.stroke();}
for(let y=-step;y<bgHeight+step;y+=step){bgCtx.beginPath();bgCtx.moveTo(0,y+offY);bgCtx.lineTo(bgWidth,y+offY);bgCtx.stroke();}
drawGlow(state.bg.mouseX,state.bg.mouseY,320,"rgba(34, 211, 238, 0.12)");}
const px=(state.bg.mouseX-bgWidth/2)*0.015;const py=(state.bg.mouseY-bgHeight/2)*0.015;for(const s of bgStars){const twinkle=0.4+0.6*Math.sin(bgTime*3.5+s.phase);const sx=(s.x+px*s.z+bgWidth)%bgWidth;const sy=(s.y+py*s.z+bgHeight)%bgHeight;bgCtx.fillStyle=`rgba(226, 232, 240, ${0.18+twinkle*0.55})`;bgCtx.beginPath();bgCtx.arc(sx,sy,s.size,0,Math.PI*2);bgCtx.fill();}
const speed=state.bg.paused?0:state.bg.intensity;for(let i=0;i<bgNodes.length;i++){const n=bgNodes[i];n.x+=n.vx*speed;n.y+=n.vy*speed;if(n.x<0||n.x>bgWidth)n.vx*=-1;if(n.y<0||n.y>bgHeight)n.vy*=-1;const mdx=state.bg.mouseX-n.x;const mdy=state.bg.mouseY-n.y;const md=Math.hypot(mdx,mdy);if(md<180&&md>1){bgCtx.strokeStyle=`rgba(34, 211, 238, ${(1-md/180)*0.24})`;bgCtx.lineWidth=0.9;bgCtx.beginPath();bgCtx.moveTo(n.x,n.y);bgCtx.lineTo(state.bg.mouseX,state.bg.mouseY);bgCtx.stroke();}
for(let j=i+1;j<bgNodes.length;j++){const m=bgNodes[j];const d=Math.hypot(n.x-m.x,n.y-m.y);if(d<135){const alpha=(1-d/135)*0.16;bgCtx.strokeStyle=`hsla(${n.hue}, 82%, 68%, ${alpha})`;bgCtx.lineWidth=0.7;bgCtx.beginPath();bgCtx.moveTo(n.x,n.y);bgCtx.lineTo(m.x,m.y);bgCtx.stroke();}}
bgCtx.fillStyle=`hsla(${n.hue}, 90%, 72%, 0.75)`;bgCtx.beginPath();bgCtx.arc(n.x,n.y,n.r,0,Math.PI*2);bgCtx.fill();}
requestAnimationFrame(renderLiveBackground);}
function toggleBgPopover(e,force){if(e)e.stopPropagation();const pop=document.getElementById("bg-popover");const bd=document.getElementById("bg-backdrop");const show=typeof force==="boolean"?force:pop.classList.contains("hidden");pop.classList.toggle("hidden",!show);if(bd)bd.classList.toggle("hidden",!show);}
function setBgPreset(preset){state.bg.preset=preset;document.querySelectorAll(".bg-preset-btn").forEach((b)=>{const active=b.dataset.preset===preset;b.className=`bg-preset-btn min-h-[40px] sm:min-h-0 px-3 py-2 sm:py-1.5 rounded-lg border text-left transition ${
active?"bg-cyan-500/20 border-cyan-400/45 text-cyan-200":"bg-white/5 border-white/10 text-slate-300 hover:bg-white/10"
}`;});try{localStorage.setItem("astronexx_v2_bg_preset",preset);}catch{}}
function setBgIntensity(val){state.bg.intensity=Number(val)/100;document.getElementById("motion-val").textContent=`${val}%`;try{localStorage.setItem("astronexx_v2_bg_intensity",val);}catch{}}
function toggleBgPause(){state.bg.paused=!state.bg.paused;document.getElementById("bg-pause-btn").textContent=state.bg.paused?"Paused":"Running";}
function toggleSidebar(forceMobile){const sb=document.getElementById("sidebar");const bd=document.getElementById("sidebar-backdrop");const expandBtn=document.getElementById("expand-sidebar-btn");if(window.innerWidth<1024){const open=typeof forceMobile==="boolean"?forceMobile:sb.classList.contains("-translate-x-full");sb.classList.toggle("-translate-x-full",!open);bd.classList.toggle("hidden",!open);}else{state.sidebarCollapsed=!state.sidebarCollapsed;sb.classList.toggle("lg:hidden",state.sidebarCollapsed);expandBtn.classList.toggle("hidden",!state.sidebarCollapsed);expandBtn.classList.toggle("flex",state.sidebarCollapsed);}}
function setWorkspace(ws){state.workspace="assistant";const paneChat=document.getElementById("pane-assistant");const title=document.getElementById("workspace-title");paneChat.classList.remove("hidden","border-r","border-white/10","w-1/2");title.innerHTML=`<span class="sm:hidden">AstroNexx <span class="text-cyan-400">2.0</span></span><span class="hidden sm:inline">AI Assistant</span>`;document.querySelectorAll(".ws-btn").forEach((btn)=>{const active=btn.dataset.ws==="assistant";btn.classList.toggle("bg-gradient-to-r",active);btn.classList.toggle("from-cyan-500/20",active);btn.classList.toggle("to-indigo-500/15",active);btn.classList.toggle("border",active);btn.classList.toggle("border-cyan-400/30",active);btn.classList.toggle("text-white",active);btn.classList.toggle("text-slate-400",!active);});if(window.innerWidth<1024)toggleSidebar(false);}
function setAccuracyMode(mode){state.accuracyMode=mode;document.querySelectorAll(".acc-btn").forEach((btn)=>{const active=btn.dataset.mode===mode;btn.className=`acc-btn min-h-[34px] md:min-h-0 px-3 py-1 md:py-1.5 rounded-lg transition whitespace-nowrap shrink-0 ${
active?"bg-gradient-to-r from-cyan-500/25 to-indigo-500/25 text-cyan-200 border border-cyan-400/35 shadow-sm":"text-slate-400 hover:text-white border border-transparent"
}`;});try{localStorage.setItem("astronexx_v2_mode",mode);}catch{}}
function loadSessions(){try{const raw=localStorage.getItem(STORAGE_KEY);state.sessions=raw?JSON.parse(raw):[];}catch{state.sessions=[];}
if(!state.sessions.length){const s={id:uid(),title:"New Precision Session",messages:[],createdAt:Date.now()};state.sessions.push(s);state.activeSessionId=s.id;}else{state.activeSessionId=state.sessions[0].id;}
renderSessions();renderChat();}
function saveSessions(){try{localStorage.setItem(STORAGE_KEY,JSON.stringify(state.sessions.slice(0,30)));}catch{}}
function getActiveSession(){return state.sessions.find((s)=>s.id===state.activeSessionId)||state.sessions[0];}
function createNewSession(){const s={id:uid(),title:"New Precision Session",messages:[],createdAt:Date.now()};state.sessions.unshift(s);state.activeSessionId=s.id;saveSessions();renderSessions();renderChat();document.getElementById("chat-input").focus();showToast("Started new session");}
function deleteSession(id,e){e.stopPropagation();state.sessions=state.sessions.filter((s)=>s.id!==id);if(!state.sessions.length){createNewSession();return;}
if(state.activeSessionId===id)state.activeSessionId=state.sessions[0].id;saveSessions();renderSessions();renderChat();}
function renameSession(id,e){e.stopPropagation();const s=state.sessions.find((x)=>x.id===id);if(!s)return;const newTitle=window.prompt("Rename session:",s.title);if(newTitle&&newTitle.trim()){s.title=newTitle.trim().slice(0,48);saveSessions();renderSessions();}}
function renderSessions(){const list=document.getElementById("session-list");document.getElementById("session-count").textContent=state.sessions.length;list.innerHTML=state.sessions
.map((s)=>{const active=s.id===state.activeSessionId;return`
            <div onclick="switchSession('${s.id}')" class="group flex items-center justify-between gap-1 px-2.5 py-2 rounded-xl text-xs cursor-pointer transition ${
active?"bg-white/10 text-white border border-white/15":"text-slate-400 hover:bg-white/6 hover:text-slate-200 border border-transparent"
}">
              <span class="truncate flex-1">${escapeHtml(s.title)}</span>
              <div class="hidden group-hover:flex items-center gap-0.5 shrink-0">
                <button onclick="renameSession('${s.id}', event)" class="p-1 rounded hover:bg-white/15 text-slate-400 hover:text-cyan-300" title="Rename">✎</button>
                <button onclick="deleteSession('${s.id}', event)" class="p-1 rounded hover:bg-white/15 text-slate-400 hover:text-rose-400" title="Delete">✕</button>
              </div>
            </div>
          `;})
.join("");}
function switchSession(id){state.activeSessionId=id;renderSessions();renderChat();if(window.innerWidth<1024)toggleSidebar(false);}
function escapeHtml(str){return String(str).replace(/[&<>"']/g,(m)=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[m]));}
async function sendToCore(contents,mode="high"){let delay=900;for(let attempt=0;attempt<3;attempt++){let shouldRetry=false;try{const res=await fetch(API_ENDPOINT,{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({contents,mode}),});const data=await res.json().catch(()=>({}));if(!res.ok){if(attempt<2&&(res.status===429||res.status>=500)){shouldRetry=true;}else{throw new Error(data.error||`Request failed (${res.status}). Please retry.`);}}else{if(!data.text)throw new Error("Empty response from AstroNexx core.");return data.text;}}catch(err){if(attempt===2||(!shouldRetry&&err.name!=="TypeError"))throw err;shouldRetry=true;}
if(shouldRetry){await new Promise((r)=>setTimeout(r,delay));delay*=2;}}}
function applyTemplate(type){const templates={factcheck:"Please verify the following claim step-by-step, list what is confirmed vs. uncertain, and cite any assumptions:\n\n",table:"Extract all tables and structured fields from the attached image into clean Markdown tables with exact numbers.",code:"Perform a deep code review of the snippet below. Check for bugs, edge cases, security issues, and performance improvements:\n\n```\n\n```",handwritten:"Transcribe the attached handwritten notes verbatim. Mark any unclear words as [illegible] and preserve bullet structure."};setWorkspace("assistant");const input=document.getElementById("chat-input");input.value=templates[type]||"";autoResizeTextarea(input);input.focus();setAccuracyMode("high");}
function renderChat(){const inner=document.getElementById("chat-inner");const session=getActiveSession();if(!session||session.messages.length===0){inner.innerHTML=`
          <div class="hero-wrap flex flex-col items-center justify-center text-center py-6 sm:py-14 animate-fade-up">
            
            <div class="hero-emblem relative w-20 h-20 sm:w-24 sm:h-24 mb-4 sm:mb-6 flex items-center justify-center">
              <div class="absolute inset-0 rounded-full bg-cyan-500/20 blur-2xl animate-pulse-core"></div>
              <svg viewBox="0 0 100 100" class="w-full h-full animate-spin-slow relative z-10" fill="none">
                <defs>
                  <linearGradient id="heroGrad" x1="0" y1="0" x2="100" y2="100">
                    <stop offset="0%" stop-color="#22d3ee"/>
                    <stop offset="50%" stop-color="#6366f1"/>
                    <stop offset="100%" stop-color="#a855f7"/>
                  </linearGradient>
                </defs>
                <circle cx="50" cy="50" r="42" stroke="url(#heroGrad)" stroke-width="1.2" stroke-dasharray="6 5" opacity="0.7"/>
                <ellipse cx="50" cy="50" rx="44" ry="18" transform="rotate(-30 50 50)" stroke="url(#heroGrad)" stroke-width="1.5" opacity="0.9"/>
                <ellipse cx="50" cy="50" rx="44" ry="18" transform="rotate(30 50 50)" stroke="url(#heroGrad)" stroke-width="1.2" opacity="0.65"/>
              </svg>
              <svg viewBox="0 0 40 40" class="w-8 h-8 sm:w-10 sm:h-10 absolute z-20 animate-pulse-core" fill="none">
                <path d="M20 4L24.5 15.5L36 20L24.5 24.5L20 36L15.5 24.5L4 20L15.5 15.5L20 4Z" fill="url(#heroGrad)"/>
                <circle cx="20" cy="20" r="3" fill="#fff"/>
              </svg>
            </div>
            <h2 class="hero-title font-display text-2xl sm:text-3xl font-bold text-white tracking-tight mb-2 px-2">
              Welcome to <span class="bg-gradient-to-r from-cyan-300 via-indigo-300 to-violet-300 bg-clip-text text-transparent">AstroNexx 2.0</span>
            </h2>
            <div class="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/[0.05] border border-cyan-400/25 text-[11px] font-medium text-slate-200 mb-3 shadow-sm">
              <span class="w-1.5 h-1.5 rounded-full bg-cyan-400"></span>
              Developed by <span class="bg-gradient-to-r from-cyan-300 to-violet-300 bg-clip-text text-transparent font-semibold">Gautam</span>
            </div>
            <p class="hero-subtitle text-xs sm:text-sm text-slate-400 max-w-md mb-6 sm:mb-8 px-2">
              High-accuracy multimodal intelligence engineered with step-by-step verification and precision Vision analysis.
            </p>
            <div class="grid grid-cols-1 sm:grid-cols-2 gap-2.5 sm:gap-3 w-full max-w-2xl text-left">
              <button onclick="applyTemplate('factcheck')" class="glass-card rounded-2xl p-3.5 sm:p-4">
                <div class="text-[10px] sm:text-xs font-mono text-cyan-300 mb-1">01 • VERIFY</div>
                <div class="text-sm font-semibold text-white mb-0.5">Verify &amp; Fact-Check</div>
                <div class="text-xs text-slate-400">Audit claims, check math step-by-step, and flag uncertainty.</div>
              </button>
              <button onclick="applyTemplate('table')" class="glass-card rounded-2xl p-3.5 sm:p-4">
                <div class="text-[10px] sm:text-xs font-mono text-indigo-300 mb-1">02 • STRUCTURED</div>
                <div class="text-sm font-semibold text-white mb-0.5">Extract Table from Image</div>
                <div class="text-xs text-slate-400">Convert attached images into clean, accurate Markdown tables.</div>
              </button>
              <button onclick="applyTemplate('code')" class="glass-card rounded-2xl p-3.5 sm:p-4">
                <div class="text-[10px] sm:text-xs font-mono text-violet-300 mb-1">03 • ENGINEERING</div>
                <div class="text-sm font-semibold text-white mb-0.5">Deep Code Review</div>
                <div class="text-xs text-slate-400">Detect subtle bugs, security risks, and optimization paths.</div>
              </button>
              <button onclick="applyTemplate('handwritten')" class="glass-card rounded-2xl p-3.5 sm:p-4">
                <div class="text-[10px] sm:text-xs font-mono text-emerald-300 mb-1">04 • MULTIMODAL</div>
                <div class="text-sm font-semibold text-white mb-0.5">Transcribe Handwritten Notes</div>
                <div class="text-xs text-slate-400">Verbatim image-to-Markdown transcription with [illegible] flags.</div>
              </button>
            </div>
          </div>
        `;return;}
inner.innerHTML=session.messages
.map((m,idx)=>{if(m.role==="user"){const imgs=(m.images||[])
.map((img)=>`<img src="${img.dataUrl}" class="max-h-36 sm:max-h-44 rounded-xl border border-white/15 object-cover" />`)
.join("");return`
              <div class="flex justify-end animate-fade-up min-w-0">
                <div class="max-w-[92%] sm:max-w-[85%] lg:max-w-[78%] glass-elevated border-cyan-400/25 bg-gradient-to-br from-indigo-500/20 to-cyan-500/12 rounded-2xl rounded-tr-sm px-3.5 sm:px-4 py-2.5 sm:py-3 text-sm text-white min-w-0">
                  ${imgs?`<div class="flex flex-wrap gap-2 mb-2">${imgs}</div>`:""}
                  <div class="whitespace-pre-wrap break-words">${escapeHtml(m.text)}</div>
                </div>
              </div>
            `;}else{const html=marked.parse(m.text||"");return`
              <div class="flex gap-2 sm:gap-3 animate-fade-up min-w-0">
                <div class="w-7 h-7 sm:w-8 sm:h-8 rounded-xl bg-gradient-to-br from-cyan-400/20 to-violet-500/25 border border-cyan-400/30 flex items-center justify-center shrink-0 mt-0.5">
                  <svg viewBox="0 0 24 24" class="w-3.5 h-3.5 sm:w-4 sm:h-4" fill="none"><path d="M12 2L14.8 9.2L22 12L14.8 14.8L12 22L9.2 14.8L2 12L9.2 9.2L12 2Z" fill="#22d3ee"/></svg>
                </div>
                <div class="flex-1 min-w-0 glass rounded-2xl rounded-tl-sm px-3.5 sm:px-4 py-2.5 sm:py-3 overflow-hidden">
                  <div class="prose-astro">${html}</div>
                  <div class="flex flex-wrap items-center gap-2 mt-3 pt-2 border-t border-white/10 text-[11px] text-slate-400">
                    <button onclick="copyMessage(${idx})" class="min-h-[32px] px-1 hover:text-cyan-300 transition">Copy</button>
                    <span>•</span>
                    <button onclick="regenerateFrom(${idx})" class="min-h-[32px] px-1 hover:text-cyan-300 transition">Regenerate</button>
                  </div>
                </div>
              </div>
            `;}})
.join("");inner.querySelectorAll("table").forEach((table)=>{if(table.parentElement&&table.parentElement.classList.contains("table-scroll-wrap"))return;const wrap=document.createElement("div");wrap.className="table-scroll-wrap";table.parentNode.insertBefore(wrap,table);wrap.appendChild(table);});inner.querySelectorAll("pre").forEach((pre)=>{const btn=document.createElement("button");btn.className="absolute top-2 right-2 px-2 py-0.5 rounded-md bg-white/10 hover:bg-white/20 text-[10px] font-mono text-slate-300 transition";btn.textContent="Copy";btn.onclick=()=>copyTextToClipboard(pre.querySelector("code")?.innerText||pre.innerText,"Code copied");pre.appendChild(btn);});const scroll=document.getElementById("chat-scroll");scroll.scrollTop=scroll.scrollHeight;}
function copyMessage(idx){const msg=getActiveSession().messages[idx];if(msg)copyTextToClipboard(msg.text,"Message copied");}
async function regenerateFrom(idx){if(state.isGenerating)return;const session=getActiveSession();session.messages=session.messages.slice(0,idx);renderChat();await runAssistantTurn();}
async function handleChatFileSelect(e){for(const file of Array.from(e.target.files||[])){if(!file.type.startsWith("image/"))continue;const item=await fileToBase64(file);state.chatAttachments.push(item);}
e.target.value="";renderChatAttachments();}
function renderChatAttachments(){const box=document.getElementById("chat-attachments");if(!state.chatAttachments.length){box.classList.add("hidden");box.innerHTML="";return;}
box.classList.remove("hidden");box.innerHTML=state.chatAttachments
.map(
(a,i)=>`
          <div class="relative shrink-0 group glass rounded-xl p-1 flex items-center gap-2 pr-7">
            <img src="${a.dataUrl}" class="w-10 h-10 rounded-lg object-cover border border-white/10" />
            <span class="text-[11px] text-slate-300 max-w-[110px] truncate">${escapeHtml(a.name)}</span>
            <button onclick="state.chatAttachments.splice(${i},1);renderChatAttachments();" class="absolute right-1.5 top-1/2 -translate-y-1/2 w-5 h-5 flex items-center justify-center rounded-md text-slate-400 hover:text-rose-400 hover:bg-white/10 text-xs">✕</button>
          </div>
        `)
.join("");}
async function sendChatMessage(){if(state.isGenerating)return;const input=document.getElementById("chat-input");const text=input.value.trim();if(!text&&!state.chatAttachments.length)return;const session=getActiveSession();const images=[...state.chatAttachments];session.messages.push({role:"user",text:text||"Analyze this attached image.",images});if(session.messages.length===1&&text){session.title=text.slice(0,38)+(text.length>38?"…":"");}
input.value="";autoResizeTextarea(input);state.chatAttachments=[];renderChatAttachments();saveSessions();renderSessions();renderChat();await runAssistantTurn();}
async function runAssistantTurn(){state.isGenerating=true;const sendBtn=document.getElementById("chat-send-btn");sendBtn.disabled=true;const inner=document.getElementById("chat-inner");const thinkEl=document.createElement("div");thinkEl.id="thinking-indicator";thinkEl.className="flex gap-3 animate-fade-up";thinkEl.innerHTML=`
        <div class="w-8 h-8 rounded-xl bg-cyan-500/15 border border-cyan-400/30 flex items-center justify-center shrink-0">
          <div class="w-3.5 h-3.5 rounded-full border-2 border-cyan-400 border-t-transparent animate-spin"></div>
        </div>
        <div class="glass rounded-2xl px-4 py-3 text-xs font-mono shimmer-text">
          AstroNexx 2.0 is verifying &amp; computing precision response...
        </div>
      `;inner.appendChild(thinkEl);document.getElementById("chat-scroll").scrollTop=document.getElementById("chat-scroll").scrollHeight;try{const session=getActiveSession();const contents=session.messages.slice(-12).map((m)=>{const parts=[];if(m.text)parts.push({text:m.text});(m.images||[]).forEach((img)=>{parts.push({inlineData:{mimeType:img.mimeType,data:img.base64}});});return{role:m.role==="user"?"user":"model",parts};});const reply=await sendToCore(contents,state.accuracyMode);session.messages.push({role:"model",text:reply});saveSessions();}catch(err){showToast(err.message||"Error contacting AstroNexx core","error");getActiveSession().messages.push({role:"model",text:`> **Error:** ${err.message||"Request failed. Please retry."}`});}finally{thinkEl.remove();state.isGenerating=false;sendBtn.disabled=false;renderChat();}}
function exportChatMarkdown(){const session=getActiveSession();if(!session||!session.messages.length){showToast("Nothing to export yet","info");return;}
const md=session.messages
.map((m)=>`### ${m.role==="user"?"User":"AstroNexx 2.0"}\n\n${m.text}\n`)
.join("\n---\n\n");const blob=new Blob([md],{type:"text/markdown"});const a=document.createElement("a");a.href=URL.createObjectURL(blob);a.download=`astronexx-session-${Date.now()}.md`;a.click();showToast("Chat exported as Markdown","success");}
function autoResizeTextarea(el){el.style.height="auto";const maxH=window.innerHeight<=520?92:window.innerWidth<640?112:160;el.style.height=Math.min(el.scrollHeight,maxH)+"px";}
window.addEventListener("DOMContentLoaded",()=>{initLiveBackground();try{const savedPreset=localStorage.getItem("astronexx_v2_bg_preset")||"nebula";const savedIntensity=localStorage.getItem("astronexx_v2_bg_intensity")||"100";const savedMode=localStorage.getItem("astronexx_v2_mode")||"high";setBgPreset(savedPreset);document.getElementById("motion-slider").value=savedIntensity;setBgIntensity(savedIntensity);setAccuracyMode(savedMode);}catch{setBgPreset("nebula");setAccuracyMode("high");}
setWorkspace("assistant");loadSessions();const chatInput=document.getElementById("chat-input");chatInput.addEventListener("input",()=>autoResizeTextarea(chatInput));chatInput.addEventListener("keydown",(e)=>{if(e.key==="Enter"&&!e.shiftKey){e.preventDefault();sendChatMessage();}});const dropzone=document.getElementById("chat-dropzone");["dragenter","dragover"].forEach((ev)=>{dropzone.addEventListener(ev,(e)=>{e.preventDefault();dropzone.classList.add("ring-2","ring-cyan-400/50");});});["dragleave","drop"].forEach((ev)=>{dropzone.addEventListener(ev,(e)=>{e.preventDefault();dropzone.classList.remove("ring-2","ring-cyan-400/50");});});dropzone.addEventListener("drop",async(e)=>{const files=Array.from(e.dataTransfer?.files||[]);for(const file of files){if(!file.type.startsWith("image/"))continue;const item=await fileToBase64(file);state.chatAttachments.push(item);}
renderChatAttachments();});window.addEventListener("contextmenu",(e)=>{const tag=(e.target&&e.target.tagName)?e.target.tagName.toUpperCase():"";if(tag!=="TEXTAREA"&&tag!=="INPUT"){e.preventDefault();}});window.addEventListener("keydown",(e)=>{const key=(e.key||"").toLowerCase();const mod=e.ctrlKey||e.metaKey;const devCombo=e.key==="F12"
||(mod&&e.shiftKey&&(key==="i"||key==="j"||key==="c"))
||(e.metaKey&&e.altKey&&(key==="i"||key==="j"||key==="c"))
||(mod&&key==="u");if(devCombo){e.preventDefault();return;}
if(mod&&key==="k"){e.preventDefault();createNewSession();}else if(e.key==="Escape"){toggleBgPopover(null,false);if(window.innerWidth<1024)toggleSidebar(false);}});document.addEventListener("click",(e)=>{const pop=document.getElementById("bg-popover");const btn=document.getElementById("bg-settings-btn");if(!pop.classList.contains("hidden")&&!pop.contains(e.target)&&!btn.contains(e.target)){toggleBgPopover(null,false);}});window.addEventListener("paste",async(e)=>{const items=e.clipboardData?.items||[];for(const it of items){if(it.type.startsWith("image/")){const file=it.getAsFile();if(!file)continue;const imgData=await fileToBase64(file);state.chatAttachments.push(imgData);renderChatAttachments();showToast("Image pasted from clipboard","success");}}});});