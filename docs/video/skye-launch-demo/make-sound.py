import numpy as np, wave, subprocess, os
SR=44100; DUR=39.0; N=int(SR*DUR)
mix=np.zeros(N,dtype=np.float64)
def add(at,sig,gain=1.0):
    i=int(at*SR); j=min(N,i+len(sig))
    if i<N: mix[i:j]+=sig[:j-i]*gain
def tone(f0,f1,dur,kind='sine',env='exp',tau=.08):
    n=int(SR*dur);t=np.arange(n)/SR
    f=f0+(f1-f0)*(t/dur)
    ph=np.cumsum(f)/SR*2*np.pi
    s=np.sin(ph) if kind=='sine' else np.sign(np.sin(ph))
    if env=='exp': e=np.exp(-t/tau)
    elif env=='lin': e=1-t/dur
    else: e=np.minimum(1,t/.005)
    return s*e
def noise(dur,alpha=0.2,sweep=None):
    n=int(SR*dur);x=np.random.default_rng(7).standard_normal(n)
    y=np.zeros(n);a=alpha
    for k in range(1,n):
        if sweep: a=alpha+(sweep-alpha)*(k/n)
        y[k]=y[k-1]+a*(x[k]-y[k-1])
    y[0]=x[0]*alpha
    return y/(np.abs(y).max()+1e-9)
def whoosh(dur=.5,up=True):
    n=int(SR*dur);t=np.arange(n)/SR
    s=noise(dur,0.05 if up else .35, .5 if up else .04)
    e=np.sin(np.pi*t/dur)**2
    return s*e
def riser(dur=1.0):
    n=int(SR*dur);t=np.arange(n)/SR
    s=tone(180,1400,dur,env='none')*0.5+noise(dur,.04,.4)*0.5
    return s*(t**1.5)
def impact(f=55,dur=.5,g=1.0):
    n=int(SR*dur);t=np.arange(n)/SR
    return (np.sin(2*np.pi*f*t*np.exp(-t*2.2))*np.exp(-t/0.14)*1.2 + noise(dur,.5)*np.exp(-t/0.03)*.7)*g
def subdrop(dur=.9):
    n=int(SR*dur);t=np.arange(n)/SR
    f=160*np.exp(-t*3.2)+32
    ph=np.cumsum(f)/SR*2*np.pi
    return np.sin(ph)*np.exp(-t/0.5)
def tick(f=2100,dur=.035):
    n=int(SR*dur);t=np.arange(n)/SR
    return np.sin(2*np.pi*f*t)*np.exp(-t/0.008)
def keyclick():
    return tick(3400,.02)*.7+noise(.02,.6)*np.exp(-np.arange(int(SR*.02))/SR/0.004)*.4
def pop(f=520,dur=.12):
    n=int(SR*dur);t=np.arange(n)/SR
    fr=f*np.exp(-t*8)+120
    ph=np.cumsum(fr)/SR*2*np.pi
    return np.sin(ph)*np.exp(-t/0.03)
def boing(dur=.35):
    n=int(SR*dur);t=np.arange(n)/SR
    f=300+180*np.sin(2*np.pi*11*t)*np.exp(-t/.15)
    ph=np.cumsum(f)/SR*2*np.pi
    return np.sin(ph)*np.exp(-t/0.12)
def shimmer(dur=2.5):
    n=int(SR*dur);t=np.arange(n)/SR
    s=sum(np.sin(2*np.pi*f*t)*(1+.4*np.sin(2*np.pi*(3+i)*t)) for i,f in enumerate([1320,1760,2217,2637]))
    return s/4*np.minimum(1,t/.4)*np.exp(-t/1.4)
def pad(at,dur,freqs,gain=.05,cut=.08):
    n=int(SR*dur);t=np.arange(n)/SR
    s=sum(np.sin(2*np.pi*f*t+ i) for i,f in enumerate(freqs))
    s=s/len(freqs)
    # slow env
    e=np.minimum(1,t/(dur*.3))*np.minimum(1,(dur-t)/(dur*.25))
    # one-pole lowpass
    y=np.zeros(n)
    for k in range(1,n): y[k]=y[k-1]+cut*(s[k]-y[k-1])
    add(at,y*e*gain)
# --- v3 score: quiet hook -> stumble -> DROP -> crew -> relay -> UI -> valley -> DROP 2 -> lineup -> logo -> card ---
# S1 bed + word pops
pad(0,6.2,[110,164.8,220],.06)
for k in range(5):
    add(1.0+k*.9,tone(660*(1+k%2*.5),660,.3,tau=.12),.05)
for i in range(4): add(.35+i*.12,pop(600+i*80),.5)     # "One agent types fast."
add(1.9,noise(.3,.3)*np.exp(-np.arange(int(SR*.3))/SR/.1),.3)  # scatter swish
for i in range(5): add(2.4+i*.11,pop(560+i*90),.5)     # "Real work is a relay."
add(3.35,pop(760),.4)                                   # Pip peek
# S2 the trip (3.6-6.2): footsteps, stumble, ticket flutter
for k in range(4): add(3.62+k*.25,tick(300,.05),.5)     # footfalls
add(4.6,noise(.28,.45)*np.exp(-np.arange(int(SR*.28))/SR/.06),.5)  # trip scuffle
add(4.62,impact(80,.25),.45)
for k in range(5): add(4.9+k*.07,tick(1800+k*200),.18)  # ticket spin flutter
add(5.55,pop(500),.35)                                  # caption lands
# DROP 1 (6.2)
add(5.35,riser(.85),.5)
add(6.2,impact(50,.6),.95); add(6.2,subdrop(1.0),.85); add(6.2,whoosh(.4,False),.4)
add(6.55,whoosh(.4),.45)                                # zoom-through
# S4 crew roll (7.2-10.6): four drum hits + card ticks
for i,bt in enumerate([7.55,8.4,9.25,10.1]):
    add(bt,impact(65+i*6,.4),.8)
for i,ct in enumerate([8.0,8.85,9.7,10.45]): add(ct,pop(640+i*70),.4)
# S5 relay (10.6-16.0): handoffs land on the beat
pad(10.6,5.4,[98,146.8,196],.07)
add(11.85,whoosh(.3),.45)                               # toss 1
add(12.38,tick(1400,.05),.5)                            # catch 1
for ht in [12.6,12.95]: add(ht,tick(900,.04),.5)        # hammer taps
add(13.22,whoosh(.3),.45)                               # toss 2
add(13.75,tick(1400,.05),.5)                            # catch 2
add(14.0,tone(1200,1800,.25,env='lin'),.18)             # magnifier slide
add(15.05,impact(70,.5),.9); add(15.05,noise(.15,.4)*np.exp(-np.arange(int(SR*.15))/SR/.02),.5)  # STAMP
add(15.05,riser(.8),.35)                                # punch-in riser
# S6 UI (16.0-21.5): whoosh in, keyclicks, send, approval chime, result
add(16.0,whoosh(.45),.55); add(16.0,impact(60,.4),.45)
rng=np.random.default_rng(11); tt=16.85
while tt<18.35:
    add(tt,keyclick(),.32); tt+=0.06+rng.random()*0.09
add(16.75,tick(900,.05),.4)                             # pill click
add(18.95,impact(90,.3),.6); add(18.95,tick(1200,.06),.5)  # send
add(19.35,whoosh(.3),.35)                               # approval card in
add(20.15,tone(880,1318,.35,tau=.25),.35)               # approve chime
add(20.3,pop(700),.4)                                   # Pip yay
add(20.7,whoosh(.3),.3); add(20.85,pop(560),.35)        # result + line
# S7 load (21.5-23.3): the dip
add(21.5,whoosh(.35),.4)
pad(21.8,1.5,[130.8,196],.05)
for bt in [22.0,22.35]: add(bt,tick(1568),.25)          # "handing off…" blips
# S8 serif (23.3-26.0): near silence, breath, word ticks
pad(23.3,2.6,[130.8,196,261.6],.04)
for i in range(6): add(23.55+i*.13,tick(2093,.03),.22)
for i in range(5): add(24.45+i*.13,tick(2093,.03),.22)
add(25.5,tone(523,523,1.0,tau=.5),.08)
# DROP 2 montage (26.0-31.5): subdrop + impact per cut
add(25.15,riser(.85),.55)
add(26.0,impact(50,.6),.95); add(26.0,subdrop(1.1),.85)
cuts=[26.6,27.1,27.7,28.2,28.7,29.3,29.8,30.3,30.85]
for i,ct in enumerate(cuts):
    add(ct,impact(70,.26),.55)
    add(ct-0.1,whoosh(.26,up=i%2==0),.35)
add(27.25,tick(750,.05),.5)                             # workshop sparks
add(29.3,boing(.4),.5)                                  # runner roll
# S10 lineup groove (31.5-34.0)
pad(31.5,2.5,[98,147,196],.07)
for i in range(4): add(31.5+i*.14,pop(500+i*90),.5)
for k in range(8): add(31.9+k*.28,tick(2200,.025),.18)  # hats
# S11 logo (34.0-36.4)
add(34.0,whoosh(.4),.5)
add(34.15,tone(1568,1568,.5,tau=.3),.25)
for i in range(4): add(34.7+i*.12,tick(1760),.35)
add(35.7,impact(60,.5),.55)
# S12 end (36.4-39.0): shimmer, resolve, last tick
add(36.4,shimmer(2.4),.35)
pad(36.4,2.5,[110,220,330],.055)
add(37.6,pop(600),.35)                                  # Pip wave
add(38.4,tick(1760,.05),.4)                             # one last tick
# master: soft clip + fades + normalize
mix=np.tanh(mix*0.9)
mix*=np.minimum(1,np.arange(N)/SR/0.15)
mix*=np.minimum(1,(DUR-np.arange(N)/SR)/0.5)
mix/= (np.abs(mix).max()/0.94)
out=(mix*32767).astype(np.int16)
w=wave.open('assets/audio/sfx-mix.wav','wb')
w.setnchannels(1);w.setsampwidth(2);w.setframerate(SR);w.writeframes(out.tobytes());w.close()
subprocess.run(['ffmpeg','-y','-loglevel','error','-i','assets/audio/sfx-mix.wav','-c:a','aac','-b:a','192k','assets/audio/sfx-mix.m4a'],check=True)
print('audio done', os.path.getsize('assets/audio/sfx-mix.m4a'))
