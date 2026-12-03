"""Set verified HTTPS share URLs once a host has been chosen. Does not deploy."""
import argparse
from html import escape
from pathlib import Path
import re
from urllib.parse import urljoin,urlsplit

parser=argparse.ArgumentParser(description=__doc__)
parser.add_argument('https_base',help='Final HTTPS directory URL for this site.')
args=parser.parse_args()
url=urlsplit(args.https_base)
if url.scheme!='https' or not url.hostname or url.username or url.password or url.query or url.fragment:
    parser.error('Provide an HTTPS directory URL without credentials, a query or a fragment.')

root=Path(__file__).resolve().parent
base=args.https_base.rstrip('/')+'/'
for page in (root/'index.html',root/'portfolio.html',*sorted(root.glob('project-*.html'))):
    html=page.read_text(encoding='utf-8')
    image=urljoin(base,'social.jpg')
    canonical=urljoin(base,'' if page.name=='index.html' else page.name)
    for attribute,key,value in [
        ('property','og:url',canonical),
        ('property','og:image',image),
        ('property','og:image:secure_url',image),
        ('name','twitter:image',image),
    ]:
        tag=f'<meta {attribute}="{key}" content="{escape(value,quote=True)}">'
        pattern=rf'<meta {attribute}="{re.escape(key)}"[^>]*>'
        if re.search(pattern,html):
            html=re.sub(pattern,lambda _:tag,html,count=1)
        else:
            html=html.replace('</head>',tag+'\n</head>',1)
    page.write_text(html,encoding='utf-8')
print('Updated share metadata for the local copy. No network requests were made.')

