import os,shutil
S='/tmp/claude-0/-home-user/003ba390-468e-59df-889e-1354d529e4a2/scratchpad/sih/'
R='/home/user/shatter-lab-/'
shared=open(S+'shared.js').read(); eng=open(R+'drop/engine.js').read(); app=open(S+'app.js').read()
play=open(S+'play.html').read().replace('/*SHARED*/',shared).replace('/*ENGINE*/',eng).replace('/*APP*/',app)
land=open(S+'landing.html').read().replace('/*SHARED*/',shared)
os.makedirs(R+'play',exist_ok=True)
open(R+'play/index.html','w').write(play); open(R+'index.html','w').write(play); open(S+'out-play.html','w').write(play)
if os.path.exists(R+'index.html') and 'Shatter' in open(R+'index.html').read()[:3000] or not os.path.exists(R+'glass/index.html'):
    pass
open(S+'out-landing.html','w').write(land)
print(len(play),len(land))
