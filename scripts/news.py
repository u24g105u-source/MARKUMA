import json, urllib.request, urllib.parse, xml.etree.ElementTree as ET
from datetime import datetime, timezone
from email.utils import parsedate_to_datetime
from pathlib import Path
q='(地震 OR 津波 OR 洪水 OR 土砂災害 OR 台風 OR 大雨 OR 火山 OR 防災) when:7d'
url='https://news.google.com/rss/search?'+urllib.parse.urlencode({'q':q,'hl':'ja','gl':'JP','ceid':'JP:ja'})
with urllib.request.urlopen(urllib.request.Request(url,headers={'User-Agent':'Mozilla/5.0'}),timeout=30) as r: root=ET.fromstring(r.read())
items=[]
for i in root.findall('./channel/item'):
    title=i.findtext('title',''); link=i.findtext('link',''); source=i.findtext('source',''); date=i.findtext('pubDate','')
    if not title or not link.startswith('https://'): continue
    try: date=parsedate_to_datetime(date).isoformat()
    except (ValueError,TypeError): continue
    items.append(dict(title=title,url=link,source=source,date=date))
items.sort(key=lambda x:x['date'],reverse=True)
if not items: raise RuntimeError('No news returned; preserving previous snapshot')
Path('data/news.json').write_text(json.dumps({'updated':datetime.now(timezone.utc).isoformat(),'items':items[:25]},ensure_ascii=False,indent=2),encoding='utf-8')
