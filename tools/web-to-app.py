"""Turn the website game page into the Android app page.
usage: python web-to-app.py <site index.html> <app www folder> [--server-renamed]
       (--server-renamed: use once the website itself has the new fantasy names)
       python web-to-app.py --website <index.html>   (website page: original fantasy names + voice call fix)"""
import sys,re,json,pathlib
here=pathlib.Path(__file__).parent
APP='GenZ Tycoon'  # app name shown inside the app; the website keeps its own name
names=json.loads((here/'fantasy-names.json').read_text('utf8'))
def rename(s):
    a=s.index("{id:'thrones'");b=s.index("\n{id:",a+5);blk=s[a:b]
    for k in sorted(names,key=len,reverse=True):
        if k not in blk: print('  note: not found:',k)
        q=names[k]
        # apostrophes are only safe inside double-quoted/template strings
        blk=blk.replace("'%s'"%k,json.dumps(q,ensure_ascii=False) if "'" in q else "'%s'"%q).replace(k,q)
    return s[:a]+blk+s[b:]
OLD="if(!NET.peer||NET.peer.destroyed)NET.peer=await freshPeer();else"
NEW="if(!NET.peer||NET.peer.destroyed){NET.peer=await freshPeer();voiceBind(NET.peer)}else"
def voicefix(s):
    """after a hand-over to the server (or a reconnect) the new connection must also accept voice calls"""
    if NEW in s: return s
    assert s.count(OLD)==1,'voice fix: code changed, check clientReconnect()'
    return s.replace(OLD,NEW)
if sys.argv[1]=='--website':
    p=pathlib.Path(sys.argv[2]);s=p.read_bytes().decode('utf8');p.with_suffix('.backup.html').write_bytes(s.encode('utf8'));p.write_bytes(voicefix(rename(s)).encode('utf8'));print('website page updated:',p,'(old copy saved next to it)');sys.exit()
src,www=map(pathlib.Path,sys.argv[1:3])
s=src.read_bytes().decode('utf8').replace('\r\n','\n')
def cut(pat,rep='',n=1):
    global s
    s,c=re.subn(pat,lambda m:rep,s,flags=re.S)
    assert c>=n,('pattern missing',pat)
cut(r'<meta name="viewport"[^>]*>.*?(?=<script src="art\.js">)','<meta name="viewport" content="width=device-width,initial-scale=1,maximum-scale=1,user-scalable=no,viewport-fit=cover">\n<meta name="theme-color" content="#0f0c1a">\n<title>'+APP+'</title>\n')
cut(r'<script>window\.Peer\|\|document\.write.*?</script>\'\)</script>\n|<script>window\.Peer\|\|document\.write[^\n]*\n')
cut(r'<link rel="preconnect" href="https://fonts\.googleapis.*?</noscript>','<link href="fonts/fonts.css" rel="stylesheet">')
cut(r"<script>if\('serviceWorker'[^\n]*\n")
cut(r'<footer id="seoNav".*?</footer>\n?')
cut(r'<noscript><div.*?</noscript>\n?')
s=voicefix(rename(s))
bad=re.findall(r'.{0,40}(?:monopoly|game of thrones|winterfell|westeros|lannis|braavos|valyrian|googleapis|unpkg).{0,40}',s,re.I)
print('LEFTOVERS:',bad)
x=(here/'app-extras.html').read_text('utf8').replace('World Tycoon',APP)
cut(r'<div class="lp-logo">TYCOON</div>','<div class="lp-logo">'+APP.replace(' ','<br>').upper()+'</div>')
cut(r'<div class="card head"><h1>TYCOON','<div class="card head"><h1>'+APP.upper())
if '--server-renamed' in sys.argv: x=re.sub(r'/\*BRIDGE\*/.*?/\*END\*/','',x,flags=re.S)
else: x=x.replace('/*NAMES*/{}',json.dumps(names,ensure_ascii=False))
s=s.replace('</body>',x+'</body>',1)
(www/'index.html').write_bytes(s.encode('utf8'));print('BUILD',re.search(r"const BUILD='([^']+)'",s)[1],len(s))
