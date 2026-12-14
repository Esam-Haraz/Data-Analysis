const toggle=document.querySelector(".journal button");
if(toggle)toggle.onclick=()=>{
 const table=document.querySelector(".bars").classList.toggle("table");
 toggle.setAttribute("aria-pressed",table);
 toggle.querySelector(".eng").textContent=table?"Chart":"Table";
 toggle.querySelector(".ara").textContent=table?"رسم بياني":"جدول";
};
// Resolve sibling sites when previewing the four folders together.
if(location.protocol==="file:" || ["localhost","127.0.0.1"].includes(location.hostname)){
  const home=new URL("../../",document.currentScript.src);
  const localize=()=>{
    for(const link of document.querySelectorAll('a[href^="https://esam-haraz.github.io/"]')){
      const path=link.href.slice("https://esam-haraz.github.io/".length);
      if(!/^(hub|portfolio|Desktop-Tools|Data-Analysis)\//.test(path))continue;
      const url=new URL(path,home);
      if(location.protocol==="file:" && url.pathname.endsWith("/"))url.pathname+="index.html";
      link.href=url.href;
    }
  };
  localize();
  new MutationObserver(localize).observe(document.body,{childList:true,subtree:true,attributes:true,attributeFilter:["href"]});
}


// Match browser chrome to the current page palette.
function syncChrome(){
  const root=document.documentElement;
  let meta=document.querySelector('meta[name="theme-color"]');
  if(!meta){meta=document.createElement("meta");meta.name="theme-color";document.head.append(meta);}
  meta.content=getComputedStyle(root).getPropertyValue("--paper").trim();
}
syncChrome();
new MutationObserver(syncChrome).observe(document.documentElement,{attributes:true,attributeFilter:["data-theme"]});
