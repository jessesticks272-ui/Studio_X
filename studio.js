import { auth } from "./firebase.js";
import { onAuthStateChanged } from "https://www.gstatic.com/firebasejs/12.2.1/firebase-auth.js";
import { ref, uploadBytes, getDownloadURL } from "./firebase-storage.js";
import { addBeat, getUserBeats, getUserProfile } from "./firestore.js";

const $ = (id) => document.getElementById(id);
const panels = { upload:$("uploadPanel"), ai:$("aiPanel"), catalog:$("catalogPanel") };
const quicks = document.querySelectorAll(".quick");

quicks.forEach(btn => btn.addEventListener("click", () => {
  const name = btn.dataset.panel;
  quicks.forEach(x => x.classList.toggle("active", x === btn));
  Object.entries(panels).forEach(([key,p]) => p.classList.toggle("hidden", key !== name));
  panels[name].scrollIntoView({behavior:"smooth",block:"start"});
}));
 

let currentUser = null;
onAuthStateChanged(auth, async user => {
  currentUser = null;
  $("saveBeat").disabled = true;
  if(!user){
    $("connection").textContent = "Not signed in";
    $("accountText").textContent = "Producer account required";
    $("uploadStatus").textContent = "Sign in with a producer account to publish a preview.";
    return;
  }

  if(!user.emailVerified){
    $("connection").textContent = "Email verification required";
    $("accountText").textContent = "Verify your email before publishing";
    $("uploadStatus").textContent = "Open the verification email sent during sign-up, verify your address, then sign in again.";
    return;
  }

  try{
    const profile = await getUserProfile(user.uid);
    if(profile?.role !== "producer"){
      $("connection").textContent = "Producer account required";
      $("accountText").textContent = "This workspace is for producers";
      $("uploadStatus").textContent = "Your account is not registered as a producer. Producer accounts can upload public previews.";
      return;
    }

    currentUser = user;
    $("userBadge").textContent = (user.displayName || user.email || "X").trim().charAt(0).toUpperCase();
    $("accountText").textContent = user.email || "Signed in";
    $("connection").textContent = "Firebase connected";
    $("saveBeat").disabled = false;
    await renderCatalog();
  }catch(error){
    console.error("Could not verify Studio access:", error);
    $("connection").textContent = "Profile unavailable";
    $("accountText").textContent = "Could not verify producer access";
    $("uploadStatus").textContent = "We could not verify your producer account. Refresh the page or sign in again.";
  }
});

let selectedFile = null;
renderCatalog();
function getAudioDuration(file){
  return new Promise((resolve,reject)=>{
    const url=URL.createObjectURL(file);
    const audio=new Audio();
    const clean=()=>URL.revokeObjectURL(url);
    audio.preload="metadata";
    audio.onloadedmetadata=()=>{
      const duration=audio.duration;
      clean();
      if(Number.isFinite(duration)&&duration>0) resolve(duration);
      else reject(new Error("Could not read the preview duration."));
    };
    audio.onerror=()=>{clean();reject(new Error("This audio file could not be read by the browser."));};
    audio.src=url;
  });
}

function setSelectedFile(file){
  selectedFile = file || null;
  $("fileInfo").textContent = selectedFile ? "✓ " + selectedFile.name : "";
  if(selectedFile && !$("beatName").value) $("beatName").value = selectedFile.name.replace(/\.[^.]+$/,"").replace(/[_-]+/g," ");
}
$("beatFile").addEventListener("change", e => setSelectedFile(e.target.files[0]));

const drop=$("dropZone");
["dragenter","dragover"].forEach(ev=>drop.addEventListener(ev,e=>{e.preventDefault();drop.style.borderColor="rgba(25,215,255,.9)"}));
["dragleave","drop"].forEach(ev=>drop.addEventListener(ev,e=>{e.preventDefault();drop.style.borderColor="rgba(25,215,255,.4)"}));
drop.addEventListener("drop",e=>{e.preventDefault();setSelectedFile(e.dataTransfer.files[0])});

document.querySelectorAll(".tag").forEach(tag=>tag.addEventListener("click",()=>tag.classList.toggle("active")));

$("saveBeat").addEventListener("click", async () => {
  if(!selectedFile){ $("uploadStatus").textContent="Choose a short audio preview file first."; return; }
  if(!currentUser){ $("uploadStatus").textContent="Please sign in before uploading."; return; }
  if(selectedFile.size>15*1024*1024){ $("uploadStatus").textContent="Preview files must be 15 MB or smaller."; return; }
  if(selectedFile.type && !selectedFile.type.startsWith("audio/")){ $("uploadStatus").textContent="Please choose an audio file."; return; }
  const priceValue=Number($("beatPrice").value);
  if(!Number.isFinite(priceValue)||priceValue<=0){ $("uploadStatus").textContent="Enter a beat listing price greater than zero."; return; }
  let previewDuration;
  try{
    previewDuration=await getAudioDuration(selectedFile);
  }catch(error){
    $("uploadStatus").textContent=error.message||"Could not read this preview file.";
    return;
  }
  if(previewDuration>90){ $("uploadStatus").textContent="Preview clips must be 90 seconds or shorter. Upload a short excerpt, not the full track."; return; }

  const name=$("beatName").value.trim()||(selectedFile ? selectedFile.name.replace(/\.[^.]+$/,"") : "Untitled Beat");
  const genre=$("beatGenre").value;
  const bpm=$("beatBpm").value ? Number($("beatBpm").value) : null;
  const key=$("beatKey").value.trim();
  const mood=$("beatMood").value.trim();
  const price=$("beatPrice").value ? Number($("beatPrice").value) : 0;
  const licenseType=$("beatLicense").value || "lease";
  const coverUrl=$("beatCoverUrl").value.trim();
  const description=$("beatDescription").value.trim();
  const tags=Array.from(document.querySelectorAll(".tag.active")).map(tag=>tag.textContent.trim());
  const status=$("uploadStatus");
  const button=$("saveBeat");

  try{
    button.disabled=true;
    let downloadURL="";
    let storagePath="";
    let fileName=selectedFile?.name || "";
    let contentType=selectedFile?.type || "audio/mpeg";

    if(selectedFile){
      status.textContent="Uploading your public preview…";
      const safeName=selectedFile.name.replace(/[^a-zA-Z0-9._-]/g,"_");
      const storageRef=ref("previews/"+currentUser.uid+"/"+Date.now()+"_"+safeName);
      await uploadBytes(storageRef, selectedFile, {contentType});
      downloadURL=await getDownloadURL(storageRef);
      storagePath=storageRef.fullPath;
    }

    const beatId=await addBeat(currentUser.uid,{
      title:name,
      producerName:currentUser.displayName || currentUser.email?.split("@")[0] || "LyTune Producer",
      genre, bpm, key, mood, tags,
      price, currency:"USD", licenseType,
      description, coverUrl,
      status:"published",
      previewUrl:downloadURL,
      fileName,
      storagePath,
      contentType
    });

    status.textContent="✓ Preview uploaded and beat published to your Studio X catalog.";
    await renderCatalog();
  }catch(error){
    console.error("Beat upload failed:",error);
    status.textContent=error.message||"Upload failed. Check Firebase Storage setup and try again.";
  }finally{
    button.disabled=false;
  }
});

async function renderCatalog(){
  const box=$("catalog");
  try{
    const beats=currentUser ? await getUserBeats(currentUser.uid) : [];
    $("catalogCount").textContent=beats.length+" BEAT"+(beats.length===1?"":"S");
    if(!beats.length){
      box.className="catalog-empty";
      box.innerHTML="<div>♫</div><h3>Your catalog starts here</h3><p>Publish a release and it will appear here from Firebase.</p>";
      return;
    }
    box.className="catalog-list";
    box.innerHTML=beats.map(b=>{
      const status=b.status||"draft";
      const ownerUrl="creator-profile.html?uid="+encodeURIComponent(b.ownerId||currentUser.uid);
      const beatUrl=b.id ? "beat.html?id="+encodeURIComponent(b.id) : "#";
      const audio=b.previewUrl||b.audioUrl;
      return '<article class="catalog-row">'+
        '<div class="catalog-art">'+(b.coverUrl?'<img src="'+escapeHtml(b.coverUrl)+'" alt="">':'♫')+'</div>'+
        '<div class="catalog-main"><b>'+escapeHtml(b.title||"Untitled Beat")+'</b><small>'+escapeHtml(b.genre||"Music")+' • '+escapeHtml(b.bpm||"—")+' BPM • '+escapeHtml(b.key||"—")+'</small><small class="catalog-links"><a href="'+beatUrl+'">View beat</a><a href="'+ownerUrl+'">View storefront</a>'+(audio?'<span>Audio ready</span>':'<span>Audio missing</span>')+'</small></div>'+
        '<span class="catalog-status '+(status==="published"?"published":"")+'">'+escapeHtml(status)+'</span>'+
      '</article>';
    }).join("");
  }catch(error){
    console.error("Catalog load failed:",error);
    box.className="catalog-empty";
    box.innerHTML="<div>!</div><h3>Catalog unavailable</h3><p>We could not load your Firebase catalog right now.</p>";
  }
}

function escapeHtml(s){return String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#039;"}[c]))}
$("aiGenerate").addEventListener("click",()=>{
  const prompt=$("aiPrompt").value.trim();
  const result=$("aiResult");
  if(!prompt){result.textContent="Describe your idea first, then Studio X can shape it.";result.classList.remove("hidden");return}
  const idea=escapeHtml(prompt);
  const lower=prompt.toLowerCase();
  let direction="Afro-fusion",tempo="95–115 BPM",elements="warm percussion, a memorable melodic motif and a clean low end";
  if(lower.includes("amapiano")){direction="Amapiano";tempo="110–118 BPM";elements="log-drum movement, spacious chords, crisp shakers and a patient groove";}
  else if(lower.includes("trap")){direction="Trap";tempo="130–150 BPM";elements="focused 808 movement, controlled hi-hats, a strong central motif and space for vocals";}
  else if(lower.includes("r&b")||lower.includes("rnb")){direction="R&B";tempo="70–100 BPM";elements="expressive chords, restrained drums, warm bass and room for vocal phrasing";}
  else if(lower.includes("afrobeat")||lower.includes("afrobeats")){direction="Afrobeat";tempo="95–115 BPM";elements="syncopated percussion, bright guitar or keys, a memorable hook and a steady low end";}
  result.innerHTML="<b>Production brief starter</b><br><br><b>Your idea:</b> "+idea+"<br><br><b>Suggested direction:</b> "+direction+"<br><b>Tempo range:</b> "+tempo+"<br><b>Elements to explore:</b> "+elements+"<br><br><b>Next move:</b> sketch two contrasting drum patterns, choose the one that supports your idea, then build a short hook around it. This is a guided template, not AI-generated advice.";
  result.classList.remove("hidden");
});

$("userBadge")?.addEventListener("click",()=>{const m=$("accountMenu");m.classList.toggle("hidden");$("userBadge").setAttribute("aria-expanded",String(!m.classList.contains("hidden")))});
document.addEventListener("click",e=>{if(!e.target.closest(".account-wrap"))$("accountMenu")?.classList.add("hidden")});
$("logoutButton")?.addEventListener("click",async()=>{try{await import("https://www.gstatic.com/firebasejs/12.2.1/firebase-auth.js").then(({signOut})=>signOut(auth))}catch{};localStorage.removeItem("lytune-user");localStorage.removeItem("lytune-token");location.href="index.html"});
