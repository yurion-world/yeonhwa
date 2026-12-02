/* =====================================================================
   연화 실시간 연결 (net.js)
   Supabase Realtime으로 지금 접속한 사람들의 위치·자리·상태를 서로 나눠요.
   - broadcast 'st': 상태가 바뀔 때마다 바로 보내는 신호 (걷기·앉기·휴게실 이동)
   - presence: 지금 누가 있는지 목록. Supabase가 한 사람당 너무 자주 바꾸면 연결을 끊어서,
     최소 10초 간격으로만 갱신해요. 새로 들어온 사람은 이 목록으로 현재 상황을 받아요.
   - broadcast 'ev': 응원·깨우기, 'bye': 창을 닫을 때
   연결이 끊기면 몇 초 뒤 알아서 다시 붙어요.
   주소에 ?net=local 을 붙이면 서버 없이 같은 브라우저의 창끼리만 연결돼요 (테스트용)
   ===================================================================== */
const Net=(()=>{
  const SB_URL='https://yhtenjbstygcvfdrhdos.supabase.co';
  const SB_KEY='sb_publishable_ValPjwQsUs9ur7tIORz-Kw_sN_FG1hS';
  const ROOM='yeonhwa-room',TRACK_GAP=10000;
  const id=(()=>{try{let v=sessionStorage.getItem('yeonhwa-id');if(!v){v=Math.random().toString(36).slice(2,10);sessionStorage.setItem('yeonhwa-id',v)}return v}catch(e){return Math.random().toString(36).slice(2,10)}})();
  const H={sync:[],peer:[],bye:[],event:[],status:[]};
  const emit=(k,a)=>H[k].forEach(f=>{try{f(a)}catch(e){console.error(e)}});
  let mine=null,sentKey='',ready=false,mode='off',db=null;
  let sendRaw=()=>{},trackRaw=()=>{},trackTimer=null,lastTrack=0;

  function scheduleTrack(){
    if(trackTimer)return;
    const wait=Math.max(0,lastTrack+TRACK_GAP-Date.now());
    trackTimer=setTimeout(()=>{trackTimer=null;if(!ready||!mine)return;lastTrack=Date.now();trackRaw(mine)},wait);
  }
  function update(s){
    const next=Object.assign({id},s);
    const {ms,msAt,t,...rest}=next,key=JSON.stringify(rest);
    next.t=key!==sentKey||!mine?Date.now():mine.t;
    mine=next;
    if(!ready||key===sentKey)return;
    sentKey=key;
    sendRaw('st',mine);   // 다른 사람 화면에 바로 반영
    scheduleTrack();      // 목록은 천천히
  }
  function online(){ready=true;emit('status','online');sentKey='';lastTrack=0;clearTimeout(trackTimer);trackTimer=null;if(mine)update(mine)}

  function local(){
    mode='local';
    const bc=new BroadcastChannel('yeonhwa-local'),peers=new Map();
    const list=()=>{const now=Date.now();for(const [k,v] of peers)if(now-v.seen>6000)peers.delete(k);emit('sync',[...peers.values()].map(v=>v.s))};
    bc.onmessage=({data:m})=>{
      if(m.k==='state'){if(m.s)peers.set(m.s.id,{s:m.s,seen:Date.now()});list()}
      else if(m.k==='st')emit('peer',m.p);
      else if(m.k==='ev')emit('event',m.p);
      else if(m.k==='bye'){peers.delete(m.p.from);emit('bye',m.p.from);list()}
      else if(m.k==='hello'&&mine)bc.postMessage({k:'state',s:mine});
    };
    trackRaw=s=>bc.postMessage({k:'state',s});
    sendRaw=(k,p)=>bc.postMessage({k,p});
    setInterval(()=>{if(mine&&lastTrack)bc.postMessage({k:'state',s:mine});list()},2000);
    addEventListener('pagehide',()=>bc.postMessage({k:'bye',p:{from:id}}));
    bc.postMessage({k:'hello'});online();
  }

  function remote(){
    if(!window.supabase||!supabase.createClient){emit('status','offline');return}
    mode='supabase';
    let sb;
    try{sb=supabase.createClient(SB_URL,SB_KEY,{auth:{persistSession:false},realtime:{worker:true,params:{eventsPerSecond:8}}})}
    catch(e){try{sb=supabase.createClient(SB_URL,SB_KEY,{auth:{persistSession:false},realtime:{params:{eventsPerSecond:8}}})}catch(e2){emit('status','offline');return}}
    db=sb;
    let ch=null,retry=null,gen=0;
    function open(){
      const my=++gen;
      if(ch){try{sb.removeChannel(ch)}catch(e){}}
      ready=false;
      ch=sb.channel(ROOM,{config:{presence:{key:id},broadcast:{self:false}}});
      ch.on('presence',{event:'sync'},()=>{
        if(my!==gen)return;
        const st=ch.presenceState(),out=[];
        Object.keys(st).forEach(k=>{if(k===id)return;const m=st[k];const s=m&&m[m.length-1];if(s&&s.id)out.push(s)});
        emit('sync',out);
      });
      ch.on('broadcast',{event:'st'},({payload})=>{if(my===gen&&payload&&payload.id)emit('peer',payload)});
      ch.on('broadcast',{event:'ev'},({payload})=>{if(my===gen)emit('event',payload)});
      ch.on('broadcast',{event:'bye'},({payload})=>{if(my===gen&&payload)emit('bye',payload.from)});
      ch.subscribe(st=>{
        if(my!==gen)return;
        if(st==='SUBSCRIBED'){clearTimeout(retry);retry=null;online()}
        else if(st==='CHANNEL_ERROR'||st==='TIMED_OUT'||st==='CLOSED'){
          ready=false;emit('status','offline');
          if(!retry)retry=setTimeout(()=>{retry=null;open()},3000);
        }
      });
      const c=ch;
      trackRaw=s=>{if(my===gen&&ready)c.track(s).catch(()=>{})};
      sendRaw=(k,p)=>{if(my===gen&&ready)c.send({type:'broadcast',event:k,payload:p}).catch(()=>{})};
    }
    try{open()}catch(e){ready=false;emit('status','offline')}
    // 휴대폰 화면이 꺼졌다 켜지거나 인터넷이 다시 연결되면 확인하고 필요하면 다시 붙어요
    const check=()=>{if(document.hidden||retry)return;if(!ready||(ch&&ch.state!=='joined'))open()};
    document.addEventListener('visibilitychange',check);addEventListener('online',check);
    setInterval(check,15000);
    addEventListener('pagehide',()=>{try{ch&&ch.send({type:'broadcast',event:'bye',payload:{from:id}})}catch(e){}});
  }
  function start(){if(/[?&]net=local\b/.test(location.search))local();else remote()}
  return {id,start,update,on:(k,f)=>H[k].push(f),send:p=>sendRaw('ev',Object.assign({from:id},p)),
    get online(){return ready},get mode(){return mode},get db(){return db}};
})();
