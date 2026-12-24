/* ===== calculator ===== */
let calcAns=0,calcLast=null,calcFr=false;
const CK=[['Clear','clear','Clear','fn ck'],['<svg class="bk" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 5h11a1 1 0 0 1 1 1v12a1 1 0 0 1-1 1H9l-6-7z"/><path d="M12 9.5l5 5M17 9.5l-5 5"/></svg>','back','Backspace','fn'],['(','(','Open parenthesis','op'],[')',')','Close parenthesis','op'],['÷','÷','Divide','op'],['7','7'],['8','8'],['9','9'],['π','π','pi','op pi'],['×','×','Times','op'],['4','4'],['5','5'],['6','6'],['x²','²','Squared','op'],['−','−','Minus','op'],['1','1'],['2','2'],['3','3'],['√','√(','Square root','op'],['+','+','Plus','op'],['0','0'],['.','.','Point'],['^','^','Power','op'],['Ans','Ans','Previous answer','op'],['=','eq','Equals','eq']];
$('#ckeys').innerHTML=CK.map(k=>`<button type="button" data-ck="${k[1]}" class="${k[3]||''}"${k[2]?` aria-label="${k[2]}"`:''}>${k[0]}</button>`).join('');
function calcEval(src,ans){const s=src.replace(/\s+/g,'').replace(/\*/g,'×').replace(/\//g,'÷').replace(/-/g,'−').replace(/pi/gi,'π').replace(/sqrt/gi,'√');let i=0;const PI=Math.PI;
 const rest=()=>s.slice(i),starts=()=>/^([\d.π(√]|Ans)/.test(rest());
 function primary(){const c=s[i];if(c==='('){i++;const v=expr();if(s[i]===')')i++;return v}if(c==='π'){i++;return PI}if(rest().startsWith('Ans')){i+=3;return ans}if(c==='√'){i++;return Math.sqrt(unary())}const m=/^(\d+\.?\d*|\.\d+)/.exec(rest());if(!m)throw 0;i+=m[0].length;if(s[i]==='⁄'){i++;const q=/^(\d+\.?\d*|\.\d+)/.exec(rest());if(!q||!+q[0])throw 0;i+=q[0].length;return m[0]/q[0]}return+m[0]}
 function post(){let v=primary();while(s[i]==='²'){i++;v=v*v}return v}
 function power(){const b=post();if(s[i]==='^'){i++;return b**unary()}return b}
 function unary(){if(s[i]==='−'){i++;return-unary()}if(s[i]==='+'){i++;return unary()}return power()}
 function term(){let v=unary();for(;;){const c=s[i];if(c==='×'){i++;v*=unary()}else if(c==='÷'){i++;v/=unary()}else if(i<s.length&&starts())v*=unary();else return v}}
 function expr(){let v=term();for(;;){const c=s[i];if(c==='+'){i++;v+=term()}else if(c==='−'){i++;v-=term()}else return v}}
 const v=expr();if(i<s.length||!Number.isFinite(v))throw 0;return v}
const fmtC=v=>Math.abs(v)>=1e10||(Math.abs(v)<1e-6&&v!==0)?v.toExponential(6):String(+v.toPrecision(10));
function toFrac(v){const sg=v<0?'−':'';v=Math.abs(v);if(Math.abs(v-Math.round(v))<1e-9)return null;let h1=1,h0=0,k1=0,k0=1,b=v;for(let n=0;n<25;n++){const a=Math.floor(b);[h1,h0]=[a*h1+h0,h1];[k1,k0]=[a*k1+k0,k1];if(k1>10000)return null;if(Math.abs(v-h1/k1)<1e-9*Math.max(1,v))return sg+h1+'/'+k1;if(b-a<1e-12)break;b=1/(b-a)}return null}
function calcShow(){const o=$('#cout');if(calcLast==null){o.textContent='';return}if(calcFr){const f=toFrac(calcLast);o.textContent=f?'= '+f:Number.isInteger(calcLast)?'= '+fmtC(calcLast):'= '+fmtC(calcLast)+' (not a simple fraction)'}else o.textContent='= '+fmtC(calcLast)}
function calcRun(){const inp=$('#cin');if(!inp.value.trim()){calcLast=null;calcShow();return}try{const v=calcEval(inp.value,calcAns);calcAns=v;calcLast=v;calcFr=false;calcShow();const cs=cur(),k=cs&&(cs.id||cs.type+(cs.key||'')+(cs.i??''));if(k){calcRec(inp.value.trim(),v,false)}}catch(e){calcLast=null;$('#cout').textContent='Check the entry'}}
function calcKey(k){const inp=$('#cin');if(k==='clear'){inp.value='';calcLast=null;calcShow();return}if(k==='eq'){calcRun();return}
 const a=inp.selectionStart??inp.value.length,b=inp.selectionEnd??inp.value.length;if(k==='back'){const p=a===b?Math.max(0,a-1):a;inp.value=inp.value.slice(0,p)+inp.value.slice(b);inp.setSelectionRange(p,p);return}
 inp.value=inp.value.slice(0,a)+k+inp.value.slice(b);const p=a+k.length;inp.setSelectionRange(p,p)}
$('#ckeys').addEventListener('click',e=>{const b=e.target.closest('[data-ck]');if(b)calcKey(b.dataset.ck)});
$('#cfr').addEventListener('click',()=>{if(calcLast==null){$('#cout').textContent='Press = first';return}calcFr=!calcFr;calcShow()});
/* fraction key: type the top number, press the key, type the bottom number. Same code in every unit.
   The entry holds 1⁄2. The line under it shows the fraction stacked, and the teacher's record says (1/2) */
const frT=t=>String(t).replace(/([\d.]+)⁄([\d.]+)/g,'($1/$2)'),prettyF=t=>esc(t).replace(/([\d.]+)⁄([\d.]*)/g,(_,a,b)=>MF(a,b||'?'));
{const inp=$('#cin'),pre=$('#cpre'),show=()=>{const t=inp.value;pre.hidden=!t.includes('⁄');pre.innerHTML=prettyF(t)};
 inp.addEventListener('input',show);$('#calc').addEventListener('keyup',show);$('#calc').addEventListener('click',()=>setTimeout(show));
 $('#cfk').addEventListener('click',e=>{const o=$('#cout'),p=inp.selectionStart??inp.value.length,solved=calcLast!=null&&!o.classList.contains('pv')&&p===inp.value.length;
  if(solved||!/[\d.]$/.test(inp.value.slice(0,p))){o.textContent='Type the top number first';say('Type the top number first. Then press the fraction key, and type the bottom number.')}else{calcKey('⁄');show()}
  if(e.detail>0)inp.focus({preventScroll:true})});
 const r=render;render=function(){const x=r.apply(this,arguments);show();return x}}
function calcOpen(on){$('#calc').hidden=!on;$('#calcb').setAttribute('aria-expanded',String(on));if(on){if(!$('#fm').hidden){$('#fm').hidden=true;$('#fmb').setAttribute('aria-expanded','false')}$('#cin').focus()}else if(document.activeElement&&$('#calc').contains(document.activeElement))$('#calcb').focus()}
$('#calcb').addEventListener('click',()=>calcOpen($('#calc').hidden));
$('#calcx').addEventListener('click',()=>calcOpen(false));
$('#calc').addEventListener('keydown',e=>{if(e.key==='Escape'){e.preventDefault();calcOpen(false)}else if(e.key==='Enter'&&e.target.id==='cin'){e.preventDefault();calcRun();$('#cout').classList.remove('pv')}});
/* ===== movable panels ===== */
function placeP(el,x,y){const r=el.getBoundingClientRect();x=Math.max(4,Math.min(innerWidth-r.width-4,x));y=Math.max(4,Math.min(innerHeight-r.height-4,y));el.style.left=x+'px';el.style.top=y+'px';el.style.right='auto';el.style.bottom='auto';el.dataset.moved='1'}
function makeDrag(el){const h=el.querySelector('.chd');let sx=0,sy=0,ox=0,oy=0,on=false;
 h.addEventListener('pointerdown',e=>{if(e.target.closest('button'))return;on=true;const r=el.getBoundingClientRect();ox=r.left;oy=r.top;sx=e.clientX;sy=e.clientY;h.setPointerCapture(e.pointerId);el.classList.add('dragging');e.preventDefault()});
 h.addEventListener('pointermove',e=>{if(on)placeP(el,ox+e.clientX-sx,oy+e.clientY-sy)});
 const end=()=>{on=false;el.classList.remove('dragging')};h.addEventListener('pointerup',end);h.addEventListener('pointercancel',end);
 let corner=0;el.querySelector('.cmv').addEventListener('click',()=>{corner=(corner+1)%4;const r=el.getBoundingClientRect(),m=16,x=corner===1||corner===2?m:innerWidth-r.width-m,y=corner>=2?m:innerHeight-r.height-80;placeP(el,x,y);say(['Moved to bottom right','Moved to bottom left','Moved to top left','Moved to top right'][corner]+'.')})}
makeDrag($('#calc'));makeDrag($('#fm'));
addEventListener('resize',()=>['#calc','#fm'].forEach(q=>{const el=$(q);if(el.dataset.moved&&!el.hidden){const r=el.getBoundingClientRect();placeP(el,r.left,r.top)}}));

/* ===== live calculator answer: shows as you type, clears on a new problem ===== */
let calcTm=0,calcAutoL=false;
const calcKeyOf=()=>{const cs=cur();return cs&&(cs.id||cs.type+(cs.key||'')+(cs.i??''))};
function calcRec(t,v,auto){const k=calcKeyOf();if(!k)return;S.calc=S.calc||{};const L=(S.calc[k]=S.calc[k]||[]),line=frT(t)+' = '+fmtC(v),last=L[L.length-1];
 if(last===line){if(!auto)calcAutoL=false;return}
 if(calcAutoL&&last&&frT(t).startsWith(last.slice(0,last.lastIndexOf(' = '))))L.pop();
 L.push(line);calcAutoL=auto;if(L.length>30)L.shift();save();const ws=$('#wkst');if(ws)ws.textContent=wkStatus(k)}
function calcLive(){const inp=$('#cin'),o=$('#cout'),t=inp.value.trim();clearTimeout(calcTm);calcFr=false;o.classList.add('pv');
 if(!t){calcLast=null;o.textContent='';return}
 try{const v=calcEval(t,calcAns);if(!Number.isFinite(v))throw 0;calcLast=v;o.textContent='= '+fmtC(v);if(/[+×*÷⁄\/^²√π−]|.-/.test(t))calcTm=setTimeout(()=>calcRec(t,v,true),1500)}catch(e){calcLast=null;o.textContent=''}}
$('#cin').addEventListener('input',calcLive);
{const ck=calcKey;calcKey=function(k){ck(k);if(k==='eq')$('#cout').classList.remove('pv');else calcLive()}}
{let lastK;const r3=render;render=function(){r3.apply(this,arguments);const k=calcKeyOf();if(k!==lastK){lastK=k;const i=$('#cin');if(i&&i.value){i.value='';calcLast=null;const o=$('#cout');o.textContent='';o.classList.remove('pv')}}}}

/* after =, a new number starts a new line. An operation keeps going from the answer. Clicking in the box edits the old entry. Same code in every unit */
{let done=false;const run0=calcRun,key0=calcKey,inp=$('#cin'),next=k=>{if(!done||inp.selectionStart!==inp.value.length)return;if(/^[÷×−+^²*\/-]/.test(k))inp.value='Ans';else inp.value='';inp.setSelectionRange(inp.value.length,inp.value.length)};
 calcRun=function(){run0();done=calcLast!=null;if(done)inp.setSelectionRange(inp.value.length,inp.value.length)};
 calcKey=function(k){if(k==='eq'){key0(k);return}if(k!=='back'&&k!=='clear')next(k);done=false;key0(k)};
 inp.addEventListener('keydown',e=>{if(e.ctrlKey||e.metaKey||e.altKey||e.key==='Enter')return;if(e.key.length===1&&e.key!==' ')next(e.key);if(e.key!=='Shift')done=false});
 inp.addEventListener('pointerdown',()=>done=false)}
/* the student's list: the last 3 answers they pressed = on. S.calc, the teacher's record, keeps everything. Clear empties the entry, and Clear again empties the list. Same code in every unit */
{const show=()=>{const k=calcKeyOf(),h=$('#chist');if(S.tape&&S.tape[k]&&!(S.calc&&S.calc[k]))delete S.tape[k];const T=(S.tape&&S.tape[k])||[];h.innerHTML=T.map(x=>{const j=x.lastIndexOf(' = ');return`<li><span>${prettyF(x.slice(0,j))}</span> <b>${esc(x.slice(j+1))}</b></li>`}).join('');h.hidden=!T.length;const c=$('#calc');if(c.dataset.moved&&!c.hidden){const r=c.getBoundingClientRect();placeP(c,r.left,r.top)}};
 const rec0=calcRec;calcRec=function(t,v,auto){const k=calcKeyOf(),had=S.calc&&S.calc[k];rec0(t,v,auto);if(auto||!k)return;S.tape=S.tape||{};const T=S.tape[k]=had&&S.tape[k]||[],l=t+' = '+fmtC(v);if(T[T.length-1]!==l)T.push(l);if(T.length>3)T.shift();save();show()};
 const key1=calcKey;calcKey=function(k){const again=k==='clear'&&!$('#cin').value;key1(k);if(again){if(S.tape)delete S.tape[calcKeyOf()];save();show();say('Your list is clear. Your work is still saved for your teacher.')}};
 /* after a click on a key, the entry box gets the focus, so Enter means = */
 $('#ckeys').addEventListener('click',e=>{if(e.detail>0&&e.target.closest('[data-ck]'))$('#cin').focus({preventScroll:true})});if(matchMedia('(pointer:coarse)').matches)$('#cin').inputMode='none';
 document.addEventListener('click',e=>{if(e.target.closest('[data-act]'))setTimeout(show)});const r4=render;render=function(){r4.apply(this,arguments);show()}}
function fmRender(){$('#fmc').innerHTML=`<ul class="fml">${RULES.map(([n,ic,f,d])=>`<li class="fmr">${ic}<div><div class="fmn">${n}</div><div class="fmf">${ax(f)}</div><div class="fmd">${ax(d)}</div></div></li>`).join('')}</ul><h3 class="fmh">Words to know</h3><dl class="wdl">${WORDS.map(([w,d])=>`<div><dt>${ax(w)}</dt><dd>${ax(d)}</dd></div>`).join('')}</dl>`}
function fmOpen(on){$('#fm').hidden=!on;$('#fmb').setAttribute('aria-expanded',String(on));if(on){calcOpen(false);fmRender();$('#fmx').focus()}else $('#fmb').focus()}
$('#fmb').addEventListener('click',()=>fmOpen($('#fm').hidden));
$('#fmx').addEventListener('click',()=>fmOpen(false));
$('#fm').addEventListener('keydown',e=>{if(e.key==='Escape'){e.preventDefault();fmOpen(false)}});
