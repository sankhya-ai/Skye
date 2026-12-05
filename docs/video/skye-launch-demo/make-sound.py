import numpy as np, wave, subprocess, os
SR=44100; DUR=38.0; N=int(SR*DUR)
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
# --- bed: sparse plucks intro (0-6) ---
pad(0,6.2,[110,164.8,220],.06)
for k in range(5):
    add(1.0+k*.9,tone(660*(1+k%2*.5),660,.3,tau=.12),.05)
# word pops S1 (words assemble ~0.35-1.15, 5 words)
for i in range(5): add(.35+i*.12,pop(600+i*80),.5)
add(1.9,noise(.3,.3)*np.exp(-np.arange(int(SR*.3))/SR/.1),.3)  # scatter swish
for i in range(3): add(2.55+i*.14,pop(560+i*90),.5)
# S2 word pops + typing blips
for i in range(4): add(3.6+i*.16,pop(620+i*70),.45)
for k in range(13): add(4.35+k*.085,tick(2600),.22)
# riser + DROP 1
add(5.15,riser(.85),.5)
add(6.0,impact(50,.6),.9); add(6.0,subdrop(1.0),.8); add(6.0,whoosh(.4,False),.4)
add(6.34,impact(70,.4),.6)   # SKYE slam
add(6.6,whoosh(.5),.5)        # zoom-through
# S4 seed: ring ping + aperture + letter ticks
add(7.25,tone(1568,1568,.6,tau=.3),.3)
for i in range(4): add(8.0+i*.14,tick(1760),.4)
add(9.1,pop(440),.4)          # dot settle
# S5 orb: warm pad + land thump + ring draw zings
pad(9.7,5.9,[98,146.8,196,293.7],.09)
add(10.25,impact(48,.7),.7)   # sphere lands
add(10.6,tone(880,1760,.4,env='lin'),.2); add(10.9,tone(660,1320,.4,env='lin'),.18)
for k in range(9): add(11.3+k*.15,tick(2350),.16)  # tag typing
# S6 UI: whoosh in, keyclicks, send
add(15.6,whoosh(.45),.6); add(15.6,impact(60,.4),.5)
rng=np.random.default_rng(11); tt=16.65
while tt<19.0:
    add(tt,keyclick(),.35); tt+=0.06+rng.random()*0.09
add(16.58,tick(900,.05),.4)   # pill click
add(19.9,impact(90,.3),.7); add(19.9,tick(1200,.06),.5)  # send
add(20.15,pop(700),.4)        # Pip yay
# S7 load
add(20.6,whoosh(.35),.45)
add(20.75,tone(1200,1200,.3,tau=.2),.15)
# valley pad (20.6-25.6 quiet)
pad(20.9,4.6,[130.8,196,261.6],.05)
add(22.7,tone(523,523,1.2,tau=.6),.1); add(23.9,tone(659,659,1.0,tau=.5),.09)
# riser + DROP 2 (montage)
add(24.7,riser(.9),.55)
add(25.6,impact(50,.6),.95); add(25.6,subdrop(1.1),.85)
cuts=[26.2,26.75,27.35,27.9,28.5,29.05,29.5]
for i,ct in enumerate(cuts):
    add(ct,impact(70,.28),.6)
    add(ct-0.12,whoosh(.28,up=i%2==0),.4)
add(29.62,boing(.4),.5)       # tumble
# S10 lineup pops + roll + stickers
for i in range(4): add(30.0+i*.16,pop(500+i*90),.5)
add(31.05,tone(400,900,.55,env='none'),.25)  # roll whistle
for i,fq in enumerate([560,660,760]): add(31.5+i*.22,pop(fq),.5)
# S11 logo rebuild
add(32.6,whoosh(.4),.5)
add(32.75,tone(1568,1568,.5,tau=.3),.25)
for i in range(4): add(33.3+i*.12,tick(1760),.4)
add(34.3,impact(60,.5),.6)
# S12 end: shimmer + stingers
add(35.0,shimmer(2.8),.4)
pad(35.0,3.0,[110,220,330],.06)
for st in [36.5,37.0,37.35]: add(st,impact(65,.45),.75)
add(37.3,tone(880,880,.7,tau=.4),.2)
# master: soft clip + fades + normalize
mix=np.tanh(mix*0.9)
mix*=np.minimum(1,np.arange(N)/SR/0.15)
mix*=np.minimum(1,(DUR-np.arange(N)/SR)/0.5)
mix/= (np.abs(mix).max()/0.94)
out=(mix*32767).astype(np.int16)
w=wave.open('/tmp/skyevid/skye-launch/assets/audio/sfx-mix.wav','wb')
w.setnchannels(1);w.setsampwidth(2);w.setframerate(SR);w.writeframes(out.tobytes());w.close()
subprocess.run(['ffmpeg','-y','-loglevel','error','-i','/tmp/skyevid/skye-launch/assets/audio/sfx-mix.wav','-c:a','aac','-b:a','192k','/tmp/skyevid/skye-launch/assets/audio/sfx-mix.m4a'],check=True)
print('audio done', os.path.getsize('/tmp/skyevid/skye-launch/assets/audio/sfx-mix.m4a'))
