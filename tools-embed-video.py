"""Copies videos/rotations.html into unit2-module.html so the video opens on top of the module (no new tab to get lost in).
Run after changing the video:  python3 tools-embed-video.py"""
import re
m='unit2-module.html';s=open(m,encoding='utf8').read();v=open('videos/rotations.html',encoding='utf8').read()
v=re.sub(r'<meta name="claude:search"[^>]*>\n?','',v).replace('</script','<\\/script')
v=v.replace("src:'rotations.mp3'","src:'videos/rotations.mp3'")
v=v.replace('<h1>','<h1 class="sr">')
block='<script type="text/plain" id="vid-rules">'+v+'</script>\n'
s=re.sub(r'<script type="text/plain" id="vid-rules">.*?</script>\n',lambda _:'',s,flags=re.S)
i=s.index('<script>');s=s[:i]+block+s[i:]
open(m,'w',encoding='utf8').write(s)
