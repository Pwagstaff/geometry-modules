import sys,subprocess,time,soundfile as sf;from lib import *;import sfx
FPS=30;port=serve();os.makedirs('out',exist_ok=True)
for v in sys.argv[1:]:
    t0=time.time()
    with sync_playwright() as p:
        b,g=page(p,v,port);D=g.evaluate('D');N=int(D['len']*FPS)
        ev=g.evaluate("async v=>(await import('./vids/'+v+'.js')).default.sfx||[]",v);a,r=sf.read(f'audio/{v}.wav');nointro=g.evaluate("async v=>!!(await import('./vids/'+v+'.js')).default.nointro",v)
        sf.write(f'out/{v}_mix.wav',sfx.mix(a,D['cues'],ev,not nointro),r)
        ff=subprocess.Popen(['ffmpeg','-v','error','-y','-f','image2pipe','-c:v','mjpeg','-framerate',str(FPS),'-i','-','-i',f'out/{v}_mix.wav','-map','0:v','-map','1:a','-vf','scale=out_color_matrix=bt709:out_range=tv,format=yuv420p','-c:v','libx264','-preset','medium','-tune','animation','-crf','23','-g','90','-colorspace','bt709','-color_primaries','bt709','-color_trc','bt709','-c:a','aac','-b:a','96k','-ac','1','-ar','48000','-movflags','+faststart','-shortest',f'out/{v}.tmp.mp4'],stdin=subprocess.PIPE)
        i=0
        while i<N:
            n=min(15,N-i)
            for d in g.evaluate('([a,n])=>frames_(a,n,30)',[i,n]):ff.stdin.write(base64.b64decode(d.split(',')[-1]))
            i+=n
        ff.stdin.close();rc=ff.wait();b.close()
    if rc==0:os.rename(f'out/{v}.tmp.mp4',f'out/{v}.mp4')
    print(v,rc,N,'frames',round(time.time()-t0),'s',round(os.path.getsize(f'out/{v}.mp4')/1e6,1),'MB',flush=True)
