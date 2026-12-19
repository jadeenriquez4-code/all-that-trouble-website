/* One record per book. Set the edition-specific cover, wrap, ISBN, publication date and purchase URL when final assets and details are supplied. The UI hides unavailable images and purchase options. */
const catalogue={
  "his-hand":{
    en:{title:"All That Trouble Just to Hold His Hand",label:"English",front:"/assets/his-hand-en-front.webp",back:"/assets/his-hand-en-back.webp",wrap:"/assets/his-hand-en-wrap.webp",isbn:null,release:null,purchase:{paperback:"https://www.lulu.com/shop/jade-enriquez-and-alejandra-laria-aleaga/all-that-trouble-just-to-hold-his-hand/paperback/product-2myevd8.html",hardcover:"https://www.lulu.com/shop/jade-enriquez-and-alejandra-laria-aleaga/all-that-trouble-just-to-hold-his-hand/hardcover/product-45zj5q2.html",ebook:"https://www.lulu.com/shop/jpm-enriquez-and-alejandra-laria-aleaga/all-that-trouble-just-to-hold-his-hand/ebook/product-kvqj955.html"}},
    fr:{title:"Tout ce chemin pour lui tenir la main",label:"Français",front:"/assets/his-hand-fr-front.webp",back:"/assets/his-hand-fr-back.webp",wrap:"/assets/his-hand-fr-wrap.webp",isbn:null,release:null,purchase:null}
  }
};
const textItems=[...document.querySelectorAll("[data-fr]")];
textItems.forEach(e=>e.dataset.en=e.textContent);
const ariaItems=[...document.querySelectorAll("[data-fr-aria]")];
ariaItems.forEach(e=>e.dataset.enAria=e.getAttribute("aria-label"));
const innerLinks=[...document.querySelectorAll("a[data-language-link]")];
innerLinks.forEach(e=>e.dataset.baseHref=e.getAttribute("href"));
let language=new URL(location.href).searchParams.get("lang")==="fr"?"fr":"en";
function setLanguage(next,updateUrl=true){
  language=next==="fr"?"fr":"en";
  const fr=language==="fr";
  document.documentElement.lang=language;
  if(!document.querySelector("main[data-book]"))document.title=(fr?"Tout ce chemin":"All That Trouble")+" | JPM. Enriquez";
  textItems.forEach(e=>e.textContent=e.dataset[language]);
  ariaItems.forEach(e=>e.setAttribute("aria-label",fr?e.dataset.frAria:e.dataset.enAria));
  const toggle=document.getElementById("lang");
  toggle.textContent=fr?"EN":"FR";
  toggle.setAttribute("aria-label",fr?"Afficher en anglais":"Switch to French");
  document.querySelectorAll("[data-set-lang]").forEach(e=>e.setAttribute("aria-pressed",String(e.dataset.setLang===language)));
  innerLinks.forEach(e=>{const url=new URL(e.dataset.baseHref,location.href);if(fr)url.searchParams.set("lang","fr");else url.searchParams.delete("lang");e.href=url.pathname+url.search+url.hash;});
  document.querySelectorAll("[data-book]").forEach(section=>{
    const record=catalogue[section.dataset.book]?.[language];if(!record)return;
    section.querySelectorAll("[data-cover]").forEach(figure=>{
      const img=figure.querySelector(".cover-image"),placeholder=figure.querySelector(".cover-placeholder");
      placeholder.hidden=!!record.front;img.hidden=!record.front;
      img.onerror=()=>{img.hidden=true;placeholder.hidden=false;};
      if(record.front){img.src=record.front;img.alt=fr?"Première de couverture de "+record.title:"Front cover of "+record.title;}else{img.removeAttribute("src");img.alt="";}
    });
    section.querySelectorAll("[data-gallery]").forEach(el=>{
      el.hidden=!record.back&&!record.wrap;
      el.querySelectorAll("[data-gallery-image]").forEach(figure=>{
        const kind=figure.dataset.galleryImage,src=record[kind],img=figure.querySelector("img"),link=figure.querySelector("a");
        figure.hidden=!src;
        if(src){
          img.alt=(kind==="back"?(fr?"Quatrième de couverture de ":"Back cover of "):(fr?"Couverture complète de ":"Full wraparound cover of "))+record.title;
          link.href=src;link.setAttribute("aria-label",img.alt+(fr?" — ouvrir en grand":" — open full size"));
          img.onerror=()=>figure.hidden=true;img.src=src;
        }else{img.removeAttribute("src");link.removeAttribute("href");}
      });
    });
    const label=section.querySelector("[data-edition]");if(label)label.textContent=record.label;
    const release=section.querySelector("[data-release]");if(release)release.textContent=record.release||"";
    const releaseRow=section.querySelector("[data-release-row]");if(releaseRow)releaseRow.hidden=!record.release;
    const availability=section.querySelector("[data-availability]");if(availability){const formats=Object.keys(record.purchase||{}).filter(kind=>record.purchase[kind]).map(kind=>({paperback:fr?"Broché":"Paperback",hardcover:fr?"relié":"hardcover",ebook:fr?"livre numérique":"eBook"})[kind]).filter(Boolean);availability.textContent=formats.length?new Intl.ListFormat(fr?"fr-CA":"en",{style:"long",type:"conjunction"}).format(formats)+(fr?" sur Lulu":" on Lulu"):(fr?"À venir":"Forthcoming");}
    const isbnRow=section.querySelector("[data-isbn-row]");if(isbnRow){isbnRow.hidden=!record.isbn;isbnRow.querySelector("[data-isbn]").textContent=record.isbn||"";}
    section.querySelectorAll("[data-purchase]").forEach(purchase=>{const url=record.purchase?.[purchase.dataset.purchase];purchase.hidden=!url;if(url)purchase.href=url;else purchase.removeAttribute("href");});
    section.querySelectorAll("[data-purchase-options]").forEach(el=>el.hidden=!record.purchase||!Object.values(record.purchase).some(Boolean));
    if(section.tagName==="MAIN")document.title=record.title+" | JPM. Enriquez";
  });
  if(updateUrl){const url=new URL(location.href);if(fr)url.searchParams.set("lang","fr");else url.searchParams.delete("lang");history.replaceState(null,"",url.pathname+url.search+url.hash);}
}
document.getElementById("lang").addEventListener("click",()=>setLanguage(language==="fr"?"en":"fr"));
document.querySelectorAll("[data-set-lang]").forEach(e=>e.addEventListener("click",()=>setLanguage(e.dataset.setLang)));
setLanguage(language,false);


/* Native swipe scrolling, keyboard navigation and accessible controls. */
document.querySelectorAll("[data-excerpts]").forEach(carousel=>{
  const track=carousel.querySelector(".excerpt-track");
  const slides=[...track.querySelectorAll(".excerpt-slide")];
  const controls=carousel.querySelector(".excerpt-controls");
  const prev=carousel.querySelector("[data-excerpt-prev]");
  const next=carousel.querySelector("[data-excerpt-next]");
  const dots=[...carousel.querySelectorAll("[data-excerpt-index]")];
  const status=carousel.querySelector("[data-excerpt-status]");
  let active=0;
  const sync=(index)=>{
    active=Math.max(0,Math.min(slides.length-1,index));
    prev.disabled=active===0;
    next.disabled=active===slides.length-1;
    dots.forEach((dot,i)=>{if(i===active)dot.setAttribute("aria-current","true");else dot.removeAttribute("aria-current");});
    const value=(active+1)+" / "+slides.length;
    if(status.textContent!==value)status.textContent=value;
  };
  const go=(index)=>{
    const target=Math.max(0,Math.min(slides.length-1,index));
    // Set the target immediately so rapid repeated clicks work, then reconcile with actual scrolling.
    sync(target);
    track.scrollTo({left:slides[target].offsetLeft,behavior:matchMedia("(prefers-reduced-motion: reduce)").matches?"auto":"smooth"});
  };
  let timer;
  track.addEventListener("scroll",()=>{clearTimeout(timer);timer=setTimeout(()=>{sync(Math.round(track.scrollLeft/Math.max(1,track.clientWidth)));},120);},{passive:true});
  prev.addEventListener("click",()=>go(active-1));
  next.addEventListener("click",()=>go(active+1));
  dots.forEach(dot=>dot.addEventListener("click",()=>go(Number(dot.dataset.excerptIndex))));
  track.addEventListener("keydown",event=>{
    if(event.key==="ArrowLeft"||event.key==="ArrowRight"||event.key==="Home"||event.key==="End"){
      event.preventDefault();
      go(event.key==="Home"?0:event.key==="End"?slides.length-1:active+(event.key==="ArrowRight"?1:-1));
    }
  });
  if(typeof ResizeObserver!=="undefined")new ResizeObserver(()=>{track.scrollLeft=slides[active].offsetLeft;}).observe(track);
  controls.hidden=false;
  sync(0);
});
