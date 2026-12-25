/* ===== what is in this unit. The layout code below reads this, so another unit only needs its own version of this part ===== */
const UNIT={n:3,title:'Geometric Arguments',lead:'Prove that two triangles match. Then use that to measure things you can’t reach.',notes:['notes/unit3-notes.html','notes/unit3-guided-notes.html','notes/unit3-notes.pdf','notes/unit3-guided-notes.pdf']};
const SECS=[
 {id:'A',title:'Congruent figures',can:'I can decide if two figures are congruent and match their parts.',std:'B.5',mins:10},
 {id:'B',title:'Five theorems',can:'I can pick the theorem that proves two triangles are congruent.',std:'B.5',mins:12},
 {id:'C',title:'Flowchart proofs',can:'I can prove that triangles, sides and angles are congruent.',std:'B.5',mins:15},
 {id:'D',title:'Similar triangles',can:'I can match similar triangles and find a missing length.',std:'B.5',mins:18},
 {id:'E',title:'Real world and proof',can:'I can use similar triangles to find a height, and prove triangles are similar.',std:'B.5',mins:15},
 {id:'F',title:'Constructions',can:'I can cut a segment and an angle in half with a compass, and say why it works.',std:'B.7',mins:15}];
/* one skill = a few short lessons, one practice page, one scored problem */
const SKILLS=[
 {id:'A1',sec:'A',n:'Is it congruent?',les:['a2','a3','a4'],q:'c1',star:1},{id:'A2',sec:'A',n:'Use the letters',les:['a5','a6'],q:'c2'},
 {id:'B1',sec:'B',n:'Which theorem?',les:['b2','l1','b8'],q:'c3'},{id:'B2',sec:'B',n:'Is it enough?',les:['l2','b9','nd'],q:'c4',star:1},
 {id:'C1',sec:'C',n:'Prove the triangles',les:['c2','c3','c4'],q:'c5'},{id:'C2',sec:'C',n:'Prove one more part',les:['c5'],q:'c6',star:1},
 {id:'D1',sec:'D',n:'Find a missing side',les:['d2','d3','d4','dm'],q:'c8'},{id:'D2',sec:'D',n:'Nested triangles',les:['d5'],q:'c9'},{id:'D3',sec:'D',n:'Bow ties',les:['d6','d7'],q:'c10',star:1},
 {id:'E1',sec:'E',n:'Find a height',les:['rw'],q:'c11',star:1},{id:'E2',sec:'E',n:'Are they similar?',les:['e5','e6'],q:'c13'},{id:'E3',sec:'E',n:'Similar or not?',les:['e7'],q:'c14'},
 {id:'F1',sec:'F',n:'Cut a segment in half',les:['f2','f3','f4'],q:'c15',star:1},{id:'F2',sec:'F',n:'Cut an angle in half',les:['f5','f6'],q:'c16'}];
const EXN={A:'Match the parts',B:'What else would you need?',C:'Check a proof',D:'How do they match?',E:'Check the reason',F:'Why does it work?'};
const STDN={'B.5':'HS.GM.B.5 Congruence and similarity','B.7':'HS.GM.B.7 Constructions'};
const ICP={A:'<path d="M3 17l4-9 5 9z"/><path d="M21 17l-4-9-5 9z"/>',B:'<path d="M4 19L10 5l10 14z"/><path d="M5.8 11.6l2.6 1.1M14.2 12.8l2.2-1.6M12 17.4v3.2"/>',C:'<rect x="2.5" y="3" width="7" height="5" rx="1"/><rect x="14.5" y="3" width="7" height="5" rx="1"/><rect x="8" y="16" width="8" height="5" rx="1"/><path d="M6 8l4.5 7M18 8l-4.5 7"/>',D:'<path d="M3 19l3-7 4 7z"/><path d="M11 19l5-13 6 13z"/>',E:'<circle cx="5" cy="13" r="1.6"/><path d="M5 14.6V20M2 20h20M17 20v-4M17 4l-4 12h8z"/>',F:'<circle cx="12" cy="4.5" r="1.8"/><path d="M11 6L6 20M13 6l5 14M8.2 14c2.4 1.6 5.2 1.6 7.6 0"/>'};
const icon=(id,cls='ic')=>`<svg class="${cls}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICP[id]}</svg>`;
/* one small picture per goal */
const SCN={
 A:()=>shp({p:Qa.map(q=>V(q.x-20,q.y)),w:5})+shp({p:Qb.map(q=>V(q.x+20,q.y)),col:'me',w:5}),
 B:()=>{const p=[V(50,370),V(290,370),V(130,130)],m=[['s',0,1,1],['a',0,1],['s',0,2,2]];return shp({p,mk:m,w:5})+shp({p:mv(p,{dx:300,fx:-1}),col:'me',mk:m,w:5})},
 C:()=>[[40,60],[240,60],[440,60],[190,300]].map(([x,y],i)=>`<rect x="${x}" y="${y}" width="${i===3?260:165}" height="112" rx="16" fill="${tint(i===3?'me':'pre',16)}" stroke="var(--ink)" stroke-width="5"/>`+line(V(x+28,y+40),V(x+(i===3?230:135),y+40),INK,7)+line(V(x+28,y+76),V(x+(i===3?160:95),y+76),'muted',7)).join('')+[122,322,522].map(x=>line(V(x,182),V(320+(x-322)*.35,284),INK,5)).join(''),
 D:()=>{const g=nestGeo(.45),m=q=>V(q.x+125,q.y);return shp({p:[g.A,g.B,g.C].map(m),w:5})+shp({p:[g.A,g.D,g.E].map(m),col:'me',w:5,fill:26})},
 E:()=>person(180,370,120)+tree(500,370,280)+line(V(40,370),V(610,370),'muted',5)+line(V(40,370),V(500,90),INK,4,'stroke-dasharray="14 12"'),
 F:()=>{const X=V(120,370);return line(X,V(570,370),INK,6)+line(X,V(400,70),INK,6)+line(X,pol(X,470,-.4),'pre',7)+arcP(X,190,-.95,.12,'muted',5)+dot(X,INK,11)}};
const scene=s=>`<svg class="scn" viewBox="0 0 640 480" aria-hidden="true">${SCN[s]()}</svg>`;

/* a3: try each move and watch what changes */
function MOVES(){const q=[V(70,190),V(185,160),V(215,290),V(95,300)],c0=cen(q),d={dx:470-c0.x,dy:235-c0.y},K={s:['Slide',u=>({}),1],f:['Flip',u=>({fx:1-2*u}),1],t:['Turn',u=>({a:2.1*u}),1],r:['Resize',u=>({k:1+.55*u}),0]};let m='',u=1,sel=null;const seen=new Set();
 return{get right(){return sel===0},get all(){return seen.size===4},
 pic(){let h=shp({p:q,L:'ABCD',c:c0});if(m){const e=sub(u,0,1),p=mv(q,{dx:d.dx*e,dy:d.dy*e,...K[m][1](e)});h+=shp({p,L:e>.12?['A′','B′','C′','D′']:null,col:'me'})}return topT(h)},
 panel(){const k=K[m];return`<div class="chips big">${Object.entries(K).map(([i,x])=>`<button type="button" id="mvz${i}" data-mz="${i}" aria-pressed="${m===i}">${x[0]}${seen.has(i)?`<span class="mz ${x[2]?'y':'n'}"><span aria-hidden="true">${x[2]?'✓':'✗'}</span><span class="sr">${x[2]?', congruent':', not congruent'}</span></span>`:''}</button>`).join('')}</div>${k&&u===1?fbox(!!k[2],k[2]?'Still congruent.':'Not congruent.',{s:'A slide only changes where it is.',f:'A flip makes a mirror image. The size is the same.',t:'A turn changes which way it faces. The size is the same.',r:'The shape is the same, but the size changed. This move is called a <b>dilation</b>.'}[m]):m?'<p class="note">Watch the size.</p>':'<p class="note">Tap a move to try it.</p>'}${seen.size===4&&u===1||sel!==null?`<div class="qz"><p><b>Quick check.</b> A figure was turned and then flipped. Is it still congruent to the first one?</p>${opts('mq',['Yes, neither move changes the size','No, it was moved twice'],sel,0)}${sel===null?'':fbox(sel===0,sel===0?'Yes.':'Not quite.',sel===0?'Slides, flips and turns are <b>rigid motions</b>. Any number of them keeps figures congruent.':'Did either move change the size?')}</div>`:''}`},
 click(z){if(z.mz){m=z.mz;u=0;repanel();run(1100,x=>{u=x;paint()},()=>{seen.add(m);repanel();say(K[m][0]+'. '+(K[m][2]?'Still congruent.':'Not congruent.'))});return true}if(z.o!==undefined){sel=+z.o;repanel();return true}}}}

/* l1 and l2: one lab for all the triangle tests, with results that fill in */
const LABR={SSS:[1,'locks it'],SAS:[1,'locks it'],ASA:[1,'locks it'],AAS:[1,'locks it'],SSA:[0,'two different triangles'],AAA:[0,'same shape, any size'],HL:[1,'locks it']};
function LAB(modes){let i=0;const T=modes.map(m=>BUILD(m)),got=new Set(),rows=modes;
 const chk=()=>{const g=T[i],m=modes[i],f=g.found||[];const n=got.size;if(m==='SSA'||m==='HL'){if(f.length>1)got.add(m)}else if(m!=='AAA'&&f.length)got.add(m);if(got.size>n){LAB.last=[...got].at(-1);return true}};
 const left=()=>modes.findIndex(m=>!got.has(m));
 const W=new Proxy({},{get(_,k){const g=T[i];
  if(k==='all')return got.size===rows.length;if(k==='left')return left();
  if(k==='panel')return()=>{chk();const m=modes[i],what={SSS:'Three sides are locked.',SAS:'Two sides and the angle between them are locked.',ASA:'Two angles and the side <b>between</b> them are locked.',AAS:'Two angles are locked, and a side that is <b>not</b> between them.',SSA:'Two sides are locked, and an angle that is <b>not</b> between them.',AAA:'All three angles are locked.',HL:'A right angle, the hypotenuse and one leg are locked.'}[m];return`<div class="seg tabs" role="group" aria-label="Choose a test">${modes.map((x,j)=>{const ok=got.has(x);return`<button type="button" id="tab${j}" data-lab="${j}" aria-pressed="${i===j}">${x}${ok?'<span class="sr">, tested</span><i class="td" aria-hidden="true"></i>':''}</button>`}).join('')}</div><p class="labw">${what}</p>${g.panel()}${got.has(m)&&left()>=0?`<div class="btns"><button type="button" class="btn" id="lnx" data-lab="${left()}">Next: ${modes[left()]}</button></div>`:''}`};
  if(k==='below')return()=>`<div class="labr" role="group" aria-label="Your results">${rows.map(r=>`<div class="${got.has(r)?(LABR[r][0]?'y':'n'):''}"><b>${r}</b><span>${got.has(r)?(LABR[r][0]?'✓ ':'✗ ')+LABR[r][1]:'not tested yet'}</span></div>`).join('')}</div>`;
  if(k==='click')return d=>{if(d.lab!==undefined){i=+d.lab;repanel();paint();return true}return g.click(d)};
  if(k==='input')return e=>{const r=g.input(e);if(modes[i]==='AAA'&&e.target.id==='bk'&&Math.abs(+e.target.value-100)>8&&!got.has('AAA')){got.add('AAA')}chk();if(modes[i]==='AAA')repanel();$('#key').innerHTML=W.below();return r};
  if(k==='up')return()=>{g.up();if(chk())repanel()};
  const v=g[k];return typeof v==='function'?v.bind(g):v}});return W}

/* rw: the student picks how to measure. The scored problem is the same kind */
function RWPICK(){let i=S.rw==='m'?1:0;const L=[['Use a shadow',SHW],['Use a mirror',MRW],['Extra: roof, photo, ramp',PICKRW]],t=[];const g=()=>t[i]||(t[i]=L[i][1]());
 return new Proxy({},{get(_,k){if(k==='right')return i<2&&g().last&&g().right;if(k==='panel')return()=>`<div class="seg tabs" role="group" aria-label="Choose a way">${L.map((x,j)=>`<button type="button" id="tab${j}" data-tab="${j}" aria-pressed="${i===j}">${x[0]}</button>`).join('')}</div>${g().panel()}`;
  if(k==='click')return(d,b)=>{if(d.tab!==undefined){cancelAnimationFrame(raf);i=+d.tab;if(i<2)setRW(i?'m':'s');repanel();paint();return true}return g().click&&g().click(d,b)};const v=g()[k];return typeof v==='function'?v.bind(g()):v}})}
const setRW=v=>{const q=S.items.c11;S.rw=v;if(!q||!q.tries&&!q.vn&&!q.got){delete S.items.c11;if(ITEMS._seed)mkItem('c11')}save()};

/* examples in a set order first, so every student sees the look-alikes. Then a mix */
const seqF=(first,mix)=>{let n=0;return r=>{const k=first[n++]||pick(r,mix),i=critIt(k,r);return{pic:i.pic,tr:FTR[k==='SASr'?'SAS':k]}}};
const seqS=first=>{let n=0;return r=>{const k=first[n%first.length],i=simIt(k,r);n++;return{...sGen(r),pic:i.pic,tr:i.tr}}};
/* titles and first lines, cut to what a student needs to start */
Object.assign(LES,{
 a2:{h:'Name it with letters',t:'A side takes two letters. An angle takes three, with the vertex in the middle. If only one angle is at that vertex, one letter is enough.',mk:NAMEIT},
 a3:{h:'Which moves keep it congruent?',t:'<b>Congruent</b> means same shape and same size. Try all four moves.',mk:MOVES},
 a4:{h:'Which parts match?',t:'One figure is flipped or turned, so its parts are in new spots. Ask: <b>How big is it? What is next to it?</b>',mk:MATCH},
 a5:{...LES.a5,h:'The letters tell you the match',t:''},a6:{...LES.a6,t:''},
 b2:{h:'How few parts do you need?',t:'Congruent triangles have six pairs of matching parts. Take some marks away. How few can you keep?',mk:SIXPARTS},
 l1:{h:'What locks a triangle?',t:'You get three matching parts. Can you build a <b>different</b> triangle? If you can’t, those parts <b>lock</b> it.',mk:()=>LAB(['SSS','SAS','ASA','AAS'])},
 l2:{h:'Do these lock it too?',t:'Careful. Some of these don’t work.',mk:()=>LAB(['SSA','AAA','HL'])},
 b8:{h:'Name the theorem',t:'Count the marks. Then ask what is <b>between</b> what.',mk:()=>FINDER(false,seqF(['ASA','SAS','AAS','SSS'],['SSS','SAS','ASA','AAS']))},
 b9:{h:'What is between what?',t:'Now with right angles, and with marks that are not enough.',mk:()=>FINDER(false,seqF(['HL','SASr','SSA'],['HL','SASr','SSA','AAA','SAS']))},
 nd:{h:'What else would you need?',t:'',mk:NEEDTRY},
 c2:{...LES.c2,h:'Every step needs a reason',pf:0},c3:{...LES.c3,h:'Watch a proof get built',t:'Each mark becomes a box.'},
 c4:{...LES.c4,h:'Build one, box by box',t:'Type letters, or tap a box and then tap the picture.'},c5:{...LES.c5,h:'One more box: CPCTC',t:'Once two triangles are congruent, their other parts are too.'},
 d2:{h:'Same shape, new size',t:'<b>Similar</b> figures have the same shape. Move the slider. What changes? What stays the same?',mk:RESIZE},
 d3:{...LES.d3,h:'Set up matching ratios'},dm:{h:'Put it together',t:'Set it up. Then solve it.',mk:()=>TABS([['Try one',MISSTRY],['Watch one first',MISSW]],'Try or watch')},
 d7:{...LES.d7,t:'Pull them apart, line them up, and find the match.'},
 rw:{h:'Measure something you can’t reach',t:'Pick shadow or mirror. Your problem will be the same kind.',mk:RWPICK},
 e5:{...LES.e5,h:'Three angles, one straight line',t:'Slide the three angles together. What do they make?'},
 e6:{...LES.e6,t:'Try to break each one with the second slider.'},
 e7:{h:'Which theorem fits?',t:'Look at what you are given: angles, sides or both. Then check the numbers.',mk:()=>FINDER(true,seqS(['SSS','xSAS','SAS','xSSS','AA3']))},
 f2:{...LES.f2,h:'Meet the compass',t:'A <b>construction</b> uses only a compass and a straightedge. No measuring.'},
 f4:{...LES.f4,h:'Why it cuts the segment in half',t:'Watch what the compass keeps the same.'},f6:{...LES.f6,h:'Why it cuts the angle in half',t:''}});

/* help for each lesson: only where a student could get stuck */
const AID={s5:['s5'],a2:['a2'],a3:[],a4:['a4'],a5:['a5'],a6:['a6'],b2:['b2'],l1:['b3','b4','b5'],l2:['b6','b7'],b8:['b8a'],b9:['b8'],nd:['b4','b5'],c2:['c2'],c3:['c3'],c4:['c4'],c5:['c5'],d2:[],d3:['d3'],d4:['d4'],dm:['dm'],d5:['d5'],d6:['d6'],d7:['d7'],rw:['e2','e3','e4'],e5:['e5'],e6:['e6'],e7:['e7'],f2:['f2'],f3:['f3'],f5:['f5']};
const VIDS={a2:['name'],a4:['match'],a5:['match'],a6:['match'],l1:['five'],b8:['five'],nd:['five'],l2:['fail'],c2:['proof'],c3:['proof'],c4:['proof'],c5:['cpctc'],d3:['side'],d4:['side'],dm:['side'],d5:['nested'],d6:['bow'],d7:['bow'],rw:['shadow','cabin'],e6:['tests'],e7:['tests'],f3:['perp'],f5:['angle']};
/* the main idea shows by itself once the student has found it. Kept away from the answers to the explanations */
const MAIN={a2:'The vertex letter goes in the middle. ∠ABC and ∠CBA are the same angle. AB and BA are the same side.',a3:'Slides, flips and turns are <b>rigid motions</b>. They keep figures congruent. A <b>dilation</b> changes the size, so it does not.',a4:'The longest side still matches the longest side, even when the figure is flipped or turned.',b2:'Three pairs can be enough, but they have to be the right three.',l1:'SSS, SAS, ASA and AAS each lock a triangle. If those parts match, the triangles are congruent.',l2:'SSA and AAA are not enough. HL works because the two triangles you can make are mirror images.',b8:'Two things matter: how many marks there are, and what is between what.',b9:'A right angle does not always mean HL. If the two marked sides are the legs, it is SAS.',c4:'Every mark becomes a box. The theorem has to fit those boxes.',d2:'The angles stay the same. Every side is multiplied by the same number.',e5:'The three angles always add to 180°. If you know two, you can find the third.',e6:'Each theorem is a shortcut. A few matching parts are enough to know the triangles are similar.',e7:'What you are given tells you which theorem to try. Then the numbers have to fit it.'};
/* what to do before Continue lights up */
const TODO={s5:'Five quick taps',a2:'Name three parts',a3:'Try all four moves',a4:'Match a side, then an angle',b2:'Take marks away until only three are left',l1:'Test all four',l2:'Test all three',b8:'Name two of them',b9:'Name two of them',nd:'Find one missing pair',c4:'Finish the proof',dm:'Solve one',d2:'Move the slider',d7:'Find the match',rw:'Finish the shadow or the mirror',e5:'Slide the angles all the way together',e6:'Break all three',e7:'Finish two',f2:'Finish the steps',f3:'Finish the steps',f5:'Finish the steps'};
const tpT=()=>$('#tp')?$('#tp').textContent:'';
const DONE={s5:()=>/You can read a diagram/.test(tpT()),a2:()=>tool.gate===true,a3:()=>tool.right,a4:()=>PG.pair&&PG.pair.size===2,a5:()=>/The order of the letters told you/.test(tpT())&&PG.wp>=1,b2:()=>/only three/.test(tpT()),l1:()=>tool.all,l2:()=>tool.all,b8:()=>PG.fin>1,b9:()=>PG.fin>1,nd:()=>PG.need>0,c4:()=>/Your proof is complete/.test(tpT()),dm:()=>/You found it/.test(tpT()),d2:()=>PG.sl>=3,d7:()=>!!$('#tp .qz .fb.ok'),rw:()=>tool.right,e5:()=>ANGSUM.done,e6:()=>PG.brk&&PG.brk.size===3,e7:()=>PG.fin>1,f2:()=>/You did it/.test(tpT()),f3:()=>/You did it/.test(tpT()),f5:()=>/You did it/.test(tpT())};
const CALC=new Set(['d3','d4','dm','rw','e7','d5','d6','e5']);

/* how to pass: this many goals, and the ones marked must have to be among them */
const PASSN=5;SECS.find(s=>s.id==='F').must=1;
/* the theorem table. The first lesson shows only the four they have met */
{const T=r=>`<table class="thm"><thead><tr><th>Marks you have</th><th>Reason</th></tr></thead><tbody>${r.map(([a,b])=>`<tr><td>${a}</td><td>${b}</td></tr>`).join('')}</tbody></table>`,A=[['3 sides','SSS'],['2 sides and the angle between them','SAS'],['2 angles and the side between them','ASA'],['2 angles and a side not between them','AAS']],B=[['Right triangles: hypotenuse and a leg','HL'],['2 sides and an angle not between them','SSA: not enough'],['3 angles','AAA: not enough']],D=r=>`<details class="more thd"><summary>See all the choices in one table</summary>${T(r)}</details>`;
 LES.b8.end=D(A);LES.b9.end=D([...A,...B])}
