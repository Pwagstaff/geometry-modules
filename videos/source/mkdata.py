"""Collects captions and transcripts: videos/unitN-videos.js, .vtt and .txt files"""
import json,sys,os,subprocess
ids=sys.argv[1:];U={};O='unit2-videos' if ids[0].startswith('u2-') else 'unit3-videos'  # Unit 2 ids start with u2-
def ts(t):return f'{int(t//3600):02d}:{int(t%3600//60):02d}:{t%60:06.3f}'
for v in ids:
    d=json.load(open(f'audio/{v}.json'));U[v]={'title':d['title'],'len':round(d['len']),'caps':[[round(a,2),round(b,2),c] for a,b,c in d['caps']],'tr':d['tr'],'at':[round(d['cues'][f'B{i}'],2) for i in range(len(d['tr']))]}
    open(f'site/videos/{v}.vtt','w').write('WEBVTT\n\n'+'\n\n'.join(f'{ts(a)} --> {ts(b)}\n{c}' for a,b,c in d['caps'])+'\n')
    if os.path.exists(f'out/{v}.mp4'):subprocess.run(['cp',f'out/{v}.mp4','site/videos/'])
open(f'site/videos/{O}.js','w').write('const U3V='+json.dumps(U,ensure_ascii=False)+';\n'+open('unit3-videos.core.js').read());print(len(U),'videos')
