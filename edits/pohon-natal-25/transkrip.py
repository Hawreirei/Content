# python transkrip.py suara16k.wav folder-model-whisper  -> kerja/words.json (kata + waktu). Model: Systran/faster-whisper-large-v3
import json,sys,wave,numpy as np
w_=wave.open(sys.argv[1]);x=(np.frombuffer(w_.readframes(w_.getnframes()),np.int16)/32768).astype(np.float32)
from faster_whisper import WhisperModel
m=WhisperModel(sys.argv[2],device="cpu",compute_type="int8",cpu_threads=4)
seg,info=m.transcribe(x,language="id",word_timestamps=True,beam_size=5,condition_on_previous_text=False)
o=[]
for s in seg:
    print("[%.2f-%.2f] %s"%(s.start,s.end,s.text),flush=True)
    o+=[dict(w=w.word.strip(),a=round(w.start,2),b=round(w.end,2),p=round(w.probability,2)) for w in s.words]
json.dump(o,open("kerja/words.json","w"),ensure_ascii=False)
print(" ".join(f"{w['w']}@{w['a']}-{w['b']}({w['p']})" for w in o))
