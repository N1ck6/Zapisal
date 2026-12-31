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

  const dialog = $("#demo"), popup = $("#dPopup"), toggle = $("#dToggle");
  const rec = $("#dRec"), stop = $("#dStop"), star = $("#dStar"), pause = $("#dPause"),
    again = $("#dAgain"), live = $("#dLive"), paper = $("#dPaper"), hint = $("#dHint"),
    state = $("#dState"), clock = $("#dTime"), chat = $(".meeting-chat");
  const slides = dialog.querySelectorAll(".slide");
  const pointer = $(".laser");
  const participants = ["Анна К.", "Михаил", "Лиза", "Денис", "София", "Вы"];
  for (const [i, name] of participants.entries()) {
    const tile = document.createElement("div");
    const path = i ? "M9 5a3 3 0 0 1 6 0v5M9 9v2a3 3 0 0 0 5 2M5 10v1a7 7 0 0 0 12 5M12 18v4M3 3l18 18"
                   : "M3 10v4m4-8v12m5-15v18m5-14v10m4-7v4";
    tile.innerHTML = '<b>'+name[0]+'</b><span>'+name+'<svg viewBox="0 0 24 24"><path d="'+path+'"/></svg></span>';
    tile.setAttribute("aria-label", name + (i ? ", микрофон выключен" : ", преподаватель"));
    $(".participants").append(tile);
  }

  // Каждая фраза привязана к слайду. Конспект содержит только пройденную часть.
  const cues = [
    [0, 0, "Давайте разберём, как браузер получает расписание занятий."],
    [3, 0, "Вы открываете личный кабинет. Откуда он знает, какая у вас первая пара?"],
    [7, 1, "Посмотрите на верхнюю стрелку. Браузер отправляет запрос GET /schedule."],
    [11, 1, "GET означает, что мы запрашиваем данные. А /schedule — путь к расписанию."],
    [15, 1, "Обратно приходит ответ. Код 200 OK означает, что запрос выполнен успешно."],
    [19, 1, "Внизу пример JSON. Первая пара в десять утра, предмет — веб-разработка."],
    [23, 2, "Посмотреть ответ можно на вкладке «Сеть» в инструментах разработчика."],
    [27, 2, "Дома найдите запрос schedule и проверьте его статус."]
  ];
  const messages = [...chat.querySelectorAll("div")];
  const messageTimes = [0, 0, 10, 16, 26];
  const duration = 30000;
  let timer, started, elapsed = 0;
  const marked = new Set();
  const mode = () => dialog.dataset.state;
  const time = sec => "00:" + String(sec).padStart(2, "0");
  function expand(open) {
    popup.hidden = !open;
    toggle.setAttribute("aria-expanded", String(open));
    toggle.title = open ? "Свернуть расширение" : "Открыть расширение";
    if (!open) toggle.focus({preventScroll:true});
  }
  toggle.onclick = () => expand(popup.hidden);
  $("#dGo").onclick = () => expand(false);
  $("#dTheme").onclick = () => {
    $("#dTheme").setAttribute("aria-pressed", String(popup.classList.toggle("light")));
  };

  const previews = {
    calendar: ["Сегодня · 10:00", "Основы веб-разработки. В календаре расширения можно настроить напоминание и добавить ссылку на пару."],
    subjects: ["Веб-разработка", "В папке предмета хранятся записи, расшифровки и конспекты. Сегодняшняя пара — «Как браузер получает расписание?»"],
    settings: ["Настройки", "В демо можно переключить тему кнопкой вверху. В расширении здесь настраиваются распознавание речи и создание конспектов."],
    weekly: ["Итоги недели", "Здесь собираются темы и задания по всем предметам. Для примера запишите пару и посмотрите, какое задание попадёт в конспект."],
    source: ["Выбор вкладки", "В демо открыта одна встреча. В расширении выберите вкладку, из которой слышно преподавателя."],
    chat: ["Чат по лекциям", "После занятия можно задать вопрос по записи. Например, «Где увидеть код ответа сервера?»"],
    file: ["Загрузка файла", "Если пара уже записана, в расширении можно выбрать файл с компьютера и получить конспект. Здесь используется учебная встреча."],
    redo: ["Пересоздать", "В расширении можно заново составить конспект из сохранённого текста. В демо попробуйте отметить важное звёздочкой."],
    options: ["Параметры записи", "В расширении можно выбрать язык и включить сохранение слайдов. Здесь используется готовый пример без доступа к звуку и экрану."]
  };
  function panel(name) {
    const info = $("#dInfo");
    info.hidden = name === "record";
    $("#dMain").hidden = !info.hidden;
    for (const button of popup.querySelectorAll(".rec-tabs button")) {
      button.setAttribute("aria-pressed", String(button.dataset.panel === name));
    }
    if (!info.hidden) {
      const [title, body] = previews[name];
      info.querySelector("strong").textContent = title;
      info.querySelector("p").textContent = body;
    }
  }
  for (const button of popup.querySelectorAll("[data-panel]")) {
    button.onclick = () => {
      panel(button.dataset.panel);
      if (button.closest("#dMain")) $("#dInfo button").focus({preventScroll:true});
    };
  }
  $("#dInfo button").onclick = () => {
    panel("record");
    popup.querySelector(".rec-tabs button").focus({preventScroll:true});
  };
  function result(notes) {
    live.hidden = notes;
    paper.hidden = !notes;
    $("#dText").setAttribute("aria-pressed", String(!notes));
    $("#dNotes").setAttribute("aria-pressed", String(notes));
  }
  $("#dText").onclick = () => result(false);
  $("#dNotes").onclick = () => result(true);
  function showMode(next) {
    clearInterval(timer);
    dialog.dataset.state = next;
    const ready = next === "ready", done = next === "done", paused = next === "paused";
    rec.hidden = hint.hidden = !ready;
    clock.hidden = ready;
    star.hidden = stop.hidden = pause.hidden = ready || done;
    pause.title = paused ? "Продолжить" : "Пауза";
    pause.setAttribute("aria-label", pause.title);
    again.hidden = $(".rec-results").hidden = $(".rec-controls a").hidden = !done;
    live.hidden = ready || done;
    paper.hidden = !done;
    state.textContent = {ready:"", recording:"Идёт запись", paused:"На паузе", done:"Конспект готов"}[next];
  }
  const points = [null, null, [60,46], [42,46], [52,64], [34,93], [39,43], [58,72]];
  function showSlide(index) {
    const current = cues[index][1];
    slides.forEach((slide, i) => { slide.hidden = i !== current; });
    $("#dPage").textContent = (current + 1) + " / " + slides.length;
    const point = points[index];
    pointer.hidden = !point;
    if (point) {
      pointer.style.left = point[0] + "%";
      pointer.style.top = point[1] + "%";
    }
  }
  function stage(sec) {
    showSlide(cues.findLastIndex(([at]) => at <= sec));
    messages.forEach((message, i) => {
      const hidden = sec < messageTimes[i];
      if (message.hidden === hidden) return;
      const follow = chat.scrollHeight - chat.clientHeight - chat.scrollTop < 10;
      message.hidden = hidden;
      if (follow && !hidden) chat.scrollTop = chat.scrollHeight;
    });
  }
  function update() {
    if (!dialog.open || mode() !== "recording") return;
    elapsed = Math.min(Math.max(0, performance.now() - started), duration);
    const seconds = Math.floor(elapsed / 1000);
    if (clock.textContent === time(seconds) && live.childElementCount) return;
    clock.textContent = time(seconds);
    stage(seconds);
    const follow = live.scrollHeight - live.clientHeight - live.scrollTop < 10;
    while (live.childElementCount < cues.length && cues[live.childElementCount][0] <= seconds) {
      const [at, , text] = cues[live.childElementCount];
      const phrase = document.createElement("p");
      const stamp = document.createElement("time");
      stamp.textContent = time(at);
      phrase.append(stamp, text);
      live.append(phrase);
      star.setAttribute("aria-pressed", "false");
    }
    if (follow) live.scrollTop = live.scrollHeight;
    if (elapsed >= duration) finish();
  }
  function play() {
    showMode("recording");
    started = performance.now() - elapsed;
    timer = setInterval(update, 200);
    update();
  }
  function begin() {
    elapsed = 0;
    marked.clear();
    live.replaceChildren();
    paper.replaceChildren();
    chat.scrollTop = 0;
    play();
    pause.focus({preventScroll:true});
  }
  function stampButton(i) {
    const stamp = document.createElement("button");
    stamp.textContent = time(cues[i][0]);
    stamp.title = "Показать слайд";
    stamp.setAttribute("aria-label", "Показать слайд на " + stamp.textContent);
    stamp.onclick = () => {
      showSlide(i);
      dialog.scrollTop = 0;
    };
    return stamp;
  }
  function finish() {
    const returnFocus = $("#dMain").contains(document.activeElement);
    showMode("done");
    const count = live.childElementCount;
    const note = (text, kind = "") => {
      const p = document.createElement("p");
      p.className = kind;
      p.textContent = text;
      paper.append(p);
      return p;
    };
    note("Получение расписания через HTTP");
    live.querySelectorAll("time").forEach((stamp,i) => stamp.replaceWith(stampButton(i)));
    if (count >= 8) note("На дом — найти запрос schedule и проверить его статус.", "task-note");
    for (const i of [...marked].sort((a,b) => a-b)) {
      note(cues[i][2], "important").prepend("★ ", stampButton(i));
    }
    if (count < 3 && !marked.size) note("Тема занятия — как браузер узнаёт время первой пары из расписания.");
    if (count >= 3) note("Браузер запрашивает расписание у сервера с помощью GET /schedule.");
    if (count >= 5) note("Код 200 OK означает, что запрос выполнен успешно.");
    if (count >= 6) note("В примере сервер вернул JSON. В 10:00 начинается веб-разработка.");
    if (count >= 7) note("Ответ виден на вкладке «Сеть» в инструментах разработчика.");
    toggle.title = popup.hidden ? "Открыть готовый конспект" : "Свернуть расширение";
    result(true);
    paper.scrollTop = live.scrollTop = 0;
    if (returnFocus) again.focus({preventScroll:true});
  }
  rec.onclick = again.onclick = begin;
  pause.onclick = () => {
    if (mode() === "paused") return play();
    update();
    if (mode() === "recording") showMode("paused");
  };
  stop.onclick = () => {
    update();
    if (mode() !== "done") finish();
  };
  star.onclick = () => {
    const i = live.childElementCount - 1;
    const active = live.lastElementChild.classList.toggle("star");
    if (active) marked.add(i); else marked.delete(i);
    star.setAttribute("aria-pressed", String(active));
  };
  for (const trigger of document.querySelectorAll('#preview,#sample,[href="#demo"]')) {
    trigger.onclick = event => {
      event.preventDefault();
      video.pause();
      panel("record");
      expand(true);
      showMode("ready");
      stage(0);
      clock.textContent = time(0);
      dialog.showModal();
      dialog.scrollTop = chat.scrollTop = 0;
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
