/* recordings stay on this device (IndexedDB) so a reload or a closed tab doesn't lose them */
const recOpen=()=>new Promise((ok,no)=>{const q=indexedDB.open(SK+'-rec',1);q.onupgradeneeded=()=>q.result.createObjectStore('r');q.onsuccess=()=>ok(q.result);q.onerror=()=>no(q.error)});
const recDo=async(mode,fn)=>{const d=await recOpen();try{return await new Promise((ok,no)=>{const t=d.transaction('r',mode),q=fn(t.objectStore('r'));t.oncomplete=()=>ok(q.result);t.onerror=t.onabort=()=>no(t.error)})}finally{d.close()}};
async function keepRec(id){try{const r=REC[id];await recDo('readwrite',o=>r?o.put({blob:r.blob,mime:r.mime,secs:r.secs,at:S.attempt||''},id):o.delete(id))}catch(e){}}
async function loadRecs(){for(const id of Object.keys(S.ex||{})){const es=S.ex[id];if(!es.audio||REC[id])continue;let r=null;try{r=await recDo('readonly',o=>o.get(id))}catch(e){}
 if(r&&r.blob&&r.at===(S.attempt||''))REC[id]={blob:r.blob,mime:r.mime,secs:r.secs,url:URL.createObjectURL(r.blob)};else if(!es.sentA){es.audio=false;es.audioSecs=0;save()}}
 if(S.view==='step'&&cur()&&cur().type==='explain'&&!mr&&document.activeElement!==$('#extext'))render()}
