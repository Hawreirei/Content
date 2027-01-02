"""Cari awal tiap kata di vo/el/full.wav tanpa internet (pocketsphinx; kata Indonesia dieja dengan fonem Inggris, jadi ketelitiannya +-50 ms).
python3 vo/kata.py -> vo/el/kata.json, dari folder film. Rentang P diambil dari jeda rekaman (ffmpeg silencedetect)."""
import numpy as np, soundfile as sf, json, tempfile, os
from pocketsphinx import Decoder, get_model_path
from scipy.signal import resample_poly
x,sr=sf.read('vo/el/full.wav',dtype='float32'); y=resample_poly(x,1,3); y=y/np.abs(y).max()*.8
D='''kapan K AA P AA N|terakhir T AH R AA HH IY R|terakhir(2) T ER AA K IY R|kali K AA L IY|kamu K AA M UW|pakai P AA K AY|matematika M AA T EH M AA T IY K AA|matematika(2) M AA T AH M AA T IH K AA|barusan B AA R UW S AA N|waktu W AA K T UW|mengira M AH NG IY R AA|ngira NG IY R AA|selalu S AH L AA L UW|ada AA D AA|di D IY|takaran T AA K AA R AA N|irama IY R AA M AA|jarak JH AA R AA K|selama S AH L AA M AA|ini IY N IY|menyebutnya M AH N Y AH B UH T N Y AA|hidup HH IY D UH P|akun AA K UH N|kita K IY T AA|bahas B AA HH AA S|soal S OW AA L|cerita CH AH R IY T AA|trik T R IH K|hitung HH IY T UH NG|pecahan P AH CH AA HH AA N|logika L OW G IY K AA|dan D AA N|berbagai B ER B AA G AY|hal HH AA L|menarik M AH N AA R IH K|lainnya L AY N Y AA|ikuti IY K UW T IY|ya Y AA'''.split('|')
dic=tempfile.mktemp('.dic'); open(dic,'w').write('\n'.join(D)+'\n')
dec=Decoder(hmm=get_model_path('en-us/en-us'),dict=dic,lm=None,samprate=16000,loglevel='FATAL')
P=[('kapan terakhir kali kamu pakai matematika',0,2.3),('barusan',2.8,3.55),('waktu kamu mengira ngira',4.38,6.08),('kapan',6.36,6.95),('matematika selalu ada',7.6,9.45),('di takaran',9.76,10.82),('di irama',11.1,12.06),('di jarak',12.37,13.06),('selama ini',13.53,14.87),('kamu menyebutnya',15.13,16.49),('hidup',16.86,17.4),('di akun ini kita bahas matematika',17.93,20.4),('ada soal cerita',20.71,21.99),('trik hitung',22.23,23.2),('pecahan',23.33,24.23),('logika dan berbagai hal menarik lainnya',24.29,27.17),('ikuti ya',27.44,28.36)]
dec.add_jsgf_string('semua','#JSGF V1.0;\ngrammar g;\npublic <s> = '+' | '.join(p[0] for p in P)+' ;\n')
pcm=lambda a,b:(np.pad(y[int(a*16000):int(b*16000)],1600)*32767).astype('<i2').tobytes()
def run(a,b): dec.start_utt(); dec.process_raw(pcm(a,b),full_utt=True); dec.end_utt()
ok=0; out=[]
for s,a,b in P:
    dec.activate_search('semua'); run(a,b); h=dec.hyp(); got=h.hypstr if h else '-'; ok+=got==s
    dec.set_align_text(s); run(a,b); w=[(q.word.split('(')[0],round(a-.1+q.start_frame/100,2),round(a-.1+(q.end_frame+1)/100,2)) for q in dec.seg() if q.word[0] not in '<[(']
    seg=x[int(a*sr):int(b*sr)]; r=np.sqrt((seg**2).mean()); out.append({'teks':s,'a':a,'b':b,'kata':w})
    print(f"{'ok ' if got==s else 'BEDA'} {20*np.log10(r):6.1f} dB  {s[:34]:34} {'' if got==s else '-> '+got}  "+' '.join(f'{k}@{p}' for k,p,_ in w))
print('cocok',ok,'dari',len(P)); json.dump(out,open('vo/el/kata.json','w'))
