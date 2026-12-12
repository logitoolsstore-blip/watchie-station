/* Watchie Station - online database (Supabase).
   Turned on when config.js has your Supabase project URL and public anon key.
   - Shop: reads the public "shop" record (products, photos, settings), so every customer sees the same watches.
   - Back office: staff sign in with their Supabase email + password. Orders, stock, buyers and purchases
     live in the private "office" record, which only people in the staff table can read or change.
   - Product photos are uploaded to the public "photos" storage bucket instead of being kept in the browser.
   Without config.js values, everything keeps working on this device only (as before). */
(function(){
const C=window.WS_CLOUD||{},URL0=String(C.url||"").trim().replace(/\/+$/,""),KEY=String(C.anon||"").trim();
const on=!!(URL0&&KEY&&/^https?:\/\//.test(URL0));
const SK="ws-cloud-session",BK="ws-cloud-base";
let sess=null;try{sess=JSON.parse(localStorage.getItem(SK))}catch(e){}
/* new "sb_publishable_" keys go only in the apikey header; old JWT anon keys also work as Bearer */
const H=(auth)=>{const h={apikey:KEY,"Content-Type":"application/json"};if(auth&&sess)h.Authorization="Bearer "+sess.access_token;else if(!KEY.startsWith("sb_"))h.Authorization="Bearer "+KEY;return h};
async function j(r){const tx=await r.text();let d=null;try{d=tx?JSON.parse(tx):null}catch(e){d=tx}if(!r.ok){const m=(d&&(d.error_description||d.msg||d.message||d.error))||("HTTP "+r.status);const e=new Error(m);e.status=r.status;throw e}return d}
function keep(d){sess={access_token:d.access_token,refresh_token:d.refresh_token,exp:Date.now()+((d.expires_in||3600)-60)*1000,email:(d.user&&d.user.email)||(sess&&sess.email)||""};try{localStorage.setItem(SK,JSON.stringify(sess))}catch(e){}}
async function signIn(email,pw){const d=await j(await fetch(URL0+"/auth/v1/token?grant_type=password",{method:"POST",headers:H(false),body:JSON.stringify({email,password:pw})}));keep(d);return sess}
async function fresh(){if(!sess)throw new Error("signed out");if(Date.now()<sess.exp)return;
  try{const d=await j(await fetch(URL0+"/auth/v1/token?grant_type=refresh_token",{method:"POST",headers:H(false),body:JSON.stringify({refresh_token:sess.refresh_token})}));keep(d)}
  catch(e){if(e.status===400||e.status===401){signOut()}throw e}}
function signOut(){const s=sess;sess=null;try{localStorage.removeItem(SK);localStorage.removeItem(BK)}catch(e){}
  if(s)fetch(URL0+"/auth/v1/logout",{method:"POST",headers:{apikey:KEY,Authorization:"Bearer "+s.access_token}}).catch(()=>{})}
async function myRole(){await fresh();const e=encodeURIComponent(String(sess.email||"").toLowerCase());
  const d=await j(await fetch(URL0+"/rest/v1/staff?select=email,name,role&email=ilike."+e,{headers:H(true)}));return d&&d[0]||null}
async function getRow(tbl,id,auth){if(auth)await fresh();const d=await j(await fetch(URL0+"/rest/v1/"+tbl+"?select=data,updated_at&id=eq."+id,{headers:H(auth)}));return d&&d[0]||null}
async function getAt(tbl,id,auth){if(auth)await fresh();const d=await j(await fetch(URL0+"/rest/v1/"+tbl+"?select=updated_at&id=eq."+id,{headers:H(auth)}));return d&&d[0]?d[0].updated_at:null}
async function putRow(tbl,id,data){await fresh();const h=H(true);h.Prefer="resolution=merge-duplicates,return=representation";
  const d=await j(await fetch(URL0+"/rest/v1/"+tbl+"?on_conflict=id&select=id,updated_at",{method:"POST",headers:h,body:JSON.stringify({id,data})}));return d&&d[0]||null}

/* ---- photos: data: URLs are uploaded once and replaced by their public link ---- */
function b64blob(u){const m=/^data:([^;,]+);base64,(.*)$/.exec(u);if(!m)return null;const bin=atob(m[2]),a=new Uint8Array(bin.length);for(let i=0;i<bin.length;i++)a[i]=bin.charCodeAt(i);return new Blob([a],{type:m[1]})}
async function upload(u){const b=b64blob(u);if(!b)return u;await fresh();const ext=b.type==="image/webp"?"webp":b.type==="image/png"?"png":"jpg";
  const path="p/"+Date.now().toString(36)+"-"+Math.random().toString(36).slice(2,8)+"."+ext;
  const r=await fetch(URL0+"/storage/v1/object/photos/"+path,{method:"POST",headers:{apikey:KEY,Authorization:"Bearer "+sess.access_token,"Content-Type":b.type,"cache-control":"31536000"},body:b});
  await j(r);return URL0+"/storage/v1/object/public/photos/"+path}
const upMap=new Map();
function swap(o){if(!upMap.size||!o||typeof o!=="object")return;for(const k of Object.keys(o)){const v=o[k];if(typeof v==="string"){if(upMap.has(v))o[k]=upMap.get(v)}else if(v&&typeof v==="object")swap(v)}}
let photoErr="";
async function liftPhotos(S,prog){const jobs=[],one=(get,set)=>{const v=get();if(typeof v==="string"&&v.startsWith("data:image"))jobs.push(async()=>{try{const u=upMap.get(v)||await upload(v);upMap.set(v,u);set(u)}catch(e){photoErr=e.message||"upload failed"}})};
  photoErr="";
  (S.products||[]).forEach(p=>{if(Array.isArray(p.photos))p.photos.forEach((f,i)=>one(()=>p.photos[i],x=>p.photos[i]=x));one(()=>p.photo,x=>p.photo=x);
    (p.v||[]).forEach(v=>{if(Array.isArray(v[5]))v[5].forEach((f,i)=>one(()=>v[5][i],x=>v[5][i]=x))})});
  (S.adds||[]).forEach(a=>one(()=>a.photo,x=>a.photo=x));
  (S.promos||[]).forEach(p=>one(()=>p.img,x=>p.img=x));
  if(S.settings)one(()=>S.settings.khqr,x=>S.settings.khqr=x);
  if(S.settings&&S.settings.web)one(()=>S.settings.web.heroImg,x=>S.settings.web.heroImg=x);
  let done=0;const tot=jobs.length;if(prog&&tot)prog(0,tot);
  for(let i=0;i<tot;i+=3){await Promise.all(jobs.slice(i,i+3).map(f=>f()));done=Math.min(tot,i+3);if(prog)prog(done,tot)}return S}

/* ---- the public copy the shop reads: no cost prices, staff, buyers or orders ---- */
function pub(S){const c=JSON.parse(JSON.stringify(S));return{settings:c.settings,promos:c.promos||[],adds:c.adds||[],
  products:(c.products||[]).map(p=>{delete p.cost;delete p._orig;delete p._new;return p}),sold30:sold30(S),v:2}}
function sold30(S){const lim=new Date(Date.now()-30*864e5).toISOString().slice(0,10),m={};
  (S.orders||[]).forEach(o=>{if(o.st==="cancel"||o.st==="wait"||String(o.date||"")<lim)return;(o.items||[]).forEach(i=>{m[i.c]=(m[i.c]||0)+(+i.q||0)})});return m}

/* ---- three-way merge, so two phones editing at the same time don't erase each other ---- */
const LISTS={products:"c",orders:"id",purchases:"id",customers:"id",promos:"id",adds:"id"};
const js=x=>JSON.stringify(x===undefined?null:x);
function merge(base,mine,theirs){if(!base)return mine;const out={};const keys=new Set([...Object.keys(mine),...Object.keys(theirs)]);
  keys.forEach(k=>{const b=base[k],m=mine[k],t=theirs[k];
    if(k==="seq"){out[k]=Math.max(+m||0,+t||0);return}
    if(LISTS[k]&&Array.isArray(m)&&Array.isArray(t)){const id=LISTS[k],B=new Map((b||[]).map(x=>[x[id],js(x)])),M=new Map(m.map(x=>[x[id],x])),T=new Map(t.map(x=>[x[id],x]));
      const res=[];const seen=new Set();
      const pick=key=>{const bx=B.get(key),mx=M.get(key),tx=T.get(key);
        if(mx&&tx){return js(mx)===bx?tx:mx}
        if(mx&&!tx){return bx!==undefined&&js(mx)===bx?null:mx}   /* deleted on the other phone, unchanged here */
        if(!mx&&tx){return bx!==undefined&&js(tx)===bx?null:tx}   /* deleted here, unchanged there */
        return null};
      [...m,...t].forEach(x=>{const key=x[id];if(seen.has(key))return;seen.add(key);const v=pick(key);if(v)res.push(v)});out[k]=res;return}
    out[k]=js(m)===js(b)?t:m});
  return out}
function setBase(S){try{localStorage.setItem(BK,JSON.stringify(S))}catch(e){}}
function getBase(){try{return JSON.parse(localStorage.getItem(BK))}catch(e){return null}}

const PK="ws-cloud-pending",pend=v=>{try{v?localStorage.setItem(PK,"1"):localStorage.removeItem(PK)}catch(e){}},isPend=()=>{try{return localStorage.getItem(PK)==="1"}catch(e){return false}};
let lastOk=0,lastErr="",pushT=null,pushing=null,dirty=false,lastAt=localStorage.getItem("ws-cloud-at")||"",onStatus=()=>{},getS=null,setS=null;
const status=s=>{try{onStatus(s)}catch(e){}};
function queue(){if(!on)return;pend(1);if(!sess){dirty=true;status("error:signed out");return}dirty=true;status("saving");clearTimeout(pushT);pushT=setTimeout(push,1200)}
async function push(){if(pushing){await pushing;if(!dirty)return}pushing=(async()=>{try{
  dirty=false;let S=JSON.parse(JSON.stringify(getS()));await liftPhotos(S,(d,t)=>status("saving:photos "+d+"/"+t));const snap=JSON.parse(JSON.stringify(S));
  status("saving:data");const rAt=await getAt("office","main",true);const remote=rAt&&rAt!==lastAt?await getRow("office","main",true):null;
  let merged=false;if(remote&&remote.updated_at!==lastAt){S=merge(getBase(),S,remote.data);merged=true}
  const row=await putRow("office","main",S);await putRow("shop","public",pub(S));
  lastAt=row&&row.updated_at||"";try{localStorage.setItem("ws-cloud-at",lastAt)}catch(e){}
  setBase(S);const live=getS();swap(live);if(merged)setS(dirty?merge(snap,live,S):S,true);else setS(live,false);lastOk=Date.now();lastErr="";if(!dirty)pend(0);if(photoErr&&!dirty)status("error:photo "+photoErr);else status(dirty?"saving":"saved")}catch(e){lastErr=e.message;dirty=true;status("error:"+e.message);clearTimeout(pushT);pushT=setTimeout(push,15000)}finally{pushing=null}})();return pushing}
async function pull(force){if(!on||!sess||dirty||pushing)return false;if(isPend()){queue();return false}try{const r=await getRow("office","main",true);if(!r){return null}
  if(!force&&r.updated_at===lastAt)return false;lastAt=r.updated_at;try{localStorage.setItem("ws-cloud-at",lastAt)}catch(e){}setBase(r.data);setS(r.data,true);return true}catch(e){status("error:"+e.message);return false}}
/* first sign-in: if the online office is still empty, upload what is on this device */
async function start(){const r=await getRow("office","main",true);
  if(!r){const S=getS();if(window.WS&&WS.cleanSample&&!S.liveClean)WS.cleanSample(S);/* never upload the demo watches and orders */await liftPhotos(S);swap(S);const row=await putRow("office","main",S);await putRow("shop","public",pub(S));lastAt=row&&row.updated_at||"";setBase(S);setS(S,true);return"uploaded"}
  const local0=getS(),base0=getBase(),seen=!!localStorage.getItem("ws-cloud-at"),strip=x=>JSON.stringify({p:x&&x.products,s:x&&x.settings,a:x&&x.adds,m:x&&x.promos});
  const changed=seen&&local0&&(local0.products||[]).length&&strip(local0)!==strip(base0||r.data);
  if(isPend()||changed){/* edits made on this device that never reached the database: combine them with the online copy and send */
    const base=base0||r.data,local=local0;const M=merge(base,local,r.data);lastAt=r.updated_at;setBase(r.data);setS(M,true);queue();return"merged"}
  lastAt=r.updated_at;try{localStorage.setItem("ws-cloud-at",lastAt)}catch(e){}setBase(r.data);setS(r.data,true);return"loaded"}
/* the Publish button: send everything now and confirm the shop record changed */
async function publish(){if(!on)throw new Error("offline mode");if(!sess)throw new Error("signed out");clearTimeout(pushT);dirty=true;await push();if(dirty)throw new Error(lastErr||"not saved");
  const at=await getAt("shop","public",false);return{at,photoErr}}
function info(){return{on,signedIn:!!sess,dirty,pushing:!!pushing,lastOk,lastErr,photoErr}}
function bind(get,set,st){getS=get;setS=set;if(st)onStatus=st}

/* the shop: fetch the public record before the page draws (falls back to the last copy on this device) */
function shopReady(cb){if(!on){cb();return}let done=false;const go=()=>{if(!done){done=true;cb()}};
  const tm=setTimeout(go,4500);
  getRow("shop","public",false).then(r=>{if(r&&r.data&&window.WS){const S=WS.load();const d=r.data;
      ["settings","promos","adds","products"].forEach(k=>{if(d[k]!==undefined)S[k]=d[k]});S.sold30=d.sold30||{};S.cloud=true;S.liveClean=true;WS.save(S)}})
    .catch(()=>{}).finally(()=>{clearTimeout(tm);go()})}

window.WS_CLOUD_API={publish,info,on,signIn,signOut,myRole,queue,push,pull,start,bind,shopReady,merge,pub,
  get session(){return sess},get email(){return sess&&sess.email||""},get busy(){return dirty||!!pushing}};
})();
