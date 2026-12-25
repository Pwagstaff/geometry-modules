import asyncio
from playwright.async_api import async_playwright
AX=open('/home/claude/work/rev_qa/axe/x/package/axe.min.js').read()
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox','--allow-file-access-from-files']);agg={}
        for v in(1,2,3):
          for th in('light','dark'):
           for sz in((1366,620),(390,780)):
            c=await b.new_context(viewport={'width':sz[0],'height':sz[1]},reduced_motion='reduce')
            async def r(route): await (route.abort() if route.request.url.startswith('http') else route.continue_())
            await c.route('**/*',r);pg=await c.new_page();pg.on('pageerror',lambda e:print('ERR',e.message[:200]))
            await pg.goto(f'file:///home/claude/work/out/v{v}/index.html');await pg.add_script_tag(content=AX)
            await pg.evaluate(f"()=>{{document.documentElement.dataset.theme='{th}';const S=__qa.S;S.seed=777;S.name='A B';S.start=1;S.how=1;S.attempt='T'}}")
            async def ck(n):
                await pg.wait_for_timeout(60)
                res=await pg.evaluate("()=>axe.run(document,{runOnly:['wcag2a','wcag2aa','wcag21a','wcag21aa']}).then(r=>r.violations.map(v=>[v.id,v.nodes.slice(0,2).map(n=>n.target.join(' ')+' | '+(n.any[0]?n.any[0].message:'')).join(' ## ')]))")
                for i,t in res: agg.setdefault((i,t[:230]),set()).add(f'v{v}{th[0]}{sz[0]}:{n}')
            await pg.evaluate("__qa.S.seed=0;__qa.goView('welcome')");await ck('welcomenew');await pg.evaluate('__qa.S.seed=777')
            for vw in ('howto','welcome','home','finish'): await pg.evaluate(f"__qa.goView('{vw}','A')");await ck(vw)
            await pg.evaluate("__qa.S.done.Xe1=1;__qa.goView('gdone','A')");await ck('gdone')
            for u in ('La2','La3','Ll1','Lb8','Lc3','Lc4','Ld3','Ldm','Le5','Lf3','WB2','Qc1','Qc2','Qc6','Qc9','Qc13','Qc15','Xe1','Xe3'):
                await pg.evaluate(f"__qa.go(__qa.STEPS.findIndex(x=>x.uid==='{u}'))");await ck(u)
                if u[0]=='Q':
                    await pg.evaluate("__qa.answer(false);");await pg.click('#pri');await ck(u+'miss');await pg.evaluate("__qa.answer(false);");await pg.click('#pri');await ck(u+'miss2')
                if u in('Lb8','Xe1','Qc9') : await pg.click('#hlp');await ck(u+'help')
            await pg.evaluate("__qa.go(__qa.STEPS.findIndex(x=>x.uid==='Qc8'))");await pg.click('#calcb');await ck('calc');await pg.click('#fmb');await ck('rules');await pg.click('#fmt1');await ck('words');await pg.evaluate("__qa.go(__qa.STEPS.findIndex(x=>x.uid==='Lb9'))");await pg.click('.thd summary');await ck('table')
            await c.close()
        for (i,t),s in agg.items(): print(i,len(s),sorted(s)[:3],t[:260])
        print('done');await b.close()
asyncio.run(main())
