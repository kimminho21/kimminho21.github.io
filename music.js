'use strict';
// 직접 작곡한 장엄한 곡: 깊은 지속음 + 거대한 북 + 신비로운 목소리 + 낮은 금관 (사막 서사시 분위기)
const Music=(()=>{
  const BEAT=60/66;
  const ROOT=[38,38,39,38, 38,43,39,38]; // 레 중심, 반음 위를 섞어 긴장감
  const VOICE=[ // [박, 음, 길이(박)]
    [],[[0,69,3],[3,70,1]],[[0,74,2.5],[2.5,70,.5],[3,69,1]],[[0,66,1],[1,67,.5],[1.5,66,.5],[2,62,2]],
    [],[[0,74,1.5],[1.5,75,.5],[2,74,2]],[[0,79,2],[2,75,1],[3,74,1]],[[0,70,.5],[.5,69,.5],[1,66,1],[2,62,2]]
  ];
  let ac=null,master=null,wet=null,noise=null,timer=null,next=0,step=0,on=true,analyser=null;
  try{on=localStorage.getItem('stoneage-music')!=='off'}catch(e){}
  const hz=n=>440*Math.pow(2,(n-69)/12);
  function env(t,attack,hold,release,vol,echo=.5){ // 음량 곡선 + 울림
    const v=ac.createGain(),send=ac.createGain();
    v.gain.setValueAtTime(0.0001,t);
    v.gain.exponentialRampToValueAtTime(vol,t+attack);
    v.gain.setValueAtTime(vol,t+attack+hold);
    v.gain.exponentialRampToValueAtTime(0.0001,t+attack+hold+release);
    v.connect(master);send.gain.value=echo;v.connect(send).connect(wet);
    return v;
  }
  function osc(type,freq,t,dur,to,detune=0){
    const o=ac.createOscillator();o.type=type;o.frequency.value=freq;o.detune.value=detune;
    o.connect(to);o.start(t);o.stop(t+dur+.1);return o;
  }
  function filter(type,freq,to,q=1){const f=ac.createBiquadFilter();f.type=type;f.frequency.value=freq;f.Q.value=q;f.connect(to);return f}
  function drone(n,t,dur){
    const f=filter('lowpass',180,env(t,1.2,dur-1.6,1.4,.16,.3));
    f.frequency.linearRampToValueAtTime(520,t+dur*.6);f.frequency.linearRampToValueAtTime(200,t+dur);
    for(const d of [-9,7])osc('sawtooth',hz(n),t,dur+1,f,d);
    osc('sine',hz(n-12),t,dur+1,env(t,.8,dur-1.2,1.2,.2,.1));
  }
  function voice(n,t,dur){ // 모음 소리를 흉내 낸 목소리
    const out=env(t,.18,Math.max(0,dur-.3),.6,.16,1),mix=ac.createGain();
    for(const [freq,q,gain] of [[750,6,1],[1150,8,.6],[2700,10,.2]]){const a=ac.createGain();a.gain.value=gain;a.connect(out);mix.connect(filter('bandpass',freq,a,q))}
    const o=osc('sawtooth',hz(n)*.94,t,dur+.6,mix);
    o.frequency.exponentialRampToValueAtTime(hz(n),t+.16); // 아래에서 끌어올리기
    const lfo=ac.createOscillator(),depth=ac.createGain();lfo.frequency.value=5.2;depth.gain.value=hz(n)*.012;
    lfo.connect(depth).connect(o.frequency);lfo.start(t+.25);lfo.stop(t+dur+.7);
  }
  function brass(n,t,dur){
    const f=filter('lowpass',150,env(t,dur*.7,0,dur*.35,.17,.6),3);
    f.frequency.exponentialRampToValueAtTime(1500,t+dur*.75);
    for(const [k,d] of [[0,-12],[0,11],[7,0]])osc('sawtooth',hz(n+k),t,dur+.2,f,d);
  }
  function hit(t,vol){ // 거대한 북
    const o=osc('sine',110,t,1.3,env(t,.005,0,1.3,vol,.8));o.frequency.exponentialRampToValueAtTime(34,t+.4);
    rustle(t,260,.25,vol*.7);
  }
  function rustle(t,freq,len,vol){
    const src=ac.createBufferSource();src.buffer=noise;
    src.connect(filter('lowpass',freq,env(t,.004,0,len,vol,.4)));src.start(t);src.stop(t+len+.05);
  }
  function play(s,t){ // 1칸 = 16분음표, 16칸 = 1마디
    const bar=Math.floor(s/16)%8,i=s%16,unit=BEAT/4;
    if(i===0){
      drone(ROOT[bar]-0,t,BEAT*4);
      for(const [at,n,len] of VOICE[bar])voice(n,t+at*BEAT,len*BEAT);
    }
    if((bar===3||bar===7)&&i===0)brass(ROOT[bar]+12,t,BEAT*4);
    if(i===0)hit(t,.75);
    if(i===7||i===10)hit(t,.3);
    if(bar>=4&&(i===12||i===14))hit(t,.35);
    if([0,3,6,8,11,14].includes(i))rustle(t,900,.12,.14); // 손북
    else if(bar>=2)rustle(t,3500,.05,.035);
    if(bar===7&&i>=12)hit(t+unit/2,.2);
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
  }
  function schedule(){
    if(next<ac.currentTime)next=ac.currentTime+.05;
    while(next<ac.currentTime+.4){play(step++,next);next+=BEAT/4}
  }
  function start(){
    if(!on||timer||document.hidden)return;
    const AC=window.AudioContext||window.webkitAudioContext;
    if(!AC)return;
    if(!ac)setup(AC);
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
  return {start,stop,wake,toggle,get on(){return on},
    level(){if(!analyser)return 0;const a=new Float32Array(analyser.fftSize);analyser.getFloatTimeDomainData(a);return Math.max(...a.map(Math.abs))}};
})();
