"""Verify Pages deployment URLs are behind Access, and production is reachable."""
import argparse
from concurrent.futures import ThreadPoolExecutor
from urllib.error import HTTPError
from urllib.parse import urlsplit
from urllib.request import HTTPRedirectHandler, Request, build_opener

from cloudflare_api import account, api


class NoRedirect(HTTPRedirectHandler):
    def redirect_request(self, *args):
        return None


def response(url, headers=None):
    request = Request(url, headers={'User-Agent': 'Mozilla/5.0', **(headers or {})})
    try:
        return build_opener(NoRedirect()).open(request, timeout=20)
    except HTTPError as error:
        return error


def is_access_login(status, location, host):
    target = urlsplit(location)
    return (status in (302, 303, 307) and target.scheme == 'https'
            and (target.hostname or '').endswith('.cloudflareaccess.com')
            and target.path == f'/cdn-cgi/access/login/{host}')


def deployment_origins(deployments, host):
    origins = set()
    for deployment in deployments:
        for value in [deployment.get('url'), *(deployment.get('aliases') or [])]:
            if not value:
                continue
            url = urlsplit(value)
            if url.scheme == 'https' and url.hostname and url.hostname.endswith('.' + host):
                origins.add('https://' + url.hostname)
    return origins


def verify(project, account_id, private_paths=(), revoked=False):
    host = project + '.pages.dev'
    production = 'https://' + host
    endpoint = f'/accounts/{account_id}/pages/projects/{project}/deployments'
    deployments = []
    page = 1
    while True:
        batch = api(endpoint + f'?page={page}&per_page=10')
        deployments.extend(batch)
        if len(batch) < 10:
            break
        page += 1
    origins = deployment_origins(deployments, host)
    if not origins:
        raise ValueError(f'{project}: no deployment URLs to verify')

    def check_origin(origin):
        for path in ('/', '/share', '/healthz', '/og-preview.jpg', *private_paths):
            with response(origin + path) as result:
                if not is_access_login(result.status, result.headers.get('Location', ''), urlsplit(origin).hostname):
                    raise RuntimeError(f'{origin}{path}: expected an Access login redirect, got HTTP {result.status}')

    with ThreadPoolExecutor(max_workers=6) as pool:
        list(pool.map(check_origin, sorted(origins)))
    for path, expected in (('/', 401), ('/share', 200), ('/og-preview.jpg', 200),
                           ('/healthz', 503 if revoked else 200), *((p, 401) for p in private_paths)):
        with response(production + path) as result:
            if result.status != expected:
                raise RuntimeError(f'{production}{path}: expected HTTP {expected}, got {result.status}')
    print(f'{project}: Access confirmed on {len(origins)} deployment origins, production routing passed.', flush=True)


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('project')
    parser.add_argument('--private', action='append', default=[])
    args = parser.parse_args()
    verify(args.project, account([args.project]), args.private)
