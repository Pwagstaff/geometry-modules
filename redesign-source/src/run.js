/* ===== the student's saved work ===== */
const PREV=location.hash==='#preview';
const SK='u'+UNIT.n+'mod-'+UI.v+(PREV?'-preview':'');
let S=null;
const fresh=()=>({name:'',email:'',seed:0,start:0,view:'welcome',step:0,items:{},ex:{},done:{},path:{},learn:{},leaves:{},sent:{},send:{},end:0,attempt:''});
try{const v=JSON.parse(localStorage.getItem(SK)||'null');if(v&&v.items)S=v}catch(e){}
if(!S)S=fresh();
let noSave=false;const save=()=>{try{localStorage.setItem(SK,JSON.stringify(S));noSave=false}catch(e){noSave=true}};
let ITEMS={};
const itemsFor=()=>{if(ITEMS._seed!==S.seed){ITEMS={_seed:S.seed};[...CIDS,...WIDS].forEach(id=>mkItem(id))}return ITEMS};
function mkItem(id){const st=S.items[id]||{};
 if(isW(id)){const v=st.v||0,k=kindOf(id),it={...PTY[id].find(x=>x[0]===k)[2](mul(S.seed+900001+WIDS.indexOf(id)*104729+v*7919))};it.work=false;ITEMS[id]=it;return}
 const i=CIDS.indexOf(id),first=GEN[id](mul(S.seed+i*7919));if(!st.vn){ITEMS[id]=first;return}
 let n=0,it;do it=GEN[id](mul(S.seed+500009+i*7919+st.vn*131071+(n++)*131));while(plain(it.html)+it.desc===plain(first.html)+first.desc&&n<40);ITEMS[id]=it}
const newSt=(it,x={})=>({ans:blank(it.kind,it),tries:0,res:[],att:[],ms:0,final:false,...x});
const istate=id=>S.items[id]&&S.items[id].res?S.items[id]:(S.items[id]=newSt(itemsFor()[id],{...(S.items[id]||{}),...(isW(id)?{k:kindOf(id)}:{}),...(id==='c11'?{rw:(S.items[id]||{}).rw||S.rw||'s'}:{})}));
const estate=id=>S.ex[id]||(S.ex[id]={text:'',typed:0,pasted:0,pastes:0,ms:0,audio:false,audioSecs:0});
const REC={};let enterAt=Date.now(),view={},aux=null,host='#tp',PG={};
const cur=()=>S.view==='step'?STEPS[S.step]:{type:S.view};

/* ===== scoring. Each goal has 4 marks: 2 for solving and 2 for explaining. 3 of 4 reaches the goal.
   Solving: 2 when every problem is solved. 1 when the starred problem and at least half are solved ===== */
const got=id=>!!(S.items[id]&&S.items[id].got);
const solvedN=sec=>qOf(sec).filter(got).length;
const solveM=sec=>{const m=qOf(sec).length,n=solvedN(sec);return n===m?2:n>=Math.ceil(m/2)&&got(starQ(sec))?1:0};
const starQ=sec=>SKILLS.find(k=>k.sec===sec&&k.star).q;
const exIn=sec=>!!S.done['X'+exOf(sec)];
const goalOK=s=>exIn(s)&&solveM(s)>0,allIn=()=>SIDS.every(goalOK),inN=()=>SIDS.filter(goalOK).length;
/* enough goals handed in to pass, with every required goal among them */
const mustLeft=()=>SECS.filter(s=>s.must&&!goalOK(s.id)),passIn=()=>inN()>=PASSN&&!mustLeft().length;
const begun=sec=>!!(S.last&&S.last[sec])||exIn(sec)||solvedN(sec)>0;
const isDone=s=>s.type==='check'&&!isW(s.id)?got(s.id):!!S.done[s.uid];
const skipIt=s=>s.sec&&S.path[s.sec]==='try'&&!S.learn[s.sk]&&(s.type==='lesson'||isW(s.id));
/* the next thing to do in a goal, or -1 */
const todo=sec=>STEPS.findIndex(s=>s.sec===sec&&!skipIt(s)&&!isDone(s)&&!((isW(s.id)||s.type==='lesson')&&got(skOf(s.sk).q)));
const goalPct=sec=>{const a=STEPS.filter(s=>s.sec===sec&&!isW(s.id)),sk=a.filter(s=>isDone(s)||s.type==='lesson'&&got(skOf(s.sk).q));return sk.length/a.length};

/* ===== moving around ===== */
function leaveStep(){const s=cur(),ms=Date.now()-enterAt;if(s.type==='check')istate(s.id).ms+=ms;if(s.type==='explain')estate(s.id).ms+=ms;enterAt=Date.now()}
function go(i,back){if(mr)stopRec();if(S.view==='step')keepNow();leaveStep();view={};S.step=i;S.ret=back||0;const g=STEPS[i];S.view=g.type==='explain'&&!S.how&&!exIn(g.sec)?'howto':'step';if(g.sec)S.at=g.sec;if(g.sec&&!back)S.last={...S.last,[g.sec]:g.uid};render();refocus(null)}
function goView(v,x){if(mr)stopRec();if(S.view==='step')keepNow();leaveStep();view={};S.view=v;S.at=x||S.at;render();refocus(null)}
function nextStep(){const s=cur(),i=S.step;if(!s.sec){goView('home','A');return}
 for(let j=i+1;j<STEPS.length&&STEPS[j].sec===s.sec;j++){const t=STEPS[j];if(skipIt(t)||t.type==='check'&&got(t.id)||isW(t.id)&&got(skOf(t.sk).q)||S.path[s.sec]==='try'&&t.type!=='check'&&t.type!=='explain'&&isDone(t))continue;if(t.type==='explain'&&isDone(t))break;go(j);return}
 endGoal(s.sec)}
function endGoal(sec){if(exIn(sec))sendGoal(sec);delete S.last[sec];goView('gdone',sec)}
/* pick up where you left off in a goal */
function resumeGoal(sec){const u=S.last&&S.last[sec],i=u?stepOf(u):-1,s=STEPS[i];if(s&&!(s.type==='check'&&!isW(s.id)&&got(s.id))&&!(s.type==='explain'&&isDone(s)&&todo(sec)>=0)){go(i);return}const t=todo(sec);go(t>=0?t:STEPS.findIndex(x=>x.sec===sec&&x.type==='explain'))}
const nextGoal=sec=>{const i=SIDS.indexOf(sec),o=[...SIDS.slice(i+1),...SIDS.slice(0,i+1)];return o.find(s=>todo(s)>=0)||sec};
const prevStep=()=>{const s=cur();for(let j=S.step-1;j>=0&&STEPS[j].sec===s.sec;j--)if(!skipIt(STEPS[j])){go(j);return}goView('home',s.sec||'A')};

/* ===== drawing the page ===== */
let NAVY=0;
const kick=(s,t,cls='')=>`<p class="kick ${cls}">${s?`<span class="kg">${s}</span>`:''}${t}</p>`;
function render(){const s=cur();cancelAnimationFrame(raf);RUN=null;tool=null;aux=null;host='#tp';PG={miss:0};
 const st=S.view==='step';document.body.dataset.view=S.view;document.body.dataset.type=st?s.type:'';document.body.classList.toggle('wk',st&&isW(s.id));$('#stage').hidden=!st;$('#page').hidden=st;$('#key').innerHTML='';$('#mi').innerHTML='';$('#tb').innerHTML='';$('#bh').hidden=true;svg.setAttribute('viewBox','0 0 640 480');svg.style.cursor='';svg.style.touchAction='';$('#stage').classList.remove('pf','bd','pe');aidOpen(false,true);$('#fm').hidden=true;$('#fmb').setAttribute('aria-expanded','false');clearTimeout(calcTm);document.title=(S.view==='step'?nameOf(s)+', ':'')+`Unit ${UNIT.n}`;$('#hlp').classList.remove('pulse');fbAt='';
 if(st){$('#page').innerHTML='';({lesson:renderLesson,check:renderCheck,explain:renderExplain})[s.type]()}else{$('#pq').innerHTML='';$('#pc').innerHTML='<div id="tp"></div>';svg.innerHTML='';({welcome:renderWelcome,home:renderHome,finish:renderFinish,gdone:renderGdone,howto:renderHowto})[S.view]()}
 const c=st&&(s.type==='lesson'?CALC.has(s.key):s.type==='check'&&['num','sim'].includes(itemsFor()[s.id].kind));$('#calcb').hidden=!c;if(!c||innerWidth<820){$('#calc').hidden=true;$('#calcb').setAttribute('aria-expanded','false')}$('#fmb').hidden=!st;if(!st)$('#fm').hidden=true;
 $('#main').scrollTop=0;$('#side').scrollTop=0;SHELL.frame();$('#hlp').hidden=!st||!aidHas();const m=$('#main');m.classList.remove('fresh');void m.offsetWidth;m.classList.add('fresh');sync();save()}
function mount(){host='#tp';repanel();paint();svg.style.touchAction=tool.down?'none':'';svg.style.cursor=''}
const vidB=(k,cls='vidb')=>(VIDS[k]||[]).map(v=>{const U=window.U3Videos;return U&&U.data[v]?`<button type="button" class="${cls}" data-u3v="${v}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5.5v13l11-6.500z" fill="currentColor"/></svg><span>${cls==='vidb'?'Video':'Watch: '+U.data[v].title.replace(/[?]$/,'')}, ${vidLen(U.len(v))} min</span></button>`:''}).join('');
const vidLen=t=>{const h=Math.max(1,Math.round(t/30)/2);return h%1?Math.floor(h)+'½':h};
document.addEventListener('click',e=>{const b=e.target.closest('[data-u3v]');if(!b||!window.U3Videos)return;if(window.speechSynthesis)speechSynthesis.cancel();U3Videos.open(b.dataset.u3v)});
const where=s=>{const g=STEPS.filter(x=>x.sec===s.sec&&!skipIt(x));return g.length-g.indexOf(s)-1};
function renderLesson(){const s=cur(),L=LES[s.key];$('#stage').classList.toggle('pf',!!L.pf);
 $('#pq').innerHTML=`${kick(s.sec?skOf(s.sk).n:'Warm-up','')}<h2 tabindex="-1">${L.h}</h2>${L.t?`<p class="lead">${voc(ax(L.t))}</p>`:''}`;
 $('#pc').innerHTML='<div id="tp"></div>'+(L.end||'');tool=keepOf(s.uid)||(KEPT[s.uid]=L.mk());mount();$('#stage').classList.toggle('bd',!!(tool.bar&&tool.bar()));fitView();$('#figdesc').textContent=sayTx(L.d||'The steps beside the picture describe it.')}
/* the main idea appears once the student has found it */
const lessonOK=()=>{const s=cur();if(!tool)return false;const f=DONE[s.key];try{return f?!!f():tool.watch?!!(tool.last&&tool.right):true}catch(e){return false}};

/* ===== zoom each picture to what is in it. Worked out once, from the first and last frames, so nothing jumps while it moves ===== */
const NOFIT=new Set(['s5','a3','l1','l2','d2','d7','e5','e6','f2','f3','f5']);
function fitView(){svg.setAttribute('viewBox','0 0 640 480');if(S.view!=='step'||!tool||!tool.pic)return;const s=cur(),it=view&&view.item;let P;
 try{if(s.type==='lesson'){if(NOFIT.has(s.key))return;P=tool.watch&&tool.F?tool.F.flatMap((f,i)=>[f.d(0,i),f.d(1,i)]):[tool.pic()]}
  else if(it.kind==='board')return;else P=it.sep&&!(s.type==='explain')?[it.pic(0,0),it.pic(1,0),it.pic(1,1)]:[tool.pic()]}catch(e){return}
 const t=svg.cloneNode(false);t.removeAttribute('id');t.setAttribute('aria-hidden','true');t.style.visibility='hidden';t.innerHTML=P.map(x=>`<g>${x}</g>`).join('');$('#fig').append(t);const b=t.getBBox();t.remove();if(!b.width)return;
 const p=22,w=Math.max(b.width+2*p,390),h=Math.max(b.height+2*p,250),x=b.x+b.width/2-w/2,y=b.y+b.height/2-h/2;svg.setAttribute('viewBox',[x,y,w,h].map(v=>v.toFixed(1)).join(' '))}

/* ===== scored problems and practice ===== */
const stepsHTML=it=>EQA(`<ol class="wsteps">${it.steps.map(x=>`<li>${ax(x)}</li>`).join('')}</ol>`);
/* the first new version is open right away. After that, one practice problem first */
const canNew=id=>{const st=S.items[id];return !(st.vn>=1)||!!st.pr};
const workBox=(id,st)=>`<div class="wkb${st.needWork?' ask1':''}"><label for="wk">Your work</label><input id="wk" value="${esc(st.work||'')}" autocomplete="off" spellcheck="false" placeholder="${view.item.kind==='sim'?'180 − 50 − 60, or 6/4':'like 6/4'}"><p id="wkst" class="wkst" aria-live="polite">${wkStatus(id)}</p></div>`;
const wkStatus=id=>hasWork(id)?'✓ Work saved':'Use the calculator, or type your steps here.';
function renderCheck(){const s=cur(),id=s.id,it=itemsFor()[id],st=istate(id),w=isW(id),sk=skOf(s.sk),pf=it.kind==='proof',bd=it.kind==='board',last=st.res.at(-1),vk=(st.v||0)+'/'+(st.vn||0);
 if(view.id!==id||view.v!==vk)view={id,v:vk,u:0,w:0,pm:{miss:0,msg:''}};view.item=it;$('#stage').classList.toggle('pf',pf);$('#stage').classList.toggle('bd',bd&&!st.final);aux=null;host='#tp';
 $('#pq').innerHTML=`${kick(w?'Practice':'Problem',w?'just for you, not scored':st.vn?'new version, counts the same':'counts toward this goal',w?'prac':'scr')}<h2 tabindex="-1">${sk.n}</h2><p class="prompt">${voc(ax(it.html))}</p>${pf&&!st.final?'<p class="note">Type letters, or tap a box and then tap the picture. The givens can go in any order.</p>':''}${w&&PTY[id].length>1?`<div class="ptype"><label for="ptype">Practice</label><select id="ptype"><option value="">a mix of ${PTY[id].length===2?'both':'all '+PTY[id].length} types</option>${PTY[id].map(x=>`<option value="${x[0]}"${st.pick===x[0]?' selected':''}>${x[1]}${(st.ok||{})[x[0]]?' ✓':''}</option>`).join('')}</select></div>`:''}`;
 const one=w&&pf&&!st.final&&!S.pfAll;let c='',f='';
 if(st.nearMsg&&!st.final)f=fbox(false,'Almost!',`${ax(st.nearMsg)} This didn’t use up a try.`);
 else if(st.needWork&&!st.final)f=fbox(false,'Show your work first.','Use the calculator, or type the numbers you used, like 6/4.');
 else if(st.tries&&!st.final&&last===false&&!one)f=`<div class="fb try" ><b>Not yet. ${w?'Try again.':'You have one more try.'}</b>${pf?(m=>`<p><b>${BOXN[m[0][0]]}:</b> ${ax(m[0][1])}</p>${m.length>1?`<p>${m.length-1} more to fix after that.</p>`:''}${(st.lk||[]).length?'<p>Green boxes are locked in.</p>':''}`)(tMsgs(st)):st.note?`<p>${ax(st.note)}</p>`:it.hint?`<p>${ax(it.hint)}</p>`:''}</div>`;
 else if(st.final&&last)f=`<div class="fb ok" ><b>${w?(st.sh?'The proof is done.':['Nice.','You got it.','Exactly right.','That’s it.'][(st.v||0)%4]):'Solved.'}</b>${bd?`<p>${checkCon(it.P,st.ans.objs).m}</p>`:it.why?`<p>${ax(it.why)}</p>`:''}${st.rd?'<p>Your rounding was a little off. Your teacher will take a look.</p>':''}</div>`;
 else if(st.final)f=`<div class="fb bad" ><b>${w?'Here is how it works.':'Not this time. Here is how it works.'}</b>${stepsHTML(it)}${w?'':`<p>${canNew(id)?'Try a new version. It counts just the same.':'Do one practice problem first. Then a new version opens. It counts just the same.'}</p>`}</div>`;
 c+=inputs(it,st.ans,st.final);if(!st.final&&it.work&&!it.ask)c+=workBox(id,st);if(pf)c=`<div id="fbk">${f}</div>`+c;else c+=`<div id="fbk" tabindex="-1">${f}</div>`;
 if(w&&!st.final&&(it.kind==='crit'||it.kind==='sim'))c+=`<details class="more" id="tfd"${view.tf?' open':''}><summary>Walk me through it</summary><div id="tf"></div></details>`;
 $('#pc').innerHTML=c;$('#pc').classList.toggle('fin',!!st.final);
 $('#key').innerHTML=it.sep?`<div class="sepb">${SEPT(it).map((x,i)=>`<button type="button" class="btn2" id="sp${i}" data-act="sep" data-i="${i}"${(i===0?view.u:view.w)||i===1&&!view.u?' disabled':''}>${x}</button>`).join('')}<button type="button" class="btn2" data-act="unsep"${view.u?'':' disabled'}>Put them back</button></div>`:st.final&&bd?`<div class="sepb">${view.rev?'<button type="button" class="btn2" data-act="rev" data-k="">Back to my drawing</button>':'<button type="button" class="btn2" data-act="rev" data-k="m">Replay my steps</button><button type="button" class="btn2" data-act="rev" data-k="s">See the solution</button>'}</div>`:pf&&st.final&&!last?`<div class="sepb"><button type="button" class="btn2" data-act="pshown">${view.shown?'Show my answers':'See the finished proof'}</button></div>`:one||w&&pf&&!st.final?`<div class="sepb"><button type="button" class="btn2" data-act="pall" id="pall">${S.pfAll?'One box at a time':'Show all the boxes'}</button>${view.pm.miss>2?'<button type="button" class="btn2" data-act="pshow" id="psh">Show me this box</button>':''}</div>`:'';
 tool=checkTool(id,it,st);mount();if(view.fitd!==vk){view.fitd=vk;fitView()}if(w&&!st.final&&['crit','sim'].includes(it.kind)){view.fd=view.fd||FINDER(it.kind==='sim',null);aux=view.fd;withAux(()=>repanel())}
 $('#figdesc').textContent=sayTx(it.desc+(st.final&&!last?' Correct answer: '+it.akey:''));sync()}
const BOXN={'Given 1':'Left box','Given 2':'Middle box','Given 3':'Right box','Triangles congruent':'Triangle box',Conclusion:'Last box'};
function redo(){const at=$('#side').scrollTop;renderCheck();SHELL.frame();$('#side').scrollTop=at}
function doCheck(){const it=view.item,id=view.id,st=istate(id),w=isW(id);if(st.final||!answered(it,st.ans))return;
 if(!w&&it.work&&!it.ask&&!hasWork(id)){st.needWork=true;save();redo();say('Show your work first. Use the calculator or type your steps.');refocus('#wk');return}st.needWork=false;
 let g=grade(it,st.ans);if(g.near){if(st.nears&&!w&&g.rd){g={ok:true};st.rd=1}else if(st.nears){g={ok:false,note:'You are very close. Check each step on the calculator.'}}else{st.nears=1;st.nearMsg=g.near;save();redo();say(g.near);refocus('#i1');showFb();return}}
 st.nearMsg='';st.tries++;st.res.push(g.ok);st.att.push(ansText(it,st.ans));st.note=g.note||'';
 if(it.kind==='proof'){st.R=g.R;st.lk=[...g.R.g.map((x,i)=>x.ok?'g'+i:''),g.R.t.ok?'t':'',g.R.f&&g.R.f.ok?'f':''].filter(Boolean)}
 st.final=g.ok||st.tries>=2;
 if(g.ok&&!(w&&st.sh)){st.got=1;if(w){st.ok={...st.ok,[kindOf(id)]:1};S.done[cur().uid]=1}}
 if(w&&st.final){const q=S.items[skOf(cur().sk).q];if(q&&q.final&&!q.got)q.pr=1}
 if(!w&&st.final&&it.work&&!it.ask)st.workMatch=workMatch(id,numV(st.ans),it.dp);
 save();redo();const f=$('#fbk');say(f?f.textContent:'');if(!w&&S.done['X'+exOf(cur().sec)])sendGoal(cur().sec);if(st.final)refocus('#pri');else refocus(it.kind==='proof'?(id=>id?'#'+id+'y':'#g0y')((st.R?[...st.R.g.map((x,i)=>x.ok?'':'g'+i),st.R.t.ok?'':'t',st.R.f&&!st.R.f.ok?'f':'']:[]).find(Boolean)):it.kind==='board'?'#tlcompass':it.ask?'#i3':'#i1');setTimeout(showFb,60)}
const showFb=()=>{const e=$('#fbk .fb');e&&e.scrollIntoView({block:'nearest',behavior:reduce?'auto':'smooth'})};
function newVersion(id){const st=istate(id),it=ITEMS[id],C=(S.calc&&S.calc[id])||[],h=[...(st.hist||[]),{prompt:plain(it.html),figure:it.desc,correct:it.akey,att:st.att.slice(),ms:st.ms,calc:C.slice(),work:st.work||''}];if(S.calc)delete S.calc[id];if(S.tape)delete S.tape[id];S.items[id]={vn:(st.vn||0)+1,hist:h};mkItem(id);S.items[id]=newSt(ITEMS[id],{vn:(st.vn||0)+1,hist:h});view={};save();render();say('Here is a new version.');refocus(null)}

/* ===== explanations ===== */
const exOwn=id=>{let t=((S.ex[id]||{}).text||'');[...(STARTS[id]||[]),...MISSD].forEach(x=>{t=t.split(x).join(' ')});return t.trim()};
/* a typed answer needs a few different words, and a name or number from the picture */
const exNames=id=>{const E=EXP[id],q=E.err?errFor(id):E.own?ownFor(id):null,t=plain(q?q.html+' '+q.key+' '+(q.claim||'')+' '+((q.item||q).desc||''):(E.q(itemsFor()[E.ref])+' '+E.k(itemsFor()[E.ref])+' '+itemsFor()[E.ref].desc)).replace(/<[^>]+>/g,' ');return new Set(['CPCTC','SSS','SAS','ASA','AAS','SSA','HL','AA',...(t.match(/\b[A-Z]{1,4}\b|\d+/g)||[])].filter(x=>x!=='A'&&x!=='I'))};
function exWhy(id){const t=exOwn(id),w=new Set(t.toLowerCase().split(/[^\p{L}\d]+/u).filter(Boolean));if(!t)return'Record or type your reason';if(w.size<5)return'Say a little more';const n=exNames(id);return[...t.toUpperCase().split(/[^A-Z\d]+/)].some(x=>n.has(x)||x.length>1&&x.length<4&&n.has([...x].reverse().join('')))?'':'Use a name or a number from the picture'}
function exDone(id){const es=S.ex[id]||{};return(!!REC[id]||es.sentA&&!exOwn(id)||!exWhy(id))&&(!EXP[id].err||!!es.verdict)}
function exNeed(id){const es=S.ex[id]||{};if(EXP[id].err&&!es.verdict)return'First, choose one of the two buttons';return exDone(id)?'':exWhy(id)}
const startsFor=id=>{const e=EXP[id],st=e&&e.ref&&S.items[e.ref];return st&&(st.hist||st.tries>1)?[...STARTS[id],MISSD[0]]:STARTS[id]};
function renderExplain(){const s=cur(),E=EXP[s.id],es=estate(s.id),rec=REC[s.id];let it,q,X=null;const Rf=E.ref&&S.items[E.ref];
 if(E.ref&&!es.snap&&!(Rf&&(Rf.final||Rf.got||(Rf.hist||[]).length))){const k=SKILLS.find(z=>z.q===E.ref);view={id:null,item:itemsFor()[E.ref],u:0,w:0,wait:k};$('#pq').innerHTML=`${kick('Explain','your teacher reads or listens to this','exp')}<h2 tabindex="-1">${EXN[s.sec]}</h2><p class="prompt">This one asks about your own work. Do “${k.n}” first, then come back here.</p>`;$('#pc').innerHTML='<div id="tp"></div>';tool=itemsFor()[E.ref].kind==='board'?{pic:()=>drawGiv(itemsFor()[E.ref].P)+drawNames(itemsFor()[E.ref].P)}:picTool(itemsFor()[E.ref]);paint();sync();return}
 if(E.err){X=errFor(s.id);it=X.item;q=X.html}else if(E.own){it=ownFor(s.id);q=it.html}else{it=itemsFor()[E.ref];q=E.q(it)}
 if(es.snap)q=es.snap.q;view={id:null,item:it,u:0,w:0};$('#stage').classList.toggle('pe',!!it.flow);
 $('#pq').innerHTML=`${kick('Explain','your teacher reads or listens to this','exp')}${X?`<div class="who">${avatar(X.who)}<h2 tabindex="-1">Check ${X.who}’s work</h2></div>`:`<h2 tabindex="-1">${EXN[s.sec]}</h2>`}<p class="prompt">${ax(q)}</p>`;
 const fst=E.ref&&S.items[E.ref],tried=fst&&fst.att&&fst.att.length;
 let c='';
 if(tried&&it.kind==='num')c+=`<p class="yours">Your answer was <b>x = ${esc(fst.att.at(-1))}</b>.</p>`;
 if(X)c+=`<div class="seg vd" role="group" aria-label="Is ${X.who} right?"><button data-vd="yes" aria-pressed="${es.verdict==='yes'}">${X.who} is right</button><button data-vd="no" aria-pressed="${es.verdict==='no'}">There’s a mistake</button></div>`;
 c+=`<div class="ans"><div class="ansh"><b>${X?'How do you know?':'Your explanation'}</b><span class="mic">${mr?`<button class="rbtn stop" data-act="stoprec" id="stoprec"><i></i>Stop</button><span class="rtime" id="rectime">0:00</span>`:rec?`<audio controls src="${rec.url}" id="playrec" aria-label="Your recording"></audio><button class="btn2" data-act="delrec" id="delrec">Delete</button>`:`<button class="rbtn" data-act="rec" id="recb"><i></i>Record my voice</button>`}</span></div>${micErr&&!rec&&!mr?'<p class="note">The microphone isn’t available here, so type your answer.</p>':es.audio&&!rec&&!mr?`<p class="note">${es.sentA?'Your recording was handed in. You can record a new one.':'Your recording wasn’t saved when you left. Please record it again, or type.'}</p>`:''}<label class="sr" for="extext">Or type your answer</label><textarea id="extext" maxlength="3000" placeholder="Or type it here, in any language. Say what you see, use the letters, and tell how you know.">${esc(es.text)}</textarea><div class="starts2"><span>Start with:</span>${startsFor(s.id).map((x,i)=>`<button type="button" data-act="start" data-i="${i}">${ax(x)} …</button>`).join('')}</div></div><p class="crit">Your own words work best. Pasting is noted for your teacher.</p>`;
 $('#pc').innerHTML=c;$('#key').innerHTML=it.flow?`<div class="flw"><p class="sl">${X.who}’s proof</p>${ax(it.flow)}</div>`:'';
 tool=it.kind==='board'?{pic:()=>conFrame(it.P,solveCon(it.P),4,1)}:picTool(it);if(es.snap&&es.snap.svg)tool={pic:()=>es.snap.svg};paint();fitView();$('#figdesc').textContent=sayTx(it.desc);sync()}

/* ===== the bar at the bottom: one main button, always in the same place ===== */
const F={};
function setF(o){Object.assign(F,{pri:null,sec:null,note:'',back:null},o);const p=$('#pri'),q=$('#sec'),b=$('#bck'),n=$('#note');
 const put=(e,x)=>{e.hidden=!x;if(x){if(e.innerHTML!==x.t)e.innerHTML=x.t;e.disabled=!!x.off}};put(p,F.pri);put(q,F.sec);put(b,F.back);if(n.textContent!==F.note)n.textContent=F.note;p.classList.toggle('go',!!(F.pri&&F.pri.go))}
let fbAt='',wlAt='';
/* keep the newest thing in view: the current step, the question, or the feedback */
function follow(){const n=document.querySelector('.wl .now'),z=[...document.querySelectorAll('#tp .fb,#tp .qz,#tp .now,#tp .frame')].filter(e=>e.offsetParent),qz=z.find(e=>e.matches('.qz')),pickE=(qz?qz.querySelector('.fb'):z.filter(e=>e.matches('.fb')).at(-1))||qz||n||z.at(-1),k=pickE?S.step+pickE.className+pickE.textContent.slice(0,90)+pickE.textContent.length:'';
 if(!pickE||k===fbAt||dragOn||slide)return;const first=!fbAt;fbAt=k;if(first&&innerWidth>819)return;if(first&&!pickE.matches('.fb,.qz'))return;pickE.scrollIntoView({block:'nearest',behavior:reduce?'auto':'smooth'})}
const NOTE=s=>{const q=$('#tp .qz .opts');if(q&&!$('#tp .qz .fb.ok'))return tool.watch||s.key==='a3'||s.key==='e5'?'Answer the quick check':'Answer the question';return TODO[s.key]||''};
function sync(){if(S.view!=='step'){SHELL.foot();return}
 const s=cur(),back=S.ret?{t:'Back to the problem',f:()=>go(S.ret-1)}:{t:'Back',f:prevStep};
 document.querySelectorAll('#tp .px').forEach(x=>x.classList.remove('px'));
 if(s.type==='lesson'){const ok=lessonOK();if(ok&&!S.done[s.uid]){S.done[s.uid]=1;save();SHELL.frame()}
  const mi=$('#mi');if(ok&&MAIN[s.key]&&!mi.firstChild){mi.innerHTML=`<div class="main"><b>Main idea</b><p>${ax(MAIN[s.key])}</p></div>`;requestAnimationFrame(()=>{if(mi.firstChild&&!dragOn)mi.firstChild.scrollIntoView({block:'nearest',behavior:reduce?'auto':'smooth'})})}else setTimeout(follow,0);
  $('#stage').classList.toggle('okk',ok);
  const les=s.sk?skOf(s.sk).les:[],nl=S.ret&&les[les.indexOf(s.key)+1],toP={t:'Back to the problem',f:()=>go(S.ret-1),go:1},nx=nl?{t:'Next lesson',f:()=>go(stepOf('L'+nl),S.ret)}:null;
  if(ok||S.done[s.uid]&&(!tool.watch||tool.last)){setF(S.ret?{sec:nx,pri:toP}:{back,pri:{t:'Continue',f:nextStep,go:1}});return}
  const B=[...document.querySelectorAll('#tp .btn')].filter(b=>b.offsetParent&&!(tool.watch&&tool.last&&b.id==='fn')),qz=$('#tp .qz .opts'),b=B.find(x=>!x.disabled)||(qz?null:B[0]);
  const sec=S.ret?{...toP}:{t:S.done[s.uid]?'Continue':'Skip',f:nextStep},bk=S.ret?null:back;
  const tab=document.querySelector('#tp .tabs #tab1');
  if(/^f[235]$/.test(s.key)&&tool.watch&&tool.last&&tab){setF({back:bk,sec,note:'Now do it yourself',pri:{t:'Now you try',f:()=>tab.click()}});return}
  if(b){b.classList.add('px');setF({back:bk,sec,pri:{t:b.innerHTML,off:b.disabled,f:()=>b.click()},note:NOTE(s)})}
  else setF({back:bk,sec,note:NOTE(s),pri:{t:'Continue',off:1}});return}
 if(s.type==='check'){const id=s.id,st=istate(id),w=isW(id),it=view.item,pf=it.kind==='proof',one=w&&pf&&!st.final&&!S.pfAll,q=w&&S.items[skOf(s.sk).q],again=q&&q.final&&!q.got&&q.pr,seen=skOf(s.sk).les.some(k=>S.done['L'+k]);
  if(!st.final&&view.item&&$('#pc #i1, #pc #i2, #pc [name=ilen]')&&it.kind!=='proof')st.ans=readInputs();
  const off=!answered(it,st.ans),more=it.kind==='num'&&String(st.ans||'').trim()&&!Number.isFinite(numV(st.ans))?'Type a number, like 17.1':it.kind==='sim'&&it.ask&&!Number.isFinite(evN((st.ans||{}).n))?'Type one number you found':'Fill in every box';
  if(one){setF({back,sec:{t:'Skip practice',f:nextStep},pri:{t:'Check this box',f:()=>act('pbox')}});return}
  if(!st.final){setF({back,sec:w?{t:'Skip practice',f:nextStep}:seen?null:{t:'Teach me first',f:()=>learn(s.sk)},note:off?(it.kind==='board'?'':more):w?'':st.tries?'Last try for this version':'You get two tries',pri:{t:pf?'Check my proof':it.kind==='board'?'Check my work':'Check',off,f:doCheck}});return}
  if(w){const an={t:'Practice another',f:()=>{newPrac(id,S.items[id].pick);view={};save();render();say('New practice problem.');refocus(null)}};setF({back,sec:an,pri:again?{t:'Back to the problem',f:()=>go(stepOf('Q'+skOf(s.sk).q)),go:1}:{t:'Continue',f:nextStep,go:1}});return}
  if(st.got){setF({back,pri:{t:'Continue',f:nextStep,go:1}});return}
  const nv=canNew(id)?{t:'Try a new version',f:()=>newVersion(id)}:{t:'Practice one first',f:()=>{const wi='w'+s.sk;if((S.items[wi]||{}).final){newPrac(wi,S.items[wi].pick)}go(stepOf('W'+s.sk))}};
  setF(seen?{back,sec:{t:'Come back later',f:nextStep},pri:nv}:{back,sec:nv,pri:{t:'Teach me this',f:()=>learn(s.sk)}});return}
 if(view.wait){const k=view.wait;setF({back,sec:{t:'Come back later',f:nextStep},pri:{t:'Go to that problem',f:()=>go(stepOf('Q'+k.q))}});return}
 const ok=exDone(s.id);setF({back,note:exNeed(s.id),pri:{t:S.done[s.uid]?'Save my changes':'Hand it in',off:!ok,go:ok,f:()=>{const es=estate(s.id);if(REC[s.id])es.sentA=1;if(!es.snap)es.snap={q:$('#pq .prompt').innerHTML,key:exKey(s.id),svg:EXP[s.id].ref?svg.innerHTML:''};S.done[s.uid]=1;delete S.sent[s.sec];save();sendGoal(s.sec);nextStep()}}})}
const exKey=id=>{const E=EXP[id];return plain(E.err?errFor(id).key:E.own?ownFor(id).key:E.k(itemsFor()[E.ref]))};
const learn=sk=>{const k=skOf(sk);S.learn[sk]=1;save();go(stepOf('L'+(k.les.find(x=>!S.done['L'+x])||k.les[0])))};
document.addEventListener('click',e=>{const b=e.target.closest('#pri,#sec,#bck');if(!b||b.disabled)return;const x={pri:F.pri,sec:F.sec,bck:F.back}[b.id];if(x&&x.f)x.f()});
new MutationObserver(()=>{clearTimeout(NAVY);NAVY=setTimeout(sync,0)}).observe($('#pc'),{childList:true,subtree:true});

/* ===== help: one button. It only shows when this page has something to offer ===== */
const aidList=()=>{const s=cur();if(s.type==='lesson'){const h=(AID[s.key]||[]).flatMap(k=>HELP[k]||[]);return{h,v:vidB(s.key,'vidw'),s}}
 if(s.type==='explain')return{h:[['See what a strong answer looks like',()=>`${RUGS}<p>Two rugs. Which one covers more floor?</p><ul class="exs"><li><b>Not yet:</b> “EFGH.”</li><li><b>Partly there:</b> “EFGH, because it has more area.”</li><li><b>Strong:</b> “${STRONG}”</li></ul><p>The strong one says what they did, uses the letters and numbers, and tells how they know.</p><p>${OWNWORDS}</p>`]],v:'',s};
 return{h:[],v:'',s,l:skOf(s.sk).les}};
const aidHas=()=>{const a=aidList();return!!(a.h.length||a.v||a.l)};
function aidOpen(on,quiet){const A=$('#aid'),b=$('#hlp');A.hidden=!on;b.setAttribute('aria-expanded',String(!!on));if(!on){const n=A.dataset.notes&&$('#mnb');A.innerHTML='';delete A.dataset.notes;const m=$('#mnb');if(m)m.setAttribute('aria-expanded','false');if(!quiet)(n||b).focus();return}b.classList.remove('pulse');shutPanels();
 const a=aidList();aidFrame('Help',`${a.l?`<p>These lessons teach this. Looking doesn’t use up a try.</p><div class="aidl">${a.l.map(k=>`<button type="button" class="btn2" data-les="${k}">${plain(LES[k].h)}</button>`).join('')}</div>`:''}${a.h.map(([t,f])=>`<section class="nh"><h4>${ax(t)}</h4>${EQA(f())}</section>`).join('')}${a.v?`<div class="aidv">${a.v}</div>`:''}`)}
function aidFrame(title,html){const A=$('#aid');A.hidden=false;delete A.dataset.notes;A.setAttribute('aria-label',title);A.innerHTML=`<div class="aidh"><h3 tabindex="-1">${title}</h3><button type="button" class="cx" id="aidx" aria-label="Close ${title.toLowerCase()}">×</button></div><div class="aidb" tabindex="0">${html}</div>`;
 const pf=$('#stage').classList.contains('pf')&&innerWidth>819,r=(pf?$('.left'):$('#side')).getBoundingClientRect(),z=innerWidth>819;A.classList.toggle('lt',pf);A.style.width=z?(pf?r.right+8:innerWidth-r.left+18)+'px':'';A.style.top=z?$('#hdr').getBoundingClientRect().bottom+'px':'';A.querySelector('h3').focus()}
const shutPanels=()=>{$('#calc').hidden=$('#fm').hidden=true;$('#calcb').setAttribute('aria-expanded','false');$('#fmb').setAttribute('aria-expanded','false')};
new ResizeObserver(()=>document.body.style.setProperty('--fh',$('.foot').offsetHeight+'px')).observe($('.foot'));
/* the calculator gets its own space, so it never covers the problem */
new MutationObserver(()=>{const on=!$('#calc').hidden&&!$('#calc').dataset.moved,was=document.body.classList.contains('calcon');document.body.classList.toggle('calcon',on);if(on&&!was&&innerWidth<820){const i=$('#i3')||$('#i1');i&&i.scrollIntoView({block:'center'})}}).observe($('#calc'),{attributes:true,attributeFilter:['hidden','data-moved']});
$('#hlp').addEventListener('click',()=>aidOpen($('#aid').hidden));
$('#aid').addEventListener('click',e=>{if(e.target.closest('#aidx'))aidOpen(false);const b=e.target.closest('[data-les]');if(b){const st=istate(cur().id);st.reviews=(st.reviews||0)+1;go(stepOf('L'+b.dataset.les),S.step+1)}});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!$('#aid').hidden)aidOpen(false)});

/* small counters the lessons use to know when an idea has been found */
document.addEventListener('input',e=>{const i=e.target.id;if(!e.target.closest||!e.target.closest('#tp'))return;if(i==='rk')PG.sl=(PG.sl||0)+1;if(i==='qb'&&Math.abs(+e.target.value)>=3){const t=document.querySelector('.tabs [aria-pressed=true]');(PG.brk=PG.brk||new Set()).add(t?t.textContent:'x')}setTimeout(sync,0)});
document.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('#tp button');if(!b)return;const pg=S.step;if(b.dataset.t==='pn')PG.wp=(PG.wp||0)+1;if(b.dataset.fq!==undefined)setTimeout(()=>{if($('#tp [data-t=fn]')){PG.fin=(PG.fin||0)+1;sync()}});if(b.dataset.nk!==undefined)setTimeout(()=>{if($('#tp [data-t=nn]')){PG.need=1;sync()}});if(b.dataset.t==='w')setTimeout(()=>{const m=$('#tp .fb.ok');if(m){(PG.pair=PG.pair||new Set()).add(m.textContent.includes('∠')?'a':'s');sync()}});setTimeout(()=>{if(S.view!=='step'||S.step!==pg||cur().type!=='lesson')return;const f=$('#tp .fb.try');if(!f||!/^(Not (quite|that one|yet)|Check the letters|Look again)/.test(f.textContent)){if($('#tp .fb.ok'))PG.miss=0;return}PG.miss=(PG.miss||0)+1;if(PG.miss>=2&&aidHas()){$('#hlp').classList.add('pulse');say('Help is ready if you want it.')}},60)});
