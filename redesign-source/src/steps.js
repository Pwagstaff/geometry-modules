/* ===== problems, practice and explanations ===== */
const gHeight=r=>(((S.items.c11||{}).rw||S.rw)==='m'?gMirror:gShadow)(r);
/* similar or not: students also type one number they found, so a guess is not enough */
const simAsk=ks=>r=>{const i=simIt(pick(r,ks),r);return{...i,ask:1,ans:{...i.ans,n:String(+i.wv[0].toFixed(3))}}};
const GEN={c1:gCong,c2:gLen,c3:r=>({...critIt(pick(r,['SSS','SAS','ASA','AAS']),r),menu:['SSS','SAS','ASA','AAS'],html:'Which theorem proves these triangles are congruent?'}),c4:r=>critIt(pick(r,['SSA','AAA','SASr','HL']),r),c5:r=>gProof(r,false),c6:r=>gProof(r,true),c8:gSide,c9:gNest,c10:gBow,c11:gHeight,c13:simAsk(['AA3','AA3','xAA']),c14:simAsk(['AA3','SSS','SAS','SAS','xSSS','xSAS']),c15:gCon('perp'),c16:gCon('bis')};
const pOf=(r,ks)=>{let i;do i=gProof(r,false);while(!ks.includes(i.P.th));return i};
const CIDS=Object.keys(GEN),SIDS=SECS.map(x=>x.id);
const pk1=(f,k)=>r=>f(pick(r,k),r),PTY={
 wA1:[['c1','Are the figures congruent?',gCong]],wA2:[['c2','Find a missing length',gLen]],
 wB1:[['pd','Three sides',pk1(critIt,['SSS'])],['pa','Two sides and an angle',pk1(critIt,['SAS'])],['pb','Two angles and a side',pk1(critIt,['ASA','AAS'])]],
 wB2:[['pa','Two sides and an angle',pk1(critIt,['SSA','SAS'])],['pc','Right triangles',pk1(critIt,['HL','SASr'])],['pd','Three sides or three angles',pk1(critIt,['AAA','SSS'])],['pn','What else would you need?',needIt]],
 wC1:[['c5','Side and angle marks',r=>pOf(r,['SSS','SAS','ASA','AAS'])],['hl','Right triangles',r=>pOf(r,['HL'])]],wC2:[['c6','Prove one more part (CPCTC)',GEN.c6]],
 wD1:[['c8','Two separate triangles',gSide],['c7','Write an equal ratio',gRatio]],wD2:[['c9','Nested triangles',gNest]],wD3:[['c10','Bow ties',gBow]],
 wE1:[['c11','Shadow problems',gShadow],['c12','Mirror problems',gMirror]],wE2:[['pf','Check the angles',r=>simAsk(['AA3','xAA'])(r)]],wE3:[['pe','Three sides',r=>simAsk(['SSS','xSSS'])(r)],['pg','Two sides and an angle',r=>simAsk(['SAS','xSAS'])(r)]],
 wF1:[['c15','Perpendicular bisector',GEN.c15]],wF2:[['c16','Angle bisector',GEN.c16]]};
const WIDS=Object.keys(PTY),isW=id=>/^w/.test(id||'');
const EXP={e1:{sec:'A',std:'B.5',err:errMatch,ix:101},e2:{sec:'B',std:'B.5',own:ownNeed,ix:104},e3:{sec:'C',std:'B.5',err:errProof,ix:102},
 e4:{sec:'D',std:'B.5',ref:'c10',q:it=>`In your bow tie problem, how did you decide that ${sgm(it.pair[0])} and ${sgm(it.pair[1])} go together? Explain how you could show a friend.`,k:it=>`${it.steps[0]} A strong answer uses the order of the letters, or says to redraw the triangles and give one a half turn.`},
 e5:{sec:'E',std:'B.5',err:errSAS,ix:103},
 e6:{sec:'F',std:'B.7',ref:'c15',q:it=>`You constructed the perpendicular bisector of ${sgm(it.P.n)}. How do you know the line cuts ${sgm(it.P.n)} exactly in half? Use the compass width in your answer.`,k:it=>`The compass width stayed the same, so each crossing is the same distance from ${it.P.n[0]} and ${it.P.n[1]}. Points equidistant from both ends are on the perpendicular bisector, so the line cuts the segment in half.`}};
const STARTS={e1:['The first letters are','In the statement, this side uses letters','So the side it matches is'],e2:['The marks tell me that','One theorem I could use is','For that one, I would also need'],e3:['I looked at the reason in','CPCTC means','I think each reason is'],e4:['First, I looked at','I know these sides match because','To show a friend, I would'],e5:['The two sides are','The angle is','For SAS to work,'],e6:['I kept the compass','I know each crossing','So the line']};
const MISSD=['At first I','Then I changed my answer because'];
/* the path, in order. Every step has its own short name, uid */
const STEPS=[{type:'lesson',sec:'',key:'s5',uid:'Ls5'}];
SECS.forEach(s=>{SKILLS.filter(k=>k.sec===s.id).forEach(k=>{k.les.forEach(key=>STEPS.push({type:'lesson',sec:s.id,sk:k.id,key,uid:'L'+key}));STEPS.push({type:'check',sec:s.id,sk:k.id,id:'w'+k.id,uid:'W'+k.id},{type:'check',sec:s.id,sk:k.id,id:k.q,uid:'Q'+k.q})});const e=Object.keys(EXP).find(x=>EXP[x].sec===s.id);STEPS.push({type:'explain',sec:s.id,id:e,uid:'X'+e})});
const stepOf=u=>STEPS.findIndex(x=>x.uid===u),skOf=id=>SKILLS.find(k=>k.id===id),secOf=id=>STEPS.find(s=>s.id===id).sec,qOf=sec=>SKILLS.filter(k=>k.sec===sec).map(k=>k.q),exOf=sec=>Object.keys(EXP).find(x=>EXP[x].sec===sec),SEC=id=>SECS.find(x=>x.id===id);
const nameOf=s=>s.type==='lesson'?plain(LES[s.key].h):s.type==='explain'?EXN[s.sec]:isW(s.id)?'Practice':skOf(s.sk).n;
const ptName=(id,k)=>(PTY[id].find(x=>x[0]===k)||[])[1]||'';
function newPrac(id,pick){const o=S.items[id]||{},L=PTY[id].map(x=>x[0]),v=(o.v||0)+1,c={v,k:pick||L[(L.indexOf(o.k)+1)%L.length],pick:pick||'',got:o.got,ok:o.ok};S.items[id]=c;mkItem(id);S.items[id]=newSt(ITEMS[id],c)}
let ERRC={};const errFor=id=>{if(ERRC._seed!==S.seed)ERRC={_seed:S.seed};const ids=Object.keys(EXP).filter(e=>EXP[e].err),who=classmates()[ids.indexOf(id)%CLASSMATES.length];return ERRC[id]||(ERRC[id]=EXP[id].err(mul(S.seed+EXP[id].ix*7919),who))},ownFor=id=>{if(ERRC._seed!==S.seed)ERRC={_seed:S.seed};return ERRC[id]||(ERRC[id]=EXP[id].own(mul(S.seed+EXP[id].ix*7919)))};
const kindOf=id=>{if(!isW(id))return id;return(S.items[id]||{}).k||PTY[id][0][0]};
