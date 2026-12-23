/* Shared pieces for the Unit 2 videos: a 3D coordinate grid, sliding, flipping and turning tiles, and coordinates on the board.
   x numbers are pink and y numbers are green in every video. The original is blue and the image is orange. */
import{T,camera,C,W,H,PI,q,qn,mix,at,Tile,table,top,rise,rod,ball,stick,scene,tb,cam,prj,tx,pl,arrow,dotp,ring,board,card,think,badge,vls,meas,time,mat,ease}from'./engine.js';
export*from'./engine.js';
/* a fade that waits for the old text to leave */
export const win=(a,b,d=.4)=>q(a,d,.16)*(1-q(b,.18));
export const X='#ff9fdc',Y='#8df0b4',XB=C.pink,YB=C.grn,fm=n=>(n<0?'−':'')+Math.abs(n);
export let U=.78,R=5;let pane,panes;
export function grid(r=5,u=.78){R=r;U=u;table('#123a50',null);const n=2048,k=document.createElement('canvas');k.width=k.height=n;const c=k.getContext('2d'),S=2*r+1,p=v=>(v+S/2)/S*n;c.fillStyle='#1c5674';c.fillRect(0,0,n,n);c.strokeStyle='#4688a8';c.lineWidth=5;for(let i=-r;i<=r;i++){c.beginPath();c.moveTo(p(i),p(-r));c.lineTo(p(i),p(r));c.moveTo(p(-r),p(i));c.lineTo(p(r),p(i));c.stroke()}c.strokeStyle=c.fillStyle='#f2f8fc';c.lineWidth=13;c.beginPath();c.moveTo(p(0),p(-r-.25));c.lineTo(p(0),p(r+.25));c.moveTo(p(-r-.25),p(0));c.lineTo(p(r+.25),p(0));c.stroke();const e=r+.46;for(const[a,b]of[[1,0],[-1,0],[0,1],[0,-1]]){c.beginPath();c.moveTo(p(a*e),p(b*e));c.lineTo(p(a*(e-.32)+b*.17),p(b*(e-.32)+a*.17));c.lineTo(p(a*(e-.32)-b*.17),p(b*(e-.32)-a*.17));c.fill()}
 const t=new T.CanvasTexture(k);t.colorSpace=T.SRGBColorSpace;t.anisotropy=16;const m=new T.Mesh(new T.PlaneGeometry(S*u,S*u),new T.MeshLambertMaterial({map:t}));m.rotation.x=-PI/2;m.position.y=.006;m.receiveShadow=true;scene.add(m);pane=m;return m}
/* grid point -> spot on the picture */
export const S=(x,y,h=.03)=>tb(x*U,y*U,h);
/* camera: s=0 the grid is in the middle, s=1 it moves left to make room for the board */
export const view=(s=1)=>{/* starts low beside the grid, then looks down from high up, so straight lines look straight */const p=ease((time()-.1)/3.1),h=42,t=.27;cam([mix(-8,0,p),mix(5,h*Math.cos(t),p),mix(10,.05+h*Math.sin(t),p)],[0,0,mix(-.8,.05,p)],mix(35,14.7,p));camera.setViewOffset(W,H,415*s,0,W,H);camera.updateMatrixWorld()};
/* the board, gone again when the recap starts */
export const bd=(s,end)=>{const k=s*(1-q(end,.4));if(k>0)board(k);return k};
export function nums(al=1){if(al<=0)return;for(let i=-R;i<=R;i++){if(!i)continue;const a=S(i,0),b=S(0,i),o={sz:26,col:'#d5e7f0',al:al*.95,rec:0,wt:700};tx(fm(i),a[0],a[1]+32,o);tx(fm(i),b[0]-13,b[1]+9,{...o,a:'right'})}const p=S(R+.35,0),r=S(0,R+.35);tx('x',p[0]+6,p[1]-16,{sz:34,col:X,al,rec:0});tx('y',r[0]+26,r[1]+16,{sz:34,col:Y,al,rec:0})}
export const tile=(pts,color=C.bT,o={})=>new Tile(pts.map(p=>[p[0]*U,p[1]*U]),color,{depth:.2,...o,pivot:o.pivot&&[o.pivot[0]*U,o.pivot[1]*U]});
const b0=new T.Color(C.bT),o0=new T.Color(C.oT);export const tint=(t,p)=>t.m.color.copy(b0).lerp(o0,p);
/* the copy lifts off the original, moves, and lands as the image */
export const hop=(p,h=.7)=>.2*(1-p)+Math.sin(PI*Math.min(1,Math.max(0,p)))*h;
/* flip like a page. v=true: over an up-and-down line. The tile's pivot must be on the line. side: 1 if it starts right of (or above) the line */
export const page=(t,p,v,side,o={})=>t.set({ax:v?PI/2:0,flip:(v?-side:side)*PI*p,y:.2*(1-p)+(o.lift||0)*Math.sin(PI*p),...o.set});
/* label at a grid point */
export const lb=(s,x,y,o={})=>{const p=S(x,y,o.h||.03);return tx(s,p[0]+(o.dx||0),p[1]+(o.dy||0)+15,{sz:42,halo:12,col:'#fff',...o})};
/* arrows for a walk: across, then up or down. px, py = progress */
export function walk(a,dx,dy,px,py,al=1,o={}){const m=[a[0]+dx,a[1]],e=[a[0]+dx,a[1]+dy];if(dx)arrow(S(...a),S(...m),{col:X,w:10,h:30,al,p:px});if(dy)arrow(S(...m),S(...e),{col:Y,w:10,h:30,al,p:py});if(o.lab!==0){if(px>.05&&dx)lb((dx>0?'right ':'left ')+Math.max(1,Math.round(Math.abs(dx)*px)),a[0]+dx*px/2,a[1],{dy:o.ly??(-34),dx:o.lx||0,col:X,al:al*Math.min(1,px*5)});if(py>.05&&dy)lb((dy>0?'up ':'down ')+Math.max(1,Math.round(Math.abs(dy)*py)),m[0],a[1]+dy*py/2,{dx:o.rx??(dx<0?-70:78),col:Y,al:al*Math.min(1,py*5),dy:o.ry||0})}}
/* (a, b) on the board. a, b = numbers or words */
export function pair(a,b,x,y,o={}){const sz=o.sz||84,al=o.al??1;if(al<=.01)return;const n=v=>typeof v==='number'?fm(v):v,P=[[o.pre||'',o.pc||C.ink],['(',C.ink],[n(a),o.ca||XB],[', ',C.ink],[n(b),o.cb||YB],[')',C.ink]],w=P.reduce((s,p)=>s+(p[0]?meas(p[0],sz):0),0);let k=x-w/2;for(const[i,[s,col]]of P.entries()){if(!s)continue;const m=meas(s,sz);tx(s,k,y,{sz,col,a:'left',al:al*(i===2?o.aa??1:i===4?o.ab??1:1)});k+=m}return w}
/* two numbers that trade places (p) and pick up or lose a minus sign. n=[digits, sign 0..1] */
export function swap(n1,n2,p,x,y,o={}){const sz=o.sz||110,al=o.al??1,A=x-sz*.88,B=x+sz*.98,up=Math.sin(PI*p)*sz*.75;tx('(',x-sz*1.96,y,{sz,al});tx(')',x+sz*1.62,y,{sz,al});tx(',',x-sz*.18,y,{sz,al:al*(1-Math.sin(PI*p))});const d=(n,X0,dy,col)=>{tx(n[0],X0,y+dy,{sz,col,al});tx('−',X0-sz*.55,y+dy-(1-n[1])*sz*.5,{sz,col:o.sc||C.org,al:al*n[1]})};d(n1,mix(A,B,p),-up,XB);d(n2,mix(B,A,p),up*.8,YB)}
export const L=(s,y,al=1,o={})=>tx(s,1475,y,{sz:50,al,...o});
export const yt=al=>tx('Your turn',1134,202,{a:'left',sz:46,f:'h',col:C.pink,al});
/* the recap card */
export function recap(rows){const e=q(rows[0][0],.5);if(e<=0)return;card(330,220,1260,rows.length>3?640:rows.length*170+110,e);rows.forEach(([c,t],i)=>tx(t,400,370+i*(rows.length>3?145:165),{a:'left',sz:64,f:'h',col:[C.pink,C.blue,C.grn,C.org][i],al:q(c,.5)}))}
export const pinP=(p,al=1,col='#ffd166')=>{dotp(p,17,'#15181d',al);dotp(p,12,col,al)};
export const rot=(p,d)=>{const a=d*PI/180;return[p[0]*Math.cos(a)-p[1]*Math.sin(a),p[0]*Math.sin(a)+p[1]*Math.cos(a)]};
export const fade=(a,b,d=.4)=>q(a,d)*(1-q(b,d));
