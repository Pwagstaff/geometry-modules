import{C,q,qn,win,mix,mixv,Tile,table,rise,rod,hi,arcs,vl,vls,tx,board,B,think,check,cross,badge,bullets,pl,ring,finger,along,fly,dotp,tb,pill}from'../engine.js';
const P=[[-3.6,-2.9],[-3.1,2.3],[3.5,2.6],[3.0,-3.1]];let t,d;
const L='MATH',pk='rgba(255,63,174,.6)';
export default{id:'name',sfx:[['a1','pop'],['a2','pop'],['a3','pop'],['s2','whoosh'],['s3','tap'],['t4','ding'],['t5','pop'],['k4','ding'],['z4','ding'],['o2','no']],
init(){table();t=new Tile(P,C.bT);d=rod(C.ink,.06)},
pre(){rise(mix(0,4.15,q('B1',1)),.6,mix(15.4,17,q('B1',1)));const r=1-q('r0',.5)*0;d.set(P[0],P[2],r,.36)},
draw(){const V=i=>t.v(i);
 /* three angles at M */
 const A=(k,ab,r,col)=>{const w=win(k,'B1',.3);if(w>0)arcs(t,0,1,{ab,r,fill:col,fa:.95,p:q(k,.5),al:w,col:C.ink})};A('a1',[1,2],1.5,'#ffd166');A('a2',[2,3],1.5,'#7fe0a6');A('a3',[1,3],2.0,'#ff8fd0');
 if(win('a1','B1')>0){[['a1',[1,2],'1'],['a2',[2,3],'2'],['a3',null,'3']].forEach(([k,ab,s],i)=>{const w=win(k,'B1',.3);const p=i===0?t.at(-2.72,-1.5):i===1?t.at(-2.25,-2.42):t.at(-1.55,-1.35);dotp(p,26,C.ink,w);tx(s,p[0],p[1]+13,{sz:36,col:'#fff',al:w})})}
 const mq=win('dk','B1',.3);if(mq>0){tx('∠M ?',t.at(-3.6,-2.9)[0]-190,t.at(-3.6,-2.9)[1]+8,{sz:64,col:C.P2,al:mq,halo:14})}
 /* side */
 const w1=win('s1','n0',.4);if(w1>0){hi(t,1,2,C.HP,q('s1',.8),w1);ring(V(1),28,C.HP,8,w1*q('s1',.3));ring(V(2),28,C.HP,8,w1*q('s1',.3,.5))}
 vls(t,L,{off:64,sz:54});
 const b=q('B1',.8);if(b<=0)return;
 const bs=win('B1','n0',.5);if(bs>0){board(bs,'Name a side');const y=500;{const g=bs*(1-q('s2',.4));tx('Which two letters?',1475,470,{sz:60,al:g})}fly('A',[V(1)[0]-30,V(1)[1]-30],[1420,y],q('s2',.8),{s0:54,s1:170,al:bs});fly('T',[V(2)[0]+30,V(2)[1]-30],[1535,y],q('s2',.8,.35),{s0:54,s1:170,al:bs});const p=q('s3',.6);pl([[1360,y-150],[1360+235*p,y-150]],{w:12,al:bs*(p>0?1:0)});tx('two letters, bar on top',1475,640,{sz:44,wt:400,col:C.mut,al:bs*q('s3',.5,.4)})}
 /* trace an angle */
 const trace=(ids,k,end,col=C.HP)=>{const w=win(k[0],end,.35);if(w<=0)return;const p=ids.map(V),s1=q(k[1],.9,-.1),s2=q(k[2],.9,-.1);pl([p[0],p[1]],{col,w:20,p:s1,al:w});pl([p[1],p[2]],{col,w:20,p:s2,al:w});pl([p[0],p[1]],{col:C.ink,w:5,p:s1,al:w});pl([p[1],p[2]],{col:C.ink,w:5,p:s2,al:w});const f=s2>0?mixv(p[1],p[2],s2):mixv(p[0],p[1],s1);finger(f,w*q(k[0],.3))};
 const word=(s,k,al,o={})=>{const y=o.y||470,sz=170,X=[1365,1530,1695];tx('∠',1215,y,{sz:150,al:al*q(k[0],.4),col:C.ink});[...s].forEach((ch,i)=>{const p=q(k[i],.45);tx(ch,X[i],y+(1-p)*40,{sz,al:al*p,col:i===1?C.pink:C.ink})})};
 trace([1,0,2],['t1','t2','t3'],'k0');trace([2,0,3],['k1','k2','k3'],'o0');trace([0,2,3],['z1','z2','z3'],'r0');
 const fill=(i,ab,k,end,col,r=1.4)=>{const w=win(k,end,.4);if(w>0)arcs(t,i,1,{ab,r,fill:col,fa:.85,al:w,p:q(k,.5)})};
 fill(0,[1,2],'t4','k0','#ffd166');fill(0,[2,3],'k4','o0','#7fe0a6');fill(1,[0,2],'o1','y0','#a9bdff');fill(2,[0,3],'y1','r0','#ff8fd0',1.7);
 const b2=win('n0','k0',.5);if(b2>0){board(b2,'Name an angle');{const g=b2*(1-q('t1',.4));tx('Trace it with',1475,440,{sz:60,al:g});tx('your finger.',1475,516,{sz:60,al:g})}word('AMT',['t1','t2','t3'],b2);const p=q('t5',.5);if(p>0){ring([1530,410],90*p,C.pink,9,b2);tx('The vertex goes',1475,660,{sz:52,al:b2*p});tx('in the middle.',1475,726,{sz:52,al:b2*p});ring(V(0),36,C.HP,9,b2*p)}}
 const b3=win('k0','o0',.5);if(b3>0){board(b3,'Name an angle');word('TMH',['k1','k2','k3'],b3,{y:400});const p=q('k5',.5);if(p>0){tx('same angle:',1475,540,{sz:44,wt:400,col:C.mut,al:b3*p});tx('∠',1215,720,{sz:150,al:b3*p});[...'HMT'].forEach((k,i)=>tx(k,[1365,1530,1695][i],720,{sz:170,al:b3*p,col:i===1?C.pink:C.ink}))}}
 const b4=win('o0','y0',.5);if(b4>0){board(b4,'One letter or three?');tx('∠A',1290,390,{sz:130,al:b4});badge(1480,345,46,1,q('o1',.6,.9),b4);tx('one angle here',1290,460,{sz:38,wt:400,col:C.mut,al:b4*q('o1',.5,.6)});const p=q('o2',.5);tx('∠M',1290,650,{sz:130,al:b4});badge(1480,605,46,0,q('o2',.6,.6),b4);tx('three angles here',1290,720,{sz:38,wt:400,col:C.mut,al:b4*q('o2',.5,.6)});ring(V(1),36,C.HB,9,b4*win('o1','o2'));ring(V(0),36,C.HP,9,b4*p)}
 const b5=win('y0','r0',.5);if(b5>0){board(b5,'Your turn',{tc:C.pink});const z=q('z1',.4);tx('Name the pink angle.',1475,300,{sz:52,al:b5*(1-q('z4',.4))});if(z<1){tx('∠',1215,560,{sz:150,al:b5*(1-z)});for(const x of[1365,1530,1695])pl([[x-52,575],[x+52,575]],{w:10,al:b5*(1-z)})}word('MTH',['z1','z2','z3'],b5,{y:560});think('P5',5.3);const p=q('z5',.5);tx('or  ∠HTM',1475,690,{sz:64,al:b5*p,col:C.mut});badge(1475,800,50,1,q('z4',.6,.6),b5)}
 const r=q('r0',.5);if(r>0){board(r,'Remember');bullets([['r1','Name a side','Use the letters at both ends.'],['r2','Name an angle','Put the vertex in the middle.']],{y:360,gap:230,hs:54,bs:44})}
}};
