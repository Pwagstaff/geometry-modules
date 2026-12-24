import asyncio
from playwright.async_api import async_playwright
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox','--allow-file-access-from-files'])
        for v in '123':
            pg=await b.new_page(viewport={'width':1366,'height':620});pg.on('pageerror',lambda e:print('ERR',v,e.message[:200]))
            await pg.goto(f'file:///home/claude/work/out/v{v}/index.html#preview');await pg.wait_for_timeout(400)
            T="document.querySelector('#side').innerText.replace(/\\s+/g,' ')+'|'+document.querySelector('#pri').textContent+document.querySelector('#pri').disabled"
            P="document.querySelector('#svg').innerHTML.replace(/id=\"[^\"]*\"|url\\([^)]*\\)/g,'')"
            bad=[];n=0
            for i in range(await pg.evaluate("__qa.STEPS.length")):
                if await pg.evaluate(f"__qa.STEPS[{i}].type")!='lesson':continue
                await pg.evaluate(f"__qa.go({i})");await pg.wait_for_timeout(100)
                for sel in ['#pri:not([disabled])','#tp button:not([disabled]):visible','#tp .opt:not([disabled]):visible']:
                    if await pg.evaluate("__qa.S.step")!=i:break
                    x=await pg.query_selector(sel)
                    if x:
                        try:
                            if sel.startswith('#pri') and (await x.inner_text()) not in('Next step','Play','Show me'):continue
                            await x.click(timeout=400)
                        except Exception: pass
                if await pg.evaluate("__qa.S.step")!=i:continue
                # leave in the middle of any animation
                await pg.evaluate("__qa.go(0)" if i else "__qa.go(1)");await pg.wait_for_timeout(60)
                await pg.evaluate(f"__qa.go({i})");await pg.wait_for_timeout(120);a=await pg.evaluate(T);pa=await pg.evaluate(P)
                await pg.evaluate("__qa.go(0)" if i else "__qa.go(1)");await pg.wait_for_timeout(60);await pg.evaluate(f"__qa.go({i})");await pg.wait_for_timeout(120)
                n+=1
                if await pg.evaluate(T)!=a or await pg.evaluate(P)!=pa:bad.append(await pg.evaluate(f"__qa.STEPS[{i}].uid"))
            print(v,'lessons',n,'not kept',bad)
        await b.close()
asyncio.run(main())
