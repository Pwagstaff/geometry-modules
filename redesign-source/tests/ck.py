import asyncio
from playwright.async_api import async_playwright
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox','--allow-file-access-from-files'])
        for v in '123':
          for nm,w,h in(('w',1366,620),('p',390,780)):
            pg=await b.new_page(viewport={'width':w,'height':h});pg.on('pageerror',lambda e:print('ERR',v,e.message[:300]))
            await pg.route('**/*',lambda r:r.abort() if r.request.url.startswith('http') else r.continue_())
            await pg.goto(f'file:///home/claude/work/out/v{v}/index.html');await pg.wait_for_timeout(500)
            async def s(k):
                await pg.wait_for_timeout(250);await pg.screenshot(path=f'shots/n{nm}{v}_{k}.jpg',type='jpeg',quality=80)
                o=await pg.evaluate("(()=>{const m=document.querySelector('#main');return [m.scrollHeight-m.clientHeight,document.documentElement.scrollWidth-innerWidth]})()");print(v,nm,k,'overflow',o)
            await s('welcome')
            await pg.fill('#wn','Sam Student');await pg.fill('#we','s@m.org');await pg.click('#wf .btn')
            async def solve(sec): await pg.evaluate("""sec=>{__qa.STEPS.forEach((s,i)=>{if(s.sec===sec&&s.type==='check'&&!/^w/.test(s.id)){__qa.go(i);__qa.answer(true);__qa.check()}})}""",sec)
            async def expl(sec): await pg.evaluate("""sec=>{const i=__qa.STEPS.findIndex(s=>s.sec===sec&&s.type==='explain');__qa.go(i)}""",sec)
            async def write():
                if await pg.locator('[data-vd=yes]').count(): await pg.click('[data-vd=yes]')
                q=await pg.inner_text('#pq .prompt');import re
                nmz=' and '.join((re.findall(r'[A-Z]{2,3}|\d+',q) or ['AB'])[:4])
                await pg.fill('#extext',nmz+' matches because the letters are in the same order and the sides line up.');
                if await pg.is_disabled('#pri'):
                    n=await pg.evaluate("[...document.querySelectorAll('#svg text,#key input')].map(x=>x.textContent).filter(Boolean).join(' ')");print('  still off:',q[:140],'|',n[:80],'|',await pg.inner_text('#note'));await pg.type('#extext',' '+n)
                await pg.click('#pri')
            await solve('A');await expl('A');print('  view',await pg.evaluate('__qa.S.view'));await s('howto')
            await pg.click('#hq0');await pg.click('#hq1');await s('howto2');await pg.click('#pri');print('  then',await pg.evaluate('__qa.S.view'),await pg.evaluate('__qa.STEPS[__qa.S.step].uid'));await write()
            for z in 'BCDE':
                await solve(z);await expl(z);assert await pg.evaluate('__qa.S.view')=='step';await write()
            await pg.evaluate("__qa.goView('finish')");await s('fin5noF')
            await solve('F');await expl('F');await write();await s('gdF')
            await pg.evaluate("__qa.goView('finish')");await s('finall')
            await pg.evaluate("(()=>{delete __qa.S.done.Xe2;__qa.S.at='F';__qa.goView('gdone','F')})()");await s('gd5');print('  foot',await pg.inner_text('.foot'))
            await pg.click('#pri');await s('fin5')
            await pg.evaluate("__qa.goView('home','B')");await s('home')
            await pg.evaluate("__qa.go(__qa.STEPS.findIndex(s=>s.uid==='Lb9'))");await pg.click('.thd summary');await pg.evaluate("document.querySelector('.thd').scrollIntoView({block:'end'})");await s('table')
            await pg.click('#fmb');await pg.click('#fmt1');await pg.click('#wd8');await s('words')
            await pg.close()
        await b.close()
asyncio.run(main())
