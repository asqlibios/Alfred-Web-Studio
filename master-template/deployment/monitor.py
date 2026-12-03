"""Configure five-minute HTTP monitors using an approved UptimeRobot alert contact."""
import argparse
import json
import os
from pathlib import Path
from urllib.parse import urlencode, urlsplit
from urllib.request import Request, urlopen


def monitor_target(value):
    url = urlsplit(value)
    if url.query.startswith('utm_source=') and '&' not in url.query:
        url = url._replace(query='')
    return url.geturl()


def configure(plans):
    key = os.environ.get('UPTIMEROBOT_API_KEY')
    contact = os.environ.get('UPTIMEROBOT_ALERT_CONTACTS')
    if not key or not contact:
        raise ValueError('Missing UptimeRobot API key or approved alert contacts.')

    def call(path, **data):
        form = urlencode({'api_key': key, 'format': 'json', **data}).encode()
        request = Request('https://api.uptimerobot.com/v2/' + path, data=form)
        with urlopen(request, timeout=20) as response:
            result = json.load(response)
        if result['stat'] != 'ok':
            raise RuntimeError(path + ' was rejected by UptimeRobot')
        return result

    existing = {}
    for monitor in call('getMonitors', limit=50)['monitors']:
        existing.setdefault(monitor_target(monitor['url']), monitor['id'])
    for plan in plans:
        url = plan['url']
        target = monitor_target(url)
        if target in existing:
            call('editMonitor', id=existing[target], alert_contacts=contact)
        else:
            result = call('newMonitor', friendly_name=plan['name'], url=url, type=1,
                          interval=300, alert_contacts=contact)
            existing[target] = result['monitor']['id']
        verified = call('getMonitors', monitors=existing[target], alert_contacts=1)['monitors'][0]
        expected_contacts = {item.split('_')[0] for item in contact.split('-')}
        active_contacts = {str(item['id']) for item in verified.get('alert_contacts', [])}
        if not expected_contacts.issubset(active_contacts) or int(verified['interval']) != 300 or int(verified['status']) == 0:
            raise RuntimeError(plan['name'] + ': monitor settings did not match the approved schedule and contacts.')
        print(plan['name'] + ': active monitor with verified contacts')


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('manifest', type=Path)
    parser.add_argument('--apply', action='store_true')
    args = parser.parse_args()
    plans = json.loads(args.manifest.read_text(encoding='utf8'))
    if args.apply:
        configure(plans)
    else:
        print(json.dumps(plans, ensure_ascii=True, indent=2))
