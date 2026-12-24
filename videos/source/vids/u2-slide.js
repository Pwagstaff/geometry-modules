import*as E from'../u2.js';const{C,q,win,mix,grid,view,nums,S,lb,walk,pair,board,L,yt,think,badge,recap,X,Y,tile,tint,hop,vls,tx,ball,ring,pl,dotp,arrow,fm}=E;const A=[-3,2],P=[[-3,2],[-1,3],[-3,4]],I=P.map(p=>[p[0]+5,p[1]-3]);let o,m,b,b2;
/* number line on the board. up=1: it goes up and down */
const line=(x0,y0,a,z,n,al,col,up)=>{if(al<=0)return;const st=up?62:78,at=v=>up?[x0,y0-(v-a)*st]:[x0+(v-a)*st,y0];pl([at(a-.4),at(z+.4)],{w:6,al});for(let v=a;v<=z;v++){const p=at(v);pl(up?[[p[0]-12,p[1]],[p[0]+12,p[1]]]:[[p[0],p[1]-12],[p[0],p[1]+12]],{w:5,al});tx(fm(v),p[0]-(up?48:0),p[1]+(up?12:50),{sz:34,al,wt:Math.abs(v-n)<.05?700:400,col:Math.abs(v-n)<.05?col:C.ink})}dotp(at(n),17,col,al);return at};
export default{id:'u2-slide',sfx:[['a1','pop'],['b2','tap'],['c2','whoosh'],['d2','whoosh'],['e1','ding'],['i3','ding']],
init(){grid();o=tile(P,C.bT,{depth:.2});m=tile(P);b=ball(C.bT,.2);b2=ball(C.oT,.2)},
pre(){view(q('a1',1,-.6));const px=q('c2',1.8,.3),py=q('d2',1.4,.3),z=1-q('g0',.5),mv=q('c2',.3);o.set({op:z});tint(m,py);m.set({x:5*E.U*px,z:-3*E.U*py,y:.2+(mv-py)*.5-.2*py,op:mv*z});b.set([1*E.U,-2*E.U],.2,1,win('h1','j1'));const ix=q('i1',.8),iy=q('i2',.7);b2.set([(1-4*ix)*E.U,(-2+3*iy)*E.U],.2+.3*Math.sin(Math.PI*iy),1,win('i1','j1',.3))},
draw(){nums(1);const s=q('a1',.8,-.4),z=1-q('g0',.4),px=q('c2',1.8,.3),py=q('d2',1.4,.3);
 const om=win('b1','c1');lb('original (pre-image)',-2.6,.55,{al:om,sz:40,col:C.B2,dx:20});vls(o,'ABC',{al:z,off:40,0:{off:58}});if(win('b2','f1')>0){ring(S(-3,2),30,C.HP,7,win('b2','f1'))}
 walk(A,5,-3,px,py,q('c2',.3)*z,{ly:44,rx:-80});
 if(q('e1',.4)>0){['A′','B′','C′'].forEach((t,i)=>E.vl(m,i,t,{al:q('e1',.4)*z,off:38,col:C.O2}));lb('image',3.4,-2,{al:win('e2','f1'),col:C.O2,sz:40,dy:14})}
 [1,2].forEach((i,k)=>walk(P[i],5,-3,q('f1',.9,k*.3),q('f1',.8,.9+k*.3),q('f1',.3)*z*.75,{lab:0}));
 walk([1,-2],-4,3,q('i1',.8),q('i2',.7),win('i1','j1',.3),{ly:44,rx:-64});lb('P',1,-2,{dx:36,dy:30,al:win('h1','j1')});lb('P′',-3,1,{dx:-46,dy:-16,al:win('i3','j1'),col:C.O2});
 if(s>0){E.bd(s,'j1');const r=s*z;tx('(x, y) → (x + 5, y − 3)',1475,250,{sz:58,al:0});const y=250,sz=60,ps=[['(x, y) → (x ',C.ink],['+ 5',XB(1)],[', y ',C.ink],['− 3',C.grn],[')',C.ink]];let w=ps.reduce((a,p)=>a+E.meas(p[0],sz),0),k=1475-w/2;ps.forEach(([t,c],i)=>{const mw=E.meas(t,sz);const lit=i===1?win('c1','d1'):i===3?win('d1','e1'):0;if(lit)E.card(k-6,y-56,mw+12,78,r*lit,{fill:i===1?'#ffe3f3':'#d9f4e3',R:14});tx(t,k,y,{sz,col:c,a:'left',al:r});k+=mw});
  pair(-3,2,1475,400,{sz:74,pre:'A ',al:r*q('b2',.4)*(1-q('e1',.18))});
  const c=win('c1','d1'),nx=mix(-3,2,q('c3',1.3,.4));line(1475-78*3.5,580,-4,3,nx,r*c,C.pink);L(`−3 + 5 = 2`,760,r*c*q('c3',.4,1.6),{sz:70,col:C.pink});
  const d=win('d1','e1'),ny=mix(2,-1,q('d3',1.1,.4));line(1290,830,-2,4,ny,r*d,C.grn,1);tx('2 − 3 = −1',1600,650,{sz:66,col:C.grn,al:r*d*q('d3',.4,1.4)});
  const e=r*q('e1',.4)*(1-q('f1',.18));pair(-3,2,1475,430,{sz:90,pre:'A ',al:e});L('▼',540,e,{sz:50,col:C.mut});pair(2,-1,1475,660,{sz:90,pre:'A′ ',pc:C.org,al:e});
  const f=r*q('f1',.4);L('Every corner:',440,f);L('right 5, down 3',530,f,{sz:64,col:C.blue});L('Same shape. Same size.',700,f*q('f2',.4),{sz:54});L('Same direction.',775,f*q('f2',.4),{sz:54});
  const g=s*win('g0','h1');[['g1','x +','right',C.pink],['g2','x −','left',C.pink],['g3','y +','up',C.grn],['g4','y −','down',C.grn]].forEach(([k,t,u,col],i)=>{const a=g*q(k,.4);tx(t,1330,300+i*145,{sz:84,col,al:a});tx(u,1470,300+i*145,{sz:72,a:'left',al:a})});
  const h=s*q('h1',.4)*(1-q('j1',.18));yt(h);L('P (1, −2)',310,h,{sz:60});L('(x, y) → (x − 4, y + 3)',410,h,{sz:56});think('P7',6.3);tx('1 − 4 = −3',1475,540,{sz:62,col:C.pink,al:h*q('i1',.4)});tx('−2 + 3 = 1',1475,635,{sz:62,col:C.grn,al:h*q('i2',.4)});pair(-3,1,1475,790,{sz:96,pre:'P′ ',pc:C.org,al:h*q('i3',.4)})}
 const g=win('g0','h1');[['g1',[4,0],X],['g2',[-4,0],X],['g3',[0,4],Y],['g4',[0,-4],Y]].forEach(([k,p,col],i)=>{arrow(S(0,0),S(...p),{col,w:14,h:38,p:q(k,.5),al:g*q(k,.2)});lb(['right','left','up','down'][i],p[0]*.6,p[1]*.6,{dx:p[0]?0:78,dy:p[0]?-48:0,col,al:g*q(k,.4)})});
 recap([['j1','1. First number: left or right.'],['j2','2. Second number: up or down.'],['j3','3. Every corner moves the same way.']])}};
function XB(){return C.pink}
