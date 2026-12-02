const STAGES = [0,1,2,3,4,5].map(i => `/img/st${i}.webp`);
const MAX = 6;
const DEFAULT_WORDS = [{w:"OVELHA"}, {w:"GELATO"}, {w:"MARGEM"}];
const KEY = "bee-forca-words-v3";
const $ = id => document.getElementById(id);

// preload stage images
STAGES.forEach(s => { const i = new Image(); i.src = s; });

function loadWords(){
  try{ const v = JSON.parse(localStorage.getItem(KEY)); if(Array.isArray(v) && v.length) return v; }catch(e){}
  return DEFAULT_WORDS.map(x=>({...x}));
}
function saveWords(v){ try{ localStorage.setItem(KEY, JSON.stringify(v)); }catch(e){} }
let WORDS = loadWords();

// Palavras padrão vêm do servidor (data/words.json); edições locais têm prioridade
fetch("/api/words").then(r => r.ok ? r.json() : null).then(list => {
  if(!Array.isArray(list) || !list.length) return;
  DEFAULT_WORDS.splice(0, DEFAULT_WORDS.length, ...list.map(w => ({w: String(w).toUpperCase()})));
  let saved = null; try{ saved = localStorage.getItem(KEY); }catch(e){}
  if(!saved && $("scrGame").classList.contains("hidden")) WORDS = DEFAULT_WORDS.map(x => ({...x}));
}).catch(() => {});

const norm = c => c.normalize("NFD").replace(/[̀-ͯ]/g,"").toUpperCase();
const isLetter = c => /[A-Z]/.test(norm(c));

let st = {round:0, score:0, word:"", guessed:new Set(), wrong:[], over:false};

function show(id){
  ["scrTitle","scrGame","scrFinal"].forEach(s => $(s).classList.toggle("hidden", s!==id));
}
function pills(){
  $("pRound").textContent = `Rodada ${Math.min(st.round+1, WORDS.length)}/${WORDS.length}`;
  $("pScore").textContent = `Salvas: ${st.score}`;
  $("pLives").textContent = `Vidas: ${MAX - st.wrong.length}`;
}

function buildKb(){
  const rows = ["QWERTYUIOP","ASDFGHJKL","ZXCVBNM"];
  $("kb").innerHTML = "";
  rows.forEach(r => {
    const d = document.createElement("div"); d.className = "row";
    [...r].forEach(ch => {
      const b = document.createElement("button");
      b.className = "key"; b.textContent = ch; b.dataset.k = ch;
      b.onclick = () => guess(ch);
      d.appendChild(b);
    });
    $("kb").appendChild(d);
  });
}

function startGame(){
  st.round = 0; st.score = 0;
  startRound();
}
function startRound(){
  const item = WORDS[st.round];
  st.word = item.w.trim().toUpperCase();
  st.hint = (item.h||"").trim();
  st.guessed = new Set(); st.wrong = []; st.over = false;
  buildKb();
  $("hint").innerHTML = `<b>Pergunta ${st.round+1} de ${WORDS.length}</b>`;
  setStage(false);
  renderWord();
  renderWrongs();
  pills();
  show("scrGame");
}
function setStage(anim){
  const img = $("gImg");
  img.src = STAGES[Math.min(st.wrong.length, STAGES.length-1)];
  if(anim){ img.classList.remove("pop"); void img.offsetWidth; img.classList.add("pop"); }
}
function renderWord(reveal=false, newLetter=null){
  const w = $("word"); w.innerHTML = "";
  let line = null;
  const newLine = () => { line = document.createElement("div"); line.className = "wline"; w.appendChild(line); };
  newLine();
  [...st.word.replace(/\s+/g," ")].forEach(ch => {
    if(ch === " "){ newLine(); return; }
    const s = document.createElement("div");
    s.className = "slot";
    if(!isLetter(ch) || st.guessed.has(norm(ch))){
      const sp = document.createElement("span"); sp.textContent = ch;
      if(newLetter && norm(ch) === newLetter) sp.className = "in";
      s.appendChild(sp);
    } else if(reveal){
      const sp = document.createElement("span"); sp.textContent = ch; sp.className = "miss in";
      s.appendChild(sp);
    }
    line.appendChild(s);
  });
  w.classList.toggle("multi", w.children.length > 1);
  w.style.setProperty("--n", Math.max(6, ...[...w.children].map(l => l.children.length)));
}
function renderWrongs(){
  $("wrongs").innerHTML = st.wrong.length ? "Erradas: " + st.wrong.map(c=>`<s>${c}</s>`).join(" ") : "";
}
function solved(){
  return [...st.word].every(ch => !isLetter(ch) || st.guessed.has(norm(ch)));
}

function guess(L){
  if(st.over || st.guessed.has(L)) return;
  st.guessed.add(L);
  const key = document.querySelector(`.key[data-k="${L}"]`);
  const hit = [...st.word].some(ch => norm(ch) === L);
  if(key){ key.disabled = true; key.classList.add(hit ? "hit" : "bad"); }
  if(hit){
    renderWord(false, L);
    if(solved()) win();
  } else {
    st.wrong.push(L);
    renderWrongs();
    $("scrGame").classList.remove("shake"); void $("scrGame").offsetWidth; $("scrGame").classList.add("shake");
    if(st.wrong.length >= MAX){ lose(); }
    else setStage(true);
  }
  pills();
}

function win(){
  st.over = true; st.score++; pills();
  confetti();
  setTimeout(() => {
    $("winWord").textContent = st.word.replace(/\s+/g,"\n");
    $("btnNextW").textContent = st.round+1 < WORDS.length ? "Próxima palavra" : "Ver resultado";
    $("ovWin").classList.remove("hidden");
  }, 650);
}
function lose(){
  st.over = true;
  renderWord(true);
  setTimeout(() => {
    $("ovScore").textContent = st.score;
    $("ovWord").textContent = st.word.replace(/\s+/g,"\n");
    $("btnNextL").textContent = st.round+1 < WORDS.length ? "Próxima palavra" : "Ver resultado";
    $("ovOver").classList.remove("hidden");
  }, 500);
}
function next(){
  $("ovWin").classList.add("hidden"); $("ovOver").classList.add("hidden");
  st.round++;
  if(st.round < WORDS.length) startRound();
  else finish();
}
function finish(){
  pills();
  $("pRound").textContent = `Rodada ${WORDS.length}/${WORDS.length}`;
  const n = WORDS.length, s = st.score;
  $("fTitle").textContent = s === n ? "Béé a salvo! 🎉" : s === 0 ? "Pobre Béé… 🐑" : "Fim de jogo!";
  $("fText").textContent = `Vocês salvaram a Béé em ${s} de ${n} ${n===1?"rodada":"rodadas"}.`;
  show("scrFinal");
  if(s === n) confetti();
}

function confetti(){
  const colors = ["#fff","#111","#e0679d","#ffe066","#8fd3ff"];
  for(let i=0;i<70;i++){
    const c = document.createElement("div"); c.className = "confetti";
    c.style.left = Math.random()*100 + "vw";
    c.style.background = colors[i % colors.length];
    c.style.animationDuration = (1.6 + Math.random()*1.6) + "s";
    c.style.animationDelay = Math.random()*.4 + "s";
    c.style.borderRadius = Math.random() < .5 ? "50%" : "3px";
    document.body.appendChild(c);
    setTimeout(()=>c.remove(), 3800);
  }
}

// physical keyboard
document.addEventListener("keydown", e => {
  if($("dlg").open) return;
  if(!$("ovWin").classList.contains("hidden") || !$("ovOver").classList.contains("hidden")){
    if(e.key === "Enter" || e.key === " "){ e.preventDefault(); next(); }
    return;
  }
  if($("scrGame").classList.contains("hidden")) return;
  if(e.ctrlKey || e.metaKey || e.altKey) return;
  if(e.key.length === 1){
    const L = norm(e.key);
    if(/^[A-Z]$/.test(L)) guess(L);
  }
});

$("btnStart").onclick = startGame;
$("btnAgain").onclick = startGame;
$("btnNextW").onclick = next;
$("btnNextL").onclick = next;
$("btnHome").onclick = () => { $("ovOver").classList.add("hidden"); st.round=0; st.score=0; st.wrong=[]; pills(); show("scrTitle"); };
$("btnSkip").onclick = () => { if(!st.over){ st.over = true; renderWord(true); setTimeout(next, 1300); } };
$("btnFull").onclick = () => {
  try{ const p = document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen(); if(p&&p.catch) p.catch(()=>{}); }catch(e){}
};

// settings
function rowEl(item){
  const r = document.createElement("div"); r.className = "wrow";
  r.innerHTML = `<input placeholder="Palavra" maxlength="20"><button title="Remover">✕</button>`;
  r.children[0].value = item.w || "";
  r.children[1].onclick = () => r.remove();
  return r;
}
function openSettings(){
  $("wlist").innerHTML = "";
  WORDS.forEach(w => $("wlist").appendChild(rowEl(w)));
  $("dlg").showModal();
}
$("btnSettings").onclick = openSettings;
$("btnEdit2").onclick = openSettings;
$("btnAdd").onclick = () => $("wlist").appendChild(rowEl({}));
$("btnCancel").onclick = () => $("dlg").close();
$("btnReset").onclick = () => { $("wlist").innerHTML = ""; DEFAULT_WORDS.forEach(w => $("wlist").appendChild(rowEl(w))); };
$("btnSave").onclick = () => {
  const v = [...$("wlist").children].map(r => ({w:r.children[0].value.trim().toUpperCase()}))
    .filter(x => [...x.w].some(isLetter));
  if(!v.length){ alertBox(); return; }
  WORDS = v; saveWords(v); $("dlg").close();
  $("ovWin").classList.add("hidden"); $("ovOver").classList.add("hidden");
  st.round = 0; st.score = 0; st.wrong = []; pills(); show("scrTitle");
};
function alertBox(){ $("wlist").firstElementChild ? $("wlist").firstElementChild.children[0].focus() : $("wlist").appendChild(rowEl({})); }

pills();
