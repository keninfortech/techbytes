/* Voting template (static) */
const $ = (s,r=document)=>r.querySelector(s);
const $$ = (s,r=document)=>Array.from(r.querySelectorAll(s));
$("#year").textContent = String(new Date().getFullYear());

const toast = $("#toast");
let tmr=null;
function toastMsg(m){
  toast.textContent=m; toast.hidden=false;
  clearTimeout(tmr); tmr=setTimeout(()=>toast.hidden=true,2200);
}

const VOTE_KEY = "nba_votes_v1"; // local, per device
function loadVotes(){ try{ return JSON.parse(localStorage.getItem(VOTE_KEY)||"{}"); }catch{ return {}; } }
function saveVotes(v){ localStorage.setItem(VOTE_KEY, JSON.stringify(v)); }

let NOMINEES = [];
async function loadNominees(){
  try{
    const res = await fetch("assets/nominees.json", {cache:"no-store"});
    if(!res.ok) throw new Error("No nominees file");
    NOMINEES = await res.json();
  }catch{
    // fallback example nominees
    NOMINEES = [
      { id:"ex1", name:"Example Nominee 1", category:"SME of the Year", tag:"sme" },
      { id:"ex2", name:"Example Nominee 2", category:"Hospitality & Tourism", tag:"sector" }
    ];
    $("#voteNote").textContent = "No nominees.json found. Showing example nominees.";
  }
  $("#nomLoaded").textContent = String(NOMINEES.length);
  render();
  updateStats();
}

let active="all";
function matches(n,q){
  const mq = !q || (n.name.toLowerCase().includes(q) || n.category.toLowerCase().includes(q));
  const mt = (active==="all") || (n.tag===active);
  return mq && mt;
}

function render(){
  const grid = $("#nomineeGrid");
  const q = ($("#voteSearch").value||"").trim().toLowerCase();
  const list = NOMINEES.filter(n => matches(n,q));
  grid.innerHTML = "";
  if(!list.length){
    grid.innerHTML = '<div class="note">No nominees match your filter.</div>';
    return;
  }
  const votes = loadVotes();
  for(const n of list){
    const voted = Boolean(votes[n.id]);
    const el = document.createElement("article");
    el.className = "cat";
    el.innerHTML = `
      <div class="cat__top">
        <div class="cat__name">${n.name}</div>
        <div class="cat__tag">${n.tag}</div>
      </div>
      <div class="cat__desc"><strong>${n.category}</strong></div>
      <div style="margin-top:12px; display:flex; gap:10px; flex-wrap:wrap;">
        <button class="btn btn--sm ${voted ? "btn--ghost" : "btn--primary"}" data-vote="${n.id}" ${voted ? "disabled" : ""}>
          ${voted ? "Voted" : "Vote"}
        </button>
        <span class="muted small">${voted ? "Vote recorded on this device." : "One vote per device/browser."}</span>
      </div>
    `;
    grid.appendChild(el);
  }
  $$("[data-vote]").forEach(b => b.addEventListener("click", () => castVote(b.getAttribute("data-vote"))));
}

function castVote(id){
  const votes = loadVotes();
  if(votes[id]){ toastMsg("You already voted for this nominee."); return; }
  votes[id] = { votedAt: new Date().toISOString() };
  saveVotes(votes);
  toastMsg("Vote recorded. Thank you!");
  updateStats();
  render();
}

function updateStats(){
  const votes = loadVotes();
  $("#voteCount").textContent = String(Object.keys(votes).length);
}

$("#voteSearch").addEventListener("input", render);
$$(".chip").forEach(btn => {
  btn.addEventListener("click", () => {
    $$(".chip").forEach(b => b.classList.remove("is-active"));
    btn.classList.add("is-active");
    active = btn.getAttribute("data-filter") || "all";
    render();
  });
});

function votesToCSV(){
  const votes = loadVotes();
  const rows = NOMINEES.map(n => ({
    nomineeId: n.id,
    nomineeName: n.name,
    category: n.category,
    tag: n.tag,
    votes: votes[n.id] ? 1 : 0,
    votedAt: votes[n.id]?.votedAt || ""
  }));
  const cols = ["nomineeId","nomineeName","category","tag","votes","votedAt"];
  const esc = v => {
    const s = String(v ?? "");
    if(/[",\n]/.test(s)) return '"' + s.replace(/"/g,'""') + '"';
    return s;
  };
  return [cols.join(","), ...rows.map(r => cols.map(c=>esc(r[c])).join(","))].join("\n");
}

$("#exportVotes").addEventListener("click", () => {
  const csv = votesToCSV();
  const blob = new Blob([csv], {type:"text/csv;charset=utf-8"});
  const a = document.createElement("a");
  const dt = new Date().toISOString().slice(0,10);
  a.href = URL.createObjectURL(blob);
  a.download = `nandi-business-awards-votes-${dt}.csv`;
  document.body.appendChild(a); a.click(); a.remove();
  toastMsg("Votes CSV downloaded.");
});

$("#clearVotes").addEventListener("click", () => {
  const ok = confirm("Clear all local votes on this device?");
  if(!ok) return;
  localStorage.removeItem(VOTE_KEY);
  updateStats(); render();
  toastMsg("Local votes cleared.");
});

loadNominees();
