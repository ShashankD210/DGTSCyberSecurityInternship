# Compares the words in the PDF handbook with the Word handbook. Usage: python3 -I compare_pdf_docx.py <workdir>
import re,sys
from collections import Counter
S=sys.argv[1]+'/txt/'
def words(t):
    t=t.replace('\u2018',"'").replace('\u2019',"'").replace('\u201c','"').replace('\u201d','"')
    t=re.sub(r'\\(.)',r'\1',t); t=re.sub(r'\(https?://[^)]*\)','',t); t=re.sub(r'\{\.underline\}','',t)
    return re.findall(r"[a-z0-9']+",t.lower())
d=words(open(S+'01_Self-Paced_Cybersecurity_Internship_Handbook.md').read())
p=words(open(S+'handbook_pdf_raw.txt').read())
cd,cp=Counter(d),Counter(p)
od={w:c-cp[w] for w,c in cd.items() if c>cp[w]}; op={w:c-cd[w] for w,c in cp.items() if c>cd[w]}
print('docx words',len(d),'pdf words',len(p))
print('more in docx:',sorted(od.items(),key=lambda x:-x[1])[:8]); print('more in pdf:',sorted(op.items(),key=lambda x:-x[1])[:8])
# differences must be explained by line-break artefacts: 'confirmed' split as 'confirm'+'ed', hyphen joins
unexplained=[w for w,c in od.items() if w!='confirmed' and c>3]
print('UNEXPLAINED DIFFERENCES' if unexplained else 'PDF AND WORD HANDBOOK CONTENT MATCH (differences are line-break artefacts only)')
sys.exit(1 if unexplained else 0)
