(()=>{
const $ = s=>document.querySelector(s);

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

  const dialog = $("#demo"), rec = $("#dRec"), stop = $("#dStop"), star = $("#dStar"),
    again = $("#dAgain"), live = $("#dLive"), paper = $("#dPaper"), hint = $("#dHint"),
    state = $("#dState"), clock = $("#dTime");
  const lines = [
    "Разберём, как сайт получает расписание.",
    "Открываем страницу. Браузер отправляет запрос на сервер.",
    "Посмотрите на верхнюю стрелку. Здесь GET означает, что мы хотим получить данные.",
    "А /schedule — это путь к расписанию.",
    "Теперь нижняя стрелка. Сервер возвращает ответ.",
    "Код 200 OK говорит, что запрос выполнен успешно.",
    "В теле ответа приходит расписание в формате JSON.",
    "В поле time видим десять утра, в subject — занятие по вебу.",
    "Дома откройте вкладку «Сеть» в инструментах разработчика.",
    "Найдите запрос расписания и проверьте код ответа."
  ];
  let timer, started;
  function showMode(mode) {
    clearInterval(timer);
    dialog.dataset.state = mode;
    rec.hidden = hint.hidden = mode !== "ready";
    star.hidden = stop.hidden = live.hidden = mode !== "recording";
    again.hidden = paper.hidden = mode !== "done";
    state.textContent = {ready: "", recording: "Идёт запись", done: "Конспект готов"}[mode];
  }
  function update() {
    if (!dialog.open) return;
    const elapsed = Math.min(performance.now() - started, 30000);
    const seconds = Math.floor(elapsed / 1000);
    clock.textContent = [Math.floor(seconds / 60), seconds % 60].map(n => String(n).padStart(2, "0")).join(":");
    // Пока читают прошлые фразы, сохраняем положение прокрутки.
    const follow = live.scrollHeight - live.clientHeight - live.scrollTop < 8;
    const count = Math.min(lines.length, 1 + Math.floor(elapsed / 2500));
    while (live.childElementCount < count) {
      const phrase = document.createElement("p");
      phrase.textContent = lines[live.childElementCount];
      live.append(phrase);
      star.setAttribute("aria-pressed", "false");
    }
    if (follow) live.scrollTop = live.scrollHeight;
    if (seconds >= 30) finish();
  }
  function begin() {
    showMode("recording");
    live.replaceChildren();
    started = performance.now();
    update();
    timer = setInterval(update, 500);
    stop.focus({preventScroll:true});
  }
  function finish() {
    const returnFocus = dialog.querySelector(".recorder").contains(document.activeElement);
    showMode("done");
    paper.scrollTop = 0;
    if (returnFocus) again.focus({preventScroll:true});
  }
  rec.onclick = again.onclick = begin;
  stop.onclick = finish;
  star.onclick = () => {
    const marked = live.lastElementChild.classList.toggle("star");
    star.setAttribute("aria-pressed", String(marked));
  };
  for (const trigger of document.querySelectorAll('#preview,#sample,[href="#demo"]')) {
    trigger.onclick = event => {
      event.preventDefault();
      video.pause();
      showMode("ready");
      clock.textContent = "00:00";
      dialog.showModal();
      dialog.scrollTop = 0;
      $(".meeting-chat").scrollTop = 0;
    };
  }
  dialog.querySelector("a").onclick = () => dialog.close();
  dialog.onclose = () => { if (!dialog.open) clearInterval(timer); };
  dialog.onclick = event => {
    if (event.target !== dialog) return;
    const box = dialog.getBoundingClientRect();
    if (event.clientX < box.left || event.clientX > box.right ||
        event.clientY < box.top || event.clientY > box.bottom) dialog.close();
  };
})();
