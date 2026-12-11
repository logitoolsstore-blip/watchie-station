/* Watchie Station: one dropdown design for the whole site.
   Every <select> on the shop and back office is shown with this picker automatically.
   The real <select> stays in the page (hidden), so values, forms and "change" events keep working. */
(function(){
if(window.wsDD)return;
const css=`
.wsdd-t{display:flex;align-items:center;gap:10px;width:100%;min-height:48px;padding:0 14px;border:1px solid var(--line,#e5e5ea);border-radius:14px;background:var(--bg,#fff);color:var(--ink,#1d1d1f);font:inherit;font-size:15px;font-weight:600;text-align:left;cursor:pointer;transition:border-color .15s,box-shadow .15s,transform .1s}
.wsdd-t:hover{border-color:color-mix(in srgb,var(--ink,#1d1d1f) 35%,transparent)}
.wsdd-t:active{transform:scale(.99)}
.wsdd-t:focus-visible,.wsdd-t[aria-expanded=true]{outline:none;border-color:var(--ink,#1d1d1f);box-shadow:0 0 0 4px color-mix(in srgb,var(--ink,#1d1d1f) 10%,transparent)}
.wsdd-t .wsdd-v{flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.wsdd-t .wsdd-l{display:block;font-size:11px;font-weight:600;color:var(--mute,#6e6e73);line-height:1.1;margin-bottom:1px}
.wsdd-t .wsdd-c{flex:none;width:26px;height:26px;border-radius:50%;display:grid;place-items:center;background:var(--stage,#f2f2f5);transition:transform .25s cubic-bezier(.2,.8,.2,1)}
.wsdd-t[aria-expanded=true] .wsdd-c{transform:rotate(180deg)}
.wsdd-t.sm{min-height:36px;padding:0 6px 0 10px;font-size:14px;border-radius:10px;gap:6px;width:auto}
.wsdd-t.sm .wsdd-c{width:22px;height:22px}
.wsdd-t:disabled{opacity:.5;cursor:default}
.wsdd-bd{position:fixed;inset:0;z-index:9998;background:rgba(0,0,0,0);transition:background .2s}
.wsdd-bd.wsdd-sh{background:rgba(0,0,0,.35)}
.wsdd-p{position:fixed;z-index:9999;background:var(--bg,#fff);color:var(--ink,#1d1d1f);border:1px solid var(--line,#e5e5ea);border-radius:18px;box-shadow:0 24px 60px -18px rgba(0,0,0,.45),0 2px 8px rgba(0,0,0,.06);padding:6px;display:flex;flex-direction:column;max-height:min(420px,70vh);overflow:hidden;animation:wsddIn .18s cubic-bezier(.2,.8,.2,1)}
.wsdd-p.up{animation-name:wsddUp}
.wsdd-p.wsdd-sh{left:0!important;right:0;bottom:0;top:auto!important;width:auto!important;border-radius:22px 22px 0 0;max-height:75vh;padding:8px 8px calc(12px + env(safe-area-inset-bottom));animation:wsddSheet .26s cubic-bezier(.2,.8,.2,1)}
.wsdd-p.wsdd-sh::before{content:"";display:block;width:40px;height:5px;border-radius:9px;background:var(--line,#ddd);margin:2px auto 8px}
.wsdd-h{font-size:13px;font-weight:700;color:var(--mute,#6e6e73);padding:4px 10px 6px}
.wsdd-s{margin:0 2px 6px;min-height:42px;border-radius:12px;border:1px solid var(--line,#e5e5ea);padding:0 12px;font:inherit;font-size:16px;background:var(--stage,#f5f5f7);color:inherit;width:auto}
.wsdd-s:focus{outline:none;border-color:var(--ink,#1d1d1f);background:var(--bg,#fff)}
.wsdd-ul{overflow:auto;overscroll-behavior:contain;display:grid;gap:2px;padding:0;margin:0;list-style:none}
.wsdd-o{display:flex;align-items:center;gap:10px;min-height:46px;padding:8px 12px;border-radius:12px;font-size:15px;cursor:pointer;transition:background .12s}
.wsdd-o .wsdd-ot{flex:1;min-width:0}
.wsdd-o .wsdd-k{flex:none;width:22px;height:22px;border-radius:50%;display:grid;place-items:center;opacity:0;transform:scale(.6);transition:all .18s;background:var(--ink,#1d1d1f);color:var(--bg,#fff)}
.wsdd-o.act{background:var(--stage,#f2f2f5)}
.wsdd-o[aria-selected=true]{font-weight:700}
.wsdd-o[aria-selected=true] .wsdd-k{opacity:1;transform:none}
.wsdd-o[aria-disabled=true]{opacity:.4;cursor:default}
.wsdd-g{font-size:12px;font-weight:700;color:var(--mute,#6e6e73);padding:8px 12px 2px;text-transform:uppercase;letter-spacing:.04em}
.wsdd-none{padding:14px;color:var(--mute,#6e6e73);font-size:14px;text-align:center}
@keyframes wsddIn{from{opacity:0;transform:translateY(-6px) scale(.98)}to{opacity:1;transform:none}}
@keyframes wsddUp{from{opacity:0;transform:translateY(6px) scale(.98)}to{opacity:1;transform:none}}
@keyframes wsddSheet{from{transform:translateY(100%)}to{transform:none}}
@media(prefers-reduced-motion:reduce){.wsdd-p,.wsdd-t .wsdd-c{animation:none!important;transition:none!important}}
select.wsdd-n{position:absolute!important;opacity:0!important;pointer-events:none!important;width:1px!important;height:1px!important;min-height:0!important;padding:0!important;border:0!important;margin:0!important}
`;
const st=document.createElement("style");st.textContent=css;document.head.appendChild(st);
const CHEV='<svg width="14" height="14" viewBox="0 0 24 24" aria-hidden="true"><path d="M6 9l6 6 6-6" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/></svg>';
const TICK='<svg width="13" height="13" viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/></svg>';
const esc=s=>String(s==null?"":s).replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
const label=sel=>{const o=sel.options[sel.selectedIndex];return o?o.textContent:""};
const small=sel=>!!sel.closest("table, .tbar, .pr2, .dt")||sel.classList.contains("sm");

function sync(sel){const b=sel._wsdd;if(!b)return;b.querySelector(".wsdd-v").textContent=label(sel)||"—";b.disabled=sel.disabled;b.hidden=sel.hidden||sel.style.display==="none"}
function enhance(sel){if(sel._wsdd||sel.multiple||sel.size>1||sel.dataset.native!==undefined)return;
  const b=document.createElement("button");b.type="button";b.className="wsdd-t"+(small(sel)?" sm":"");
  b.setAttribute("aria-haspopup","listbox");b.setAttribute("aria-expanded","false");
  const al=sel.getAttribute("aria-label")||(sel.id&&document.querySelector(`label[for="${CSS.escape(sel.id)}"]`)?.textContent)||"";
  if(al)b.setAttribute("aria-label",al+": "+label(sel));
  b.innerHTML=`<span class="wsdd-v"></span><span class="wsdd-c">${CHEV}</span>`;
  sel.classList.add("wsdd-n");sel.tabIndex=-1;sel.setAttribute("aria-hidden","true");
  sel.after(b);sel._wsdd=b;b._sel=sel;sync(sel);
  b.addEventListener("click",e=>{e.preventDefault();e.stopPropagation();open(sel)});
  b.addEventListener("keydown",e=>{if(["ArrowDown","ArrowUp","Enter"," "].includes(e.key)){e.preventDefault();open(sel)}});
  sel.addEventListener("change",()=>sync(sel));
  new MutationObserver(()=>sync(sel)).observe(sel,{attributes:true,attributeFilter:["hidden","disabled","style"],childList:true,subtree:true});
}
let cur=null;
function close(focus){if(!cur)return;const{sel,bd,p}=cur;cur=null;bd.remove();p.remove();if(sel._wsdd){sel._wsdd.setAttribute("aria-expanded","false");if(focus)sel._wsdd.focus()}}
function open(sel){close();const b=sel._wsdd;if(!b||b.disabled)return;
  const sheet=window.innerWidth<700;
  const bd=document.createElement("div");bd.className="wsdd-bd"+(sheet?" wsdd-sh":"");
  const p=document.createElement("div");p.className="wsdd-p"+(sheet?" wsdd-sh":"");p.setAttribute("role","dialog");
  const opts=[...sel.options];const many=opts.length>8;
  const title=b.getAttribute("aria-label")?b.getAttribute("aria-label").split(":")[0]:"";
  p.innerHTML=`${sheet&&title?`<div class="wsdd-h">${esc(title)}</div>`:""}${many?`<input class="wsdd-s" type="search" placeholder="🔍" aria-label="Search" autocomplete="off">`:""}<ul class="wsdd-ul" role="listbox"></ul>`;
  const ul=p.querySelector("ul"),q=p.querySelector(".wsdd-s");
  const draw=()=>{const f=(q&&q.value||"").trim().toLowerCase();let html="",lastG=null,n=0;
    opts.forEach((o,i)=>{if(f&&!o.textContent.toLowerCase().includes(f))return;const g=o.parentElement.tagName==="OPTGROUP"?o.parentElement.label:null;if(g&&g!==lastG){html+=`<li class="wsdd-g" role="presentation">${esc(g)}</li>`;lastG=g}n++;
      html+=`<li class="wsdd-o" role="option" data-i="${i}" aria-selected="${i===sel.selectedIndex}" ${o.disabled?'aria-disabled="true"':""}><span class="wsdd-ot">${esc(o.textContent)}</span><span class="wsdd-k">${TICK}</span></li>`});
    ul.innerHTML=html||`<li class="wsdd-none">—</li>`;const a=ul.querySelector('[aria-selected=true]')||ul.querySelector(".wsdd-o:not([aria-disabled])");if(a){a.classList.add("act");a.scrollIntoView({block:"nearest"})}};
  draw();document.body.append(bd,p);
  if(!sheet){const r=b.getBoundingClientRect(),w=Math.max(r.width,220),vh=window.innerHeight,below=vh-r.bottom-12,above=r.top-12;
    p.style.width=Math.min(w,window.innerWidth-16)+"px";p.style.left=Math.max(8,Math.min(r.left,window.innerWidth-Math.min(w,window.innerWidth-16)-8))+"px";
    const ph=Math.min(p.scrollHeight,420);if(below<ph&&above>below){p.classList.add("up");p.style.top=Math.max(8,r.top-6-Math.min(ph,above))+"px";p.style.maxHeight=Math.min(420,above)+"px"}else{p.style.top=(r.bottom+6)+"px";p.style.maxHeight=Math.max(160,Math.min(420,below))+"px"}}
  b.setAttribute("aria-expanded","true");cur={sel,bd,p};
  const pickI=i=>{const o=opts[i];if(!o||o.disabled)return;if(sel.selectedIndex!==i){sel.selectedIndex=i;sel.dispatchEvent(new Event("input",{bubbles:true}));sel.dispatchEvent(new Event("change",{bubbles:true}))}sync(sel);close(true)};
  ul.addEventListener("click",e=>{const li=e.target.closest(".wsdd-o");if(li)pickI(+li.dataset.i)});
  ul.addEventListener("mousemove",e=>{const li=e.target.closest(".wsdd-o");if(li&&!li.classList.contains("act")){ul.querySelector(".act")?.classList.remove("act");li.classList.add("act")}});
  bd.addEventListener("click",()=>close(true));
  if(q){q.addEventListener("input",draw);if(!sheet)setTimeout(()=>q.focus(),0)}
  p.addEventListener("keydown",e=>{const L=[...ul.querySelectorAll(".wsdd-o:not([aria-disabled])")];let k=L.findIndex(x=>x.classList.contains("act"));
    if(e.key==="Escape"){e.preventDefault();e.stopPropagation();close(true)}
    else if(e.key==="ArrowDown"||e.key==="ArrowUp"){e.preventDefault();k=e.key==="ArrowDown"?Math.min(L.length-1,k+1):Math.max(0,k-1);L.forEach(x=>x.classList.remove("act"));if(L[k]){L[k].classList.add("act");L[k].scrollIntoView({block:"nearest"})}}
    else if(e.key==="Enter"){e.preventDefault();const a=L[k];if(a)pickI(+a.dataset.i)}
    else if(e.key==="Tab"){close(false)}});
  if(!q){p.tabIndex=-1;setTimeout(()=>p.focus({preventScroll:true}),0)}
}
window.addEventListener("resize",()=>{if(cur&&!cur.p.classList.contains("wsdd-sh"))close(false)});
document.addEventListener("scroll",e=>{if(cur&&!cur.p.contains(e.target)&&!cur.p.classList.contains("wsdd-sh"))close(false)},true);
const scan=root=>{(root.querySelectorAll?root:document).querySelectorAll("select").forEach(enhance);if(root.tagName==="SELECT")enhance(root)};
new MutationObserver(ms=>{for(const m of ms)for(const n of m.addedNodes)if(n.nodeType===1)scan(n)}).observe(document.documentElement,{childList:true,subtree:true});
document.readyState==="loading"?document.addEventListener("DOMContentLoaded",()=>scan(document)):scan(document);
window.wsDD={open,close,sync,scan};
})();
