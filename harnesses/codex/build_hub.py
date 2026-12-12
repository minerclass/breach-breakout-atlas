"""Project independently checked records from the larger dashboard onto the shared schema."""
import json
from pathlib import Path
from urllib.parse import urlparse

root = Path(__file__).parent
register = json.loads((root/'register.json').read_text(encoding='utf-8'))
# Incident type, state, publication dates for primary and supporting links.
# A disclosure may refer to an earlier school message quoted in later reporting.
schools = {
    'nueva-2026': ('data-theft','CA','10-30',None),
    'upland-2026': ('network-intrusion','CA','11-03',None),
    'newton-2026': ('network-intrusion','GA','08-06','07-27'),
    'eureka-2026': ('network-intrusion','CA','11-06',None),
    'jerome-2026': ('ransomware','ID','10-27','10-18'),
    'evanston-2026': ('ransomware','IL',None,'06-08'),
    'onslow-2026': ('network-intrusion','NC','06-23','06-13'),
    'springfield-ma-2026': ('network-intrusion','MA','09-08','10-09'),
    'burnaby-2026': ('ransomware',None,'09-23',None),
    'new-plymouth-2026': ('disruption','ID','11-10',None),
    'perry-oh-2026': ('disruption','OH','11-18','11-16'),
    'waterbury-2026': ('account-compromise','CT','12-01','11-29'),
    'jackson-madison-2026': ('network-intrusion','TN','12-07','12-02'),
    'carmel-il-2026': ('disruption','IL','12-04',None),
}
evaluations = {
    'anthropic-jan-ctf': ('Anthropic','09-09',None),
    'anthropic-opus47-ctf': ('Anthropic','07-30','09-09'),
    'anthropic-internal-ctf': ('Anthropic','07-30','09-09'),
    'anthropic-mythos5-pypi': ('Anthropic','09-09','07-30'),
    'aisi-scope-violation': ('UK AI Security Institute','08-04',None),
}
press = {'www.fox5atlanta.com','www.cbsnews.com','www.wamc.org','www.kmvt.com',
         'www.cleveland19.com','www.wfsb.com','www.wbbjtv.com','www.lakemchenryscanner.com'}
def source(r,key,stamp):
    url = r[key+'Url']
    pub = urlparse(url).hostname
    return dict(url=url,publisher=pub.removeprefix('www.'),title=r[key+'Source'],
                kind='press' if pub in press else 'primary',read=True,
                date='2026-'+stamp if stamp else None)

def convert(r):
    key = r['id']
    assert r['verified']==register['reviewedThrough'], f'Review before carrying forward {key}'
    if key in schools:
        kind,state,first,second=schools[key]
        fields=dict(organization=r['organization'],track='education',sector='k12',
                    type=kind,confirmed_by='organization',state=state,country='CA' if key=='burnaby-2026' else 'US')
        if kind=='disruption':
            fields['access_stated']=False
    else:
        org,first,second=evaluations[key]
        aisi = key=='aisi-scope-violation'
        fields=dict(organization=org,track='ai',sector='ai-lab',country='GB' if aisi else 'US',
                    models=r['models'].split('; ') if r['models'] else None,
                    confirmed_by='evaluator' if aisi else 'lab',
                    ai_category='scope-violation' if aisi else 'misconfigured-access')
    sources=[source(r,'primary',first)]
    if r.get('secondaryUrl'):
        sources.append(source(r,'secondary',second))
    return dict(**fields,id=key,title=r['title'],status='confirmed',disclosed=r['disclosed'],
                occurred=r['occurred'],occurred_start=None,people_affected=None,
                summary=r['summary'],limits=r['limit']+' '+r['disclosureBasis'],
                sources=sources,checked=r['verified'],evidence_class=r['category'])

rows=register['records']
assert {r['id'] for r in rows if r['sector']=='K–12 school / district'}==set(schools)
out=[convert(r) for r in rows if r['id'] in schools or r['id'] in evaluations]
assert len(out)==len(schools)+len(evaluations)
meta=dict(asOf=register['reviewedThrough'],revision=register['revision'],
          scope='Direct K–12 incidents and selected dated AI evaluations. See register.json for the complete dashboard.')
(root/'data.json').write_text(json.dumps(dict(schema='breach-breakout-atlas/1',meta=meta,records=out),ensure_ascii=False,indent=2)+'\n',encoding='utf-8')
