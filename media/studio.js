(()=>{
const $ = s=>document.querySelector(s);
const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
const root=document.documentElement;
const video=$("video");
const base=matchMedia("(max-width:640px)").matches?"media/demo-9x16":"media/demo-16x9";
video.poster=base+".jpg";
video.src=base+".mp4";
const theme=$("#theme");
function appearance(){
 const dark=root.dataset.mode==="dark";
 theme.setAttribute("aria-label",dark?"Включить светлую тему":"Включить тёмную тему");
 theme.innerHTML='<svg viewBox="0 0 24 24">'+(dark?'<circle cx="12" cy="12" r="4"/><path d="M12 2V4M12 20V22M2 12H4M20 12H22M5 5L6 6M18 18L19 19M5 19L6 18M18 6L19 5"/>':'<path d="M21 13A9 9 0 1 1 11 3a8 8 0 0 0 10 10Z"/>')+'</svg>';
 $('meta[name="theme-color"]').content=dark?'#100f1b':'#faf7f1';
}
theme.onclick=()=>{
 root.dataset.mode=root.dataset.mode==="dark"?"light":"dark";
 try{localStorage.setItem("paper",root.dataset.mode)}catch{}
 appearance();
};
appearance();
if(location.hash==="#windows-start") $("#windows-start").open=true;
if(/Android/i.test(navigator.userAgent)){
 for (const link of document.querySelectorAll('a[href="#get"]')) link.href="#android";
}
for(let i=0;i<49;i++){
 const bar=document.createElement("b");
 bar.style.height=(1+Math.abs(Math.sin(i*.27)*Math.cos(i*1.1))*6)+"cqw";
 $("#wave").append(bar);
}
const dialog=$("#demo");
let pending;
for(const el of document.querySelectorAll('#preview,#sample,[href="#demo"]')){
 el.onclick=e=>{e.preventDefault();video.pause();dialog.showModal();begin()};
}
dialog.querySelector("a").onclick=()=>dialog.close();
dialog.onclose=()=>{
 clearTimeout(pending);clearInterval(timer);clearInterval(tick);
 running=false;rec.disabled=false;star.disabled=stop.disabled=true;
};
  // Метка источника: ?src=vk → кнопки бота передают её дальше (в боте /activations видно, откуда пришли)
  const src = (new URLSearchParams(location.search).get("src") || "").toLowerCase();
  if (/^[a-z0-9_]{2,16}$/.test(src)) {
    document.querySelectorAll("a[data-bot]").forEach((a) => {
      a.href = a.href.replace(/start=[a-z_]+/, a.dataset.bot === "pc" ? `start=site_${src}_pc`.slice(0, 31) : `start=site_${src}`);
    });
  }

  // Телефон: ссылку на сайт — в буфер, чтобы открыть на компьютере
  const copy = $("#copyLink");
  if (copy) copy.addEventListener("click", async () => {
    const url = location.origin + location.pathname + (src ? `?src=${src}` : "");
    try { await navigator.clipboard.writeText(url); $("#copied").textContent = "Ссылка скопирована. Откройте её на компьютере."; }
    catch { $("#copied").textContent = url; }
  });

  const LINES = [
    "Сегодня продолжаем тему условной вероятности.",
    "Вероятность события A при условии, что B уже произошло, обозначаем P(A|B).",
    "Считается как вероятность совместного события, делённая на P(B).",
    "Пример: две урны, в первой три белых шара и два чёрных.",
    "Переходим к формуле Байеса, она обязательно будет на экзамене.",
    "Она позволяет пересчитать вероятность гипотезы после опыта.",
    "На дом: задачи с четвёртой по седьмую, сдать к четырнадцатому ноября.",
  ];
  const rec = $("#dRec"), star = $("#dStar"), stop = $("#dStop"), live = $("#dLive"), extra = $("#dExtra"), paper = $("#dPaper");
  let timer = null, tick = null, i = 0, secs = 0, running = false;
  const fmtTime = (s) => `${String(Math.floor(s / 60)).padStart(2, "0")}:${String(s % 60).padStart(2, "0")}`;
  const say = (text, cls = "") => {
    const p = document.createElement("p");
    if (cls) p.className = cls;
    p.textContent = text;
    live.querySelector(".ph")?.remove();
    live.appendChild(p); live.scrollTop = live.scrollHeight;
    while (live.children.length > 7) live.firstElementChild.remove();
    return p;
  };
  const next = () => {
    if (i >= LINES.length) return finish();
    const p = say(LINES[i], "draft");
    setTimeout(() => p.classList.remove("draft"), 900);
    if (i === 3) {
      extra.innerHTML = `<div class="chip"><div class="slide"><b>Урны и шары</b>P(A|B) = P(AB) / P(B)</div>Новый слайд сохранён: «Урны и шары»</div>`;
    }
    i += 1;
  };
  const begin = () => {
    if (running) return;
    running = true; i = 0; secs = 1832;
    live.innerHTML = ""; extra.innerHTML = ""; paper.classList.remove("in"); $("#demo").classList.remove("has-paper");
    rec.classList.remove("hint"); rec.disabled = true; star.disabled = false; stop.disabled = false;
    $("#dState").textContent = "● Теория вероятностей";
    next();
    timer = setInterval(next, reduce ? 2600 : 1900);
    tick = setInterval(() => { $("#dTime").textContent = fmtTime(++secs); }, 1000);
    $("#dTime").textContent = fmtTime(secs);
  };
  const finish = () => {
    if (!running) return;
    running = false;
    clearInterval(timer); clearInterval(tick);
    star.disabled = true; stop.disabled = true;
    $("#dState").textContent = "Запись остановлена"; $("#dTime").textContent = "";
    extra.innerHTML = `<div class="done">⏳ Составляю конспект…</div>`;
    pending = setTimeout(() => {
      extra.innerHTML = `<div class="done">✓ «Теория вероятностей» — конспект готов<div class="row"><span style="color:var(--muted)">Конспект.pdf · Слайды · Расшифровка</span><button class="again" type="button" id="dAgain">Ещё раз</button></div></div>`;
      $("#demo").classList.add("has-paper");
      paper.classList.add("in");
      paper.scrollIntoView({block:"nearest"});
      $("#dAgain").addEventListener("click", () => { rec.disabled = false; begin(); });
    }, 1400);
  };
  rec.addEventListener("click", begin);
  stop.addEventListener("click", finish);
  star.addEventListener("click", () => {
    const last = [...live.querySelectorAll("p")].at(-1);
    if (last && !last.classList.contains("star")) last.classList.add("star");
    star.disabled = true; setTimeout(() => { if (running) star.disabled = false; }, 1500);
  });
})();
