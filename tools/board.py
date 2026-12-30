# 전장 배경: 노을 하늘, 산맥과 성, 빛나는 마법진, 네 속성의 불기둥
import numpy as np,random,math
from PIL import Image,ImageDraw,ImageFilter,ImageChops
W,H=720,1440;rs=np.random.RandomState(7);rnd=random.Random(7)
yy,xx=np.mgrid[0:H,0:W].astype(np.float32)
def noise(scale,oct=5):
    out=np.zeros((H,W),np.float32);amp=1;tot=0
    for o in range(oct):
        s=max(2,int(scale/2**o));sm=(rs.rand(H//s+3,W//s+3)*255).astype(np.uint8)
        out+=np.asarray(Image.fromarray(sm).resize((sm.shape[1]*s,sm.shape[0]*s),Image.BICUBIC),np.float32)[:H,:W]/255*amp;tot+=amp;amp*=.55
    return out/tot
def ramp(t,stops):
    ys=[s[0] for s in stops];return np.stack([np.interp(t,ys,[s[1][i] for s in stops]) for i in range(3)],-1).astype(np.float32)
def add(img,mask,col,k=1.0):  # 빛 더하기(screen)
    l=np.clip(mask,0,1)[...,None]*np.array(col,np.float32)*k;return 255-(255-img)*(255-np.clip(l,0,255))/255
def over(img,mask,col):
    m=np.clip(mask,0,1)[...,None];return img*(1-m)+np.array(col,np.float32)*m
def mask(fn,blur=0):
    m=Image.new('L',(W,H),0);fn(ImageDraw.Draw(m))
    if blur: m=m.filter(ImageFilter.GaussianBlur(blur))
    return np.asarray(m,np.float32)/255
HZ=520
img=ramp(yy,[(0,(10,8,32)),(190,(44,18,72)),(350,(126,32,78)),(450,(224,82,50)),(HZ,(255,176,80)),(H,(255,176,80))])
# 성운과 구름
n=noise(150);n2=noise(60)
img=add(img,np.clip((n-.48)*3,0,1)*np.clip(1-yy/HZ,0,1),(120,50,200),.8)
img=add(img,np.clip((n2-.55)*3,0,1)*np.exp(-((yy-380)/110)**2),(255,120,90),.7)
for _ in range(260):
    x,y=rnd.randrange(W),rnd.randrange(300);img[y:y+2,x:x+2]=np.clip(img[y:y+2,x:x+2]+rnd.randint(70,200),0,255)
moon=np.hypot(xx-520,yy-190)
img=add(img,np.exp(-(moon/130)**2),(150,110,200),.9)
img=over(img,np.clip(74-moon,0,1),(255,232,205))
img=over(img,np.clip(70-np.hypot(xx-548,yy-172),0,1)*.55*np.clip(74-moon,0,1),(190,120,170))
# 산맥
def ridge(base,amp,col,rough):
    x=np.arange(W);y=np.zeros(W)+base
    for f,a in ((rough,1),(rough*2.3,.45),(rough*6,.18),(rough*15,.07)):
        ph=rnd.uniform(0,9);y-=amp*a*np.abs(np.sin(x*f+ph))
    return np.clip(yy-y[None,:],0,1),y
for base,amp,col,r in ((520,190,(92,36,86),.0080),(545,140,(52,22,60),.0121),(575,90,(26,12,36),.017)):
    m,_=ridge(base,amp,col,r);img=over(img,m,col);img=add(img,m*np.exp(-((yy-base)/50)**2),(200,80,60),.35)
# 성
def castle(d):
    for x,w,h in ((70,44,150),(118,70,105),(190,34,185),(226,56,100)):
        d.rectangle([x,560-h,x+w,580],fill=255);d.polygon([(x-6,560-h),(x+w//2,560-h-62),(x+w+6,560-h)],fill=255)
c=mask(castle);img=over(img,c,(14,7,22))
win=mask(lambda d:[d.rectangle([x,y,x+5,y+10],fill=255) for x,y in ((86,450),(100,490),(140,480),(165,505),(203,420),(203,465),(245,490),(262,520))])
img=add(img,win,(255,190,80));img=add(img,mask(lambda d:d.ellipse([60,400,300,560],fill=90),40),(255,130,60),.35)
# 바닥: 원근감 있는 돌판
g=yy>=560
floor=ramp(yy,[(0,(40,22,44)),(560,(40,22,44)),(800,(34,26,46)),(1150,(24,20,36)),(H,(10,9,18))])
floor*= (0.72+0.56*noise(34))[...,None]
img=np.where(g[...,None],floor,img)
def lines(d):
    y=570;s=16
    while y<H: d.line([(0,y),(W,y)],fill=255,width=3);y+=s;s*=1.22
    for i in range(-9,10): d.line([(360+i*26,560),(360+i*190,H)],fill=255,width=3)
L=mask(lines)*g;img=over(img,L*.55,(8,6,14));img=add(img,np.roll(L,4,0)*g,(90,66,120),.22)
img=add(img,np.exp(-((yy-565)/45)**2)*np.exp(-((xx-360)/330)**2),(255,150,80),.6)
# 용암처럼 빛나는 균열
def cracks(d):
    for _ in range(16):
        x,y=rnd.choice([rnd.uniform(0,150),rnd.uniform(570,W)]),rnd.uniform(620,H-80);pts=[(x,y)]
        for i in range(7): x+=rnd.uniform(-34,34);y+=rnd.uniform(4,34);pts.append((x,y))
        d.line(pts,fill=255,width=3)
cr=mask(cracks,1)*g;img=add(img,cr,(255,120,60),.45);img=add(img,mask(cracks,9)*g,(255,80,30),.8)
# 마법진 (납작하게)
CX,CY=360,880
def circle(d):
    for rx,w in ((300,7),(272,2),(190,3),(72,3)): d.ellipse([CX-rx,CY-rx*.55,CX+rx,CY+rx*.55],outline=255,width=w)
    pt=lambda a,r:(CX+math.cos(a)*r,CY+math.sin(a)*r*.55)
    for k in range(2):
        t=[pt(-math.pi/2+i*2*math.pi/3+k*math.pi/3,272) for i in range(3)];d.line(t+t[:1],fill=255,width=3)
    for i in range(36):
        a=i*math.pi/18;p=[pt(a,286),pt(a+.035,298),pt(a-.02,276),pt(a+.06,280)];d.line(p[:2],fill=255,width=3);d.line(p[2:],fill=255,width=2)
mc=mask(circle);img=add(img,mc,(255,214,150),.85);img=add(img,mask(circle,10),(190,110,255),1.3)
img=add(img,np.exp(-(np.hypot(xx-CX,(yy-CY)/.55)/150)**2),(130,80,220),.55)
# 네 속성 구슬과 빛기둥
for (x,y),col in zip(((62,CY-165),(658,CY-165),(62,CY+165),(658,CY+165)),((255,110,40),(60,170,255),(255,214,90),(110,230,90))):
    flame=np.exp(-((xx-x+(noise(40,3)-.5)*46)/(9+np.clip(y-yy,0,200)*.11))**2)*np.clip(1-(y-yy)/190,0,1)*(yy<y+6)
    img=add(img,flame*(.5+noise(22,3)),col,1.5)
    img=over(img,mask(lambda d:d.polygon([(x-20,y),(x+20,y),(x+13,y+52),(x-13,y+52)],fill=255)),(26,20,34))
    img=add(img,np.exp(-(np.hypot(xx-x,yy-y)/24)**2),(255,255,255),.9);img=add(img,np.exp(-(np.hypot(xx-x,yy-y)/95)**2),col,.75)
# 가장자리 어둡게
v=np.clip(1.12-((xx-W/2)/(W*.78))**4-((yy-H*.48)/(H*.62))**4,0,1)
img=img*(.35+.65*v)[...,None]
Image.fromarray(np.clip(img,0,255).astype(np.uint8)).save('/home/claude/kimminho21.github.io/img/board.webp',quality=84,method=6)
