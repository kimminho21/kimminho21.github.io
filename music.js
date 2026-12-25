'use strict';
// 직접 작곡한 반복곡: 피리 멜로디 + 통통 튀는 나무 실로폰 + 북과 흔들이
const Music=(()=>{
  const BEAT=60/112;
  const C=[48,52,55],F=[53,57,60],G=[55,59,62],Am=[57,60,64];
  const CHORDS=[C,C,F,G, C,Am,F,G, F,G,C,Am, F,G,C,C];
  const MELODY=[ // 마디마다 8분음표 8칸 (0 = 쉬거나 앞 음 유지)
    [72,0,76,79,81,79,76,0],[72,74,76,0,74,0,72,0],[77,0,81,84,81,0,77,0],[79,0,0,74,76,77,79,0],
    [72,0,76,79,81,79,84,0],[81,0,79,76,81,0,0,0],[77,79,81,0,79,77,76,0],[74,0,76,74,67,0,0,0],
    [81,0,81,84,81,79,77,0],[79,0,79,83,79,77,74,0],[76,79,84,0,79,0,76,0],[81,0,0,79,76,0,72,0],
    [77,0,76,77,81,0,84,0],[83,0,81,79,74,76,77,79],[84,0,79,0,76,79,84,0],[72,0,0,0,67,0,0,0]
  ];
  let ac=null,master=null,timer=null,next=0,step=0,on=true,analyser=null;
  try{on=localStorage.getItem('stoneage-music')!=='off'}catch(e){}
  const hz=n=>440*Math.pow(2,(n-69)/12);
  function tone(type,freq,t,attack,len,vol){
    const o=ac.createOscillator(),v=ac.createGain();
    o.type=type;o.frequency.value=freq;
    v.gain.setValueAtTime(0.0001,t);
    v.gain.exponentialRampToValueAtTime(vol,t+attack);
    v.gain.exponentialRampToValueAtTime(0.0001,t+len);
    o.connect(v).connect(master);o.start(t);o.stop(t+len+.05);
  }
  function drum(t,from,to,len,vol){
    const o=ac.createOscillator(),v=ac.createGain();
    o.frequency.setValueAtTime(from,t);o.frequency.exponentialRampToValueAtTime(to,t+len*.7);
    v.gain.setValueAtTime(vol,t);v.gain.exponentialRampToValueAtTime(.0001,t+len);
    o.connect(v).connect(master);o.start(t);o.stop(t+len+.02);
  }
  let noise=null;
  function shaker(t,vol){
    if(!noise){noise=ac.createBuffer(1,ac.sampleRate*.1,ac.sampleRate);const d=noise.getChannelData(0);for(let k=0;k<d.length;k++)d[k]=Math.random()*2-1}
    const src=ac.createBufferSource(),f=ac.createBiquadFilter(),v=ac.createGain();
    src.buffer=noise;f.type='highpass';f.frequency.value=2200;
    v.gain.setValueAtTime(vol,t);v.gain.exponentialRampToValueAtTime(.0001,t+.07);
    src.connect(f).connect(v).connect(master);src.start(t);src.stop(t+.09);
  }
  function flute(n,t,len){ // 떨림이 있는 피리 소리
    const o=ac.createOscillator(),v=ac.createGain(),lfo=ac.createOscillator(),depth=ac.createGain();
    o.type='triangle';o.frequency.value=hz(n);
    lfo.frequency.value=5.5;depth.gain.value=hz(n)*.007;lfo.connect(depth).connect(o.frequency);
    v.gain.setValueAtTime(.0001,t);v.gain.exponentialRampToValueAtTime(.15,t+.04);
    v.gain.setValueAtTime(.13,t+len*.7);v.gain.exponentialRampToValueAtTime(.0001,t+len);
    o.connect(v).connect(master);o.start(t);lfo.start(t);o.stop(t+len+.02);lfo.stop(t+len+.02);
  }
  function play(s,t){
    const bar=Math.floor(s/8)%CHORDS.length,i=s%8,chord=CHORDS[bar],line=MELODY[bar];
    const n=line[i];
    if(n){let hold=1;while(i+hold<8&&!line[i+hold]&&hold<4)hold++;flute(n,t,hold*BEAT/2*.95)}
    // 실로폰: 화음을 통통 튀게
    const note=chord[[0,2,1,2,0,2,1,2][i]]+12;
    tone('sine',hz(note),t,.005,.22,i%2?.07:.1);tone('sine',hz(note)*4,t,.003,.05,.012);
    if(i===0||i===4)tone('sine',hz(chord[0]-12),t,.02,BEAT*1.4,.2);
    if(i===6)tone('sine',hz(chord[2]-12),t,.02,BEAT*.8,.15);
    if(i===0||i===4)drum(t,140,55,.24,.3);            // 큰북
    if(i===3||i===6||i===7)drum(t,330,210,.11,i===7?.09:.15); // 작은북
    shaker(t,i%2?.05:.025);
  }
  function schedule(){
    while(next<ac.currentTime+.3){play(step++,next);next+=BEAT/2}
  }
  function start(){
    if(!on||timer||document.hidden)return;
    const AC=window.AudioContext||window.webkitAudioContext;
    if(!AC)return;
    if(!ac){
      ac=new AC();master=ac.createGain();master.gain.value=.7;
      const soft=ac.createBiquadFilter();soft.type='lowpass';soft.frequency.value=2800;
      analyser=ac.createAnalyser();
      master.connect(soft).connect(analyser).connect(ac.destination);
    }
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
