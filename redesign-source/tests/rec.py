import asyncio,sys,subprocess
from playwright.async_api import async_playwright
async def main():
    srv=subprocess.Popen(['python3','-m','http.server','8765','-d','out'],stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL)
    await asyncio.sleep(1)
    try:
     async with async_playwright() as p:
      b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox','--use-fake-device-for-media-stream','--use-fake-ui-for-media-stream'])
      for v in '123':
        c=await b.new_context(viewport={'width':1366,'height':620});pg=await c.new_page();pg.on('pageerror',lambda e:print('ERR',e.message[:300]))
        await pg.goto(f'http://localhost:8765/v{v}/index.html')
        await pg.evaluate("""()=>{const S=__qa.S;S.seed=777;S.name='Sam Student';S.start=1;S.how=1;S.attempt='U3-T';S.rw='s';
          for(let i=0;i<__qa.STEPS.length;i++){}}""")
        idx=await pg.evaluate("__qa.STEPS.findIndex(x=>x.type==='explain'&&x.sec==='D')")
        # solve everything before the explanation in that goal
        n=await pg.evaluate("""(idx)=>{let k=0;__qa.STEPS.forEach((s,i)=>{if(i<idx&&s.sec==='D'&&s.type==='check'){__qa.go(i);__qa.answer(true);__qa.check();k++}});__qa.go(idx);return k}""",idx)
        await pg.click('#recb');await pg.wait_for_timeout(2500);await pg.click('#stoprec');await pg.wait_for_selector('#playrec');await pg.wait_for_timeout(400)
        d1=await pg.evaluate("!document.querySelector('#pri').disabled")
        await pg.reload();await pg.wait_for_timeout(700)
        view=await pg.evaluate("__qa.S.view")
        await pg.evaluate("i=>__qa.go(i)",idx);await pg.wait_for_timeout(500)
        a=await pg.evaluate("!!document.querySelector('#playrec')");d2=await pg.evaluate("!document.querySelector('#pri').disabled")
        sz=await pg.evaluate("async()=>{const a=document.querySelector('#playrec');return a?(await (await fetch(a.src)).blob()).size:0}")
        await pg.click('#delrec');await pg.wait_for_timeout(400);await pg.reload();await pg.wait_for_timeout(500);await pg.evaluate("i=>__qa.go(i)",idx);await pg.wait_for_timeout(300)
        g=await pg.evaluate("!!document.querySelector('#recb')")
        print(v,'solved',n,'handin enabled',d1,'| after reload: player',a,'bytes',sz,'enabled',d2,view,'| deleted stays deleted',g)
        await c.close()
      await b.close()
    finally: srv.terminate()
asyncio.run(main())
