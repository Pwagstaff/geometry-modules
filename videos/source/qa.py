import sys;from lib import *
port=serve();vs=sys.argv[1:]
with sync_playwright() as p:
    for v in vs:
        b,g=page(p,v,port);D=g.evaluate('D');rep={}
        t=.2
        while t<D['len']-.6:
            r=g.evaluate('t=>still(t)',t);bx=r['b']
            def add(k,s):
                rep.setdefault((k,s),[]).append(round(t,1))
            for i,q in enumerate(bx):
                if q['s'].strip()=='' : continue
                x,y,w,h=q['x'],q['y'],q['w'],q['h']
                if x<6 or x+w>1914 or y<4:add('off screen',q['s'])
                if y+h>935:add('caption zone',q['s'])
                if q['sz']<26:add('small',q['s'])
                for c in r['c']:
                    if i<c[4]:
                        ox=min(x+w,c[0]+c[2])-max(x,c[0]);oy=min(y+h,c[1]+c[3])-max(y,c[1])
                        if ox>4 and oy>4:add('under a card',q['s'])
                for q2 in bx[i+1:]:
                    ox=min(x+w,q2['x']+q2['w'])-max(x,q2['x']);oy=min(y+h,q2['y']+q2['h'])-max(y,q2['y'])
                    if ox>5 and oy>5 and ox*oy>.12*min(w*h,q2['w']*q2['h']):add('overlap',q['s']+' | '+q2['s'])
            t+=.3
        print('==',v);
        for k,ts in sorted(rep.items()):
            if len(ts)>1:print('  ',k[0],'·',k[1][:70],'·',ts[0],'-',ts[-1],f'({len(ts)})')
        b.close()
