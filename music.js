/* 연화 배경음악: 브라우저가 실시간으로 연주하는 잔잔한 8비트 로파이 (음원 파일 없음)
   - 느린 템포(68BPM), 따뜻한 화음 패드 + 부드러운 베이스 + 듬성듬성한 멜로디 + 작은 드럼 + 레코드 잡음
   - 브라우저 정책상 첫 클릭 이후에 소리가 나요. 켜기/끄기 상태는 기억해요. */
const Music=(()=>{
  let ctx=null,master=null,lp=null,on=false,timer=null,step=0,nextT=0,noiseBuf=null,crackle=null;
  const BPM=68,S16=60/BPM/4;
  let pref='on';try{pref=localStorage.getItem('yeonhwa-music')||'on'}catch(e){}
  const mtof=m=>440*Math.pow(2,(m-69)/12);
  // 코드 진행 (Fmaj7 - Em7 - Dm7 - Cmaj7), 각 2마디
  const CH=[[53,57,60,64],[52,55,59,62],[50,53,57,60],[48,52,55,59]];
  const BASS=[41,40,38,36];
  const SCALE=[72,74,76,79,81,84]; // C 펜타토닉 (높은 음)
  let rs=7;const rnd=()=>(rs=(rs*9301+49297)%233280)/233280;
  let melody=[];
  function newPhrase(){melody=[];for(let i=0;i<32;i++){const r=rnd();melody.push(r<.22?SCALE[Math.floor(rnd()*SCALE.length)]:null)}}
  function init(){
    ctx=new (window.AudioContext||window.webkitAudioContext)();
    master=ctx.createGain();master.gain.value=0;
    lp=ctx.createBiquadFilter();lp.type='lowpass';lp.frequency.value=2000;lp.Q.value=.4;
    lp.connect(master);master.connect(ctx.destination);
    noiseBuf=ctx.createBuffer(1,ctx.sampleRate*2,ctx.sampleRate);const d=noiseBuf.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;
    newPhrase();
  }
  function tone(type,freq,t,dur,vol,att=.01,rel=.2,dest=lp){
    const o=ctx.createOscillator(),g=ctx.createGain();o.type=type;o.frequency.value=freq;
    g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(vol,t+att);g.gain.setValueAtTime(vol,t+Math.max(att,dur-rel));g.gain.linearRampToValueAtTime(0,t+dur);
    o.connect(g);g.connect(dest);o.start(t);o.stop(t+dur+.05);
  }
  function noise(t,dur,vol,freq,type='highpass'){
    const s=ctx.createBufferSource(),f=ctx.createBiquadFilter(),g=ctx.createGain();s.buffer=noiseBuf;f.type=type;f.frequency.value=freq;
    g.gain.setValueAtTime(vol,t);g.gain.exponentialRampToValueAtTime(.0001,t+dur);s.connect(f);f.connect(g);g.connect(lp);s.start(t,Math.random()*1.5);s.stop(t+dur+.02);
  }
  function kick(t){const o=ctx.createOscillator(),g=ctx.createGain();o.type='sine';o.frequency.setValueAtTime(110,t);o.frequency.exponentialRampToValueAtTime(45,t+.18);
    g.gain.setValueAtTime(.32,t);g.gain.exponentialRampToValueAtTime(.001,t+.3);o.connect(g);g.connect(lp);o.start(t);o.stop(t+.32)}
  function startCrackle(){
    const s=ctx.createBufferSource(),f=ctx.createBiquadFilter(),g=ctx.createGain();s.buffer=noiseBuf;s.loop=true;f.type='bandpass';f.frequency.value=3200;f.Q.value=.7;g.gain.value=.006;
    s.connect(f);f.connect(g);g.connect(master);s.start();crackle=s;
  }
  function schedule(i,t){
    const bar=Math.floor(i/16),beat=i%16,ci=Math.floor(bar/2)%4,swing=(beat%2)?S16*.18:0,tt=t+swing;
    if(beat===0){ // 화음 패드 (2마디마다 새 화음, 부드럽게)
      if(bar%2===0)CH[ci].forEach((m,k)=>tone(k%2?'triangle':'square',mtof(m),tt,S16*32,k%2?.035:.012,.6,1.2));
      tone('triangle',mtof(BASS[ci]),tt,S16*7,.16,.02,.4);
    }
    if(beat===8)tone('triangle',mtof(BASS[ci]+(bar%2?7:0)),tt,S16*6,.13,.02,.4);
    if(beat===0||beat===10)kick(tt);
    if(beat===4||beat===12)noise(tt,.12,.05,1800,'bandpass');
    if(beat%2===0)noise(tt,.04,beat%4===2?.022:.012,7000);
    // 멜로디: 듬성듬성, 펜타토닉, 살짝 길게
    const m=melody[(i%32)];
    if(m!==null&&m!==undefined){tone('square',mtof(m-12),tt,S16*3,.028,.01,.25);tone('triangle',mtof(m),tt,S16*3.5,.05,.01,.3)}
    if(i%128===127)newPhrase();
    // 가끔 레코드 '틱'
    if(Math.random()<.04)noise(tt+Math.random()*S16,.01,.03,2500,'bandpass');
  }
  function tick(){while(nextT<ctx.currentTime+.25){schedule(step,nextT);nextT+=S16;step++}}
  function start(){
    if(!ctx)init();
    if(ctx.state==='suspended')ctx.resume();
    if(on)return;on=true;
    nextT=ctx.currentTime+.1;
    master.gain.cancelScheduledValues(ctx.currentTime);master.gain.setValueAtTime(master.gain.value,ctx.currentTime);master.gain.linearRampToValueAtTime(.55,ctx.currentTime+1.5);
    if(!crackle)startCrackle();
    clearInterval(timer);timer=setInterval(tick,40);
  }
  function stop(){
    if(!ctx||!on)return;on=false;
    master.gain.cancelScheduledValues(ctx.currentTime);master.gain.setValueAtTime(master.gain.value,ctx.currentTime);master.gain.linearRampToValueAtTime(0,ctx.currentTime+.6);
    setTimeout(()=>{if(!on){clearInterval(timer);if(crackle){crackle.stop();crackle=null}}},700);
  }
  function setPref(v){pref=v;try{localStorage.setItem('yeonhwa-music',v)}catch(e){}}
  function render(){const b=document.getElementById('btnMusic');if(!b)return;b.classList.toggle('off',!on);b.setAttribute('aria-pressed',on?'true':'false');
    b.setAttribute('aria-label',on?'배경음악 끄기':'배경음악 켜기')}
  function toggle(){if(on){stop();setPref('off')}else{start();setPref('on')}render()}
  // 첫 클릭(또는 키 입력) 때 자동으로 시작 (꺼 둔 적이 없다면)
  function firstGesture(e){if(e&&e.target&&e.target.closest&&e.target.closest('#btnMusic'))return;
    document.removeEventListener('pointerdown',firstGesture,true);document.removeEventListener('keydown',firstGesture,true);
    if(pref!=='off'){start();render()}}
  document.addEventListener('pointerdown',firstGesture,true);document.addEventListener('keydown',firstGesture,true);
  document.addEventListener('DOMContentLoaded',render);
  const b=document.getElementById('btnMusic');if(b){b.addEventListener('click',e=>{e.stopPropagation();toggle()});render()}
  return {start,stop,toggle,get on(){return on}};
})();
