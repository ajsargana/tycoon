"""Copies the web game into app/src/main/assets/game and swaps the Capacitor glue for the Kotlin one.
usage: python make-assets.py <path-to-www>"""
import re, shutil, sys, pathlib
src = pathlib.Path(sys.argv[1]); dst = pathlib.Path(__file__).parent / 'app/src/main/assets/game'
if dst.exists(): shutil.rmtree(dst)
shutil.copytree(src, dst)
p = dst / 'index.html'; s = p.read_text(encoding='utf-8')
glue = """<script>
/* Android app glue (Kotlin host): back button closes the top dialog */
(function(){if(!/TycoonApp\\//.test(navigator.userAgent))return;
document.documentElement.classList.add('is-app');
window.__tycoonBack=function(){
  var vis=function(e){return e&&e.offsetParent!==null};
  var m=[].slice.call(document.querySelectorAll('.modal,.modal-bg,.overlay')).filter(vis).pop();
  if(m){var b=[].slice.call(m.querySelectorAll('button')).filter(vis).find(function(x){return /^(\\u2715|\\u00d7|close|cancel|back|stay|ok|got it)/i.test(x.textContent.trim())});if(b){b.click();return true}}
  return false;};})();
</script>"""
s2, n = re.subn(r'<script>\s*/\* Android app glue.*?</script>', lambda m: glue, s, flags=re.S)
assert n == 1, 'glue block not found'
p.write_text(s2, encoding='utf-8')
print('assets ready:', sum(1 for _ in dst.rglob('*') if _.is_file()), 'files')
