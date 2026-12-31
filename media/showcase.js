(() => {
  const root = document.documentElement;
  const hero = document.querySelector(".hero");
  const demo = document.querySelector("#demo");
  const snow = document.querySelector(".snow");
  const motion = document.querySelector("#motion");
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  const mouse = matchMedia("(hover: hover) and (pointer: fine)");
  let visible = false;
  let muted = false;
  try { muted = localStorage.getItem("paperMotion") === "off"; } catch {}

  function animate(element, frames, options) {
    if (root.dataset.motion === "on" && element.animate) element.animate(frames, options);
  }
  function resetDepth() {
    hero.style.removeProperty("--dx");
    hero.style.removeProperty("--dy");
  }
  function running() {
    const active = visible && !document.hidden && !demo.open && root.dataset.motion === "on";
    root.toggleAttribute("data-running", active);
    if (!active) resetDepth();
  }
  function preference() {
    const enabled = !reduced.matches && !muted;
    root.dataset.motion = enabled ? "on" : "off";
    motion.setAttribute("aria-pressed", String(enabled));
    motion.title = enabled ? "Отключить анимации" : "Включить анимации";
    motion.hidden = reduced.matches;
    if (!enabled) document.querySelector("main").getAnimations({subtree:true}).forEach(a => a.cancel());
    running();
  }
  motion.addEventListener("click", () => {
    muted = !muted;
    try { localStorage.setItem("paperMotion", muted ? "off" : "on"); } catch {}
    preference();
  });
  reduced.addEventListener("change", preference);
  document.addEventListener("visibilitychange", running);
  new MutationObserver(running).observe(demo, {attributes:true, attributeFilter:["open"]});
  preference();

  // Траектории частиц рассчитываются один раз. Вне первого экрана анимация стоит.
  const flakes = document.createDocumentFragment();
  for (let i=0; i<48; i++) {
    const flake = document.createElement("i");
    const sec = 12 + Math.random()*17;
    flake.style.left = Math.random()*100 + "%";
    flake.style.opacity = .35 + Math.random()*.55;
    flake.style.setProperty("--size", (2 + Math.random()*4) + "px");
    flake.style.setProperty("--drift", (Math.random()-.5)*140 + "px");
    flake.style.setProperty("--speed", sec + "s");
    flake.style.setProperty("--delay", -Math.random()*sec + "s");
    flakes.append(flake);
  }
  snow.append(flakes);
  document.querySelectorAll("#wave b").forEach((bar,i) => bar.style.setProperty("--lag", -i*.37+"s"));

  const topObserver = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    running();
  });
  topObserver.observe(hero);

  const reveal = new IntersectionObserver(entries => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;
      const el = entry.target;
      reveal.unobserve(el);
      animate(el, [{opacity:0, transform:"translateY(22px)"}, {opacity:1,transform:"none"}],
        {duration:540, easing:"cubic-bezier(.16,.76,.32,1)"});
    }
  }, {rootMargin:"0px 0px -24px"});
  document.querySelectorAll(".show-title,.examples article,.lesson .col,.film,.platforms article,.offer,#faq")
    .forEach(el => reveal.observe(el));

  // Указатель меняет наклон тетради и положение блика на карточке.
  let frame = 0;
  document.addEventListener("pointermove", e => {
    if (e.pointerType !== "mouse" || !mouse.matches || demo.open || root.dataset.motion !== "on") return;
    const widget = e.target.closest(".examples article");
    cancelAnimationFrame(frame);
    frame = requestAnimationFrame(() => {
      if (root.hasAttribute("data-running")) {
        hero.style.setProperty("--dx", e.clientX / innerWidth * 2 - 1);
        hero.style.setProperty("--dy", e.clientY / innerHeight * 2 - 1);
      }
      if (widget) {
        const rect = widget.getBoundingClientRect();
        widget.style.setProperty("--x", e.clientX-rect.left + "px");
        widget.style.setProperty("--y", e.clientY-rect.top + "px");
      }
    });
  }, {passive:true});
  document.documentElement.addEventListener("pointerleave", resetDepth);

  const stamps = document.querySelectorAll(".stamps button");
  const phrase = document.querySelector(".excerpt-ui p");
  for (const [k, button] of stamps.entries()) {
    for (let i=0; i<26; i++) {
      const bar = document.createElement("i");
      bar.style.height = (4 + Math.abs(Math.cos(i*.41+k)*Math.sin(i*1.7+k))*30) + "px";
      button.firstElementChild.append(bar);
    }
    button.addEventListener("click", () => {
      for (const item of stamps) item.setAttribute("aria-pressed", String(item === button));
      phrase.textContent = button.dataset.quote;
      animate(phrase, [{opacity:.3,transform:"translateY(4px)"},{opacity:1,transform:"none"}], 240);
      animate(button.firstElementChild, [{transform:"scaleY(.35)"},{transform:"scaleY(1)"}], 280);
    });
  }
  const todo = document.querySelector(".todo");
  function count() {
    todo.querySelector("output").textContent = todo.querySelectorAll(":checked").length +
      " из " + todo.querySelectorAll("input").length;
  }
  todo.addEventListener("change", () => {
    count();
    animate(todo.querySelector("output"), [{transform:"scale(.92)"},{transform:"scale(1.09)"},{transform:"none"}], 290);
  });
  window.addEventListener("pageshow", count);

  const study = document.querySelector(".study");
  study.addEventListener("click", () => {
    const flipped = study.getAttribute("aria-pressed") !== "true";
    study.setAttribute("aria-pressed", String(flipped));
    study.firstElementChild.setAttribute("aria-hidden", String(flipped));
    study.lastElementChild.setAttribute("aria-hidden", String(!flipped));
  });

  const stack = document.querySelector(".slide-stack");
  const slides = [...stack.children];
  let index = 0;
  function flip(direction) {
    slides[index].hidden = true;
    index = (index + direction + slides.length) % slides.length;
    slides[index].hidden = false;
    animate(slides[index], [{opacity:.2,transform:"translateX(" + direction*12 + "px) rotate(3deg)"},
      {opacity:1,transform:"none"}], {duration:320,easing:"ease-out"});
  }
  stack.previousElementSibling.onclick = () => flip(-1);
  stack.nextElementSibling.onclick = () => flip(1);
})();
