import numpy as np, wave
SR=44100;DUR=31.6;N=int(SR*DUR)
rng=np.random.default_rng(3)
L=np.zeros(N);R=np.zeros(N)
def add(sig,t,pan=0.0,g=1.0):
    i=int(t*SR)
    if i>=N:return
    s=sig[:N-i]*g
    L[i:i+len(s)]+=s*(1-max(0,pan));R[i:i+len(s)]+=s*(1+min(0,pan))
def t_(d):return np.arange(int(d*SR))/SR
def env(n,a=0.005,d=0.2,p=2.0):
    x=np.arange(n)/SR;e=np.minimum(1,x/max(a,1e-4))*np.exp(-x/d*p/2);return e
def lp(x,fc):
    a=np.exp(-2*np.pi*fc/SR);y=np.zeros_like(x);s=0.0
    # simple one-pole via filter loop vectorised with cumulative approach (use scipy-free):
    from scipy.signal import lfilter
    return lfilter([1-a],[1,-a],x)
def hp(x,fc):return x-lp(x,fc)
def noise(d):return rng.standard_normal(int(d*SR))
def sine(f,d,ph=0):
    tt=t_(d);return np.sin(2*np.pi*(f if np.isscalar(f) else np.cumsum(f)/SR)*(tt if np.isscalar(f) else 1)+ph) if np.isscalar(f) else np.sin(2*np.pi*np.cumsum(f)/SR)
def kick(g=1):
    d=0.35;tt=t_(d);f=45+110*np.exp(-tt*28);s=np.sin(2*np.pi*np.cumsum(f)/SR)*np.exp(-tt*9);return s*g
def snare(g=1):
    d=0.25;n=hp(noise(d),1500)*np.exp(-t_(d)*22);tone=np.sin(2*np.pi*190*t_(d))*np.exp(-t_(d)*25);return (n*0.5+tone*0.6)*g
def hat(g=1,o=False):
    d=0.25 if o else 0.06;return hp(noise(d),7000)*np.exp(-t_(d)*(18 if o else 70))*0.35*g
def bass(f,d,g=1):
    tt=t_(d);s=np.sin(2*np.pi*f*tt)+0.3*np.sin(4*np.pi*f*tt);return s*np.minimum(1,tt/0.01)*np.exp(-tt*2.5)*g*0.55
def pluck(f,d=0.6,g=1):
    tt=t_(d);s=sum(np.sin(2*np.pi*f*k*tt)/k for k in(1,2,3,4))*np.exp(-tt*5);return lp(s,2500)*g*0.25
def pad(f,d,g=1):
    tt=t_(d);s=sum(np.sin(2*np.pi*f*(1+0.004*k)*tt+k) for k in(-2,-1,0,1,2));e=np.minimum(1,tt/0.6)*np.minimum(1,(d-tt)/0.8);return s*e*g*0.06
def whoosh(d=0.5,up=True,g=1):
    tt=t_(d);n=noise(d);fc=np.linspace(300,5000,len(tt)) if up else np.linspace(5000,300,len(tt))
    # crude: mix of band-limited noise at several cutoffs
    out=np.zeros(len(tt))
    segs=8
    for k in range(segs):
        a,b=int(k*len(tt)/segs),int((k+1)*len(tt)/segs)
        y=lp(n,fc[a]) if True else n
        out[a:b]=y[a:b]
    e=np.sin(np.pi*tt/d)**1.5
    return out*e*g*1.8
def thud(g=1,f=50):
    d=0.7;tt=t_(d);s=np.sin(2*np.pi*(f+60*np.exp(-tt*20))*tt)*np.exp(-tt*5)+lp(noise(d),400)*np.exp(-tt*14)*0.7;return s*g
def click(g=1,f=2500):
    d=0.04;return hp(noise(d),f)*np.exp(-t_(d)*120)*g*0.8
def tink(f=2200,g=1):
    d=0.35;tt=t_(d);return (np.sin(2*np.pi*f*tt)+0.5*np.sin(2*np.pi*f*2.76*tt))*np.exp(-tt*16)*g*0.3
def bloop(f=500,g=1):
    d=0.22;tt=t_(d);fr=f*(1+1.5*np.exp(-tt*18));return np.sin(2*np.pi*np.cumsum(fr)/SR)*np.exp(-tt*14)*g*0.5
def ping(f=1400,g=1):
    d=0.9;tt=t_(d);return (np.sin(2*np.pi*f*tt)+0.4*np.sin(2*np.pi*f*2*tt))*np.exp(-tt*5)*g*0.3
def chime(g=1):
    out=np.zeros(int(1.2*SR))
    for k,f in enumerate([880,1108,1318,1760]):
        s=ping(f,1)[:len(out)];i=int(k*0.06*SR);out[i:i+len(s)]+=s[:len(out)-i]
    return out*g
def step(g=1):
    d=0.12;return (lp(noise(d),500)*np.exp(-t_(d)*35)*2+np.sin(2*np.pi*90*t_(d))*np.exp(-t_(d)*30))*g*0.7
def creak(d=0.9,g=1):
    tt=t_(d);f=180+60*np.sin(2*np.pi*3*tt)+120*tt/d;s=((np.cumsum(f)/SR)%1)*2-1;s=lp(s,900)*np.sin(np.pi*tt/d);return s*g*0.35
def pop(f=700,g=1):return bloop(f,g)

beat=0.6;g0=0.4
def bar_grid(t0,t1):
    k=int(np.ceil((t0-g0)/beat));ts=[]
    while g0+k*beat<t1:ts.append(g0+k*beat);k+=1
    return ts
# room tone
rt=lp(noise(DUR),220)*0.05;hall=np.ones(N);hall[:int(2.4*SR)]=0.4
L+=rt*hall;R+=rt*hall
# --- music sections
chords=[[110,165,220,277],[87.3,131,175,220],[98,147,196,247],[82.4,123,165,208]]
def music(t0,t1,drums=True,bassline=True,hats=True,plucks=True,padv=True,kg=1.0):
    ts=bar_grid(t0,t1)
    for i,t in enumerate(ts):
        step_i=int(round((t-g0)/beat));ch=chords[(step_i//4)%4]
        if drums:
            if step_i%2==0:add(kick(),t,0,0.9*kg)
            if step_i%4==2 or step_i%4==3 and False:add(snare(),t,0,0.5*kg)
        if hats:
            add(hat(),t+beat/2,0.2,0.7);add(hat(),t,-0.2,0.35)
            if step_i%4==3:add(hat(o=True),t+beat/2,0.2,0.6)
        if bassline:
            add(bass(ch[0]/1.0,beat*0.9),t,0,0.8)
            if step_i%2==1:add(bass(ch[0]*1.5,beat*0.4),t+beat/2,0,0.5)
        if plucks:
            for k,nf in enumerate([ch[1],ch[2],ch[3],ch[2]]):add(pluck(nf*2,0.5),t+k*beat/4*0+k*beat/4,0.3*(-1)**k,0.55)
        if padv and step_i%4==0:add(pad(ch[1],beat*4.2),t,0,1.0)
# sections
music(2.8,6.4,drums=False,bassline=False,hats=True,plucks=True,padv=True)
for t in bar_grid(2.8,6.4):
    if int(round((t-g0)/beat))%2==0:add(kick(),t,0,0.35)
music(6.4,14.3,drums=True,bassline=True,hats=True,plucks=True,padv=True)
# riser into tension 14.3-15
add(whoosh(0.9,True,0.9),14.0,0,0.7)
# tension 14.9-17.4: drone + ticks
for t in np.arange(14.9,17.4,0.3):add(click(1.2,1800),t,0.3,0.7)
add(pad(55,3.0,3.0),14.8,0,1.0);add(pad(58,3.0,3.0),14.8,0.2,1.0)
# approve + drop
add(chime(),17.1,0,0.9)
music(19.35,22.1,drums=True,bassline=True,hats=True,plucks=True,padv=True,kg=1.1)
music(22.1,27.6,drums=True,bassline=True,hats=True,plucks=True,padv=True,kg=1.0)
# tail pads
for i,t in enumerate(np.arange(27.7,31.0,beat*4)):add(pad(chords[i%4][1],beat*4.4),t,0,1.4)
# --- sfx
add(thud(1.0,60),0.28,0,0.9);add(click(2),0.28,0,0.8);add(click(2),0.5,0,0.5)
add(creak(0.9),1.9,0,0.9);add(whoosh(0.8,True,1.0),2.2,0,0.9);add(thud(1.4,40),2.45,0,1.2);add(ping(660,1),2.5,0,0.5)
for t in np.arange(3.0,5.0,0.07):
    if rng.random()<0.5:add(click(0.8,rng.integers(1800,3600)),t,rng.uniform(-0.6,0.6),0.25)
add(thud(1,55),3.0,0,0.8);add(pop(500),3.55,0,0.9)
add(whoosh(0.5,True,0.7),4.7,0,0.7);add(pop(800),5.0,0.6,0.7);add(pop(650),5.1,-0.6,0.7)
for t in (6.45,7.65,8.85,10.05):
    add(whoosh(0.3,True,0.8),t-0.12,0,0.8);add(thud(0.9,70),t,0,0.9);add(pop(900),t+0.03,0,0.8)
add(ping(1800,1),6.85,0.3,0.6);add(tink(1800),8.0,0,1.2);add(thud(0.6,100),8.0,0,0.8);add(pop(300),8.15,0,0.6)
for k in range(5):add(pop(600+k*50),8.2+k*0.14,0,0.35)
add(whoosh(0.35,True,0.6),9.0,0,0.8);add(thud(1.0,80),9.55,0,1.0);add(click(1.5,900),9.55,0,0.7)
add(whoosh(0.3,False,0.6),10.3,0,0.8);add(whoosh(0.3,True,0.5),10.7,0,0.7);add(ping(1500),10.95,0.4,0.5)
add(whoosh(0.35,True,0.9),11.2,-0.5,0.9);add(whoosh(0.35,True,0.9),11.45,0,0.9);add(thud(0.9,120),11.7,0,0.8);add(pop(950),11.75,0,0.7)
for t in (12.3,12.55,12.8,13.05,13.3):add(tink(1500+int(rng.integers(0,500)),1.3),t,-0.2,1.0);add(click(1.5,1200),t,0,0.7)
for t in np.arange(12.6,14.5,0.24):add(step(),t,0.3-0.6*(t-12.6)/1.9,0.8)
add(pad(110,1.2,1.5),13.6,0,0.5)
add(thud(1.4,45),14.85,0,1.1);add(whoosh(0.3,False,0.8),14.6,0,0.6)
add(whoosh(0.45,False,0.8),15.0,0.4,0.9);add(pop(600),15.35,0.5,1.0)
add(click(2.0,1500),17.0,0.5,1.0);add(click(1.5,900),17.06,0.5,0.7)
add(click(2.0,1000),17.55,-0.2,1.1);add(thud(1.0,70),17.55,0,0.8);add(whoosh(0.4,True,1.0),17.5,0,0.7)
add(whoosh(0.35,True,0.8),17.95,0,0.8)
for t in np.arange(17.6,18.4,0.25):add(step(),t,0.1,0.6)
add(thud(2.4,38),19.32,0,1.6);add(click(3,600),19.32,0,1.0);add(tink(900,2),19.32,0,0.8)
add(whoosh(0.9,False,1.0),19.35,0,0.8)
for k in range(14):add(ping(int(rng.integers(900,2600)),1),19.4+k*0.07,rng.uniform(-0.8,0.8),0.35)
for t in np.arange(22.1,23.5,0.22):
    for pn in (-0.8,-0.3,0.3,0.8):add(step(),t+rng.uniform(0,0.05),pn,0.3)
add(whoosh(0.5,True,1.0),23.3,0,0.8);add(thud(1.6,45),23.6,0,1.4);add(pop(520),23.62,0,0.9);add(chime(),23.7,0,0.5)
add(thud(0.8,60),27.9,0,0.7);add(pop(700),27.95,0,0.5);add(ping(1100),28.4,0,0.5)
# master: limiter + fade
m=max(np.abs(L).max(),np.abs(R).max());sc=0.89/m
L*=sc;R*=sc
fo=np.ones(N);fo[:int(0.05*SR)]=np.linspace(0,1,int(0.05*SR));k=int(1.3*SR);fo[-k:]=np.linspace(1,0,k)
L*=fo;R*=fo
st=np.stack([L,R],1);pcm=(np.clip(st,-1,1)*32767).astype('<i2')
w=wave.open('/downloads/v4/audio/mix.wav','wb');w.setnchannels(2);w.setsampwidth(2);w.setframerate(SR);w.writeframes(pcm.tobytes());w.close();print('ok',m)
