from pathlib import Path
import hashlib,json,re
sw=Path('online/sw.js')
files=json.loads(sw.read_text().split('local=')[1].split(';')[0])
key='sx3-cloud-'+hashlib.sha256(b''.join((Path('online')/x).read_bytes() for x in files[1:])+sw.read_bytes().split(b'\n',1)[1]).hexdigest()[:20]
sw.write_text(re.sub("const key='[^']+'","const key='"+key+"'",sw.read_text()))
