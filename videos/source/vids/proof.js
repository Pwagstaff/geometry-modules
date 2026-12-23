import{C,q,win,mix,mixv,Tile,table,rise,hi,arcs,ticks,sq,vls,vl,tx,think,badge,pl,ring,card,pbox,arrow,fly,quad,pill,tb,PI,finger}from'../engine.js';
/* triangles in a column on the left, boxes on the right */
const P=[[-1.9,0.1],[1.9,.5],[.1,2.7]];/* A, N, P -> order P A N below */
const p1=[[.35,2.75],[-1.9,.35],[1.9,.35]];/*P A N*/
let t1,t2,r1,r2,y1,y2;const X=-3.75+4.15-0,dx=-2.85;
const sh=(p,x,y)=>p.map(a=>[a[0]+x,a[1]+y]);const T1=sh(p1,dx,.35),T2=sh(p1,dx,-3.55);
const R=[[-1.6,2.7],[-1.6,.3],[1.7,.3]];/* right triangle */
export const BX=[[700,150],[1106,150],[1512,150]],BW=380,BH=212,BT=[906,560,780,240];
const dn=(x,al,to=[1296,552])=>arrow([x,370],[x+(to[0]-x)*.62,to[1]],{al,w:6,h:24,col:'#fff'});
export default{id:'proof',sfx:[['s1','pop'],['s2','tap'],['s3','pop'],['s4','tap'],['s5','pop'],['s6','tap'],['t4','ding'],['n1','tap'],['n2','tap'],['n3','tap'],['n4','ding'],['r1','pop'],['z1','ding']],
init(){table();t1=new Tile(T1,C.bT);t2=new Tile(T2,C.oT);r1=new Tile(sh(R,dx,.35),C.bT);r2=new Tile(sh(R,dx,-3.55),C.oT);y1=new Tile(T1,C.bT);y2=new Tile(T2,C.oT)},
pre(){const m=q('s0',1);rise(mix(dx+0,3.3,m),mix(.75,.55,m),mix(16,17.4,m));const r=q('r0',.5)*(1-q('E5',.4)),y=q('y0',.5)*(1-q('q1',.5));t1.set({op:1-q('r0',.5)});t2.set({op:1-q('r0',.5)});r1.set({op:r});r2.set({op:r});y1.set({op:y});y2.set({op:y})},
draw(){const a=1-q('r0',.5);
 const marks=(A,B,al)=>{[A,B].forEach(t=>{ticks(t,0,1,1,{al});arcs(t,1,1,{al,r:.65});ticks(t,1,2,2,{al})})};
 if(a>0){const f=win('s1','s3',.3)*a,g=win('s3','s5',.3)*a,h=win('s5','t0',.3)*a;const u=win('t1','n0',.3)*a;
  const s=Math.max(f,u*q('t1',.3)),n=Math.max(h,u*q('t3',.3)),an=Math.max(g,u*q('t2',.3));
  [t1,t2].forEach(t=>{hi(t,0,1,C.HP,1,s);hi(t,1,2,C.HG,1,n);arcs(t,1,1,{al:an,r:.65,fill:C.HY,fa:1})});marks(t1,t2,a);vls(t1,'PAN',{al:a,off:54});vls(t2,'LID',{al:a,off:54});
  const h1=win('h1','s0',.4);if(h1>0)pill('Prove it!',1560,470,{al:h1,sz:90,bg:C.yT,col:C.ink});
  /* matching vertices */[['n1',1],['n2',0],['n3',2]].forEach(([k,i])=>{const w=q(k,.6)*a;if(w>0){const A=t1.v(i),B=t2.v(i),col=[C.HP,C.HY,C.HG][i];ring(A,28,col,8,w);ring(B,28,col,8,w);const L=i===1?-130:i===2?130:60;pl(quad([A[0],A[1]+(i===0?-28:28)],[A[0]+L,(A[1]+B[1])/2],[B[0],B[1]-28]),{col,w:6,dash:[14,14],p:q(k,.8),al:w})}})}
 const S=['_PA_ ≅ _LI_','∠A ≅ ∠I','_AN_ ≅ _ID_'],K=['s1','s3','s5'],G=['s2','s4','s6'],src=[[0,1],null,[1,2]],cc=[C.HP,C.HY,C.HG];
 const b=q('s0',.5)*a;for(let i=0;i<3;i++){const p=q(K[i],.5)*a;if(b<=0)continue;const[x,y]=BX[i];ghost(BX[i],b*(1-q(K[i],.4)));if(p>0){pbox(x,y,BW,BH,null,null,{al:p,edge:cc[i]});const A=i===1?t1.at(T1[1][0]+.5,T1[1][1]+.3):t1.mid(...src[i]);fly(S[i],A,[x+BW/2,y+BH*.36],q(K[i],.9,.2),{s0:30,s1:46,col:C.ink,al:a});tx('Given',x+BW/2,y+BH*.87,{sz:42,al:q(G[i],.5)*a,col:C.blue})}
  const lab=['side','angle','side'][i],t=q(['t1','t2','t3'][i],.4)*(1-q('n0',.4))*a;pill(lab,x+BW/2,y+BH+44,{al:t,sz:36,bg:cc[i],col:C.ink})}
 const t0=q('t4',.5)*a;for(let i=0;i<3;i++)dn(BX[i][0]+BW/2+(i-1)*-20,q('t4',.5,.1*i)*a*q('n0',.01,-.6),[1296+(i-1)*150,552]);
 if(t0>0){pbox(...BT,null,null,{al:t0,edge:C.blue,});tx('Side-Angle-Side (SAS)',1296,768,{sz:46,al:q('t5',.5)*a,col:C.blue});
  const y=652,s=84;tx('△',1010,y,{sz:76,al:q('n1',.4)*a});tx('≅',1296,y,{sz:76,al:q('n1',.4)*a});tx('△',1392,y,{sz:76,al:q('n1',.4)*a});const X1=[1082,1146,1212],X2=[1464,1518,1574],kk=['n2','n1','n3'];for(let i=0;i<3;i++){const u=q(kk[i],.5)*a,on=u*(1-q('n4',.5,1.5));const mk=x=>{card(x-31,y-70,62,88,on,{R:12,fill:['#ffc4e6','#ffe9ad','#b9efd0'][i]})};mk(X1[i]);mk(X2[i]);tx('PAN'[i],X1[i],y,{sz:s,al:u});tx('LID'[i],X2[i],y,{sz:s,al:u});if(u<1)for(const x of[X1[i],X2[i]])pl([[x-20,y+6],[x+20,y+6]],{w:6,col:C.mut,al:q('n1',.4)*a*(1-u)})}badge(1690,565,46,1,q('n4',.6,1.6),a)}
 const r=q('r0',.5)*(1-q('E5',.4));if(r>0){[r1,r2].forEach(t=>{const g=q('r1',.5)*r;hi(t,0,2,C.HY,1,win('r0','r1')*r*.0);sq(t,1,{al:r,r:.5});ring(t.at(t.p[1][0]+.25,t.p[1][1]+.25),48,C.HP,8,g);ticks(t,0,2,1,{al:r});ticks(t,1,2,2,{al:r})});vls(r1,'EFG',{al:r,off:54});vls(r2,'XYZ',{al:r,off:54});tx('Using HL?',1290,250,{sz:64,al:r,f:'h',col:C.yT,halo:12});pbox(900,320,780,300,null,null,{al:q('r1',.5)*r,edge:C.pink,lab:0});tx('△EFG and △XYZ',1290,410,{sz:60,al:q('r1',.5)*r});tx('are right triangles',1290,478,{sz:50,al:q('r1',.5)*r});tx('Given',1290,580,{sz:56,al:q('r2',.5)*r,col:C.blue})}
 const y=win('y0','q1',.5);if(y>0){[y1,y2].forEach(t=>{arcs(t,1,1,{al:y,r:.65});ticks(t,1,2,1,{al:y});arcs(t,2,2,{al:y,r:.65})});vls(y1,'JKM',{al:y,off:54});vls(y2,'RST',{al:y,off:54});['∠K ≅ ∠S','_KM_ ≅ _ST_','∠M ≅ ∠T'].forEach((s,i)=>{pbox(...BX[i],BW,BH,s,'Given',{al:y,sz:46,rz:42});dn(BX[i][0]+BW/2-(i-1)*20,y,[1296+(i-1)*150,552])});pbox(...BT,null,null,{al:y,edge:C.pink});tx('△JKM ≅ △RST',1296,652,{sz:76,al:y});const z=q('z1',.4);tx('?',1296,775,{sz:80,al:y*(1-z),col:C.pink});tx('Angle-Side-Angle (ASA)',1296,768,{sz:46,al:y*z,col:C.grn});badge(1690,565,46,1,q('z1',.6,.3),y);
  const w=(1-z)*y;if(w>0){const u=q('P6',.4)*(1-q('P6',.4,4.9));if(u>0){card(940,835,712,110,u,{R:18});think('P6',5.3,1330,888)}}}
 const e=q('q1',.5);if(e>0){card(330,210,1260,590,e);[['q1','1. Marks','become boxes.',C.pink],['q2','2. Count','to find the theorem.',C.blue],['q3','3. Match letters','to write the names.',C.grn]].forEach(([k,h,t,col],i)=>{const u=q(k,.5);tx(h,400,350+i*175,{a:'left',sz:72,f:'h',col,al:u});tx(t,1060,350+i*175,{a:'left',sz:50,wt:400,al:u})})}
}};
const ghost=([x,y],al)=>pl([[x,y],[x+BW,y],[x+BW,y+BH],[x,y+BH]],{close:1,col:'#cfe3ee',w:4,dash:[14,14],al:al*.8});
