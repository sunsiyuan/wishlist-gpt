import re,sys,json
site=sys.argv[1]
h=open(f"/tmp/badge-{site}.html").read()
g=lambda pat: re.search(pat,h,re.S).group(1)
entry={"site":site,"href":g(r'<a [^>]*href="([^"]+)"'),"src":g(r'<img [^>]*src="([^"]+)"'),"alt":g(r'alt="([^"]+)"'),"w":int(g(r'width="(\d+)"')),"h":int(g(r'height="(\d+)"'))}
p="src/lib/listed-on.ts"
s=open(p).read()
line="  "+json.dumps(entry).replace('"site"','site').replace('"href"','href').replace('"src"','src').replace('"alt"','alt').replace('"w"','w').replace('"h"','h')+",\n"
if f'site: "{site}"' in s: print("already present"); sys.exit()
s=s.replace("export const LISTED_ON: readonly ListedOnBadge[] = [];","export const LISTED_ON: readonly ListedOnBadge[] = [\n];")
s=s.replace("export const LISTED_ON: readonly ListedOnBadge[] = [\n","export const LISTED_ON: readonly ListedOnBadge[] = [\n"+line)
open(p,"w").write(s); print(line.strip())
