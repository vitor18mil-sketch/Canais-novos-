import requests,sys
from concurrent.futures import ThreadPoolExecutor
Q=[('rooster crow morning','2 15'),('bed creak spring','1 12'),('fabric scratching nails','1 20'),('ceiling fan hum','8 60'),('old woman breathing raspy','2 30'),('witch cackle whisper laugh','1 12'),('gasp breath waking up','1 6'),('light switch click','0 3'),('blanket sheet rustle','1 12'),('eating soup spoon bowl','2 25')]
def f(a):
    q,d=a; x,y=d.split(); r=requests.get('https://freesound.org/apiv2/search/text/',params={'query':q,'filter':f'license:"Creative Commons 0" duration:[{x} TO {y}]','fields':'id,name,duration,username,num_downloads','sort':'downloads_desc','page_size':6},timeout=40)
    return f'## {q} {r.status_code}\n'+'\n'.join(f"{s['id']} {s['duration']:.1f}s {s['name'][:60]} | {s['username']} {s['num_downloads']}" for s in (r.json().get('results',[]) if r.ok else []))
with ThreadPoolExecutor(3) as e: print(*e.map(f,Q),sep='\n')
