import os,glob,json,subprocess,requests,numpy as np
from concurrent.futures import ThreadPoolExecutor
def f(p):
    r=requests.post('https://api.elevenlabs.io/v1/speech-to-text',headers={'xi-api-key':os.environ['ELEVENLABS_API_KEY']},data={'model_id':'scribe_v1','language_code':'por'},files={'file':open(p,'rb')},timeout=80).json()
    x=np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',p,'-ac','1','-ar','16000','-f','f32le','-'],capture_output=True).stdout,'f4')
    v=t=0
    for i in range(0,len(x)-800,400):
        q=x[i:i+800]
        if np.sqrt((q**2).mean())<0.008: continue
        t+=1; q=q-q.mean(); a=np.correlate(q,q,'full')[799:]; v+= a[40:200].max()/a[0]>0.5
    return os.path.basename(p),round(len(x)/16000,1),f'voz {100*v//max(t,1)}%',r.get('text'),[[w['text'],round(w['start'],2),round(w['end'],2)] for w in r.get('words',[]) if w['type']=='word']
with ThreadPoolExecutor(6) as e: R=list(e.map(f,sorted(glob.glob('episodio/vozes/c*.mp3'))))
json.dump(R,open('episodio/vozes/tempos.json','w'),ensure_ascii=False)
for r in R: print(*r[:4],sep=' | ')
