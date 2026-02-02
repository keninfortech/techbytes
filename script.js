/* Nandi Business Awards – client-side JS (works on GitHub Pages) */
const $ = (sel, root=document) => root.querySelector(sel);
const $$ = (sel, root=document) => Array.from(root.querySelectorAll(sel));

/* Mobile nav */
const menuBtn = $("#menuBtn");
const mobileNav = $("#mobileNav");
menuBtn?.addEventListener("click", () => {
  const open = !mobileNav.hasAttribute("hidden");
  if (open) mobileNav.setAttribute("hidden", "");
  else mobileNav.removeAttribute("hidden");
  menuBtn.setAttribute("aria-expanded", String(!open));
});
$$(".mobileNav a").forEach(a => a.addEventListener("click", () => {
  mobileNav?.setAttribute("hidden","");
  menuBtn?.setAttribute("aria-expanded","false");
}));

/* Footer year */
$("#year").textContent = String(new Date().getFullYear());

/* Countdown */
const target = new Date("2026-03-27T18:00:00+03:00"); // 6pm EAT (UTC+3)
const cd = { d: $("#cdDays"), h: $("#cdHours"), m: $("#cdMins"), s: $("#cdSecs") };
const pad = n => String(n).padStart(2,"0");
function tick(){
  const now = new Date();
  const diff = target.getTime() - now.getTime();
  if (diff <= 0){
    cd.d.textContent = "0"; cd.h.textContent = "00"; cd.m.textContent = "00"; cd.s.textContent = "00";
    return;
  }
  const total = Math.floor(diff/1000);
  const days = Math.floor(total / 86400);
  const hours = Math.floor((total % 86400) / 3600);
  const mins = Math.floor((total % 3600) / 60);
  const secs = total % 60;
  cd.d.textContent = String(days);
  cd.h.textContent = pad(hours);
  cd.m.textContent = pad(mins);
  cd.s.textContent = pad(secs);
}
tick(); setInterval(tick, 1000);

/* Toast */
const toast = $("#toast");
let toastTimer = null;
function showToast(msg){
  if(!toast) return;
  toast.textContent = msg;
  toast.hidden = false;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.hidden = true, 2200);
}


/* ---------------------- Database (Google Sheets via Apps Script) ----------------------
   Set API_URL to your deployed Apps Script Web App /exec URL.
   Example:
   const API_URL = "https://script.google.com/macros/s/XXXXXXXXXXXX/exec";
------------------------------------------------------------------------------------- */
const API_URL = ""; // TODO: paste your Apps Script Web App URL here
const DB_WORKBOOK_URL = "https://drive.google.com/file/d/16Mbd9P_KrPcne7RPYok701kmE6uBlY_P/view?usp=sharing";

async function postToDB(payload){
  if(!API_URL){
    throw new Error("DB endpoint not configured");
  }
  const url = API_URL + "?origin=" + encodeURIComponent(window.location.origin);
  const res = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload)
  });
  return await res.json();
}

/* Copy */
$$(".copy").forEach(btn => {
  btn.addEventListener("click", async () => {
    const val = btn.getAttribute("data-copy") || "";
    try{
      await navigator.clipboard.writeText(val);
      showToast("Copied: " + val);
    }catch{
      showToast("Copy not supported on this browser.");
    }
  });
});

/* Share */
$("#shareBtn")?.addEventListener("click", async () => {
  const url = window.location.href;
  const data = { title: "Nandi Business Awards 2026", text: "Nominate & vote — Awards Ceremony: 27 March 2026.", url };
  try{
    if (navigator.share) { await navigator.share(data); }
    else { await navigator.clipboard.writeText(url); showToast("Link copied to clipboard"); }
  }catch{
    // ignore
  }
});

/* Categories (edit these any time) */
const CATEGORIES = [
  { id:"sme-excellence", name:"SME of the Year", tag:"sme", desc:"Outstanding overall SME performance, growth, and professionalism." },
  { id:"micro-excellence", name:"Micro Enterprise Award", tag:"sme", desc:"Best micro enterprise demonstrating resilience, consistency, and customer trust." },
  { id:"startup-innovation", name:"Startup & Innovation Award", tag:"impact", desc:"High-potential startup with a strong innovation story and measurable progress." },
  { id:"women-led", name:"Women-led Business Award", tag:"impact", desc:"Recognizes excellence and leadership in women-led enterprises." },
  { id:"youth-led", name:"Youth-led Business Award", tag:"impact", desc:"Recognizes strong performance and leadership in youth-led enterprises." },
  { id:"agribusiness", name:"Agribusiness Award", tag:"sector", desc:"Top business in farming, value addition, processing, or agriservices." },
  { id:"manufacturing", name:"Manufacturing & Value Addition", tag:"sector", desc:"Recognizes quality production, growth, and value addition." },
  { id:"hospitality", name:"Hospitality & Tourism", tag:"sector", desc:"Best hotel/restaurant/tourism operator with strong service and standards." },
  { id:"retail", name:"Retail & Trade", tag:"sector", desc:"Recognizes excellence in retail, wholesale, and general trade." },
  { id:"service", name:"Professional Services", tag:"sector", desc:"Outstanding business offering professional services (legal, consultancy, etc.)." },
  { id:"green", name:"Green Business Award", tag:"impact", desc:"Recognizes sustainable, climate-smart, or environmentally responsible practices." },
  { id:"community", name:"Community Impact Award", tag:"impact", desc:"Business with outstanding community contribution and social impact." },
  { id:"customer", name:"Customer Service Excellence", tag:"special", desc:"Exceptional service quality and customer satisfaction." },
  { id:"lifetime", name:"Lifetime Achievement (Special)", tag:"special", desc:"Recognizes long-standing excellence and contribution to business growth." }
];

function renderCategories(items){
  const grid = $("#categoryGrid");
  if(!grid) return;
  grid.innerHTML = "";
  if(items.length === 0){
    grid.innerHTML = '<div class="note">No categories match your search. Try a different keyword.</div>';
    return;
  }
  for(const c of items){
    const el = document.createElement("article");
    el.className = "cat";
    el.innerHTML = `
      <div class="cat__top">
        <div class="cat__name">${c.name}</div>
        <div class="cat__tag">${c.tag}</div>
      </div>
      <div class="cat__desc">${c.desc}</div>
    `;
    grid.appendChild(el);
  }
}
renderCategories(CATEGORIES);

/* Category filtering */
let activeFilter = "all";
function applyCategoryFilter(){
  const q = ($("#catSearch")?.value || "").trim().toLowerCase();
  const filtered = CATEGORIES.filter(c => {
    const matchesTag = (activeFilter === "all") || (c.tag === activeFilter);
    const matchesQuery = !q || (c.name.toLowerCase().includes(q) || c.desc.toLowerCase().includes(q));
    return matchesTag && matchesQuery;
  });
  renderCategories(filtered);
}
$("#catSearch")?.addEventListener("input", applyCategoryFilter);
$$(".chip").forEach(btn => {
  btn.addEventListener("click", () => {
    $$(".chip").forEach(b => b.classList.remove("is-active"));
    btn.classList.add("is-active");
    activeFilter = btn.getAttribute("data-filter") || "all";
    applyCategoryFilter();
  });
});

/* Populate category select in nomination form */
const categorySelect = $("#category");
if(categorySelect){
  categorySelect.innerHTML = '<option value="" selected disabled>Select…</option>' +
    CATEGORIES.map(c => `<option value="${c.id}">${c.name}</option>`).join("");
}

/* Local nomination storage */
const STORAGE_KEY = "nba_nominations_v1";
function loadNoms(){
  try{
    return JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]");
  }catch{ return []; }
}
function saveNoms(arr){
  localStorage.setItem(STORAGE_KEY, JSON.stringify(arr));
}
function setAdminStats(){
  const arr = loadNoms();
  $("#nomCount") && ($("#nomCount").textContent = String(arr.length));
  const last = arr.length ? arr[arr.length-1].createdAt : null;
  $("#lastSaved") && ($("#lastSaved").textContent = last ? new Date(last).toLocaleString() : "—");
}
/* Validation helpers */
function setErr(name, msg){
  const el = document.querySelector(`[data-err-for="${name}"]`);
  if(el) el.textContent = msg || "";
}
function validPhone(v){
  const t = v.replace(/\s+/g,"");
  // Accept KE formats: 07xxxxxxxx, 01xxxxxxxx, +2547xxxxxxx, +2541xxxxxxx
  return /^((\+?254)?(7|1)\d{8}|0(7|1)\d{8})$/.test(t);
}

const form = $("#nominationForm");
form?.addEventListener("submit", async (e) => {
  e.preventDefault();

  // clear errors
  ["businessName","category","ownerName","phone","email","membership","mpesaRef","why"].forEach(k => setErr(k,""));

  const data = {
    businessName: $("#businessName")?.value.trim() || "",
    category: $("#category")?.value || "",
    ownerName: $("#ownerName")?.value.trim() || "",
    phone: $("#phone")?.value.trim() || "",
    email: $("#email")?.value.trim() || "",
    location: $("#location")?.value.trim() || "",
    membership: $("#membership")?.value || "",
    mpesaRef: $("#mpesaRef")?.value.trim() || "",
    why: $("#why")?.value.trim() || ""
  };

  let ok = true;
  if(data.businessName.length < 2){ setErr("businessName","Enter a valid business name."); ok=false; }
  if(!data.category){ setErr("category","Select a category."); ok=false; }
  if(data.ownerName.length < 2){ setErr("ownerName","Enter the representative name."); ok=false; }
  if(!validPhone(data.phone)){ setErr("phone","Enter a valid Kenyan phone number."); ok=false; }
  if(data.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.email)){ setErr("email","Enter a valid email address."); ok=false; }
  if(!data.membership){ setErr("membership","Select membership status."); ok=false; }
  if(data.mpesaRef.length < 6){ setErr("mpesaRef","Enter a valid payment reference."); ok=false; }
  if(data.why.length < 20){ setErr("why","Please provide at least 20 characters."); ok=false; }

  if(!ok){
    showToast("Please fix the highlighted fields.");
    return;
  }

  const arr = loadNoms();
  const categoryName = (CATEGORIES.find(c => c.id === data.category) || {}).name || data.category;

  arr.push({
    ...data,
    categoryName,
    createdAt: new Date().toISOString(),
    id: "NBA-" + Math.random().toString(36).slice(2,8).toUpperCase()
  });
  saveNoms(arr);
  form.reset();
  // reset category default
  if(categorySelect) categorySelect.value = "";

  showToast("Nomination saved. Thank you!");
});

/* Reset form */
$("#resetForm")?.addEventListener("click", () => {
  form?.reset();
  if(categorySelect) categorySelect.value = "";
  ["businessName","category","ownerName","phone","email","membership","mpesaRef","why"].forEach(k => setErr(k,""));
});

/* Export CSV */
function toCSV(rows){
  const cols = ["id","createdAt","businessName","categoryName","membership","ownerName","phone","email","location","mpesaRef","why"];
  const esc = (v) => {
    const s = String(v ?? "");
    if(/[",\n]/.test(s)) return '"' + s.replace(/"/g,'""') + '"';
    return s;
  };
  const head = cols.join(",");
  const lines = rows.map(r => cols.map(c => esc(r[c])).join(","));
  return [head, ...lines].join("\n");
}
$("#exportCsv")?.addEventListener("click", () => {
  const rows = loadNoms();
  if(!rows.length){ showToast("No nominations to export."); return; }
  const csv = toCSV(rows);
  const blob = new Blob([csv], {type:"text/csv;charset=utf-8"});
  const a = document.createElement("a");
  const dt = new Date().toISOString().slice(0,10);
  a.href = URL.createObjectURL(blob);
  a.download = `nandi-business-awards-nominations-${dt}.csv`;
  document.body.appendChild(a);
  a.click();
  a.remove();
  showToast("CSV downloaded.");
});

/* Clear all */
$("#clearAll")?.addEventListener("click", () => {
  const rows = loadNoms();
  if(!rows.length){ showToast("Nothing to clear."); return; }
  const ok = confirm("Clear all locally saved nominations on this device?");
  if(!ok) return;
  localStorage.removeItem(STORAGE_KEY);
  showToast("All local nominations cleared.");
});


/* Google Sheets DB (optional) */
const API_URL = (window.NBA_CONFIG && window.NBA_CONFIG.API_URL) ? window.NBA_CONFIG.API_URL : "";

async function postToDB(payload) {
  if (!API_URL || API_URL.startsWith("PASTE_")) {
    return { ok: false, error: "API not configured" };
  }
  const url = API_URL + "?origin=" + encodeURIComponent(window.location.origin);
  const res = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload)
  });
  return await res.json();
}
