# 마법 카드: 노이즈로 그린 속성 효과
import numpy as np,random,math
from PIL import Image,ImageDraw,ImageFilter,ImageChops
CW,CH=360,504
yy,xx=np.mgrid[0:CH,0:CW].astype(np.float32)
def noise(rs,scale,oct=5):
    out=np.zeros((CH,CW),np.float32);amp=1;tot=0
    for o in range(oct):
        s=max(2,int(scale/2**o));small=rs.rand(CH//s+3,CW//s+3).astype(np.float32)
        im=Image.fromarray((small*255).astype(np.uint8)).resize((small.shape[1]*s,small.shape[0]*s),Image.BICUBIC)
        out+=np.asarray(im,np.float32)[:CH,:CW]/255*amp;tot+=amp;amp*=.55
    return out/tot
def warp(f,dx,dy):
    x=np.clip(xx+dx,0,CW-1).astype(int);y=np.clip(yy+dy,0,CH-1).astype(int);return f[y,x]
RAMP={'fire':[(0,0,0),(120,14,0),(245,80,8),(255,190,50),(255,250,210)],
 'water':[(0,0,0),(6,36,100),(20,120,210),(110,220,255),(240,255,255)],
 'light':[(0,0,0),(90,60,10),(210,160,40),(255,228,130),(255,255,245)],
 'nature':[(0,0,0),(8,56,14),(50,140,30),(160,230,80),(245,255,200)]}
def colorize(I,el):
    r=np.array(RAMP[el],np.float32);t=np.clip(I,0,1)*(len(r)-1);i=np.minimum(t.astype(int),len(r)-2);f=(t-i)[...,None]
    return r[i]*(1-f)+r[i+1]*f
g=lambda d,w:np.exp(-(d/w)**2)
def mask(draw,blur):
    m=Image.new('L',(CW,CH),0);draw(ImageDraw.Draw(m));return np.asarray(m.filter(ImageFilter.GaussianBlur(blur)),np.float32)/255
def seg(x0,y0,x1,y1):
    dx,dy=x1-x0,y1-y0;t=np.clip(((xx-x0)*dx+(yy-y0)*dy)/(dx*dx+dy*dy),0,1);return np.hypot(xx-x0-t*dx,yy-y0-t*dy),t
def shape(el,n,rs,rnd):
    cx,cy=180,205;dx=(noise(rs,70)-.5)*90;dy=(noise(rs,70)-.5)*90;tx=noise(rs,44);fine=noise(rs,22)
    X,Y=xx+dx,yy+dy;r=np.hypot(X-cx,Y-cy);a=np.arctan2(Y-cy,X-cx)
    if el=='fire':
        if n==1: I=g(r,62)*1.1+g(warp(g(np.abs(xx-cx),34)*g(yy-150,75),dx,dy*1.6)-1,.6)*.5*g(r,130)
        if n==2: d,t=seg(40,380,300,70);d=warp(d,dx*.55,dy*.55);I=g(d,8+30*(1-t))*(.35+t*.8)+g(np.hypot(X-300,Y-70),34)
        if n==3: I=(warp(tx,dx*2,dy*2)*1.5-.35)*g(r,170)+g(np.abs(r-110),22)*.7
        if n==4: I=np.clip((yy-30)/400,0,1)*g(warp(np.abs(xx-cx),dx*1.4,0),58+30*fine)*(.5+tx)+g(np.hypot(X-cx,Y-420),90)
        if n==5: h=190+(noise(rs,60)-.5)*330;I=np.clip((yy+dy*2.2-h)/190,0,1)*(.45+warp(tx,dx,dy*3))
        if n==6: d,t=seg(350,-20,150,240);I=g(warp(d,dx*.7,dy*.7),10+52*t)*t*1.2+g(np.hypot(X-150,Y-240),56)*1.3+g(np.abs(np.hypot(X-150,(Y-330)*2.6)-180),24)*.7
    elif el=='water':
        if n==1: I=(warp(tx,dx*3,dy)*1.6-.45)*g(yy-260,150)+g(r,60)*.35
        if n==2: I=g(np.sin(a*2+r/17),.55)*g(r,140)*(.55+fine*.8)
        if n==3: I=g(r,38)*1.2+g(np.abs(r-80),7)+g(np.abs(r-130),5)*.8+g(np.sin(a*9+r/30),.2)*g(r-110,55)*.45
        if n in (4,):
            m=np.zeros_like(xx)
            for i in range(17):
                x=rnd.uniform(10,350);h=rnd.uniform(90,300);w=rnd.uniform(14,34);lean=(x-cx)*.35
                pts=[(x-w,470),(x+lean,470-h),(x+w,470)]
                part=mask(lambda d:d.polygon(pts,fill=255),1);side=np.clip(.45+(x+lean*(470-yy)/h-xx)/w*.3,0,1)
                m=np.maximum(m,part*(side*(.6+fine*.5)+.12))
            I=m+g(r,120)*.25
        if n==5:
            crest=np.hypot(X-250,Y-330);I=g(np.abs(crest-170),34)*(X<290)*(.6+fine)+g(np.abs(crest-135),9)*(Y<330)+np.clip((yy+dy-350)/70,0,1)*(.4+tx*.6)
        if n==6:
            I=np.zeros_like(xx)
            for i in range(6): I=np.maximum(I,g(yy+dy*1.5-(130+i*62+np.sin(xx/40+i*2)*24),13+i*3)*(.55+i*.08+fine*.3))
    elif el=='light':
        rays=lambda k,px,py:g(np.sin(np.arctan2(yy-py,xx-px)*k+noise(rs,90)*5),.45)
        if n==1: I=g(r,42)*1.2+rays(9,cx,cy)*g(r,130)*.55
        if n==2:
            poly=[(180,80),(290,120),(272,260),(180,345),(88,260),(70,120)]
            m=mask(lambda d:d.line(poly+poly[:1],fill=255,width=11),2);f=mask(lambda d:d.polygon(poly,fill=255),3)
            I=m*.95+f*(.18+tx*.4)+g(r,44)+mask(lambda d:d.line(poly+poly[:1],fill=255,width=30),18)*.6
        if n==3: I=g(warp(np.abs(xx-cx),dx*.25,0),26)*np.clip(1.2-yy/700,0,1)+g(np.hypot(xx-cx,(yy-370)*2.4),90)+rays(7,cx,-40)*.35
        if n==4: I=rays(14,cx,-30)*g(np.hypot(xx-cx,yy+30),380)*.8+g(np.abs(np.hypot(xx-cx,(yy-110)*2.8)-88),11)
        if n==5: I=g(np.abs(r-95),9)+g(np.abs(r-140),4)*.8+g(np.abs(xx-cx),9)*g(yy-cy,130)+g(np.abs(yy-160),9)*g(xx-cx,90)+g(r,80)*.6
        if n==6:
            def bolts(d):
                for sx,ex in ((70,110),(190,175),(300,250)):
                    x,y=sx,0;pts=[(x,y)]
                    while y<400: y+=rnd.uniform(18,38);x+=rnd.uniform(-32,32)+(ex-sx)/13;pts.append((x,y))
                    d.line(pts,fill=255,width=6)
                    for p in pts[3:10:3]: d.line([p,(p[0]+rnd.uniform(-70,70),p[1]+rnd.uniform(30,80))],fill=220,width=3)
            I=mask(bolts,1)+mask(bolts,9)*1.5+g(yy-420,60)*(.3+tx*.6)
    else:
        def vine(d,x,y,ang,w,steps,thorn=True):
            for i in range(steps):
                ang+=rnd.uniform(-.35,.35);nx,ny=x+math.cos(ang)*14,y+math.sin(ang)*14;ww=max(1,int(w*(1-i/steps)))
                d.line([x,y,nx,ny],fill=255,width=ww)
                if thorn and i%2: s=ang+rnd.choice([-1.6,1.6]);d.polygon([(x-3,y),(x+math.cos(s)*ww*1.6,y+math.sin(s)*ww*1.6),(x+3,y)],fill=255)
                if i==steps//3 and w>7: vine(d,x,y,ang+rnd.choice([-1,1]),w*.55,steps//2,thorn)
                x,y=nx,ny
        leaf=lambda d,x,y,a,l:d.polygon([(x,y),(x+math.cos(a-.5)*l*.6,y+math.sin(a-.5)*l*.6),(x+math.cos(a)*l,y+math.sin(a)*l),(x+math.cos(a+.5)*l*.6,y+math.sin(a+.5)*l*.6)],fill=255)
        if n==1:
            f=lambda d:[vine(d,x,510,-1.57+(180-x)/500,19,26) for x in (20,100,260,340)]
            I=mask(f,1)*(.45+fine*.5)+mask(f,11)*.5+g(r,75)*.5
        if n==2:
            def f(d):
                vine(d,180,430,-1.57,13,17,False)
                for y,s in ((300,1),(250,-1),(215,1)): leaf(d,180,y,-1.57+s*1.0,85)
            I=mask(f,1)*(.55+fine*.4)+mask(f,13)*.8+g(np.hypot(xx-cx,(yy-430)*2.5),130)
        if n==3:
            def f(d):
                for k in range(3): 
                    o=k*68-68;d.polygon([(90+o,70),(150+o,190),(235+o,350),(268+o,400),(215+o,320),(125+o,200)],fill=255)
            I=mask(f,1)+mask(f,8)+mask(f,26)*.8
        if n==4: I=g(r,55)+g(np.sin(a*3-r/22),.3)*g(r,150)*.8+mask(lambda d:[leaf(d,rnd.uniform(40,320),rnd.uniform(60,380),rnd.uniform(0,6.3),rnd.uniform(14,34)) for _ in range(38)],1)*.7
        if n==5:
            f=lambda d:[vine(d,180+rnd.uniform(-60,60),505,-1.57+rnd.uniform(-1.1,1.1),21,24,False) for _ in range(8)]
            I=mask(f,1)*(.4+fine*.5)+mask(f,14)*.7+g(np.hypot(xx-cx,yy-440),120)
        if n==6:
            def f(d):
                for k in range(34):
                    a0=k*2.4;rr=14+k*4.4;leaf(d,180+math.cos(a0)*rr,200+math.sin(a0)*rr,a0,18+k*.9)
                d.ellipse([72,92,288,308],outline=255,width=5)
            I=mask(f,1)*(.5+fine*.4)+mask(f,12)*.7+g(r,50)
    return np.clip(I,0,1.15)
def spell(base,el,n,seed):
    rs=np.random.RandomState(seed);rnd=random.Random(seed)
    I=shape(el,n,rs,rnd)
    # 빛 번짐(블룸)
    bloom=np.asarray(Image.fromarray((np.clip(I,0,1)*255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(18)),np.float32)/255
    fx=colorize(I*.92+bloom*.35,el);b=np.asarray(base.convert('RGB'),np.float32)*.6
    out=255-(255-b)*(255-fx)/255
    return Image.fromarray(out.astype(np.uint8)).convert('RGBA')
