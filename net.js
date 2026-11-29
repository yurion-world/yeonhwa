/* =====================================================================
   연화 실시간 연결 (net.js)
   Supabase Realtime으로 지금 접속한 사람들의 위치·자리·상태를 서로 나눠요.
   - presence: 각자 자기 상태를 올리면, 모두가 같은 목록을 받아요
   - broadcast: 응원·깨우기처럼 한 번 보내고 끝나는 신호
   주소에 ?net=local 을 붙이면 서버 없이 같은 브라우저의 창끼리만 연결돼요 (테스트용)
   ===================================================================== */
const Net=(()=>{
  const SB_URL='https://yhtenjbstygcvfdrhdos.supabase.co';
  const SB_KEY='sb_publishable_ValPjwQsUs9ur7tIORz-Kw_sN_FG1hS';
  const ROOM='yeonhwa-room';
  const id=(()=>{try{let v=sessionStorage.getItem('yeonhwa-id');if(!v){v=Math.random().toString(36).slice(2,10);sessionStorage.setItem('yeonhwa-id',v)}return v}catch(e){return Math.random().toString(36).slice(2,10)}})();
  const H={sync:[],event:[],status:[]};
  const emit=(k,a)=>H[k].forEach(f=>{try{f(a)}catch(e){console.error(e)}});
  let mine=null,sentKey='',sentAt=0,ready=false,send=()=>{},track=()=>{},mode='off',db=null;

  function local(){
    // 테스트용: 같은 브라우저의 다른 창끼리 BroadcastChannel로 주고받기
    mode='local';
    const bc=new BroadcastChannel('yeonhwa-local'),peers=new Map();
    const list=()=>{const now=Date.now();for(const [k,v] of peers)if(now-v.seen>6000)peers.delete(k);emit('sync',[...peers.values()].map(v=>v.s))};
    bc.onmessage=({data:m})=>{
      if(m.k==='state'){if(m.s)peers.set(m.s.id,{s:m.s,seen:Date.now()});else peers.delete(m.id);list()}
      else if(m.k==='event')emit('event',m.p);
      else if(m.k==='hello'&&mine)bc.postMessage({k:'state',s:mine});
    };
    track=s=>bc.postMessage({k:'state',s});
    send=p=>bc.postMessage({k:'event',p});
    setInterval(()=>{if(mine)bc.postMessage({k:'state',s:mine});list()},2000);
    addEventListener('pagehide',()=>bc.postMessage({k:'state',id}));
    ready=true;bc.postMessage({k:'hello'});emit('status','online');
  }
  function remote(){
    if(!window.supabase||!supabase.createClient){emit('status','offline');return}
    mode='supabase';
    const sb=supabase.createClient(SB_URL,SB_KEY,{auth:{persistSession:false},realtime:{params:{eventsPerSecond:8}}});db=sb;
    const ch=sb.channel(ROOM,{config:{presence:{key:id},broadcast:{self:false}}});
    ch.on('presence',{event:'sync'},()=>{
      const st=ch.presenceState(),out=[];
      Object.keys(st).forEach(k=>{if(k===id)return;const m=st[k];const s=m&&m[m.length-1];if(s&&s.id)out.push(s)});
      emit('sync',out);
    });
    ch.on('broadcast',{event:'ev'},({payload})=>emit('event',payload));
    track=s=>{if(ready)ch.track(s).catch(()=>{})};
    send=p=>{if(ready)ch.send({type:'broadcast',event:'ev',payload:p}).catch(()=>{})};
    ch.subscribe(st=>{
      if(st==='SUBSCRIBED'){ready=true;emit('status','online');if(mine){sentKey='';update(mine)}}
      else if(st==='CHANNEL_ERROR'||st==='TIMED_OUT'||st==='CLOSED'){ready=false;emit('status','offline')}
    });
  }
  // 상태가 바뀌었을 때만 올려요 (메시지 아끼기). 공부 시간(ms)은 받는 쪽에서 이어서 계산해요.
  function update(s){
    mine=Object.assign({id},s);
    const {ms,msAt,...rest}=mine,key=JSON.stringify(rest);
    if(!ready||key===sentKey)return;
    sentKey=key;sentAt=Date.now();track(mine);
  }
  function start(){if(/[?&]net=local\b/.test(location.search))local();else remote()}
  return {id,start,update,on:(k,f)=>H[k].push(f),send:p=>send(Object.assign({from:id},p)),get online(){return ready},get mode(){return mode},get db(){return db}};
})();
