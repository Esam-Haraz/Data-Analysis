/* Lavender presentation only. Existing datasets, charts, queries and routes stay intact. */
(() => {
  "use strict";
  const root = document.documentElement;
  const scriptUrl = document.currentScript.src;
  const reduce = matchMedia("(prefers-reduced-motion: reduce)");
  const fine = matchMedia("(hover: hover) and (pointer: fine)");
  const connection = navigator.connection;
  const ar = () => root.lang.startsWith("ar");
  const local = (en, arabic) => ar() ? arabic : en;
  const controls = ".ds-btn,.ds-icon-btn,.data-footer-links a,.ds-footer-links a,.ds-project-nav a,.data-back";

  if (!document.querySelector(".data-ribbon-bg")) {
    const background = document.createElement("div");
    background.className = "data-ribbon-bg";
    background.setAttribute("aria-hidden","true");
    background.innerHTML = `<svg viewBox="0 0 1440 1000" preserveAspectRatio="xMidYMid slice" focusable="false" aria-hidden="true">
      <g class="data-ribbon-group">
        <path class="data-ribbon-halo" d="M-160 940C300 1060 180 230 670 470S1180 610 1580-180"/>
        <path d="M-160 940C300 1060 180 230 670 470S1180 610 1580-180"/>
        <path d="M-180 960C280 1080 200 260 690 490S1200 630 1600-160" opacity=".65"/>
        <path d="M-140 920C320 1040 160 200 650 450S1160 590 1560-200" opacity=".4"/>
        <path d="M-120 900C340 1020 140 170 630 430S1140 570 1540-220" opacity=".2"/>
      </g>
      <g class="data-ribbon-group data-ribbon-group-alt">
        <path class="data-ribbon-halo" d="M-180 190C390-180 350 930 960 740S1270 120 1630 290"/>
        <path d="M-180 190C390-180 350 930 960 740S1270 120 1630 290"/>
        <path d="M-180 210C370-160 370 950 980 760S1290 140 1630 310" opacity=".55"/>
        <path d="M-180 170C410-200 330 910 940 720S1250 100 1630 270" opacity=".3"/>
      </g>
    </svg>`;
    document.body.prepend(background);
  }
  function motionPolicy() {
    root.classList.toggle("data-static",reduce.matches || Boolean(connection && connection.saveData));
  }
  motionPolicy();
  reduce.addEventListener("change",motionPolicy);
  connection?.addEventListener("change",motionPolicy);

  const theme = document.getElementById("ds-theme-toggle");
  if (theme) {
    const label = theme.querySelector("[data-theme-label]");
    if (label) label.classList.add("ds-sr-only");
    theme.insertAdjacentHTML("beforeend",`<svg class="data-theme-icon data-theme-sun" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.5 1.5m11 11L19 19M5 19l1.5-1.5m11-11L19 5"/></svg><svg class="data-theme-icon data-theme-moon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><path d="M20.8 13.1A8.6 8.6 0 0 1 10.9 3.2 8.8 8.8 0 1 0 20.8 13.1Z"/></svg>`);
  }
  // Add a way back without changing the existing case-study text or section order.
  const hero = document.querySelector("#sec-hero .ds-container");
  if (hero && !hero.querySelector(".data-back")) {
    const back = document.createElement("a");
    back.href = new URL("../../",scriptUrl).href;
    back.className = "data-back data-sweep";
    hero.prepend(back);
  }
  document.querySelectorAll(controls).forEach(el=>el.classList.add("data-magnetic","data-sweep"));
  document.querySelectorAll(".analysis-card").forEach(el=>el.classList.add("data-card-tilt"));

  const headings = document.querySelectorAll(".data-heading,.ds-section-title");
  if ("IntersectionObserver" in window) {
    const observer = new IntersectionObserver(entries=>entries.forEach(entry=>{
      entry.target.classList.toggle("is-in-view",entry.isIntersecting);
    }),{rootMargin:"40px"});
    headings.forEach(el=>observer.observe(el));
  }

  // One delegated pointer handler and one on-demand settling loop for every control.
  const states = new Map();
  let frame=0,lastTime=0,activeControl=null,activeCard=null;
  const movable = () => fine.matches && !reduce.matches && !document.hidden;
  function stateFor(el,card) {
    if (!states.has(el)) states.set(el,{el,card,x:0,y:0,rx:0,ry:0,tx:0,ty:0,trx:0,try:0});
    return states.get(el);
  }
  function settle(el) {
    const state=states.get(el);
    if(state) state.tx=state.ty=state.trx=state.try=0;
  }
  function animate(time) {
    frame=0;
    if(!movable()) {reset();return;}
    const elapsed=lastTime?Math.min(time-lastTime,48):16;
    lastTime=time;
    const blend=1-Math.exp(-elapsed/72);
    let moving=false;
    states.forEach((state,el)=>{
      for(const [value,target] of [["x","tx"],["y","ty"],["rx","trx"],["ry","try"]]) {
        state[value]+=(state[target]-state[value])*blend;
        if(Math.abs(state[target]-state[value])<.025)state[value]=state[target];
        else moving=true;
      }
      el.style.setProperty("--mag-x",`${state.x.toFixed(2)}px`);
      el.style.setProperty("--mag-y",`${state.y.toFixed(2)}px`);
      if(state.card) {
        el.style.setProperty("--tilt-x",`${state.rx.toFixed(2)}deg`);
        el.style.setProperty("--tilt-y",`${state.ry.toFixed(2)}deg`);
      }
      if(![state.x,state.y,state.rx,state.ry,state.tx,state.ty,state.trx,state.try].some(Boolean))states.delete(el);
    });
    if(moving)frame=requestAnimationFrame(animate);
    else lastTime=0;
  }
  function schedule() {if(!frame&&movable())frame=requestAnimationFrame(animate);}
  function target(el,event,card) {
    const r=el.getBoundingClientRect();
    const x=Math.max(-1,Math.min(1,(event.clientX-r.left)/Math.max(1,r.width)*2-1));
    const y=Math.max(-1,Math.min(1,(event.clientY-r.top)/Math.max(1,r.height)*2-1));
    const s=stateFor(el,card),travel=card?4:el.matches(".ds-icon-btn")?2:9;
    s.tx=x*travel;s.ty=y*travel;
    if(card) {s.trx=-y*4;s.try=x*4;}
    else {
      el.style.setProperty("--sweep-x",`${((x+1)*50).toFixed(1)}%`);
      el.style.setProperty("--sweep-y",`${((y+1)*50).toFixed(1)}%`);
      el.style.setProperty("--sweep-size",`${Math.ceil(Math.hypot(r.width,r.height)*2)}px`);
    }
  }
  document.addEventListener("pointermove",event=>{
    if(!movable()||event.pointerType==="touch")return;
    const control=event.target.closest(controls),card=event.target.closest(".data-card-tilt");
    if(activeControl!==control)settle(activeControl);
    if(activeCard!==card)settle(activeCard);
    activeControl=control;activeCard=card;
    if(control&&!control.matches(":disabled"))target(control,event,false);
    if(card)target(card,event,true);
    schedule();
  },{passive:true});
  function reset() {
    if(frame)cancelAnimationFrame(frame);
    frame=lastTime=0;
    states.forEach(s=>["--mag-x","--mag-y","--tilt-x","--tilt-y"].forEach(key=>s.el.style.removeProperty(key)));
    states.clear();activeControl=activeCard=null;
  }
  document.addEventListener("pointerout",event=>{
    if(!event.relatedTarget){settle(activeControl);settle(activeCard);activeControl=activeCard=null;schedule();}
  });
  addEventListener("blur",reset);
  addEventListener("scroll",reset,{passive:true});
  reduce.addEventListener("change",reset);
  fine.addEventListener("change",reset);

  // The core records the raw ratio; this presentation eases the visible top line.
  const progressBar = document.querySelector(".ds-top-progress-fill,.ds-mobile-progress-fill");
    let progressFrame=0,shown=0,wanted=0,progressTime=0;
  function updateRail() {
    document.querySelectorAll(".ds-rail-node").forEach(link=>{
      if(link.classList.contains("is-active"))link.setAttribute("aria-current","location");
      else link.removeAttribute("aria-current");
    });
  }
  function easeProgress(time) {
    progressFrame=0;
    if(document.hidden){progressTime=0;return;}
    const dt=progressTime?Math.min(time-progressTime,48):16;
    progressTime=time;
    shown+=(wanted-shown)*(1-Math.exp(-dt/100));
    if(Math.abs(wanted-shown)<.001)shown=wanted;
    progressBar?.style.setProperty("--data-progress",shown.toFixed(4));
    updateRail();
    if(shown!==wanted)progressFrame=requestAnimationFrame(easeProgress);
    else progressTime=0;
  }
  function readProgress() {
    // On touchscreens the core already updates the line once per frame.
    if (!fine.matches || innerWidth <= 800) {
      if (progressFrame) cancelAnimationFrame(progressFrame);
      progressFrame = 0;
      progressBar?.style.removeProperty("--data-progress");
      return;
    }
    const height=Math.max(root.scrollHeight-innerHeight,0);
    wanted=height?Math.max(0,Math.min(1,scrollY/height)):0;
    if(reduce.matches) {
      shown=wanted;progressBar?.style.setProperty("--data-progress",shown.toFixed(4));
      requestAnimationFrame(updateRail);
    } else if(!progressFrame)progressFrame=requestAnimationFrame(easeProgress);
  }
  addEventListener("scroll",readProgress,{passive:true});
  addEventListener("resize",()=>{reset();readProgress();},{passive:true});
  reduce.addEventListener("change",readProgress);
  function visibility() {
    root.classList.toggle("data-tab-hidden",document.hidden);
    if(document.hidden) {
      reset();
      if(progressFrame)cancelAnimationFrame(progressFrame);
      progressFrame=progressTime=0;
    } else readProgress();
  }
  document.addEventListener("visibilitychange",visibility);
  visibility();

  function syncLabels() {
    const nav=document.getElementById("ds-mini-graph");
    if(nav)nav.setAttribute("aria-label",local("Navigate the four sites","التنقل بين المواقع الأربعة"));
    document.querySelector(".ds-brand")?.setAttribute("aria-label",local("Data Analysis home","الرئيسية لتحليل البيانات"));
    document.querySelector(".data-hero-visual")?.setAttribute("aria-label",local("Featured supply-chain dashboard preview","معاينة لوحة سلسلة الإمداد المميزة"));
    document.querySelector(".data-stats")?.setAttribute("aria-label",local("Case study overview","نظرة عامة على الدراسات"));
    document.querySelector(".data-footer-links")?.setAttribute("aria-label",local("Case study links","روابط دراسات الحالة"));
    document.querySelector(".ds-rail")?.setAttribute("aria-label",local("Case study sections","أقسام دراسة الحالة"));
    document.querySelectorAll(".data-back").forEach(el=>{el.textContent=local("← All case studies","كل دراسات الحالة →");});
    document.querySelectorAll(".analysis-card-image").forEach(link=>{
      const title=link.closest(".analysis-card")?.querySelector("h3")?.textContent;
      if(title)link.setAttribute("aria-label",local("Read case study: ","اقرأ دراسة الحالة: ")+title);
    });
    document.querySelectorAll(".ds-rail-node").forEach(link=>{
      const section=document.getElementById(link.dataset.target);
      const title=section?.querySelector("h1,h2")?.textContent.trim();
      if(title){link.setAttribute("aria-label",title);link.title=title;}
    });
    document.querySelectorAll(".ds-dash-trigger").forEach(button=>{
      const image=button.querySelector("img");
      if(image)button.setAttribute("aria-label",local("Enlarge image: ","تكبير الصورة: ")+image.alt);
    });
    // Existing chart numbers and accessible data tables remain unchanged.
    document.querySelectorAll(".ds-bar-chart").forEach(chart=>{
      const title=chart.closest(".ds-finding-card")?.querySelector(".ds-finding-title")?.textContent.trim();
      if(title)chart.setAttribute("aria-label",title);
    });
    const footer=document.querySelector(".ds-footer");
    if(footer)footer.querySelectorAll("nav").forEach(el=>el.setAttribute("aria-label",local("Case study navigation","التنقل بين الدراسات")));
    let meta=document.querySelector('meta[name="theme-color"]');
    if(!meta){meta=document.createElement("meta");meta.name="theme-color";document.head.append(meta);}
    meta.content=getComputedStyle(root).getPropertyValue("--bg-paper").trim();
    reset();readProgress();
  }
  new MutationObserver(syncLabels).observe(root,{attributes:true,attributeFilter:["lang","data-theme"]});
  syncLabels();
})();
