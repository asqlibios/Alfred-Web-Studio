import sys
sys.path.insert(0, 'master-template/deployment')
from access_check import is_access_login, deployment_origins
assert is_access_login(302,'https://team.cloudflareaccess.com/cdn-cgi/access/login/abc.pages.dev?x=1','abc.pages.dev')
assert not is_access_login(302,'https://team.cloudflareaccess.com/cdn-cgi/access/login/another.pages.dev','abc.pages.dev')
assert not is_access_login(302,'https://example.invalid/cdn-cgi/access/login/abc.pages.dev','abc.pages.dev')
assert deployment_origins([{'url':'https://abc.demo.pages.dev','aliases':['https://demo.pages.dev','https://test.demo.pages.dev']}],'demo.pages.dev')=={'https://abc.demo.pages.dev','https://test.demo.pages.dev'}
