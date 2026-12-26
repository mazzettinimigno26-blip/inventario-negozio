// Versione autonoma dell'app: dati salvati sul telefono (IndexedDB), Claude tramite la chiave API personale.
{
const idb=new Promise((ok,no)=>{const r=indexedDB.open('inventario-negozio',1);r.onupgradeneeded=()=>r.result.createObjectStore('kv');r.onsuccess=()=>ok(r.result);r.onerror=()=>no(r.error)});
const get=async k=>{const d=await idb;return new Promise((ok,no)=>{const r=d.transaction('kv').objectStore('kv').get(k);r.onsuccess=()=>ok(r.result);r.onerror=()=>no(r.error)})};
const setAll=async o=>{const d=await idb;return new Promise((ok,no)=>{const t=d.transaction('kv','readwrite');for(const k in o)t.objectStore('kv').put(o[k],k);t.oncomplete=()=>ok();t.onerror=t.onabort=()=>no(t.error)})};
let voci=null,ls=[],queue=Promise.resolve();
const loadV=async()=>voci=voci||new Map(Object.entries(await get('voci')||{}));
const fire=()=>{const s={metadata:{fromCache:false},docs:[...voci].map(([id,d])=>({id,data:()=>d}))};ls.forEach(f=>f(s))};
const write=fn=>{const p=queue.then(async()=>{await loadV();const n=new Map(voci);fn(n);try{await setAll({voci:Object.fromEntries(n)})}catch(e){throw{code:e?.name==='QuotaExceededError'?'quota_exceeded':'unavailable'}}voci=n;fire()});queue=p.catch(()=>{});return p};
const db={collection:()=>({onSnapshot:(f,err)=>{ls.push(f);loadV().then(fire,err)}}),doc:p=>{const id=p.split('/')[1];return{set:d=>write(m=>m.set(id,d)),delete:()=>write(m=>m.delete(id))}}};

const KEY='claude-key',MODEL={quick:'claude-haiku-5-5',default:'claude-sonnet-5-6',complex:'claude-opus-5-6'};
const key=()=>{try{return localStorage.getItem(KEY)}catch{return null}};
const b64=async b=>{const i=await createImageBitmap(b),k=Math.min(1,1568/Math.max(i.width,i.height)),c=document.createElement('canvas');c.width=i.width*k;c.height=i.height*k;c.getContext('2d').drawImage(i,0,0,c.width,c.height);return c.toDataURL('image/jpeg',.9).split(',')[1]};
async function call(messages,o){
  if(!key())throw{code:'not_granted'};
  let r;try{r=await fetch('https://api.anthropic.com/v1/messages',{method:'POST',signal:o.signal,headers:{'content-type':'application/json','x-api-key':key(),'anthropic-version':'2023-06-01','anthropic-dangerous-direct-browser-access':'true'},body:JSON.stringify({model:MODEL[o.modelTier]||MODEL.default,max_tokens:o.modelTier==='quick'?50:16000,messages,...(o.tools?{tools:o.tools.map(t=>({name:t.name,description:t.description,input_schema:t.inputSchema}))}:{})})})}
  catch(e){throw{code:e?.name==='AbortError'?'cancelled':'upstream_error'}}
  const j=await r.json().catch(()=>({}));
  if(!r.ok)throw{code:r.status===401||r.status===403?'not_granted':r.status===429||/credit|billing/i.test(j?.error?.message||'')?'rate_limited':'upstream_error',message:j?.error?.message};
  return j}
async function sample(input,o={}){
  const m=(typeof input==='string'?[{role:'user',content:input}]:input).map(x=>({...x}));
  const im=o.images?[].concat(o.images):[];if(im.length){const l=m[m.length-1];l.content=[...await Promise.all(im.map(async b=>({type:'image',source:{type:'base64',media_type:'image/jpeg',data:await b64(b)}}))),{type:'text',text:l.content}]}
  const out=[];
  for(let n=0;n<8;n++){const j=await call(m,o),t=(j.content||[]).filter(c=>c.type==='text').map(c=>c.text).join('');if(t.trim()){out.push(t);o.onText?.({text:out.join('\n\n'),delta:t})}
    const use=(j.content||[]).filter(c=>c.type==='tool_use');if(j.stop_reason!=='tool_use'||!use.length)return{text:out.join('\n\n'),last:t,truncated:j.stop_reason==='max_tokens'};
    m.push({role:'assistant',content:j.content});const res=[];
    for(const u of use){let c,e=false;try{const x=await o.tools.find(q=>q.name===u.name).execute(u.input||{});c=typeof x==='string'?x:JSON.stringify(x)}catch(y){c='Error: '+(y?.message||y);e=true}res.push({type:'tool_result',tool_use_id:u.id,content:c,is_error:e})}
    m.push({role:'user',content:res})}
  return{text:out.join('\n\n')||'Richiesta troppo lunga: prova a dividerla.',truncated:true}}
sample.json=async(i,o)=>{const r=await sample(i,o),t=r.last??r.text;if(!r.truncated)for(const s of[t,t.match(/```(?:json)?\s*([\s\S]*?)```/)?.[1],t.slice(Math.min(...['[','{'].map(c=>t.indexOf(c)).filter(x=>x>=0),t.length),Math.max(t.lastIndexOf(']'),t.lastIndexOf('}'))+1)])try{if(s)return JSON.parse(s)}catch{}throw{code:'invalid_json'}};
sample.limits=async()=>({images:{maxCount:5},tools:{maxCount:20}});
const downloads={save:async({filename,data})=>{const u=URL.createObjectURL(new Blob([data])),a=document.createElement('a');a.href=u;a.download=filename;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(u),60000);return{status:'saved'}}};
window.claude={use:async n=>({db,sample,downloads})[n]||null};
window.APP={key,setKey:v=>{try{v?localStorage.setItem(KEY,v):localStorage.removeItem(KEY)}catch{}},base:async()=>await get('base')||[],
  replace:async rows=>{await setAll({base:rows,voci:{}});try{await navigator.storage?.persist?.()}catch{}},
  hasData:async()=>!!((await get('base'))?.length||Object.keys(await get('voci')||{}).length)};
if('serviceWorker'in navigator)addEventListener('load',()=>navigator.serviceWorker.register('sw.js').catch(()=>{}));
}
