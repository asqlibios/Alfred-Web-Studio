"""Read Cloudflare Pages and Workers request totals for the current UTC day."""
import argparse,json
from datetime import datetime,timezone
from cloudflare_api import account,api

p=argparse.ArgumentParser(description=__doc__)
p.add_argument('projects',nargs='+')
args=p.parse_args()
a=account(args.projects)
now=datetime.now(timezone.utc)
stamp=lambda dt:dt.isoformat(timespec='seconds').replace('+00:00','Z')
params={'account':a,'start':stamp(now.replace(hour=0,minute=0,second=0,microsecond=0)),'end':stamp(now)}
out={}
for key,dataset in [('pages_functions','pagesFunctionsInvocationsAdaptiveGroups'),('workers','workersInvocationsAdaptive')]:
    query='query Q($account:String!,$start:Time!,$end:Time!){viewer{accounts(filter:{accountTag:$account}){'+dataset+'(limit:100,filter:{datetime_geq:$start,datetime_lt:$end}){sum{requests}}}}}'
    result=api('/graphql','POST',{'query':query,'variables':params})
    rows=result.get('data',{}).get('viewer',{}).get('accounts',[])
    values=rows[0].get(dataset,[]) if rows else []
    out[key]=sum(entry['sum']['requests'] for entry in values) if values else None
print(json.dumps({'since_utc':params['start'],'through_utc':params['end'],'requests':out},indent=2))

