const SECS=[{id:'A',title:'Congruent figures',std:'B.5',mins:12,goal:'Decide if two figures are congruent, and match their parts.',ex:'naming parts with letters, then matching them',np:2,pt:4},
 {id:'B',title:'Five theorems',std:'B.5',mins:15,goal:'Use a theorem to show that two triangles are congruent.',ex:'building triangles to see which rules always work',np:2,pt:4},
 {id:'C',title:'Flowchart proofs',std:'B.5',mins:15,goal:'Use what you are given to prove that triangles, sides and angles are congruent.',ex:'a proof with some of the boxes done for you',np:2,pt:6},
 {id:'D',title:'Similar triangles',std:'B.5',mins:20,goal:'Match the sides of similar triangles and find a missing length.',ex:'resizing triangles and pulling them apart',np:4,pt:6},
 {id:'E',title:'Real world and proof',std:'B.5',mins:20,goal:'Use similar triangles to find a height, and prove that triangles are similar.',ex:'a real-world problem you choose',np:4,pt:6},
 {id:'F',title:'Constructions',std:'B.7',mins:20,goal:'Use a compass and straightedge to cut a segment and an angle in half, and explain why it works.',ex:'the on-screen compass, one step at a time',np:2,pt:4}];
const SIDS=SECS.map(x=>x.id),STDS=['B.5','B.7'],STDN={'B.5':'HS.GM.B.5 Congruence and similarity','B.7':'HS.GM.B.7 Constructions'};
const ICP={A:'<path d="M3 17l4-9 5 9z"/><path d="M21 17l-4-9-5 9z"/>',B:'<path d="M4 19L10 5l10 14z"/><path d="M5.8 11.6l2.6 1.1M14.2 12.8l2.2-1.6M12 17.4v3.2"/>',C:'<rect x="2.5" y="3" width="7" height="5" rx="1"/><rect x="14.5" y="3" width="7" height="5" rx="1"/><rect x="8" y="16" width="8" height="5" rx="1"/><path d="M6 8l4.5 7M18 8l-4.5 7"/>',D:'<path d="M3 19l3-7 4 7z"/><path d="M11 19l5-13 6 13z"/>',E:'<circle cx="5" cy="13" r="1.6"/><path d="M5 14.6V20M2 20h20M17 20v-4M17 4l-4 12h8z"/>',F:'<circle cx="12" cy="4.5" r="1.8"/><path d="M11 6L6 20M13 6l5 14M8.2 14c2.4 1.6 5.2 1.6 7.6 0"/>'};
const icon=(id,cls='ic')=>`<svg class="${cls}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICP[id]}</svg>`;
const GEN={c1:gCong,c2:gLen,c3:gCrit,c4:gEnough,c5:r=>gProof(r,false),c6:r=>gProof(r,true),c7:gRatio,c8:gSide,c9:gNest,c10:gBow,c11:gShadow,c12:gMirror,c13:gSim,c14:gSimNo,c15:gCon('perp'),c16:gCon('bis')};
/* proofs are worth 2 points: 1 for the givens, 1 for the theorem and conclusion */
const PM=id=>id==='c5'||id==='c6'?2:1;
const CIDS=Object.keys(GEN),NP=CIDS.length,NE=6,MAXPTS=CIDS.reduce((a,c)=>a+PM(c),0)+2*NE,PASS=Math.ceil(MAXPTS*.6),EXMIN=5;
const exOwn=id=>{let t=((S.ex[id]||{}).text||'');[...(STARTS[id]||[]),...MISS].forEach(x=>{t=t.split(x).join(' ')});return t.trim()};
function exDone(id){const es=S.ex[id]||{},t=exOwn(id),words=t.split(/\s+/).filter(Boolean).length,hasT=words>=5||t.length>=25,X=EXP[id]&&EXP[id].err;return(hasT||!!REC[id])&&(!X||!!es.verdict)}
function exNeed(id){const es=S.ex[id]||{},X=EXP[id]&&EXP[id].err,t=exOwn(id),words=t.split(/\s+/).filter(Boolean).length,hasT=words>=5||t.length>=25,parts=[];if(X&&!es.verdict)parts.push('choose Yes or No');if(!hasT&&!REC[id])parts.push('record your answer or type at least one full sentence');return parts.length?`To go on, ${parts.join(', then ')}.`:''}
function exGate(){const s=cur();if(!s||s.type!=='explain')return;const nb=$('#nextb'),h=$('#exneed');if(!nb)return;const ok=exDone(s.id);nb.disabled=!ok;if(h)h.textContent=ok?'':exNeed(s.id)}
const STARTS={e1:['The first letters are','In the statement, this side uses letters','So the side it matches is'],e2:['The marks tell me that','One theorem I could use is','For that one, I would also need'],e3:['I looked at the reason in','CPCTC means','The reason should be'],e4:['First, I redrew the triangles by','I know these sides match because','I checked with the statement:'],e5:['The two sides are','The angle is','SAS needs the angle to be'],e6:['I kept the compass','The crossing points are the same distance from','So the line']};
const MISS=['At first I','Then I changed my answer because'];
const startsFor=id=>{const e=EXP[id],st=e&&e.ref&&S.items[e.ref];return st&&(st.re||st.tries>1)?[...STARTS[id],...MISS]:STARTS[id]};
const EXP={
 e1:{sec:'A',std:'B.5',err:errMatch,ix:101},
 e2:{sec:'B',std:'B.5',own:ownNeed,ix:104},
 e3:{sec:'C',std:'B.5',err:errProof,ix:102},
 e4:{sec:'D',std:'B.5',ref:'c10',q:it=>`In problem 10, how did you decide that ${sgm(it.pair[0])} and ${sgm(it.pair[1])} go together? Explain how you could show a friend.`,k:it=>`${it.steps[0]} A strong answer uses the order of the letters, or says to redraw the triangles and give one a half turn.`},
 e5:{sec:'E',std:'B.5',err:errSAS,ix:103},
 e6:{sec:'F',std:'B.7',ref:'c15',q:it=>`In problem 15 you constructed the perpendicular bisector of ${sgm(it.P.n)}. How do you know the line cuts ${sgm(it.P.n)} exactly in half? Use the compass width in your answer.`,k:it=>`The compass width stayed the same, so each crossing is the same distance from ${it.P.n[0]} and ${it.P.n[1]}. Points equidistant from both ends are on the perpendicular bisector, so the line cuts the segment in half.`}};
const PRAC={wA:['c2','c1'],wB:['c3','c4'],wC:['c5','c6'],wD:['c8','c9','c10','c7'],wE:['c13','c12','c14','c11'],wF:['c15','c16']},WIDS=Object.keys(PRAC),isW=id=>/^w/.test(id||'');
/* practice types. Each: key, name in the menu, generator. "Mix" goes through them in this order */
const pk1=(f,k)=>r=>f(pick(r,k),r),PTY={
 wA:[['c2','Find a missing length',GEN.c2],['c1','Are the figures congruent?',GEN.c1]],
 wB:[['pa','Two sides and an angle',pk1(critIt,['SAS','SAS','SSA'])],['pb','Two angles and a side',pk1(critIt,['ASA','AAS'])],['pc','Right triangles',pk1(critIt,['HL','HL','SASr'])],['pd','Three sides or three angles',pk1(critIt,['SSS','AAA'])],['pn','What else would you need?',needIt]],
 wC:[['c5','Prove the triangles are congruent',GEN.c5],['c6','Prove other parts match (CPCTC)',GEN.c6]],
 wD:[['c8','Two separate triangles',GEN.c8],['c9','Nested triangles',GEN.c9],['c10','Bow ties',GEN.c10],['c7','Write an equal ratio',GEN.c7]],
 wE:[['pe','Similar? Three sides',pk1(simIt,['SSS','xSSS'])],['c12','Mirror problems',GEN.c12],['pf','Similar? Angles',pk1(simIt,['AA3','AA3','xAA'])],['c11','Shadow problems',GEN.c11],['pg','Similar? Two sides and an angle',pk1(simIt,['SAS','xSAS'])]],
 wF:[['c15','Perpendicular bisector',GEN.c15],['c16','Angle bisector',GEN.c16]]};
const ptName=(id,k)=>(PTY[id].find(x=>x[0]===k)||[])[1]||'';
function newPrac(id,pick){const o=S.items[id]||{},L=PTY[id].map(x=>x[0]),v=(o.v||0)+1,c={v,k:pick||L[(L.indexOf(o.k)+1)%L.length],pick:pick||'',got:o.got,ok:o.ok};S.items[id]=c;mkItem(id);S.items[id]=newSt(ITEMS[id],c)}
const typeMenu=(id,st)=>{const L=PTY[id],ok=st.ok||{},n=L.filter(x=>ok[x[0]]).length;return`<div class="ptype"><label for="ptype">Practice type</label><select id="ptype"><option value="">Mix of ${L.length===2?"both":"all "+L.length} types</option>${L.map(x=>`<option value="${x[0]}"${st.pick===x[0]?' selected':''}>${x[1]}${ok[x[0]]?' ✓ done':''}</option>`).join('')}</select><span>${n} of ${L.length} types done</span></div>`};
document.addEventListener('change',e=>{if(e.target.id!=='ptype')return;const id=view.id,p=e.target.value;newPrac(id,p);view={};save();renderCheck();say('New practice problem. '+(p?ptName(id,p):'Mix of all types')+'.');refocus('#ptype')});
const STEPS=[{type:'welcome'},{type:'about'},{type:'quick'},{type:'words'},{type:'lesson',sec:'',key:'s5'}];
{const S1=(sec,keys,ids,e)=>{STEPS.push({type:'intro',sec});keys.forEach(key=>STEPS.push({type:'lesson',sec,key}));STEPS.push({type:'check',sec,id:'w'+sec});ids.forEach(id=>STEPS.push({type:'check',sec,id}));if(sec==='A')STEPS.push({type:'howto',sec});STEPS.push({type:'explain',sec,id:e},{type:'done',sec})};
S1('A',['a2','a3','a4','a5','a6'],['c1','c2'],'e1');S1('B',['b2','b3','b4','b5','b6','b7','b8'],['c3','c4'],'e2');S1('C',['c2','c3','c4','c5'],['c5','c6'],'e3');S1('D',['d2','d3','d4','dm','d5','d6','d7'],['c7','c8','c9','c10'],'e4');S1('E',['e2','e3','e4','e5','e6','e7'],['c11','c12','c13','c14'],'e5');S1('F',['f2','f3','f4','f5','f6'],['c15','c16'],'e6')}
STEPS.push({type:'feedback'},{type:'finish'});
const CNUM=id=>+id.slice(1);
let ERRC={};const errFor=id=>{if(ERRC._seed!==S.seed)ERRC={_seed:S.seed};const ids=Object.keys(EXP).filter(e=>EXP[e].err),who=classmates()[ids.indexOf(id)%CLASSMATES.length];return ERRC[id]||(ERRC[id]=EXP[id].err(mul(S.seed+EXP[id].ix*7919),who))},ownFor=id=>{if(ERRC._seed!==S.seed)ERRC={_seed:S.seed};return ERRC[id]||(ERRC[id]=EXP[id].own(mul(S.seed+EXP[id].ix*7919)))};
const kindOf=id=>{if(!isW(id))return id;const o=S.items[id]||{};return o.k||(o.res?PRAC[id][(o.v||0)%PRAC[id].length]:PTY[id][0][0])};
const reviewStep=id=>STEPS.findIndex(x=>x.type==='lesson'&&x.key===itemsFor()[id].rv);
