import asyncio
from playwright.async_api import async_playwright
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox','--allow-file-access-from-files'])
        for v in '123':
            pg=await b.new_page(viewport={'width':1366,'height':620});pg.on('pageerror',lambda e:print('ERR',v,e.message[:200]))
            await pg.goto(f'file:///home/claude/work/out/v{v}/index.html#preview');await pg.wait_for_timeout(500)
            bad=[];shown=0
            for i in range(await pg.evaluate("__qa.STEPS.length")):
                await pg.evaluate(f"__qa.go({i})");await pg.wait_for_timeout(250)
                if not await pg.is_visible('#pvr'):continue
                shown+=1;t=await pg.evaluate("document.querySelector('#side').innerText");
                for _ in range(2):
                    x=await pg.query_selector('#tp button:not([disabled]):visible')
                    if x:
                        try: await x.click(timeout=400)
                        except Exception: pass
                n=await pg.inner_text('#pvr')
                if n=='Refresh page':
                    await pg.click('#pvr');await pg.wait_for_timeout(250)
                    if await pg.evaluate("document.querySelector('#side').innerText")!=t:bad.append(await pg.evaluate(f"__qa.STEPS[{i}].uid"))
            print(v,'shown',shown,'text differs after refresh',bad)
        await b.close()
asyncio.run(main())
