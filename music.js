'use strict';
// 직접 작곡한 짧은 반복곡: 포근한 화음 + 나무 실로폰 멜로디 + 부드러운 북
const Music=(()=>{
  const BEAT=60/76;
  const CHORDS=[[48,55,64],[45,52,60],[41,48,57],[43,50,59],[48,55,64],[52,55,59],[41,48,57],[43,50,59]];
  const MELODY=[ // 마디마다 8분음표 8칸 (0 = 쉼표)
    [76,0,79,0,81,79,76,0],[72,0,76,0,74,0,72,0],[69,0,72,74,76,0,72,0],[74,0,0,0,71,74,79,0],
    [76,0,79,81,84,0,81,79],[79,0,76,0,74,0,76,0],[77,0,76,74,72,0,69,0],[74,0,71,0,72,0,0,0]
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
  function play(s,t){
    const bar=Math.floor(s/8)%CHORDS.length,i=s%8;
    if(i===0){
      for(const n of CHORDS[bar])tone('triangle',hz(n),t,.5,BEAT*4.3,.07);
      tone('sine',hz(CHORDS[bar][0]-12),t,.05,BEAT*2,.16);
    }
    const n=MELODY[bar][i];
    if(n){tone('sine',hz(n),t,.01,1.1,.13);tone('sine',hz(n)*4,t,.005,.12,.018)}
    if(i===0||i===3||i===4){ // 북
      const o=ac.createOscillator(),v=ac.createGain();
      o.frequency.setValueAtTime(130,t);o.frequency.exponentialRampToValueAtTime(55,t+.18);
      v.gain.setValueAtTime(i===0?.2:.11,t);v.gain.exponentialRampToValueAtTime(.0001,t+.25);
      o.connect(v).connect(master);o.start(t);o.stop(t+.3);
    }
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
