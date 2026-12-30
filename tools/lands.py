exec(open('build.py').read().split("for el in U:")[0])
MORE={'fire':['landscape-mountains-05','burning-wp'],'water':['landscape-coast','river-wp'],'light':['landscape-bridge_sun','landscape-mountains-04'],'nature':['landscape-hills-02','swamp-02']}
for el,(a,b) in MORE.items():
    for n,k in ((2,a),(3,b)): save(vignette(backdrop(k,el,random.Random(k),dim=.88,blur=0,tint=.25),el),f'{el}_land{n}')
