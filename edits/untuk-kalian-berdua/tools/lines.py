# Dialog -> lines.js (teks + waktu tiap kata dan suku kata). Dipakai film.js (mulut, teks) dan sound.py (gumaman).
import json,re,os
R=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..')
L=[('dia',.30,'Eh, lihat!'),('dia',2.25,'Kok ini buat kita?'),('mas',4.45,'Masa? Kita kan baru pertama ke sini.'),
('dia',7.45,'Judulnya cuma... "Hari Ini".'),('mas',10.0,'Coba putar.'),
('rek',14.1,'Eh, lihat!'),('rek',15.3,'Kok ini buat kita?'),('dia',17.1,'Itu... suara kita.'),
('rek',18.9,'Senyum!'),('rek',19.9,'Biar besok kita ingat.'),('mas',21.85,'Besok?'),
('dia',22.95,'Senyum!'),('dia',25.3,'Biar besok kita ingat.'),('dia',31.15,'Eh, lihat!')]
D={'dia':.155,'mas':.165,'rek':.165}
out=[]
for who,t,text in L:
    words=[]; c=t
    for w in text.split():
        clean=re.sub(r'[^a-z]','',w.lower()); syl=re.findall(r'[^aiueo]*[aiueo](?:[^aiueo]+$)?',clean) or [clean]
        s=[]
        for y in syl: s.append([round(c,3),D[who],y]); c+=D[who]
        words.append({'w':w,'t':s[0][0],'s':s}); c+=.03+(.20 if w.endswith('...') else .13 if w[-1] in '!?,' else 0)
    out.append({'who':who,'t':t,'end':round(c,3),'words':words})
for a,b in zip(out,out[1:]): assert a['end']<=b['t']+.05,(a['words'][0],a['end'],b['t'])
open(f'{R}/lines.js','w').write('window.LINES='+json.dumps(out,ensure_ascii=False)+';')
for o in out: print(o['who'],o['t'],o['end'],' '.join(w['w'] for w in o['words']))
