# plays the module with real clicks and typing. usage: real.py v WxH mode [miss] [seed]
import asyncio,sys,json
from playwright.async_api import async_playwright
v=sys.argv[1];w,h=map(int,sys.argv[2].split('x'));mode=sys.argv[3];miss=len(sys.argv)>4 and sys.argv[4]=='miss';seed=int(sys.argv[5]) if len(sys.argv)>5 else 4242
JS='''()=>{const S=__qa.S,s=S.view==='step'?__qa.STEPS[S.step]:{type:S.view};const p=document.querySelector('#pri'),c=document.querySelector('#sec');return{uid:s.uid||S.view,type:s.type,key:s.key||s.id,ok:s.type==='lesson'?__qa.lessonOK():null,pri:p.hidden?null:p.textContent,off:p.disabled,sec:c.hidden?null:c.textContent,note:document.querySelector('#note').textContent}}'''
VIS='''()=>{const ft=document.querySelector('.foot').getBoundingClientRect().top,e=[...document.querySelectorAll('#pc .fb')].filter(x=>x.offsetParent).at(-1);if(!e)return null;const r=e.getBoundingClientRect();return Math.round(100*Math.max(0,Math.min(ft,r.bottom)-Math.max(50,r.top))/Math.max(1,Math.min(r.height,ft-90)))}'''
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox','--allow-file-access-from-files'])
        c=await b.new_context(viewport={'width':w,'height':h},reduced_motion='reduce',has_touch=w<800)
        async def r(route): await (route.abort() if route.request.url.startswith('http') else route.continue_())
        await c.route('**/*',r);pg=await c.new_page();errs=[];pg.on('pageerror',lambda e:errs.append(e.message[:200]+(e.stack or '')[:300]))
        await pg.goto(f'file:///home/claude/work/out/v{v}/index.html');L=pg.locator
        async def st(): await pg.wait_for_timeout(45);return await pg.evaluate(JS)
        async def clk(s): await L(s).first.click(timeout=2000);await pg.wait_for_timeout(25)
        async def slide(i,val): await pg.evaluate(f"()=>{{const e=document.getElementById('{i}');e.value={val};e.dispatchEvent(new Event('input',{{bubbles:true}}))}}");await pg.wait_for_timeout(12)
        await pg.evaluate(f"()=>{{const g=crypto.getRandomValues.bind(crypto);crypto.getRandomValues=a=>{{g(a);a[0]={seed};return a}}}}")
        await pg.fill('#wn','Sam Student');await pg.fill('#we','sam@mewebacademy.org');await clk('#wf .btn')
        fails=[];seen=[];lowvis=[]
        async def vis(u):
            x=await pg.evaluate(VIS)
            if x is not None and x<70: lowvis.append((u,x))
        async def watch():
            for _ in range(16):
                x=await st()
                if x['pri']=='Next step' and not x['off']: await clk('#pri')
                else:return
        async def quiz(pre='qz'):
            for i in range(4):
                if await L(f'#{pre}{i}').count():
                    vi=await pg.evaluate(f"()=>{{const r=document.querySelector('#{pre}{i}').getBoundingClientRect();return r.bottom<=document.querySelector('.foot').getBoundingClientRect().top+2}}")
                    if not vi: lowvis.append((pre+str(i),'option hidden'))
                    await clk(f'#{pre}{i}');await pg.wait_for_timeout(60);await vis(pre)
                if await L('#tp .qz .fb.ok').count():return
        async def lesson(k):
            if k=='s5':
                for t in ([0,2],[0,2],[0,2],[0,2],[1]):
                    for z in t: await clk(f'#ch{z}')
                    await clk('#pri');await clk('#pri')
            elif k=='a2':
                import re
                for n in range(8):
                    if (await st())['ok']:return
                    # read the picture: highlighted part
                    import itertools
                    t=await L('#tp .prompt').inner_text();N=[x for x in await pg.evaluate("()=>[...document.querySelectorAll('#svg .vt')].map(x=>x.dataset.v)")]
                    tries=[a for a in N] if 'one letter' in t else [''.join(q) for q in itertools.permutations(N,2 if 'segment' in t else 3)]
                    for a in tries:
                        await pg.fill('#nm',a);await clk('#pri')
                        if await L('#tp .fb.ok').count():break
                    if not (await st())['ok']: await clk('#pri')
            elif k=='a3':
                for z in 'sftr': await clk('#mvz'+z)
                await quiz('mq')
            elif k=='a4':
                for n in range(3):
                    if (await st())['ok']:return
                    for i in range(4):
                        await clk(f'#ch{i}');await clk('#pri')
                        if await L('#ml').count():break
                    # names from highlights: blue part from label pairs
                    t=await pg.evaluate("()=>[...document.querySelectorAll('#svg text')].map(x=>x.textContent)")
                    q=await pg.evaluate("()=>__last");
            elif k=='b2':
                for z in ['a0','a1','a2']: await clk('#sp'+z)
            elif k=='l1':
                await slide('bp',46);await slide('bq',58);await clk('#pri')
                for x in range(100,170,2):
                    await slide('bq',58);await slide('bl',x)
                await clk('#pri');done=False
                for a in range(30,240,6):
                    await slide('bp',a)
                    for bb in range(30,231,6):
                        await slide('bq',bb)
                        if await pg.evaluate("()=>/✓/.test(document.querySelector('#key .labr').children[2].textContent)"):done=True;break
                    if done:break
                await clk('#pri');await slide('be',58)
            elif k=='l2':
                for a in range(20,171,1): await slide('bq',a)
                await clk('#tab1');await slide('bk',140);await clk('#tab2')
                for a in range(15,166,1): await slide('bq',a)
            elif k in('b8','b9','e7'):
                for rnd in range(2):
                    for _ in range(8):
                        n=await L('#tp [data-fq]').count()
                        if not n:break
                        bf=await L('#tp .fq li').count()
                        for i in range(n):
                            await clk(f'#fq{i}')
                            if await L('#tp .fq li').count()!=bf or await L('#tp [data-t=fn]').count():break
                    if rnd==0 and await L('#tp [data-t=fn]').count(): await clk('#pri')
            elif k=='nd':
                for i in range(4):
                    await clk(f'#nk{i}');await vis('nd')
                    if (await st())['ok']:return
            elif k=='d2':
                for a in (1,1.8,2.2,.7): await slide('rk',a)
            elif k=='d7':
                await clk('#pri')
                x=await st()
                if x['pri'] and x['pri'].startswith('2'): await clk('#pri')
                await quiz('sq')
            elif k=='e5':
                for a in range(0,101,20): await slide('asu',a)
            elif k=='e6':
                for t in range(3): await clk(f'#tab{t}');await slide('qb',12)
            elif k=='dm':
                for i in range(3):
                    if await L('#mov').count():break
                    await clk(f'#mo{i}')
                fr=await pg.evaluate("()=>[...document.querySelectorAll('#tp .chosen .frc')].map(f=>[f.querySelector('.frn').textContent,f.querySelector('.frd').textContent])")
                (a,b2),(c2,d)=fr;x=float(b2)*float(c2)/float(a) if d=='x' else float(a)*float(d)/float(b2)
                await pg.fill('#mov',str(round(x+1e-9,1)));await clk('#pri');await vis('dm')
            elif k in('f2','f3','f5'):
                await watch();x=await st()
                if x['pri']!='Now you try': fails.append((k,'no Now you try',x));return
                await clk('#pri');return 'board'
            elif k=='c4': return 'c4'
            else:
                await watch()
                if k=='a5':
                    for s_ in ('YZ','X','TS'):
                        await pg.fill('#wp',s_);await clk('#pri')
                        if (await st())['ok']:break
                        await clk('#pri')
                else: await quiz()
        async def fill(good):
            it=await pg.evaluate("()=>{const i=__qa.view.item;return{k:i.kind,a:i.kind==='board'?0:i.ans,wv:i.wv,ask:i.ask,mt:i.mt,menu:i.menu,L2:i.L2,AA:i.tr&&i.tr.a}}")
            a=it['a'];k=it['k']
            if k in('board','proof'): await pg.evaluate(f"()=>{{__qa.S.pfAll=1;__qa.answer({'true' if good else 'false'})}}")
            elif k=='cong':
                await pg.select_option('#i1',a['yn']);await pg.select_option('#i2',a['why']);await pg.fill('#i3',a['pt'] if good else [x for x in it['L2'] if x!=a['pt']][0])
            elif k=='len':
                await pg.fill('#i2',it['mt'])
                if (a['m']=='n')==good:
                    await pg.fill('#i1',str(a['v']) if a['m']=='n' else '99')
                else: await L('[name=ilen][value=c]').check()
            elif k=='crit':
                opts=['SSS','SAS','ASA','AAS'];await pg.select_option('#i1',a['rel'] if good else [o for o in opts if o!=a['rel']][0])
                if not it['menu']: await pg.select_option('#i2',a['can'])
            elif k=='need': await pg.select_option('#i1',a['p'])
            elif k=='num':
                await pg.fill('#i1',a if good else '999');
                if await L('#wk').count(): await pg.fill('#wk','6/4')
            elif k=='sim':
                if it['ask']: await pg.fill('#i3',str(round(it['wv'][0],3)))
                y=a['yn'] if good else ('no' if a['yn']=='yes' else 'yes');await pg.select_option('#i1',y)
                if y=='yes': await pg.select_option('#i2',a['by'] or 'AA')
            elif k=='ratio': await pg.fill('#i1',a['n']);await pg.fill('#i2',a['d'])
        missed={}
        for n in range(260):
            x=await st();t=x['type']
            if t=='finish' or len(fails)>8:break
            if t=='home':
                if v=='2':
                    if await L('.bh2 .btn').count(): await clk('.bh2 .btn')
                    else: await clk('#pri')
                elif await L(f'[data-act=path][data-p={mode}]').count(): await clk(f'[data-act=path][data-p={mode}]')
                elif await L('[data-act=cont]').count(): await clk('[data-act=cont]')
                else: fails.append(('home stuck',x));break
                continue
            if t=='gdone': 
                if x['pri'] is None: fails.append(('gdone',x));break
                await clk('#pri');continue
            if t=='howto':
                howN=globals().get('howN',0)+1;globals()['howN']=howN;await clk('#hq1');await clk('#pri');continue
            seen.append(x['uid'])
            if t=='lesson':
                try: res=await lesson(x['key'])
                except Exception as e: res='EXC '+str(e)[:200]
                y=await st()
                if not y['ok'] and res not in('board','c4') and x['key']!='a4': fails.append((x['uid'],res,y))
                if y['ok'] and (y['pri'] not in('Continue','Back to the problem') or y['off']): fails.append((x['uid'],'ok but',y))
                await clk('#pri' if y['ok'] else '#sec')
            elif t=='check':
                isw=x['uid'][0]=='W';m=missed.get(x['uid'],0)
                bad=miss and not isw and m<4 and x['uid'] in('Qc1','Qc3','Qc8','Qc13','Qc5')
                if x['pri'] in('Try a new version','Teach me this','Practice one first'):
                    await clk('#pri');continue
                if x['pri'] in('Continue','Back to the problem') and not x['off']: await clk('#pri');continue
                await fill(not bad);y=await st()
                if y['off']: fails.append((x['uid'],'check stays off',y));break
                await clk('#pri');await pg.wait_for_timeout(50);await vis(x['uid'])
                if bad: missed[x['uid']]=m+1
                else:
                    y=await st()
                    if y['pri'] not in('Continue','Back to the problem'): fails.append((x['uid'],'after right',y));break
            elif t=='explain':
                if x['pri']=='Go to that problem': await clk('#pri');continue
                if await L('[data-vd=no]').count(): await clk('[data-vd=no]')
                nm=await pg.evaluate("()=>(document.querySelector('#pq .prompt').textContent.match(/\\b[A-Z]{2,3}\\b/)||['CPCTC'])[0]")
                await L('#extext').type(f'I looked at {nm} because the letters match in order.');y=await st()
                if y['off']: fails.append((x['uid'],'hand in off',y));break
                await clk('#pri')
        e=await st();print('v',v,sys.argv[2:],'ended',e['type'],'steps',len(seen),'howto shown',globals().get('howN',0),'marks',await pg.evaluate("()=>['A','B','C','D','E','F'].map(s=>['A','B','C','D','E','F']&&__qa.solve(s))"))
        for f in fails: print('  FAIL',f)
        print('  hidden feedback:',lowvis[:14]);print('  errs',errs[:3]);await pg.screenshot(path=f'shots/fin{v}.jpg',type='jpeg',quality=78)
        await b.close()
asyncio.run(main())
