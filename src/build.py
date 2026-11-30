# Build: python3 src/build.py  (inlines shared.js + drop/engine.js + app.js into play.html -> index.html and play/index.html)
import os
S=os.path.dirname(os.path.abspath(__file__))+'/'
R=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))+'/'
shared=open(S+'shared.js').read(); eng=open(R+'drop/engine.js').read(); app=open(S+'app.js').read()
play=open(S+'play.html').read().replace('/*SHARED*/',shared).replace('/*ENGINE*/',eng).replace('/*APP*/',app)
for marker, filename in [('/*VENUE_POSTERS*/','venue-posters.js'), ('/*POSTER_WALL*/','poster-wall.js'), ('/*POSTER_WALL_CSS*/','poster-wall.css')]:
    with open(S+filename) as asset:
        play=play.replace(marker,asset.read())
os.makedirs(R+'play',exist_ok=True)
open(R+'play/index.html','w').write(play); open(R+'index.html','w').write(play)
print(len(play))
