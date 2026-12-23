import{C,q,win,mix,Tile,table,rise,hi,vl,tx,board,B,think,cross,badge,pl,ring,ticks,PI,rr,c,W,card,para,len,tb}from'../engine.js';
const P=[[-4.7,-1.45],[-.6,-1.45],[-2.4,.2]];let a,b;const th=Math.atan2(1.65,2.3);
export default{id:'match',sfx:[['g2','no'],['g3','ding'],['f1','whoosh'],['f2','whoosh'],['f3','tap'],['m1','pop'],['m2','pop'],['m3','pop'],['c1','tap'],['c2','tap'],['c3','ding'],['d2','ding'],['d5','pop'],['z3','ding']],
init(){table();a=new Tile(P,C.bT);b=new Tile(P,C.oT)},
pre(){const sh=q('m4',1);rise(mix(-.1,3.4,sh),.6,mix(15.8,18.2,sh));const y0=q('y0',.6);a.set({op:1-y0,x:mix(0,0,sh)});
 const up=q('f1',1),fl=q('f2',1.5),on=q('f3',1.1),bk=q('c0',1.6);const k=on*(1-bk),f=fl*(1-bk),h=Math.max(up*(1-on),Math.sin(PI*bk))*2.6;b.set({x:mix(5.4,0,k),z:mix(.25,0,k),y:h+.35*k,flip:PI*(1-f),rot:th*(1-f),op:1-y0})},
draw(){const y0=q('y0',.5),al=1-y0,k=q('f3',1.1)*(1-q('c0',1.6)),air=win('f1','f3',.5);
 if(al>0){const lb=al*(1-k),ga=[a.cen(),b.cen()];
  const h1=win('h1','f1',.4);hi(a,0,1,C.HP,q('h1',.7),h1);const g=win('g1','f1',.4);hi(b,0,2,C.HY,q('g1',.6),g*(1-q('g3',.4)));hi(b,0,1,C.HP,q('g3',.7),g);{const w=q("k0",.6)*(1-q("d0",.3))*lb*(1-win("f1","c0",.3));if(w>0)[a,b].forEach(t=>{ticks(t,0,1,1,{al:w});ticks(t,1,2,2,{al:w});ticks(t,0,2,3,{al:w})})}if(q('g2',.4)>0){const m=b.out(0,2,58);cross(m[0],m[1],36,q('g2',.5),g*(1-q('g3',.4)))}
  if(h1>0){const m=b.cen();tx('?',m[0],m[1]+34,{sz:110,col:C.ink,al:h1*(1-q('g1',.3))})}
  /* letters: when stacked, show both names at each vertex */
  ['A','B','C'].forEach((s,i)=>{vl(a,i,s,{al:lb,off:46,sz:50});vl(b,i,'RST'[i],{al:lb*(1-air*.0),off:46,sz:50,col:'#ffd9c2'})});
  if(k>.6)['A','B','C'].forEach((s,i)=>{const w=al*(k-.6)/.4,p=q('m'+(i+1),.5);vl(b,i,s+(p>.5?' → '+'RST'[i]:''),{al:w,off:i===2?78:64,dy:i===2?0:58,dx:i===0?56:0,sz:52,col:p>.5?C.yT:'#fff'});if(p>0)ring(b.v(i),mix(20,46,p),C.HP,9,w*win('m'+(i+1),'m4',.3))});
  const c1=win('c1','d0',.4),c2=win('c2','d0',.4);hi(a,1,2,C.HP,q('c1',.7),c1*al);hi(b,1,2,C.HP,q('c2',.7),c2*al);
  const d0=win('d0','d3',.3),d3=win('d3','y0',.3);len(a,0,1,'9',{al:al*q('d0',.4),sz:54});len(b,0,1,q('d2',.3)>.5?'9':'?',{al:al*q('d1',.4),sz:54,col:C.yT});hi(a,0,1,C.HG,1,win('d1','d3',.3)*al);hi(b,0,1,C.HG,1,win('d1','d3',.3)*al);
  hi(a,1,2,C.HP,1,d3*al);hi(b,1,2,C.HP,1,d3*al);len(b,1,2,'?',{al:al*d3,sz:54,col:C.P2});len(a,1,2,'?',{al:al*win('d4','y0',.3),sz:54,col:C.P2});
  const s=q('m4',.8)*al;if(s>0){board(s,'Congruence statement');const Y=330,sz=78;const X1=[1217,1278,1337],X2=[1580,1641,1700];
   const lit=(i)=>i>0?Math.max(win('c1','d0',.3)):0,l2=i=>i>0?win('c2','d0',.3):0;const dl=i=>i<2?win('d1','d3',.3):0,d3l=i=>i>0?win('d3','d5',.3):0;
   const bx=(x,p,col)=>{if(p>0){c.save();c.globalAlpha*=p*s;c.fillStyle=col;rr(x-31,Y-72,62,94,12);c.fill();c.restore()}};
   [0,1,2].forEach(i=>{bx(X1[i],Math.max(lit(i),d3l(i)),'#ffc4e6');bx(X2[i],Math.max(l2(i),d3l(i)),'#ffc4e6');bx(X1[i],dl(i),'#b9efd0');bx(X2[i],dl(i),'#b9efd0')});
   tx('△',1158,Y,{sz:66,al:s});tx('≅',1433,Y,{sz:80,al:s});tx('△',1521,Y,{sz:66,al:s});[...'ABC'].forEach((k,i)=>tx(k,X1[i],Y,{sz,al:s,col:C.blue}));[...'RST'].forEach((k,i)=>tx(k,X2[i],Y,{sz,al:s*q('m4',.4,.5+i*.35),col:C.org}));
   [1,2,3].forEach(i=>{const p=win('c1','d0',.3)*s;if(i>1){tx(i===2?'2nd':'3rd',X1[i-1]+(i===2?-12:12),Y+62,{sz:36,al:p,col:C.mut});tx(i===2?'2nd':'3rd',X2[i-1]+(i===2?-12:12),Y+62,{sz:36,al:win('c2','d0',.3)*s,col:C.mut})}});
   const c3=win('c3','d0',.4)*s;if(c3>0){tx('_BC_ ≅ _ST_',1475,590,{sz:96,al:c3});tx('B lines up with S',1475,690,{sz:44,wt:400,al:c3*q('c3',.4,1.6),col:C.mut});tx('C lines up with T',1475,746,{sz:44,wt:400,al:c3*q('c3',.4,2.1),col:C.mut})}
   const e0=win('d0','d3',.3)*s;if(e0>0){tx('AB = 9',1475,540,{sz:80,al:e0});tx(q('d2',.3)>.5?'RS = 9':'RS = ?',1475,660,{sz:80,al:e0*q('d1',.4),col:q('d2',.3)>.5?C.grn:C.ink});badge(1475,770,44,1,q('d2',.5,.4),e0)}
   const e3=q('d3',.4)*s;if(e3>0){tx('ST = ?',1475,520,{sz:80,al:e3});tx('matches BC, and we don’t know BC',1475,590,{sz:36,wt:400,al:e3*q('d4',.4),col:C.mut});const p=q('d5',.5)*s;if(p>0){card(1135,650,680,170,p,{fill:'#fff1f8',edge:C.pink});tx('It cannot be',1475,722,{sz:52,al:p,col:C.pink});tx('determined.',1475,784,{sz:52,al:p,col:C.pink})}}}}
 if(y0>0){const w=y0*(1-q('r1',.4)),sz=150,Y=430;const X=[455,570,690],Z=[1315,1430,1545];const cx=0;card(210,190,1500,640,w);tx('Your turn',260,270,{a:'left',sz:44,f:'h',col:C.pink,al:w});
  const y1=q('y1',.5)*w;const bx=(x,p,col)=>{if(p>0){c.save();c.globalAlpha*=p*w;c.fillStyle=col;rr(x-54,Y-128,108,158,18);c.fill();c.restore()}};[1,2].forEach(i=>{bx(X[i],q('z1',.4),'#ffc4e6');bx(Z[i],q('z2',.4),'#ffc4e6')});
  tx('△',345,Y,{sz:125,al:y1});[...'DOG'].forEach((k,i)=>tx(k,X[i],Y,{sz,al:y1,col:C.blue}));tx('≅',930,Y,{sz:140,al:y1});tx('△',1200,Y,{sz:125,al:y1});[...'CAT'].forEach((k,i)=>tx(k,Z[i],Y,{sz,al:y1,col:C.org}));
  tx('_OG_ ≅',890,660,{sz:110,al:w*q('y2',.4),a:'right'});const z3=q('z3',.4);tx('?',980,660,{sz:110,col:C.pink,al:w*q('y2',.4)*(1-z3)});tx('_AT_',930,660,{sz:110,col:C.grn,al:w*z3,a:'left'});badge(1230,622,54,1,q('z3',.6,.5),w);think('P6',5.3,960,770);
  const r=q('r1',.5);if(r>0){card(260,300,1400,420,r);tx('Same spot in the name',960,470,{sz:92,al:r,col:C.blue,f:'h'});tx('means matching parts.',960,600,{sz:92,al:r,f:'h'})}}
}};
