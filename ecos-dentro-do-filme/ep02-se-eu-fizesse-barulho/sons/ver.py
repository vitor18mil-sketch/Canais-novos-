import subprocess,numpy as np,glob,sys
from concurrent.futures import ThreadPoolExecutor
def f(p):
  x=np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',p,'-ac','1','-ar','8000','-f','f32le','-'],capture_output=True).stdout,'f4'); n=4000
  return p[5:-4]+' %.0fs '%(len(x)/8000)+' '.join('%d'%-(20*np.log10(np.abs(x[i:i+n]).max()+1e-4)) for i in range(0,min(len(x),8000*34),n))
with ThreadPoolExecutor(4) as e: print(*e.map(f,sys.argv[1:]),sep='\n')
