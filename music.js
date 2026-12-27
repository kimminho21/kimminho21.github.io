'use strict';
// 직접 작곡한 지역별 음악 (파일 없이 브라우저가 연주해요)
const Music=(()=>{
  let ac=null,master=null,wet=null,noise=null,bus=null,timer=null,next=0,step=0,on=true,analyser=null,name='village';
  try{on=localStorage.getItem('stoneage-music')!=='off'}catch(e){}
  const hz=n=>440*Math.pow(2,(n-69)/12);
  function env(t,attack,hold,release,vol,echo=.5){ // 음량 곡선 + 울림
    const v=ac.createGain(),send=ac.createGain();
    v.gain.setValueAtTime(0.0001,t);
    v.gain.exponentialRampToValueAtTime(vol,t+attack);
    v.gain.setValueAtTime(vol,t+attack+hold);
    v.gain.exponentialRampToValueAtTime(0.0001,t+attack+hold+release);
    v.connect(bus.dry);send.gain.value=echo;v.connect(send).connect(bus.echo);
    return v;
  }
  function osc(type,freq,t,dur,to,detune=0){
    const o=ac.createOscillator();o.type=type;o.frequency.value=freq;o.detune.value=detune;
    o.connect(to);o.start(t);o.stop(t+dur+.1);return o;
  }
  function filter(type,freq,to,q=1){const f=ac.createBiquadFilter();f.type=type;f.frequency.value=freq;f.Q.value=q;f.connect(to);return f}
  function vibrato(o,freq,t,dur,rate,amount){
    const lfo=ac.createOscillator(),depth=ac.createGain();lfo.frequency.value=rate;depth.gain.value=freq*amount;
    lfo.connect(depth).connect(o.frequency);lfo.start(t);lfo.stop(t+dur);
  }
  function drone(n,t,dur,vol=.16){
    const f=filter('lowpass',180,env(t,1.2,Math.max(0,dur-1.6),1.4,vol,.3));
    f.frequency.linearRampToValueAtTime(520,t+dur*.6);f.frequency.linearRampToValueAtTime(200,t+dur);
    for(const d of [-9,7])osc('sawtooth',hz(n),t,dur+1,f,d);
    osc('sine',hz(n-12),t,dur+1,env(t,.8,Math.max(0,dur-1.2),1.2,vol*1.2,.1));
  }
  function voice(n,t,dur){ // 모음 소리를 흉내 낸 목소리
    const out=env(t,.18,Math.max(0,dur-.3),.6,.16,1),mix=ac.createGain();
    for(const [freq,q,gain] of [[750,6,1],[1150,8,.6],[2700,10,.2]]){const a=ac.createGain();a.gain.value=gain;a.connect(out);mix.connect(filter('bandpass',freq,a,q))}
    const o=osc('sawtooth',hz(n)*.94,t,dur+.6,mix);
    o.frequency.exponentialRampToValueAtTime(hz(n),t+.16);
    vibrato(o,hz(n),t+.25,dur+.45,5.2,.012);
  }
  function flute(n,t,dur){ // 숨소리 섞인 피리
    const o=osc('sine',hz(n),t,dur+.5,env(t,.12,Math.max(0,dur-.2),.45,.17,1));vibrato(o,hz(n),t+.2,dur+.3,4.5,.009);
    osc('triangle',hz(n+12),t,dur+.4,env(t,.2,Math.max(0,dur-.3),.3,.02,1));
  }
  function howl(t){ // 멀리서 들리는 늑대 울음
    const o=osc('triangle',330,t,2.8,filter('lowpass',1200,env(t,.5,1,1.2,.09,1.4)));
    o.frequency.exponentialRampToValueAtTime(620,t+.8);o.frequency.setValueAtTime(620,t+1.6);o.frequency.exponentialRampToValueAtTime(390,t+2.7);vibrato(o,520,t+.8,1.8,6,.015);
  }
  function mallet(n,t){ // 나무 실로폰
    osc('sine',hz(n),t,.45,env(t,.004,0,.4,.2,.35));osc('sine',hz(n)*3.9,t,.12,env(t,.003,0,.09,.05,.2));
  }
  function bird(t){
    for(let i=0;i<3;i++){const at=t+i*.14,o=osc('sine',2100+i*120,at,.12,env(at,.01,0,.1,.035,.8));o.frequency.exponentialRampToValueAtTime(3100+i*90,at+.09)}
  }
  function bell(n,t){ // 얼음 종
    for(const [k,vol,len] of [[1,.11,2.4],[2.76,.04,1.2],[5.4,.015,.6]])osc('sine',hz(n)*k,t,len,env(t,.006,0,len,vol,1.1));
  }
  function wind(t,dur){
    const src=ac.createBufferSource();src.buffer=noise;src.loop=true;
    const f=filter('bandpass',350,env(t,dur*.45,0,dur*.55,.11,.5),2);
    f.frequency.linearRampToValueAtTime(950,t+dur*.5);f.frequency.linearRampToValueAtTime(400,t+dur);
    src.connect(f);src.start(t);src.stop(t+dur+.1);
  }
  function brass(n,t,dur,vol=.17){
    const f=filter('lowpass',150,env(t,dur*.7,0,dur*.35,vol,.6),3);
    f.frequency.exponentialRampToValueAtTime(1500,t+dur*.75);
    for(const [k,d] of [[0,-12],[0,11],[7,0]])osc('sawtooth',hz(n+k),t,dur+.2,f,d);
  }
  function stab(n,t,len,vol=.14){ // 짧게 몰아치는 저음
    const f=filter('lowpass',900,env(t,.008,len*.4,len*.6,vol,.25),4);f.frequency.exponentialRampToValueAtTime(220,t+len);
    osc('sawtooth',hz(n),t,len+.05,f,-8);osc('square',hz(n-12),t,len+.05,f,6);
  }
  function hit(t,vol){ // 거대한 북
    const o=osc('sine',110,t,1.3,env(t,.005,0,1.3,vol,.8));o.frequency.exponentialRampToValueAtTime(34,t+.4);
    rustle(t,260,.25,vol*.7);
  }
  function tom(t,freq,vol){const o=osc('sine',freq,t,.3,env(t,.004,0,.26,vol,.35));o.frequency.exponentialRampToValueAtTime(freq*.6,t+.2)}
  function rustle(t,freq,len,vol){
    const src=ac.createBufferSource();src.buffer=noise;
    src.connect(filter('lowpass',freq,env(t,.004,0,len,vol,.4)));src.start(t);src.stop(t+len+.05);
  }
  function choir(n,t,dur,vol=.085){ // 낮게 웅얼거리는 합창
    const out=env(t,dur*.4,dur*.2,dur*.55,vol,1.3),mix=ac.createGain();
    for(const [freq,q,gain] of [[420,4,1],[800,6,.55],[2400,9,.08]]){const a=ac.createGain();a.gain.value=gain;a.connect(out);mix.connect(filter('bandpass',freq,a,q))}
    for(const d of [-13,0,11]){const o=osc('sawtooth',hz(n),t,dur*1.15,mix,d);vibrato(o,hz(n),t+.4,dur,4.3,.006)}
  }
  function organ(n,t,dur,vol=.05){ // 파이프 오르간
    const v=env(t,.9,Math.max(0,dur-1.4),1.8,vol,.9);
    for(const [k,a] of [[1,1],[2,.5],[3,.25],[4,.18],[6,.08]]){const x=ac.createGain();x.gain.value=a;x.connect(v);osc('sine',hz(n)*k,t,dur+1.4,x,k*1.5)}
  }
  function toll(n,t){ // 깊은 곳에서 울리는 종
    for(const [k,vol,len] of [[.5,.12,5],[1,.13,4.5],[1.19,.07,3.5],[1.5,.035,3],[2.74,.03,1.6]])osc('sine',hz(n)*k,t,len,env(t,.008,0,len,vol,1.2));
  }
  function drip(t,f){ // 동굴 물방울
    const o=osc('sine',f,t,.14,env(t,.004,0,.11,.06,2));o.frequency.exponentialRampToValueAtTime(f*1.9,t+.08);
  }
  function pluck(n,t,len,vol=.13,type='triangle',bright=3200){ // 뜯는 현악기
    const f=filter('lowpass',bright,env(t,.004,0,len,vol,.6));f.frequency.exponentialRampToValueAtTime(500,t+len);
    osc(type,hz(n),t,len,f);osc('sine',hz(n+12)*1.003,t,len*.6,f);
  }
  function bowed(n,t,dur,vol=.07){ // 켜는 현악기
    const o=osc('sawtooth',hz(n)*.985,t,dur+.3,filter('lowpass',1900,env(t,.14,Math.max(0,dur-.25),.35,vol,.8)));
    o.frequency.exponentialRampToValueAtTime(hz(n),t+.12);vibrato(o,hz(n),t+.18,dur,5.6,.014);
  }
  function reed(n,t,dur,vol=.05){const f=filter('bandpass',1300,env(t,.05,Math.max(0,dur-.12),.16,vol*2.4,.6),1.4);osc('square',hz(n),t,dur+.2,f);osc('sawtooth',hz(n),t,dur+.2,f,9)}
  // 나라별 곡. s: 음계, m: 8마디 선율(음계의 몇 번째 음인지, -1은 쉼, 한 마디에 8칸), d: 북, b: 낮은 반주 리듬
  const WORLD={
    korea:{bpm:64,root:57,s:[0,2,5,7,9],lead:'pluck',drone:.07,d:'B.....t.s..t..t.',m:['0.2.3...','4.3.2...','3.4.5.4.','3...2...','5.6.5.4.','3.2.3...','4.3.2.0.','0.......']},
    japan:{bpm:72,root:57,s:[0,1,5,7,8],lead:'pluck',pad:'flute',drone:.05,d:'B.......s.......',m:['4.3.2...','1.2.3...','5.4.3.2.','1...0...','2.3.4.5.','6.5.4...','3.2.1.2.','0.......']},
    china:{bpm:84,root:60,s:[0,2,4,7,9],lead:'bowed',drone:.05,d:'B...s...t...s.t.',m:['2345....','4.3.2...','5.4.56..','4...2...','6.7.6.5.','4.5.3...','2.3.4.2.','0.......']},
    india:{bpm:92,root:50,s:[0,1,4,5,7,8,11],lead:'pluck',sitar:true,drone:.12,d:'B..t..tsB.t.s.tt',m:['0.1.2.3.','4...32..','4.5.6.7.','6.54....','7.6.5.4.','3.4.2...','1.2.1.0.','0.......']},
    egypt:{bpm:80,root:52,s:[0,1,4,5,7,8,10],lead:'reed',drone:.09,d:'B..t..s.B.s...s.',m:['4.3.2123','2...1.0.','4.5.4.3.','2.3.4...','6.5.4565','4...3.2.','3.2.1.2.','0.......']},
    greece:{bpm:100,root:55,s:[0,2,3,5,7,9,10],lead:'pluck',run:true,drone:.05,d:'B.s.t.s.B.s.t.ss',m:['0.2.4.2.','5.4.3...','4.5.6.4.','3.2.1...','7.6.5.4.','5.4.3.2.','3.1.2.4.','0.......']},
    norway:{bpm:58,root:45,s:[0,2,3,5,7,8,10],lead:'voice',brass:true,drone:.14,d:'B...B.......t.tt',m:['4...3...','2...0...','4...5...','4.......','7...6...','5...4...','3...2...','0.......']},
    mexico:{bpm:112,root:57,s:[0,2,4,5,7,9,11],lead:'mallet',d:'B.tts.t.B.t.s.tt',drone:.04,m:['0.2.4.2.','4.3.2...','1.3.5.3.','5.4.3...','4.4.5.6.','7.6.5.4.','3.2.1.2.','0.......']},
    russia:{bpm:76,root:52,s:[0,2,3,5,7,8,11],lead:'bowed',tremolo:true,brass:true,drone:.08,d:'B.......s...s...',m:['4.4.3.2.','3...0...','5.5.4.3.','4...2...','7.6.5.4.','5.4.3.2.','3.2.1.6.','0.......']},
    usa:{bpm:88,root:55,s:[0,2,4,7,9],lead:'reed',drone:.05,d:'B.s.t.s.B.s.t.s.',m:['0.1.2...','3.2.1.0.','2.3.4...','5.4.3...','4.5.6.5.','4.3.2...','1.2.3.1.','0.......']}
  };
  function worldSong(w){
    const note=(k,oct=12)=>w.root+oct+w.s[k%w.s.length]+12*Math.floor(k/w.s.length);
    const chords=[0,0,3,0,4,3,1,0];
    return {bpm:w.bpm,play(bar,i,t,beat){
      const low=w.root-12+w.s[chords[bar]%w.s.length];
      if(i===0){if(w.drone)drone(low,t,beat*4,w.drone);if(w.brass&&bar%2===0)brass(low+12,t,beat*4,.11);if(w.pad&&bar%2===0)flute(note(chords[bar],0),t,beat*3.5)}
      if(i%2===0){ // 선율
        const line=w.m[bar],c=line[i/2];
        if(c>='0'&&c<='9'){
          let len=1;while(i/2+len<8&&line[i/2+len]==='.')len++;
          const n=note(+c),d=len*beat/2;
          if(w.lead==='pluck')pluck(n,t,Math.max(.5,d*1.3),.15,w.sitar?'sawtooth':'triangle',w.sitar?4800:3000);
          else if(w.lead==='bowed'){bowed(n,t,d);if(w.tremolo)for(let k=1;k<len*2;k++)pluck(n+12,t+k*beat/4,.14,.035)}
          else if(w.lead==='voice'){voice(n-12,t,d);bell(n+12,t)}
          else if(w.lead==='mallet'){mallet(n,t);mallet(n+12,t+beat/4)}
          else reed(n,t,d);
        }
      }
      if(i%4===2)pluck(note(chords[bar]+(w.run?i%8/2:2),0),t,.3,.05); // 반주
      const h=w.d[i];
      if(h==='B')hit(t,.55);else if(h==='t')tom(t,w.bpm>90?220:140,.28);else if(h==='s')rustle(t,3800,.07,.08);
    }};
  }
  // 곡: bpm과, 16분음표(i)마다 무엇을 연주할지 (bar는 8마디 반복)
  const VOICE=[[],[[0,69,3],[3,70,1]],[[0,74,2.5],[2.5,70,.5],[3,69,1]],[[0,66,1],[1,67,.5],[1.5,66,.5],[2,62,2]],
    [],[[0,74,1.5],[1.5,75,.5],[2,74,2]],[[0,79,2],[2,75,1],[3,74,1]],[[0,70,.5],[.5,69,.5],[1,66,1],[2,62,2]]];
  const FLUTE=[[[0,69,3]],[],[[0,72,1],[1,71,1],[2,64,2]],[],[[0,76,2],[2,74,2]],[[0,72,3]],[[0,71,1],[1,69,3]],[]];
  const MALLET=[62,0,0,65,0,0,69,0,67,0,65,0,62,0,60,0];
  const BELL=[[0,81],[6,88],[10,84]];
  const SONGS={
    village:{bpm:66,play(bar,i,t,beat){
      const root=[38,38,39,38,38,43,39,38][bar];
      if(i===0){drone(root,t,beat*4);for(const [at,n,len] of VOICE[bar])voice(n,t+at*beat,len*beat);if(bar===3||bar===7)brass(root+12,t,beat*4);hit(t,.75)}
      if(i===7||i===10)hit(t,.3);
      if(bar>=4&&(i===12||i===14))hit(t,.35);
      if([0,3,6,8,11,14].includes(i))rustle(t,900,.12,.14);else if(bar>=2)rustle(t,3500,.05,.035);
    }},
    forest:{bpm:54,play(bar,i,t,beat){
      if(i===0){drone([33,33,32,33][bar%4],t,beat*4,.12);for(const [at,n,len] of FLUTE[bar])flute(n,t+at*beat,len*beat);if(bar%4===1)howl(t+beat)}
      if(i===0||i===3)hit(t,i?.2:.34); // 심장 박동
      if(i===10&&bar%2)rustle(t,5000,.3,.04);
    }},
    jungle:{bpm:96,play(bar,i,t,beat){
      if(i===0){drone(38,t,beat*4,.07);if(bar%2===0)hit(t,.5);if(bar%3===1)bird(t+beat*2.5)}
      const n=MALLET[(i+(bar%4>=2?4:0))%16];if(n&&bar!==0)mallet(n+(bar===7?5:0),t);
      if([0,3,4,7,10,12,14].includes(i))tom(t,i%4===0?130:i%2?260:190,.3);
      if(i%2===0)rustle(t,6000,.04,.05);
    }},
    snow:{bpm:50,play(bar,i,t,beat){
      if(i===0){
        drone([45,41,43,40][bar%4],t,beat*4,.07);wind(t,beat*4);
        const chord=[[64,69,72],[60,65,69],[62,67,71],[59,64,67]][bar%4];for(const n of chord)flute(n,t+.02,beat*3.4);
      }
      for(const [at,n] of BELL)if(i===at&&(bar+at)%3!==1)bell(n+[0,-4,-2,-5][bar%4],t);
    }},
    volcano:{bpm:104,play(bar,i,t,beat){
      const root=[36,36,37,36,36,39,37,35][bar];
      if(i===0){drone(root,t,beat*4,.11);hit(t,.8);if(bar%2)brass(root+12,t,beat*4,.19)}
      if([0,3,6,8,11,14].includes(i))stab(root+(i===14?1:0),t,beat*.45);
      if(i===8)hit(t,.6);
      if([4,12,13].includes(i))tom(t,90,.55);
      rustle(t,2500,.04,i%4===2?.09:.035);
    }},
    cave:{bpm:46,play(bar,i,t,beat){ // 음침하고 장엄한 동굴
      const root=[38,38,34,33,38,39,34,33][bar],
        chord=[[50,57,62,65],[50,57,62,65],[46,53,58,62],[45,52,57,61],[50,57,62,65],[51,58,63,67],[46,53,58,62],[45,52,55,61]][bar];
      if(i===0){
        drone(root-12,t,beat*4,.15);for(const n of chord)choir(n,t,beat*4);
        organ(root,t,beat*4);organ(root+7,t,beat*4,.03);hit(t,.85);
        if(bar%4===0){toll(50,t);wind(t,beat*8)}
        if(bar>=4)brass(root+12,t,beat*4,.14);
      }
      if(bar>=4){const tune={4:[[0,74,2],[2,77,2]],5:[[0,79,3],[3,75,1]],6:[[0,77,2],[2,74,2]],7:[[0,73,4]]}[bar];
        for(const [at,n,len] of tune)if(i===at*4){organ(n,t,len*beat,.045);voice(n-12,t,len*beat)}
        if(i===8||i===11)hit(t,.3);
      }
      if(bar%4===3&&i>=8)tom(t,72,.12+(i-8)*.055); // 점점 커지는 북
      if((bar*16+i)%23===5)drip(t,900+(bar*131+i*57)%700);
    }},
    boss:{bpm:132,play(bar,i,t,beat){
      const root=[38,38,39,38,38,41,42,39][bar];
      if(i===0){drone(root,t,beat*4,.09);brass(root+(bar>=4?24:12),t,beat*4,.15);if(bar%4===3)voice(74,t,beat*3.5);if(bar%4===1)voice(75,t,beat*3.5)}
      if(i%2===0)stab(root+[0,0,12,0,0,13,0,7][i/2],t,beat*.4,.15);
      if(i%4===0)hit(t,.65);
      if(i===6||i===14||(bar===7&&i>8))tom(t,110,.55);
      rustle(t,4000,.035,i%2?.03:.07);
    }}
  };
  for(const [key,w] of Object.entries(WORLD))SONGS[key]=worldSong(w);
  SONGS.space=SONGS.cosmos=SONGS.cave;
  SONGS.hidden=SONGS.boss; // 파일을 못 받았을 때 쓰는 곡
  for(const k of ['moon','mars','venus','io','saturn'])SONGS[k]=SONGS.space; // 행성·동굴 테마는 파일이 기본이고, 못 받았을 때만 이 합성음을 써요
  for(const k of ['neptune','comet','nebula','genesis'])SONGS[k]=SONGS.cosmos;
  for(let i=0;i<8;i++)SONGS['cave'+i]=SONGS.cave;
  // 실제 악기 샘플로 만든 모든 지역 곡과 보스 곡 (길이는 초). 파일 앞뒤 .25초는 이어 붙이는 여유분
  const TRACKS={village:126.316,forest:117.073,jungle:109.091,snow:133.333,volcano:104.348,korea:114.286,japan:120.0,china:111.628,india:106.667,egypt:114.286,boss:85.714,hidden:80.0,greece:123.077,norway:120.0,mexico:104.348,russia:126.316,usa:117.073,cave:137.143,space:128.0,cosmos:142.222,moon:116.364,mars:61.935,venus:83.478,io:53.333,saturn:80.0,neptune:96.0,comet:51.2,nebula:76.8,genesis:106.667,cave0:80.0,cave1:68.571,cave2:91.429,cave3:76.8,cave4:106.667,cave5:87.273,cave6:116.364,cave7:98.462,edm_town:67.765,edm_field:66.207,edm_east:66.977,edm_west:66.207,edm_space:66.977,edm_cave:66.977,edm_deep:66.207,edm_boss:64.719},loaded={};
  let playing=null;
  let edm=true;try{edm=localStorage.getItem('stoneage-bgm')!=='classic'}catch(e){}
  const EDM={edm_town:'village',edm_field:'forest jungle snow volcano',edm_east:'korea japan china india',edm_west:'egypt greece norway mexico russia usa',
    edm_space:'space cosmos moon mars venus io saturn neptune comet nebula genesis',edm_cave:'cave cave0 cave1 cave2 cave3',edm_deep:'cave4 cave5 cave6 cave7',edm_boss:'boss hidden'};
  const fileOf=n=>edm&&Object.keys(EDM).find(k=>EDM[k].split(' ').includes(n))||n;
  const track=key=>loaded[key]||(loaded[key]=fetch(`bgm/${key}.mp3?v=${key.startsWith('edm')?11:key==='space'||key==='cosmos'?7:TRACKS[key]&&!/^(village|forest|jungle|snow|volcano|korea|japan|china|india|egypt|boss|hidden|greece|norway|mexico|russia|usa|cave)$/.test(key)?8:6}`).then(r=>{if(!r.ok)throw 0;return r.arrayBuffer()}).then(d=>new Promise((ok,no)=>ac.decodeAudioData(d,ok,no))).catch(()=>{loaded[key]=null;return null}));
  let file=false; // 지금 곡을 파일로 틀고 있는지
  function playFile(){
    const key=fileOf(name),to=bus;file=!!TRACKS[key];
    if(!file)return;
    for(const k in loaded)if(k!==key&&k!=='hidden'&&k!=='boss'&&k!=='edm_boss')delete loaded[k]; // 메모리 아끼기
    track(key).then(b=>{
      if(fileOf(name)!==key||bus!==to)return;
      if(!b){file=false;step=0;next=ac.currentTime+.1;return} // 못 받으면 예전 합성음으로
      const s=ac.createBufferSource(),v=ac.createGain();s.buffer=b;s.loop=true;s.loopStart=.25;s.loopEnd=.25+TRACKS[key];v.gain.value=key.startsWith('edm')?(key==='edm_boss'?.85:.72):key==='hidden'||key==='boss'?1.15:.95;
      s.connect(v).connect(to.dry);s.start(0,.25);playing=s;
    });
  }
  function makeBus(){
    const dry=ac.createGain(),echo=ac.createGain();dry.connect(master);echo.connect(wet);
    for(const x of [dry,echo]){x.gain.setValueAtTime(0,ac.currentTime);x.gain.linearRampToValueAtTime(1,ac.currentTime+1)}
    return {dry,echo};
  }
  function setup(AC){
    ac=new AC();
    noise=ac.createBuffer(1,ac.sampleRate*2,ac.sampleRate);
    const d=noise.getChannelData(0);for(let k=0;k<d.length;k++)d[k]=Math.random()*2-1;
    const press=ac.createDynamicsCompressor();press.threshold.value=-14;press.ratio.value=6;
    analyser=ac.createAnalyser();press.connect(analyser).connect(ac.destination);
    master=ac.createGain();master.gain.value=.6;master.connect(press);
    const hall=ac.createConvolver(),len=ac.sampleRate*3,ir=ac.createBuffer(2,len,ac.sampleRate);
    for(let c=0;c<2;c++){const a=ir.getChannelData(c);for(let k=0;k<len;k++)a[k]=(Math.random()*2-1)*Math.pow(1-k/len,3)}
    hall.buffer=ir;wet=ac.createGain();const back=ac.createGain();back.gain.value=.3;wet.connect(hall).connect(back).connect(press);
    bus=makeBus();
  }
  function schedule(){
    if(file)return;
    if(next<ac.currentTime)next=ac.currentTime+.05;
    const song=SONGS[name],beat=60/song.bpm;
    while(next<ac.currentTime+.4){song.play(Math.floor(step/16)%8,step%16,next,beat);step++;next+=beat/4}
  }
  function theme(to){ // 지역이 바뀌면 서서히 다음 곡으로
    if(to===name||!SONGS[to])return;
    if(playing&&edm&&fileOf(to)===fileOf(name)){name=to;return} // 같은 EDM 곡이면 끊지 않고 이어 가요
    name=to;step=0;
    swap(to==='hidden'?.25:1.2);
  }
  function swap(cut){
    if(!ac)return;
    const old=bus,now=ac.currentTime,last=playing;playing=null;if(last)last.stop(now+cut+.1);
    for(const x of [old.dry,old.echo]){x.gain.cancelScheduledValues(now);x.gain.setValueAtTime(x.gain.value,now);x.gain.linearRampToValueAtTime(0,now+cut)}
    setTimeout(()=>{old.dry.disconnect();old.echo.disconnect()},8000);
    bus=makeBus();next=now+.1;playFile();
  }
  function start(){
    if(!on||timer||document.hidden)return;
    const AC=window.AudioContext||window.webkitAudioContext;
    if(!AC)return;
    if(!ac){setup(AC);playFile();setTimeout(()=>{for(const k of edm?['edm_boss']:['boss','hidden'])fetch(`bgm/${k}.mp3?v=${edm?11:6}`).catch(()=>{})},6000)} // 보스 곡은 미리 받아 둬서 싸움이 시작되면 바로 나와요
    ac.resume();next=ac.currentTime+.1;schedule();timer=setInterval(schedule,100);
  }
  function stop(){clearInterval(timer);timer=null;if(ac)ac.suspend()}
  function toggle(){
    on=!on;
    try{localStorage.setItem('stoneage-music',on?'on':'off')}catch(e){}
    on?start():stop();
    return on;
  }
  function wake(){if(!on)return;if(!timer)start();else if(ac.state!=='running')ac.resume()}
  function setEdm(v){edm=v;try{localStorage.setItem('stoneage-bgm',v?'edm':'classic')}catch(e){}step=0;swap(.4)}
  return {start,stop,wake,toggle,theme,setEdm,get edm(){return edm},get on(){return on},get song(){return name},
    level(){if(!analyser)return 0;const a=new Float32Array(analyser.fftSize);analyser.getFloatTimeDomainData(a);return Math.max(...a.map(Math.abs))}};
})();
