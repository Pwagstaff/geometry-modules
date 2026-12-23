import{C,q,win,mix,top,table,Tile,outline,hi,arcs,par,vl,len,lenPos,tx,frac,nSpot,dSpot,fly,board,B,think,cross,badge,bullets,check,tb,pl,cam,ease,qn,PI,pill,rise}from'../engine.js';
let big,sm,big2,sm2,bt;const K=.62,tri=(ab,bc,ox=0,oy=-3.55)=>{const h=Math.sqrt(ab*ab-bc*bc/4);return[[ox,oy+h*K],[ox-bc/2*K,oy],[ox+bc/2*K,oy]]};
const cut=(t,k)=>[t[0],[mix(t[0][0],t[1][0],k),mix(t[0][1],t[1][1],k)],[mix(t[0][0],t[2][0],k),mix(t[0][1],t[2][1],k)]];
const T1=tri(10,5),S1=cut(T1,.6),T2=tri(9,6,0,-3.2),S2=cut(T2,1/3);
export default{id:'nested',sfx:[['h2','pop'],['h3','pop'],['l1','whoosh'],['l2','tap'],['c2','no'],['c4','pop'],['s1','whoosh'],['s3','whoosh'],['v3','ding'],['n3','whoosh'],['n4','whoosh'],['n6','ding'],['z1','ding']],
init(){table();big=new Tile(T1,C.bT);sm=new Tile(S1,C.oT);big2=new Tile(T2,C.bT);sm2=new Tile(S2,C.oT);bt=new Tile(tri(9,5.4,0,-3.2),C.bT)},
pre(){const b=q('s0',.9),two=q('n0',.6),yt=q('y0',.6);rise(mix(mix(1.1,4.15,q('c0',1)),4.15,b),.6,17);
 const up=q('l1',1),ov=q('l2',.9),on1=1-two,on2=two*(1-yt);const X=mix(0,3.1,q('l1',1.8));
 const L=mix(0,-1.9,q('l1',1.8));big.set({x:L,op:on1});sm.set({x:mix(0,2.35,q('l1',1.8)),z:mix(0,-2.32,q('l1',1.8)),y:.23+1.7*Math.sin(PI*q('l1',2))-.23*q('l1',2),op:on1,s:1+.0*up});
 const p2=q('n1',1.4);big2.set({x:mix(0,-1.9,p2),op:on2});sm2.set({x:mix(0,2.3,p2),z:mix(0,-3.68,p2),y:.23+1.5*Math.sin(PI*p2)-.23*p2,op:on2});bt.set({op:yt*(1-q('q1',.5))})},
draw(){const two=q('n0',.6),yt=q('y0',.6),a1=1-two,a2=two*(1-yt),lb=q('l1',.5,-3.2),sep=q('l1',1.8),qq=1-q('q1',.5);
 if(a1>0){const o={al:a1};outline(big,a1);outline(sm,a1);
  const f2=win('h2','h3',.3),f3=win('h3','B1',.3);if(f2>0)outline(sm,f2*a1,'#ff5a1f',18);if(f3>0)outline(big,f3*a1,C.HB,18);
  par(big,1,2,{al:a1*lb,k:.28});par(sm,1,2,{al:a1*lb,k:.28});
  vl(big,0,'A',o);vl(big,1,'B',o);vl(big,2,'C',o);vl(sm,1,'D',{...o,g:[sm.v(1)[0]+90,sm.v(1)[1]-20],off:44});vl(sm,2,'E',{...o,g:[sm.v(2)[0]-90,sm.v(2)[1]-20],off:44});if(sep>.5)vl(sm,0,'A',{al:a1*(sep*2-1)});
  /* lengths */const D=[mix(T1[0][0],T1[1][0],.6),mix(T1[0][1],T1[1][1],.6)];const gA=(i,s,al,col)=>{const p=big.at(mix(T1[0][0],T1[1][0],i),mix(T1[0][1],T1[1][1],i));tx(s,p[0]-52,p[1]+4,{al,col:'#fff',halo:12,sz:46})};
  gA(.3,'6',a1*lb*(1-q('c4',.4)));gA(.8,'4',a1*lb*(1-q('c4',.4)),C.ink);
  const dd=big.at(...D);if(q('c0',.5)>0)pl([[dd[0]-16,dd[1]-4],[dd[0]+16,dd[1]+4]],{w:7,al:a1});
  len(sm,1,2,'3',{al:a1*lb,off:sep>.5?30:30});len(big,1,2,'x',{al:a1*lb,col:q('v3',.3)>.5?C.G2:C.P2});if(q('v3',.4)>0);
  len(sm,0,1,'6',{al:a1*Math.max(0,sep*2-1)});
  hi(sm,0,1,C.HP,1,win('c1','s2'));hi(big,0,1,C.HP,q('c3',1),a1*(1-q('s2')));
  const w4=win('c2','c3',.3);if(w4>0){const p=big.at(mix(T1[0][0],T1[1][0],.8),mix(T1[0][1],T1[1][1],.8));cross(p[0]-52,p[1]-10,36,q('c2',.5,.3),w4)}
  const s10=q('c4',.5);if(s10>0){const p=big.mid(0,1);tx(q('c4',.4,1.1)>.5?'10':'6 + 4',p[0]-(q('c4',.4,1.1)>.5?62:96),p[1]+6,{al:a1*s10,sz:52,halo:14,col:C.P2})}
  hi(sm,1,2,C.HG,1,a1*q('s2'));hi(big,1,2,C.HG,1,a1*q('s2'))}
 /* board 1 */
 const b=q('s0',.7)*a1;if(b>0){board(b,'Small over big');const x1=1300,x2=1590,y=390,sz=96;const P10=big.mid(0,1),g=[P10[0]-62,P10[1]];
  frac('','',x1,y,{sz,w:150,bar:q('s1',.5),al:b});fly('6',lenPos(sm,0,1,'6'),nSpot(x1,y,sz),q('s1',.9),{s1:sz,al:b});fly('10',g,dSpot(x1,y,sz),q('s1',.9,.7),{s1:sz,al:b});
  tx('=',1445,y+26,{sz,al:b*q('s2')});frac('','',x2,y,{sz,w:150,bar:q('s3',.4),al:b});fly('3',lenPos(sm,1,2,'3'),nSpot(x2,y,sz),q('s3',.9),{s1:sz,col:C.grn,al:b});fly('x',lenPos(big,1,2,'x'),dSpot(x2,y,sz),q('s3',.9,.5),{s1:sz,col:C.grn,al:b});
  tx('6x = 30',1445,610,{sz:80,al:b*q('v1',.5,.6)});tx('Divide both sides by 6.',1445,680,{sz:36,wt:400,col:C.mut,al:b*q('v2',.5)});tx('x = 5',1445,800,{sz:96,al:b*q('v3',.4),col:C.grn})}
 if(a2>0){const o={al:a2},p2=q('n1',1.4);outline(big2,a2);outline(sm2,a2);vl(big2,0,'A',o);vl(big2,1,'B',o);vl(big2,2,'C',o);vl(sm2,1,'D',{...o,g:[sm2.v(1)[0]+90,sm2.v(1)[1]-10]});vl(sm2,2,'E',{...o,g:[sm2.v(2)[0]-90,sm2.v(2)[1]-10]});if(p2>.5)vl(sm2,0,'A',{al:a2*(p2*2-1)});par(big2,1,2,{al:a2,k:.28});par(sm2,1,2,{al:a2,k:.25});
  const g=(i,s,al,dx=52,col)=>{const p=big2.at(mix(T2[0][0],T2[1][0],i),mix(T2[0][1],T2[1][1],i));tx(s,p[0]-dx,p[1]+2,{al,halo:12,sz:46,col:col||'#fff'});return[p[0]-dx,p[1]+2]};const sw=q('n2',.5,1.2);
  g(1/6,'3',a2*(1-sw));g(.67,'6',a2*(1-sw));const p9=g(.5,'9',a2*sw,60,C.P2);{const d=big2.at(mix(T2[0][0],T2[1][0],1/3),mix(T2[0][1],T2[1][1],1/3));pl([[d[0]-15,d[1]-5],[d[0]+15,d[1]+5]],{w:7,al:a2})}
  len(big2,1,2,'6',{al:a2});const px=len(sm2,1,2,q('n6',.3,.2)>.5?'2':'x',{al:a2,col:q('n6')>.5?C.G2:C.P2});len(sm2,0,1,'3',{al:a2*Math.max(0,p2*2-1)});hi(big2,0,1,C.HP,q('n2',.9),a2);
  board(a2,'Small over big');const x1=1300,x2=1590,y=390,sz=96;frac('','',x1,y,{sz,w:150,bar:q('n3',.5),al:a2});fly('3',lenPos(sm2,0,1,'3'),nSpot(x1,y,sz),q('n3',.9),{s1:sz,al:a2});fly('9',p9,dSpot(x1,y,sz),q('n3',.9,.4),{s1:sz,al:a2});tx('=',1445,y+26,{sz,al:a2*q('n4',.4)});frac('','',x2,y,{sz,w:150,bar:q('n4',.4),al:a2});fly('x',px,nSpot(x2,y,sz),q('n4',.9),{s1:sz,col:C.grn,al:a2});fly('6',lenPos(big2,1,2,'6'),dSpot(x2,y,sz),q('n4',.9,.4),{s1:sz,col:C.grn,al:a2});
  tx('9x = 18',1445,620,{sz:80,al:a2*q('n5',.5,1)});tx('x = 2',1445,790,{sz:96,al:a2*q('n6',.4),col:C.grn})}
 if(yt>0&&qq>0){const a=yt*qq,P=bt.p,g=(i,s,al,dx,col,sz=54)=>{const p=bt.at(mix(P[0][0],P[1][0],i),mix(P[0][1],P[1][1],i));tx(s,p[0]-dx,p[1],{al,halo:12,sz,col:col||'#fff'})};outline(bt,a);const c1=bt.at(mix(P[0][0],P[1][0],7/9),mix(P[0][1],P[1][1],7/9)),c2=bt.at(mix(P[0][0],P[2][0],7/9),mix(P[0][1],P[2][1],7/9));pl([c1,c2],{al:a});g(.39,'7',a,56);g(.89,'2',a,56);
  hi(bt,0,1,C.HP,q('y1',1),a);board(a,'Your turn',{tc:C.pink});tx('How long is the',1475,300,{sz:52,al:a});tx('whole side?',1475,366,{sz:52,al:a});tx('?',1475,560,{sz:150,col:C.pink,al:a*(1-q('z1',.3))});think('P6',4.3);tx('7 + 2 = 9',1475,560,{sz:110,col:C.grn,al:a*q('z1',.5)});badge(1475,720,58,1,q('z1',.6,1.2),a)}
 const r=q('q1',.5);if(r>0){board(r,'Remember');bullets([['q1','1. Redraw them.','Pull the triangles apart.'],['q2','2. Add the pieces.','The big side is the whole side.'],['q3','3. Small over big,','both times.']],{y:320,gap:185})}
}};
