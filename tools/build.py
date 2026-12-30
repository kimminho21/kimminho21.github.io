import glob,os,random,csv,re,sys
from PIL import Image,ImageDraw,ImageFilter,ImageEnhance,ImageChops
from map import *
from vfx import spell
R='/home/claude/kimminho21.github.io';W='/home/claude/assets/w/';OUT=R+'/img';os.makedirs(OUT,exist_ok=True)
CW,CH=360,504
COL={'fire':(255,96,30),'water':(60,170,255),'light':(255,208,90),'nature':(100,220,80)}
SHADE={'fire':(46,10,4),'water':(4,20,44),'light':(44,30,8),'nature':(6,30,12)}
used=set()
def find(pattern):
    f=sorted(x for x in glob.glob(W+pattern) if os.path.isfile(x));assert f,pattern
    used.add(f[0][len(W):]);return Image.open(f[0]).convert('RGBA')
por=lambda k:find(f'data/core/images/portraits/{k}.*')
def story(k):
    for p in (f'data/core/images/story/{k}.*',f'data/campaigns/*/images/story/{k}.*',f'data/campaigns/*/images/story/{k}*.*'):
        if glob.glob(W+p): return find(p)
    raise Exception(k)
def cover(im,w,h,fx=.5,fy=.5):
    s=max(w/im.width,h/im.height);im=im.resize((int(im.width*s)+1,int(im.height*s)+1),Image.LANCZOS)
    x=int((im.width-w)*fx);y=int((im.height-h)*fy);return im.crop((x,y,x+w,y+h))
def radial(cx,cy,r,color,alpha):
    m=Image.new('L',(CW,CH),0);ImageDraw.Draw(m).ellipse([cx-r,cy-r,cx+r,cy+r],fill=alpha)
    m=m.filter(ImageFilter.GaussianBlur(r*.55));c=Image.new('RGBA',(CW,CH),color+(0,));c.putalpha(m);return c
def vignette(im,el):
    m=Image.new('L',(CW,CH),0);ImageDraw.Draw(m).ellipse([-CW*.22,-CH*.1,CW*1.22,CH*1.02],fill=255)
    m=m.filter(ImageFilter.GaussianBlur(55));dark=Image.new('RGBA',(CW,CH),tuple(v//3 for v in SHADE[el])+(255,))
    return Image.composite(im,dark,m)
def motes(im,el,rnd,n=45):
    l=Image.new('RGBA',(CW,CH),(0,0,0,0));d=ImageDraw.Draw(l);c=tuple(min(255,v+70) for v in COL[el])
    for _ in range(n):
        x,y=rnd.uniform(0,CW),rnd.uniform(0,CH*.9);r=rnd.choice([.7,1,1,1.4,2.2]);a=rnd.randint(90,220)
        if el=='water': d.ellipse([x-r,y-r,x+r,y+r],outline=c+(a,))
        elif el=='light': d.line([x,y,x,y-r*5],fill=c+(a//2,),width=1);d.ellipse([x-r,y-r,x+r,y+r],fill=c+(a,))
        else: d.ellipse([x-r,y-r,x+r,y+r*(1.8 if el=='fire' else 1)],fill=c+(a,))
    im.alpha_composite(l.filter(ImageFilter.GaussianBlur(2.5)));im.alpha_composite(l)
def backdrop(k,el,rnd,dim=.55,blur=2.2,tint=.42):
    b=cover(story(k),CW,CH,rnd.uniform(.2,.8),.5).convert('RGB').filter(ImageFilter.GaussianBlur(blur))
    gray=ImageEnhance.Color(b).enhance(.45)
    col=Image.new('RGB',(CW,CH),tuple(int(v*.62) for v in COL[el]))
    b=Image.blend(gray,ImageChops.multiply(gray,col),min(1,tint*1.7))
    return ImageEnhance.Contrast(ImageEnhance.Brightness(b).enhance(dim)).enhance(1.15).convert('RGBA')
def save(im,name):
    im.convert('RGB').save(f'{OUT}/{name}.webp',quality=82,method=6)

def unit(cid,el,cost,key,rnd):
    im=backdrop(rnd.choice(BG[el]),el,rnd)
    im.alpha_composite(radial(CW//2,int(CH*.40),120+cost*8,COL[el],120+cost*14))
    p=por(key);p=p.crop(p.split()[3].point(lambda a:255 if a>20 else 0).getbbox())
    top,bottom=22,442
    s=min((CW*1.06)/p.width,(bottom-top)/p.height);p=p.resize((int(p.width*s),int(p.height*s)),Image.LANCZOS)
    p=ImageEnhance.Contrast(p).enhance(1.08) if p.mode=='RGBA' else p
    p=p.filter(ImageFilter.UnsharpMask(1.4,70,2))
    x=(CW-p.width)//2;y=bottom-p.height-int((bottom-top-p.height)*.25)
    a=Image.new('L',(CW,CH),0);a.paste(p.split()[3],(x,y))
    shadow=Image.new('RGBA',(CW,CH),(0,0,0,0));shadow.putalpha(ImageChops.offset(a,9,12).filter(ImageFilter.GaussianBlur(10)).point(lambda v:int(v*.75)))
    im.alpha_composite(shadow)
    glow=Image.new('RGBA',(CW,CH),COL[el]+(0,));glow.putalpha(a.filter(ImageFilter.MaxFilter(7)).filter(ImageFilter.GaussianBlur(9)).point(lambda v:int(v*(.45+cost*.07))))
    im.alpha_composite(glow)
    layer=Image.new('RGBA',(CW,CH),(0,0,0,0));layer.paste(p,(x,y),p);im.alpha_composite(layer)
    im=vignette(im,el);motes(im,el,rnd,20+cost*9);save(im,cid)

def magic(cid,el,cost,src,rnd):
    im=spell(backdrop(BG[el][cost%5],el,rnd,dim=.45,blur=5),el,cost,sum(map(ord,cid))*7)
    im=vignette(im,el);motes(im,el,rnd,30+cost*12);save(im,cid)

def item(cid,el,cost,key,fx,fy,z,rnd):
    im=backdrop(BG[el][(cost+2)%5],el,rnd,dim=.38,blur=7)
    im.alpha_composite(radial(CW//2,int(CH*.40),150,COL[el],150+cost*12))
    p=por(key);side=int(max(p.size)*z);x0=int(p.width*fx-side/2);y0=int(p.height*fy-side/2)
    c=p.crop((x0,y0,x0+side,y0+side)).resize((400,400),Image.LANCZOS).filter(ImageFilter.UnsharpMask(2,110,2))
    m=Image.new('L',(400,400),0);ImageDraw.Draw(m).ellipse([22,22,378,378],fill=255);m=m.filter(ImageFilter.GaussianBlur(20))
    c.putalpha(ImageChops.multiply(c.split()[3],m));l=Image.new('RGBA',(CW,CH),(0,0,0,0));l.paste(c,(-20,2),c);im.alpha_composite(l)
    im=vignette(im,el);motes(im,el,rnd,25+cost*8);save(im,cid)

for el in U:
    for i,row in enumerate(U[el]):
        for k,(name,key) in enumerate(row): unit(f'{el}_u{i+1}_{k}',el,i+1,key,random.Random(f'{el}{i}{k}'))
    for i,(n,src) in enumerate(M[el]): magic(f'{el}_m{i+1}',el,i+1,src,random.Random(f'm{el}{i}'))
    for i,(n,key,fx,fy,z) in enumerate(I[el]): item(f'{el}_i{i+1}',el,i+1,key,fx,fy,z,random.Random(f'i{el}{i}'))
    save(vignette(backdrop(LAND[el][1],el,random.Random(el),dim=.85,blur=0,tint=.28),el),el+'_land')

# 출처 문서
import shutil
names=re.findall(r'^\s*name\s*=\s*_?\s*"([^"]+)"',open('/home/claude/assets/art_about.txt').read(),re.M)
out=['# 그림 출처','','카드의 인물·괴물·풍경 그림은 [The Battle for Wesnoth](https://github.com/wesnoth/wesnoth)의 일러스트를 잘라내고 배경·색·효과를 합성해 만든 것입니다. 마법 효과는 직접 그렸습니다.',
'원작은 GPL v2+ / CC BY-SA 4.0 라이선스이며, 합성한 그림도 같은 조건으로 공개합니다.','',
'- [GPL v2](COPYING) · [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/)','','## 원작 아트 기여자 (Wesnoth Artwork and Graphics)','',', '.join(names),'','## 배경음악 (GPL v2+)','','- bgm/title.mp3: main_menu — Aleksi Aubry-Carlson','- bgm/battle.mp3: battle-epic — Doug Kaufman','','## 사용한 원본 파일','']
out+=[f'- {f}' for f in sorted(used)]
open(OUT+'/CREDITS.md','w').write('\n'.join(out)+'\n');shutil.copy(W+'COPYING',OUT+'/COPYING')
print('sources',len(used))

# cards.js 의 이름을 그림에 맞게 갱신
s=open(R+'/cards.js').read()
def block(a,b,new):
    global s;i=s.index(a);j=s.index(b);s=s[:i]+new+s[j:]
q=lambda x:"'"+x+"'"
block('const U={','// 마법·아이템','const U={ // 이름만. 그림은 img/<카드 id>.webp\n'+',\n'.join(f"{el}:["+',\n'.join('['+','.join(q(n) for n,_ in row)+']' for row in U[el])+']' for el in U)+'\n};\n')
def patch(tag,names):
    global s;i=s.index(tag);j=s.index('\n};',i);seg=s[i:j]
    for el in names:
        a=seg.index(el+':[');b=seg.find(']\n',a) if el=='nature' else seg.index(':[',a+len(el)+2)
        part=seg[a:b] if el!='nature' else seg[a:]
        it=iter(names[el])
        if tag=='const M={': new=re.sub(r"\['[^']+','[a-z\-]+',(null|'eunit'|'aunit')",lambda m:f"['{next(it)}',{m.group(1)}",part)
        else: new=re.sub(r"\['[^'a-z][^']*','[a-z\-]+',",lambda m:f"['{next(it)}',",part)
        seg=seg.replace(part,new)
    s=s[:i]+seg+s[j:]
patch('const M={',{el:[n for n,_ in M[el]] for el in M})
patch('const I={',{el:[x[0] for x in I[el]] for el in I})
open(R+'/cards.js','w').write(s)
