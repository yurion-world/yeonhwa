/* =====================================================================
   연화 기능 (app.js)
   로그인, 이동, 자리, 집중 확인, 응원, 기록, 책상 화면 같은 동작을 담당해요.
   그림은 전부 스킨(Skin)에게 맡겨요. 스킨을 바꿔도 이 파일은 그대로예요.
   ===================================================================== */
{
const $=id=>document.getElementById(id);
const CFG={normal:{check:7200,resp:180,drowsy:1800},demo:{check:15,resp:8,drowsy:15}};
let cfg=CFG.normal; // 시연 모드는 꺼 둠 (켜려면 CFG.demo)
const H=3600,M=60,HH=232;
let W=320;
const sims=[
 {seat:0,name:'새벽공부곰',animal:'bear',goal:'공무원 국어',shirt:'#9ec5ff',state:'study',ms:2*H+13*M},
 {seat:1,name:'토익900가자',animal:'bunny',goal:'토익 RC',shirt:'#ffb3c7',state:'study',ms:48*M},
 {seat:3,name:'코테합격',animal:'frog',goal:'알고리즘',shirt:'#ffd98a',state:'break',ms:1*H+31*M},
 {seat:7,name:'국시합격기원',animal:'cat',goal:'국가고시',shirt:'#cdb8f5',state:'drowsy',ms:3*H+5*M},
 {seat:4,name:'임용D-30',animal:'duck',goal:'교육학 논술',shirt:'#a8e0e0',state:'study',ms:5*H+20*M},
 {seat:9,name:'오늘도출석',animal:'hamster',goal:'회계원리',shirt:'#b7e4a8',state:'study',ms:22*M},
 {seat:10,name:'영어쉐도잉',animal:'bluecat',goal:'영어 회화',shirt:'#ffc2a1',state:'study',ms:1*H+2*M},
];
const seats=Array(12).fill(null);
sims.forEach(s=>seats[s.seat]=s);
const me={name:'',goal:'',provider:'',animal:'cat',shirt:'#ffd98a',isMe:true,
  where:'out',state:'out',seat:null,res:null,px:160,py:100,ms:0,pending:0,prompt:false,next:0,resp:0,drowsy:0,log:[]};
const pos=i=>{const sp=(W-20)/6;return {x:Math.round(10+(i%6)*sp+(sp-42)/2),y:i<6?16:180,flip:i>=6}};
const seatAnchor=i=>{const p=pos(i);return {x:p.x+21,y:p.flip?p.y-13:p.y+15}};
const laneOf=i=>i<6?66:146;
const cv=$('room');Skin.attach(cv);
function rnd(seed){let s=seed;return ()=>(s=(s*9301+49297)%233280)/233280}

/* ---------- 걷기 ---------- */
let walkers=[],animOn=false,frame=0;
function curPos(w,now){
  const p=Math.min(1,(now-w.t0)/w.dur);let d=p*w.len;
  for(let k=1;k<w.pts.length;k++){
    const a=w.pts[k-1],b=w.pts[k],l=Math.hypot(b.x-a.x,b.y-a.y);
    if(d<=l||k===w.pts.length-1){const t=l?Math.min(1,d/l):1;return {x:a.x+(b.x-a.x)*t,y:a.y+(b.y-a.y)*t,up:b.y<a.y-.5,p,d:p*w.len}}
    d-=l;
  }
  const z=w.pts[w.pts.length-1];return {x:z.x,y:z.y,up:false,p,d:0};
}
function walk(u,pts,spawn,done){
  let len=0;for(let k=1;k<pts.length;k++)len+=Math.hypot(pts[k].x-pts[k-1].x,pts[k].y-pts[k-1].y);
  const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
  const w={u,pts,len,spawn,done,t0:performance.now(),dur:reduce?1:Math.max(spawn?700:300,len*13)};
  walkers.push(w);if(!animOn){animOn=true;requestAnimationFrame(anim)}
  return w;
}
/* 라운지 고양이: 방석 위에서 식빵 자세로 꾸벅꾸벅 */
/* 라운지 고양이: 자다가, 일어나 앉고, 두리번, 기지개, 그루밍, 뒹굴기. 누르면 폴짝 반응해요 */
/* 라운지 고양이 상태: 평소엔 자고, 누르면 5초 동안 왔다 갔다 하거나 털실을 가지고 놀아요 */
const CAT={pose:'sleep',until:0,start:0};
function catUpdate(now){
  if(CAT.until&&now>CAT.until){CAT.pose='sleep';CAT.until=0}
}
function drawRoom(f){
  const now=performance.now(),fin=[],ws=[];
  walkers=walkers.filter(w=>{
    const c=curPos(w,now);w.cur=c;
    const o={u:w.u,x:Math.round(c.x),y:Math.round(c.y),up:c.up,step:Math.floor(c.d/5)%2?1:2};
    if(w.spawn&&c.p<.25){o.spark=c.p/.25;o.sx=w.pts[0].x;o.sy=w.pts[0].y+10;if(c.p<.1)o.hidden=true}
    if(w.u===me&&me.target&&c.p<1)o.target=me.target;
    ws.push(o);
    if(c.p>=1){fin.push(w);return false}return true;
  });
  catUpdate(now);
  Skin.drawRoom({f,now,cat:CAT,seats:seats.map((u,i)=>Object.assign({i,u},pos(i))),walkers:ws,stand:me.where==='lounge'?{u:me,x:me.px,y:me.py}:null});
  placeMeTag();syncZ($('map'),Skin.zSpots,W,HH);
  if(fin.length)setTimeout(()=>{fin.forEach(w=>{w.u.arriving=false;w.done&&w.done()});renderSeats();renderMe()},0);
}
// 졸음 Zzz: 글자 두 개가 스톱모션으로 올라가다 사라짐 (장면 배율에 맞춰 크기 조절)
function syncZ(box,spots,w,h){
  const want=new Set(spots.map(p=>p.id));
  box.querySelectorAll(':scope > .zz').forEach(el=>{if(!want.has(el.dataset.id))el.remove()});
  spots.forEach(p=>{let el=box.querySelector(`:scope > .zz[data-id="${p.id}"]`);
    if(!el){el=document.createElement('span');el.className='zz';el.dataset.id=p.id;el.innerHTML='<i>Z</i><i>Z</i>';
      // 자리마다 속도와 시작 시점을 달리해서 엇박자로
      let h=0;for(const c of p.id)h=(h*31+c.charCodeAt(0))%997;
      const dur=p.id==='cat'?2.3:1.6+(h%5)*.14,d=-((h%13)/13)*dur;
      el.style.setProperty('--zdur',dur+'s');el.style.setProperty('--zd',d+'s');el.style.setProperty('--zd2',(d-dur*.55)+'s');
      box.appendChild(el)}
    el.style.left=(p.x/w*100)+'%';el.style.top=(p.y/h*100)+'%'});
}
function anim(){drawRoom(frame);if(walkers.length)requestAnimationFrame(anim);else animOn=false}
const CAT_MOVES=[['walk',5000],['play',4200],['jump',3400]];let catN=Math.floor(Math.random()*3);
function catPoke(){
  // 클릭할 때마다 걷기 → 털실 놀이 → 점프 순서로 돌아가며 다른 모션
  const now=performance.now(),[pose,dur]=CAT_MOVES[catN++%CAT_MOVES.length];
  CAT.pose=pose;CAT.start=now;CAT.until=now+dur;
}
// 고양이 꼬리·걸음이 부드럽게 움직이도록 라운지를 자주 다시 그려요
setInterval(()=>{if(!animOn&&!deskOn&&!document.hidden)drawRoom(frame)},100);
// 책상 화면: 촛불이 일렁이도록 자주 다시 그림
setInterval(()=>{if(deskOn&&!document.hidden)drawDesk(frame)},140);
function onCat(lx,ly){const C=W/2,Y=104;return Math.abs(lx-C)<16&&ly>Y-14&&ly<Y+16}
function anim(){drawRoom(frame);if(walkers.length)requestAnimationFrame(anim);else animOn=false}
function placeMeTag(){
  const t=$('meTag');let p=null;
  const w=walkers.find(v=>v.u===me);
  if(w&&w.cur)p=w.cur;else if(me.where==='lounge')p={x:me.px,y:me.py};
  if(!p||!me.name){t.hidden=true;return}
  t.hidden=false;if(t.dataset.l!==me.name){t.dataset.l=me.name;t.textContent=me.name}
  t.style.left=(p.x/W*100)+'%';t.style.top=((p.y+23)/HH*100)+'%'; // 캐릭터 발 아래
}

/* ---------- 내 캐릭터 이동 ---------- */
function myPos(){
  const w=walkers.find(v=>v.u===me);
  if(w){const c=w.cur||curPos(w,performance.now());return {x:Math.round(c.x),y:Math.round(c.y)}}
  if(me.where==='seat')return seatAnchor(me.seat);
  return {x:me.px,y:me.py};
}
function moveMe(target,si){
  if(me.where==='out')return;
  closePop();
  const start=myPos(),fromSeat=me.where==='seat'?me.seat:null;
  walkers=walkers.filter(v=>v.u!==me);
  if(fromSeat!==null){seats[fromSeat]=null;me.prompt=false;me.pending=0;$('check').hidden=true}
  if(me.res!==null&&seats[me.res]===me)seats[me.res]=null;
  me.res=null;me.arriving=false;
  const pts=[start];
  if(fromSeat!==null)pts.push({x:start.x,y:laneOf(fromSeat)});
  if(si!==null){const a=seatAnchor(si);pts.push({x:a.x,y:laneOf(si)},a);seats[si]=me;me.arriving=true;me.res=si;me.target=null}
  else{pts.push(target);me.target=target}
  me.where='walk';me.seat=null;
  walk(me,pts,false,()=>{
    me.target=null;
    if(si!==null){me.res=null;me.where='seat';me.seat=si;me.state='study';me.next=cfg.check;me.prompt=false;me.pending=0;toast(`${si+1}번 자리에 앉았어요. 집중 시작!`);showDesk()}
    else{me.where='lounge';me.state='lounge';me.px=target.x;me.py=target.y}
  });
  renderSeats();renderMe();
}
function enterRoom(){
  me.where='walk';me.state='lounge';me.ms=me.ms||0;
  const p={x:28,y:100},st0={x:4,y:100};
  walk(me,[st0,p],false,()=>{me.where='lounge';me.px=p.x;me.py=p.y;toast('바닥을 누르면 걸어가고, 빈자리를 누르면 앉아요')});
  renderSeats();renderMe();
}
function free(){if(deskOn)hideDesk();
  walkers=walkers.filter(v=>v.u!==me);
  if(me.where==='seat'&&me.seat!==null)seats[me.seat]=null;
  if(me.res!==null&&seats[me.res]===me)seats[me.res]=null;
  me.res=null;me.arriving=false;me.seat=null;me.where='out';me.state='out';me.prompt=false;me.pending=0;me.target=null;
  $('check').hidden=true;
}
$('room').addEventListener('click',e=>{
  const r=e.currentTarget.getBoundingClientRect();
  {const lx=(e.clientX-r.left)/r.width*W,ly=(e.clientY-r.top)/r.height*HH;if(onCat(lx,ly)){catPoke();return}}
  if(me.where==='out'){toast(me.name?'입장하기를 누르면 열람실에 들어가요':'먼저 닉네임을 정해 주세요');return}
  const lx=(e.clientX-r.left)/r.width*W,ly=(e.clientY-r.top)/r.height*HH;
  if(onCat(lx,ly)){catPoke();return}
  const t={x:Math.round(Math.min(W-22,Math.max(22,lx))),y:Math.round(Math.min(140,Math.max(60,ly-20)))};
  moveMe(t,null);
});

/* ---------- 좌석 오버레이 ---------- */
const seatEls=[];
function buildSeats(){
  const map=$('map');
  for(let i=0;i<12;i++){
    const b=document.createElement('button');b.className='seat'+(i>=6?' bottom':'');b.type='button';b.id='seat'+i;
    b.innerHTML=`<span class="no">${String(i+1).padStart(2,'0')}</span><span class="nt"><span class="n"></span><span class="t"></span><span class="g"></span></span>`;
    b.addEventListener('click',e=>onSeat(i,b,e));
    map.appendChild(b);seatEls.push(b);
  }
}
function placeSeats(){
  seatEls.forEach((b,i)=>{const {x:dx,y:dt,flip}=pos(i);
    b.style.left=((dx-2)/W*100)+'%';b.style.top=((flip?dt-26:dt-2)/HH*100)+'%';
    b.style.width=(46/W*100)+'%';b.style.height=((flip?46:40)/HH*100)+'%'});
}
const label={study:'공부 중',break:'휴식 중',drowsy:'졸음',empty:'빈자리',lounge:'라운지',walk:'이동 중',out:'입장 전'};
const hm=s=>{s=Math.floor(s);return Math.floor(s/H)+':'+String(Math.floor(s%H/M)).padStart(2,'0')};
const hhmm=ms=>{const t=Math.floor(ms),h=Math.floor(t/3600),m=Math.floor(t%3600/60);return String(h).padStart(2,'0')+':'+String(m).padStart(2,'0')};
const deskTime=ms=>Skin.desk.clockHM?hhmm(ms):hms(ms);
const hms=s=>{s=Math.floor(s);return [Math.floor(s/H),Math.floor(s%H/M),s%M].map(n=>String(n).padStart(2,'0')).join(':')};
const ms_=s=>{s=Math.max(0,Math.ceil(s));return String(Math.floor(s/M)).padStart(2,'0')+':'+String(s%M).padStart(2,'0')};

function renderSeats(){
  drawRoom(frame);
  const canSit=me.where==='lounge'||me.where==='seat';
  seats.forEach((u,i)=>{
    const el=seatEls[i],st=u?u.state:'empty';
    el.classList.toggle('empty',!u);
    el.classList.toggle('me',!!(u&&u.isMe));
    el.classList.toggle('pick',!u&&canSit);
    // 윗줄: 공부 내용 / 아랫줄: 시간 (휴식 중이면 '휴식 중', 막 들어오는 중엔 닉네임만)
    const arriving=u&&u.arriving,onBreak=u&&!arriving&&st==='break';
    el.querySelector('.n').textContent=!u?'빈자리':arriving?u.name:(u.goal||'자유 공부');
    const tEl=el.querySelector('.t');tEl.textContent=!u||arriving?'':onBreak?'휴식 중':hm(u.ms);tEl.classList.toggle('rest',!!onBreak);
    el.querySelector('.g').textContent='';
    let z=el.querySelector('.bubble.z');
    if(false&&!z){z=document.createElement('span');z.className='bubble z';z.innerHTML='<i>Z</i><i>z</i><i>z</i>';el.appendChild(z)}
    if((st!=='drowsy'||u.arriving)&&z)z.remove();
    el.setAttribute('aria-label',u?`${i+1}번 자리, ${u.name}, ${u.goal||'자유 공부'}, ${label[st]}`:`${i+1}번 빈자리${canSit?', 눌러서 앉기':''}`);
    el.title=u?`${u.name} · ${u.goal||'자유 공부'} · ${label[st]}`:'빈자리';
  });
  $('studyCount').textContent=seats.filter(u=>u&&!u.arriving&&u.state==='study').length;
  $('seatCount').textContent=seats.filter(Boolean).length;
}
function bubble(i,text){const b=document.createElement('span');b.className='bubble';b.textContent=text;seatEls[i].appendChild(b);setTimeout(()=>b.remove(),2600)}
function bubbleMe(text){if(me.where==='seat')bubble(me.seat,text);else if(!$('meTag').hidden){const b=document.createElement('span');b.className='bubble';b.textContent=text;$('meTag').appendChild(b);setTimeout(()=>b.remove(),2600)}}
let toastT;
function toast(t){const el=$('toast');el.textContent=t;el.hidden=false;clearTimeout(toastT);toastT=setTimeout(()=>el.hidden=true,2800)}

/* ---------- HUD ---------- */
function renderMe(){
  $('myTime').textContent=hms(me.ms);
  const st=me.where==='seat'?me.state:me.where;
  const pill=$('myPill');pill.className='pill '+(st==='out'?'empty':st==='walk'?'lounge':st);
  pill.textContent=me.where==='seat'?`${me.seat+1}번 · ${label[st]}`:(me.name&&st==='out'?'퇴실':label[st]);
  const bm=$('btnMain');
  if(!me.name){bm.disabled=false;bm.textContent='입장하기'}
  else if(st==='out'){bm.disabled=false;bm.textContent='입장하기'}
  else if(st==='study'){bm.disabled=!!me.prompt;bm.textContent='휴식하기'}
  else if(st==='break'){bm.disabled=false;bm.textContent='다시 공부하기'}
  else if(st==='drowsy'){bm.disabled=false;bm.textContent='일어났어요'}
  else{bm.disabled=!seats.some(s=>!s);bm.textContent='빈자리로 가기'}
  $('btnLeave').disabled=me.where!=='seat';
  if($('goalForm').hidden)$('goalText').textContent=me.name?(me.goal||'자유 공부'):'-';
  $('btnGoal').disabled=!me.name;
  $('acctText').textContent=me.name?(me.provider?`${me.provider} 계정 · ${me.name}`:`닉네임 · ${me.name}`):(LOGIN_ENABLED?'로그인 전':'입장 전');
  $('btnLogout').textContent=LOGIN_ENABLED?'로그아웃':'닉네임 바꾸기';
  $('btnLogout').hidden=!me.name;
  const demo=$('demo').checked;
  $('myNote').innerHTML=st==='study'?(demo&&!me.prompt?`다음 확인까지 <span class="nextcheck">${ms_(me.next)}</span>`:'공부 시간은 확인에 응답할 때마다 인증돼요.')
    :st==='break'?'휴식 중에는 시간이 쌓이지 않아요.':st==='drowsy'?'졸음 상태에서는 시간이 쌓이지 않아요.'
    :st==='out'?(me.name?'입장하기를 누르면 라운지에 내 캐릭터가 나타나요.':(LOGIN_ENABLED?'로그인하면 라운지에 내 캐릭터가 나타나요.':'닉네임을 정하면 라운지에 내 캐릭터가 나타나요.'))
    :'바닥을 누르면 걸어가고, 빈자리를 누르면 앉아요. 다른 자리를 누르면 응원을 보낼 수 있어요.';
  $('drowsyBar').hidden=st!=='drowsy';
  $('drowsyLeft').textContent=ms_(me.drowsy);
  if(me.prompt)$('checkLeft').textContent=ms_(me.resp);
}
let unread=0;
function setBadge(){const b=$('badge');b.hidden=!unread;b.textContent=unread>9?'9+':unread;$('btnCheers').setAttribute('aria-label',unread?`받은 응원 보기, 새 응원 ${unread}개`:'받은 응원 보기')}
function addLog(from,what){
  me.log.unshift({from,what,t:new Date()});me.log=me.log.slice(0,10);
  if($('cheers').hidden){unread++;setBadge()}
  $('log').innerHTML=me.log.map(l=>`<li><span>${l.from} · ${l.what}</span><span class="t">${String(l.t.getHours()).padStart(2,'0')}:${String(l.t.getMinutes()).padStart(2,'0')}</span></li>`).join('');
}

/* ---------- 집중 확인 ---------- */
function confirmCheck(){if(!me.prompt)return;recEvent('ok');me.ms+=me.pending;me.pending=0;me.prompt=false;me.next=cfg.check;$('check').hidden=true;toast('확인 완료! 시간이 인증됐어요.');renderMe()}
function goDrowsy(){recEvent('drowsy');me.prompt=false;me.pending=0;me.state='drowsy';me.drowsy=cfg.drowsy;$('check').hidden=true;renderSeats();renderMe()}
function wake(){if(me.state!=='drowsy')return;me.state='study';me.next=cfg.check;toast('다시 집중해볼까요?');renderSeats();renderMe()}
function kick(){leaveToLounge(true)}

/* ---------- 자리 누르기 ---------- */
const pop=$('pop');
function closePop(){pop.hidden=true}
function onSeat(i,el,e){
  e.stopPropagation();const u=seats[i];
  if(me.where==='out'){toast(me.name?'입장하기를 누르면 열람실에 들어가요':'먼저 닉네임을 정해 주세요');return}
  if(!u){moveMe(null,i);return}
  if(u.isMe){closePop();return}
  if(u.arriving)return;
  const opts=[['화이팅!','화이팅'],['수고했어요','수고했어요']];
  if(u.state==='drowsy')opts.unshift(['깨우기','일어나요!']);
  pop.innerHTML=`<span class="who">${u.name} 님 · ${u.goal}</span>`+opts.map(o=>`<button type="button" data-a="${o[0]}" data-b="${o[1]}">${o[0]}</button>`).join('');
  pop.querySelectorAll('button').forEach(b=>b.onclick=ev=>{
    ev.stopPropagation();bubble(i,b.dataset.b);closePop();
    if(b.dataset.a==='깨우기')setTimeout(()=>{if(u.state==='drowsy'){u.state='study';bubble(i,'헉 고마워요');renderSeats()}},1600);
  });
  pop.hidden=false;
  const r=el.getBoundingClientRect(),pw=190,ph=pop.offsetHeight;
  const left=Math.min(window.innerWidth-pw-12,Math.max(12,r.left+r.width/2-pw/2));
  let top=i<6?r.bottom+28:r.top-ph-30;top=Math.min(window.innerHeight-ph-12,Math.max(12,top));
  pop.style.left=left+'px';pop.style.top=top+'px';pop.querySelector('button').focus();
}
document.addEventListener('click',e=>{if(!pop.contains(e.target))closePop()});
$('stage').addEventListener('scroll',closePop,{passive:true});

/* ---------- 다른 이용자들 ---------- */
function simStep(){
  const live=sims.filter(s=>seats[s.seat]===s&&!s.arriving);
  const s=live[Math.floor(Math.random()*live.length)];if(!s)return;
  if(s.state==='study'&&Math.random()<.25)s.state='break';
  else if(s.state==='break'&&Math.random()<.6)s.state='study';
  else if(s.state==='study'){const o=live.filter(v=>v!==s);const t=o[Math.floor(Math.random()*o.length)];if(t)bubble(t.seat,Math.random()<.5?'화이팅':'수고했어요')}
  if(me.where!=='out'&&Math.random()<.35){
    const cand=live.filter(v=>v.state!=='drowsy');const from=cand[Math.floor(Math.random()*cand.length)];
    if(from){
      if(me.state==='drowsy'&&me.where==='seat'){bubbleMe('일어나요!');addLog(from.name,'깨우기');toast(`${from.name} 님이 깨우기를 보냈어요`)}
      else{const w=Math.random()<.6?'화이팅':'수고했어요';bubbleMe(w);addLog(from.name,w);toast(`${from.name} 님이 '${w}' 응원을 보냈어요`)}
    }
  }
  renderSeats();
}
const newcomers=[
 {name:'단어외우는중',animal:'bunny',goal:'JLPT N2',shirt:'#a8e0e0'},
 {name:'수능D-200',animal:'bear',goal:'수학 미적분',shirt:'#ffd98a'},
 {name:'개발자지망생',animal:'frog',goal:'자바스크립트',shirt:'#cdb8f5'},
 {name:'자격증러',animal:'hamster',goal:'정보처리기사',shirt:'#ffb3c7'},
];
function joinSim(){
  const empty=seats.map((u,i)=>u?-1:i).filter(i=>i>=0);
  if(empty.length<4||!newcomers.length)return;
  const i=empty[Math.floor(Math.random()*empty.length)],n=newcomers.shift();
  const s={...n,seat:i,state:'study',ms:0,arriving:true};sims.push(s);seats[i]=s;
  const a=seatAnchor(i),from={x:4,y:100};
  walk(s,[from,{x:30,y:100},{x:30,y:laneOf(i)},{x:a.x,y:laneOf(i)},a],false,()=>bubble(i,'잘 부탁해요'));
  toast(`${s.name} 님이 입장했어요`);renderSeats();
}

/* ---------- 시계 ---------- */
let last=performance.now();
function tick(){
  const now=performance.now(),dt=Math.min(2,(now-last)/1000);last=now;
  sims.forEach(s=>{if(s.state==='study'&&seats[s.seat]===s&&!s.arriving)s.ms+=dt});
  if(me.where==='seat'){
    if(me.state==='study'){
      if(me.prompt){me.pending+=dt;me.resp-=dt;if(me.resp<=0){goDrowsy();toast('응답이 없어 졸음 상태가 됐어요')}}
      else{me.ms+=dt;me.next-=dt;if(me.next<=0){me.prompt=true;me.resp=cfg.resp;recEvent('asked');closePop();$('check').hidden=false;$('btnConfirm').focus()}}
    }else if(me.state==='drowsy'){me.drowsy-=dt;if(me.drowsy<=0)kick()}
  }
  recTick();
  const d=new Date();$('clock').textContent=String(d.getHours()).padStart(2,'0')+':'+String(d.getMinutes()).padStart(2,'0');
  renderMe();
}

/* ---------- 화면 크기에 맞추기 ---------- */
let lastW=0;
function layout(){
  const st=$('stage'),sh=st.clientHeight,sw=st.clientWidth;
  // 스킨이 1배 픽셀이면 정수 배율로만 확대해요 (모든 픽셀이 같은 크기)
  let s=Skin.scale===1?Math.max(2,Math.floor(sh/HH)):Math.max(1.6,sh/HH),nw=Math.floor(sw/s);
  nw=Math.max(300,Math.min(520,nw));
  if(nw!==W||!lastW){
    walkers.forEach(w=>{w.u.arriving=false;w.done&&w.done()});walkers=[];
    W=nw;Skin.resize(W,HH);placeSeats();
    me.px=Math.min(W-22,Math.max(22,me.px));
  }
  lastW=sw;
  const m=$('map');m.style.setProperty('--zs',s);m.style.width=Math.round(W*s)+'px';m.style.height=Math.round(HH*s)+'px';
  renderSeats();
  st.scrollLeft=deskOn?0:(st.scrollWidth-st.clientWidth)/2;
}
let rT;window.addEventListener('resize',()=>{clearTimeout(rT);rT=setTimeout(layout,120)});

/* ---------- 계정 (시연: 이 브라우저에 저장, 실제 버전은 서버 계정) ---------- */
function buildPick(){
  const box=$('animalPick');if(!box)return;
  box.innerHTML=Object.keys(Skin.animals||{}).map(k=>`<button type="button" data-a="${k}" aria-pressed="${k===me.animal}"><canvas width="22" height="25"></canvas>${ANIMALS[k].ko}</button>`).join('');
  box.querySelectorAll('button').forEach(b=>{Skin.drawPreview&&Skin.drawPreview(b.querySelector('canvas'),b.dataset.a);b.onclick=()=>{me.animal=b.dataset.a;box.querySelectorAll('button').forEach(o=>o.setAttribute('aria-pressed',o===b))}});
}
// 카카오·구글 로그인은 정식 런칭 때 켜요. 지금은 처음 들어오면 바로 닉네임 입력.
const LOGIN_ENABLED=false;
const ACC='pixel-library-account';
function loadAcc(){try{return JSON.parse(localStorage.getItem(ACC)||'null')}catch(e){return null}}
function saveAcc(){try{localStorage.setItem(ACC,JSON.stringify({name:me.name,goal:me.goal,provider:me.provider,animal:me.animal}))}catch(e){}}
function clearAcc(){try{localStorage.removeItem(ACC)}catch(e){}}
let editing=false; // 닉네임 바꾸기 창이면 true
function showLogin(){$('entry').hidden=false;editing=false;$('profSubmit').textContent='저장하고 입장하기';$('nickErr').hidden=true;
  if(!LOGIN_ENABLED){me.provider='';$('stepLogin').hidden=true;$('stepProfile').hidden=false;$('profTitle').hidden=true;$('provMsg').hidden=true;$('brand').hidden=false;setTimeout(()=>$('nick').focus(),50);return}
  $('stepLogin').hidden=false;$('stepProfile').hidden=true;setTimeout(()=>document.querySelector('.login').focus(),50)}
document.querySelectorAll('.login').forEach(b=>b.onclick=()=>{
  me.provider=b.dataset.p;$('provMsg').textContent=`${me.provider} 계정으로 로그인했어요. 열람실에서 쓸 닉네임을 정해주세요.`;
  $('stepLogin').hidden=true;$('stepProfile').hidden=false;$('nick').focus();
});
$('stepProfile').addEventListener('submit',e=>{
  e.preventDefault();const n=$('nick').value.trim(),err=$('nickErr');if(!n)return;
  if(sims.some(s=>s.name===n)){err.textContent='이미 다른 사람이 쓰고 있는 닉네임이에요.';err.hidden=false;$('nick').focus();return}
  err.hidden=true;me.name=n;me.goal=$('goal').value.trim();saveAcc();$('entry').hidden=true;
  if(editing){editing=false;toast('저장했어요');renderSeats();renderMe();return}
  renderMe();openRules(enterRoom);
});
$('btnGoal').onclick=()=>{$('goalView').hidden=true;$('goalForm').hidden=false;const i=$('goalInput');i.value=me.goal;i.focus();i.select()};
$('goalForm').addEventListener('submit',e=>{
  e.preventDefault();me.goal=$('goalInput').value.trim();saveAcc();$('goalForm').hidden=true;$('goalView').hidden=false;
  toast(`오늘 공부할 것: ${me.goal||'자유 공부'}`);renderSeats();renderMe();
});
$('goalInput').addEventListener('keydown',e=>{if(e.key==='Escape'){$('goalForm').hidden=true;$('goalView').hidden=false;renderMe()}});
// 닉네임 바꾸기: 지금 정보를 채운 채로 열고, X를 누르면 아무것도 바뀌지 않아요
function openEdit(){closePop();editing=true;$('entry').hidden=false;$('stepLogin').hidden=true;$('stepProfile').hidden=false;
  $('profTitle').textContent='닉네임 바꾸기';$('profTitle').hidden=false;$('provMsg').hidden=false;$('brand').hidden=true;$('provMsg').textContent='바꾸지 않으려면 오른쪽 위 X를 눌러 닫아 주세요.';$('profSubmit').textContent='저장하기';
  $('nick').value=me.name;$('goal').value=me.goal;$('nickErr').hidden=true;setTimeout(()=>{$('nick').focus();$('nick').select()},50)}
function closeEntry(){if($('entry').hidden)return;$('entry').hidden=true;
  if(editing){editing=false;return}
  toast('둘러보다가 아래 입장하기를 누르면 들어올 수 있어요');renderMe()}
document.querySelectorAll('#entry .xclose').forEach(b=>b.onclick=closeEntry);
document.addEventListener('keydown',e=>{if(e.key==='Escape')closeEntry()});
$('btnLogout').onclick=()=>{
  if(!LOGIN_ENABLED){openEdit();return}
  free();clearAcc();Object.assign(me,{name:'',goal:'',provider:'',ms:0,log:[]});
  $('log').innerHTML='<li class="small">아직 받은 응원이 없어요.</li>';unread=0;setBadge();$('nick').value='';$('goal').value='';
  renderSeats();renderMe();showLogin();
};

/* ---------- 팝업 ---------- */
let rulesThen=null;
function openRules(then){rulesThen=then||null;closePop();$('rules').hidden=false;$('btnRulesOk').focus()}
function closeRules(){if($('rules').hidden)return;$('rules').hidden=true;const t=rulesThen;rulesThen=null;if(t)t()}
function openCheers(){closePop();unread=0;setBadge();$('cheers').hidden=false;$('btnCheersOk').focus()}
$('btnRules').onclick=e=>{e.stopPropagation();openRules(null)};
$('btnCheers').onclick=e=>{e.stopPropagation();openCheers()};
$('btnRulesOk').onclick=closeRules;
$('btnCheersOk').onclick=()=>{$('cheers').hidden=true};
$('rules').addEventListener('click',e=>{if(e.target.id==='rules')closeRules()});
$('cheers').addEventListener('click',e=>{if(e.target.id==='cheers')$('cheers').hidden=true});
document.addEventListener('keydown',e=>{if(e.key!=='Escape')return;closePop();if(!$('cheers').hidden)$('cheers').hidden=true;else closeRules()});
$('btnConfirm').onclick=confirmCheck;
$('btnWake').onclick=wake;
$('btnMain').onclick=()=>{
  if(!me.name){showLogin();return}
  const st=me.where==='seat'?me.state:me.where;
  if(st==='out'){enterRoom();return}
  if(st==='study'&&!me.prompt){me.state='break';recEvent('breaks');toast('편하게 쉬고 오세요')}
  else if(st==='break'){me.state='study';me.next=Math.max(me.next,1);toast('다시 집중 시작!')}
  else if(st==='drowsy'){wake();return}
  else if(st==='lounge'||st==='walk'){
    const p=myPos();let best=-1,bd=1e9;
    seats.forEach((u,i)=>{if(u)return;const a=seatAnchor(i),d=Math.hypot(a.x-p.x,a.y-p.y);if(d<bd){bd=d;best=i}});
    if(best>=0)moveMe(null,best);return;
  }
  renderSeats();renderMe();
};
function leaveToLounge(kicked){
  const si=me.where==='seat'?me.seat:me.res;
  const a=si!=null?seatAnchor(si):{x:28,y:100};
  free();
  me.where='lounge';me.state='lounge';me.px=Math.round(a.x);me.py=si!=null?laneOf(si):100;
  renderSeats();renderMe();leaveSummary(kicked);
}
$('btnLeave').onclick=()=>leaveToLounge(false);
$('btnReenter').onclick=()=>{$('kicked').hidden=true;enterRoom()};
$('demo').onchange=e=>{
  cfg=e.target.checked?CFG.demo:CFG.normal;
  if(me.where==='seat'){me.next=cfg.check;if(me.prompt)me.resp=cfg.resp;if(me.state==='drowsy')me.drowsy=cfg.drowsy}
  toast(e.target.checked?'시연 모드: 시간을 짧게 줄였어요':'실제 규칙: 2시간 · 3분 · 30분');renderMe();
};

/* ---------- 내 책상 (1인칭 화면) ---------- */
const DW=Skin.desk.w,DH=Skin.desk.h;
let deskOn=false;
function deskFit(){
  // 정수 배율로 확대하고, 남는 부분은 장면(벽·책상)을 넓혀서 화면을 꽉 채움
  const st=$('stage'),box=$('deskBox'),sw=st.clientWidth,sh=st.clientHeight;
  let sc=Math.min(sw/DW,sh/DH);if(Skin.scale===1)sc=Math.max(1,Math.floor(sc));
  // 세로 휴대폰: 책상 가운데(시계~포스트잇)를 화면 폭에 맞게 크게 보여주고,
  // 남는 높이는 위(벽)와 아래(책상)에 나눠요
  const tall=!!Skin.mobileW&&sh>sw*1.15;
  if(tall)sc=sw/Skin.mobileW;
  let lw=DW,lh=DH;
  if(Skin.setDeskSize){lw=tall?Skin.mobileW:Math.max(DW,Math.ceil(sw/sc));lh=Math.max(DH,Math.ceil(sh/sc));Skin.setDeskSize(lw,lh,tall)}
  box.style.setProperty('--zs',sc);box.style.width=Math.round(lw*sc)+'px';box.style.height=Math.round(lh*sc)+'px';
  // 휴대폰 책상 화면: 스피커 버튼을 커튼 위 빈 벽으로
  const mb=$('btnMusic');
  if(tall){const r=st.getBoundingClientRect(),top=r.top+(sh-lh*sc)/2;mb.style.top=Math.round(top+8.5*sc-14)+'px';mb.style.right='8px'}else{mb.style.top='';mb.style.right=''}

  deskOverlayPos();
}
function deskV(){return Skin.deskView||{lw:DW,lh:DH,ox:0,oy:0}}
function deskOverlayPos(){
  const d=Skin.desk,v=deskV();if(d.goal){$('deskGoal').style.left=(d.goal.x+v.ox)/v.lw*100+'%';$('deskGoal').style.top=(d.goal.y+v.oy)/v.lh*100+'%'}
  if(d.clock){$('deskClock').style.left=(d.clock.x+v.ox)/v.lw*100+'%';$('deskClock').style.top=(d.clock.y+v.oy)/v.lh*100+'%'}
}
function deskXY(e){const r=$('deskCv').getBoundingClientRect(),v=deskV();return [(e.clientX-r.left)/r.width*v.lw-v.ox,(e.clientY-r.top)/r.height*v.lh-v.oy]}
$('deskCv').addEventListener('click',e=>{if(Skin.deskClick&&Skin.deskClick(...deskXY(e)))drawDesk(frame)});
$('deskCv').addEventListener('mousemove',e=>{$('deskCv').style.cursor=Skin.deskHit&&Skin.deskHit(...deskXY(e))?'pointer':''});
function showDesk(){deskOn=true;$('stage').classList.add('desking');$('stage').scrollLeft=0;$('deskView').hidden=false;deskOverlayPos();deskFit();drawDesk(frame);renderMe()}
function hideDesk(){deskOn=false;const st=$('stage');$('btnMusic').style.top='';$('btnMusic').style.right='';st.classList.remove('desking');$('deskView').hidden=true;st.scrollLeft=(st.scrollWidth-st.clientWidth)/2;renderMe()}
function drawDesk(f){
  if(!deskOn)return;
  Skin.drawDesk($('deskCv'),f,me.state);{const v=deskV();syncZ($('deskBox'),Skin.zSpots.map(p=>({x:p.x+v.ox,y:p.y+v.oy,id:p.id})),v.lw,v.lh)}
  $('deskGoal').textContent=me.goal||'자유 공부';
  $('deskClock').textContent=deskTime(me.ms);
  $('deskZ').hidden=true; // Zzz는 캔버스에 픽셀로 그려요
}
function randLounge(){
  for(let k=0;k<30;k++){const p={x:Math.round(W*.22+Math.random()*W*.56),y:Math.round(64+Math.random()*64)};
    if(Math.abs(p.x-W/2)<22&&p.y>80&&p.y<118)continue;return p}
  return {x:Math.round(W/2)+44,y:112};
}

window.addEventListener('resize',()=>{if(deskOn){deskFit()}});
/* ---------- 공부 기록 (시연: 이 브라우저에 저장, 실제 버전은 계정에 저장) ---------- */
const REC_KEY='yeonhwa-records';
const dkey=d=>`${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;
const dayAdd=(d,n)=>{const c=new Date(d);c.setDate(c.getDate()+n);return c};
let REC=null;
function recLoad(){
  try{REC=JSON.parse(localStorage.getItem(REC_KEY)||'null')}catch(e){REC=null}
  if(!REC||!REC.days){
    // 처음이면 지난 4주 예시 기록을 채워 화면을 보여줘요
    REC={days:{},sample:true};const r=rnd(5),goals=['포토샵 공부','영어 회화','토익 RC'];
    for(let n=27;n>=1;n--){const k=dkey(dayAdd(new Date(),-n)),v=r();if(v<.22)continue;
      const ms=Math.round((.4+v*5.6)*H*(v>.9?1.3:1)),g=goals[Math.floor(r()*3)];
      REC.days[k]={ms,breaks:Math.floor(r()*4),drowsy:Math.floor(r()*2),asked:Math.max(1,Math.floor(ms/7200)),ok:Math.max(1,Math.floor(ms/7200))-(r()<.15?1:0),goals:{[g]:ms}}}
  }
}
function recSave(){try{localStorage.setItem(REC_KEY,JSON.stringify(REC))}catch(e){}}
function today(){const k=dkey(new Date());return REC.days[k]||(REC.days[k]={ms:0,breaks:0,drowsy:0,asked:0,ok:0,goals:{}})}
let recLastMs=0,recDirty=false;
function recTick(){
  const d=me.ms-recLastMs;
  if(d>0){const t=today();t.ms+=d;const g=me.goal||'자유 공부';t.goals[g]=(t.goals[g]||0)+d;recDirty=true}
  recLastMs=me.ms;
}
function recEvent(kind){const t=today();t[kind]=(t[kind]||0)+1;recSave()}
setInterval(()=>{if(recDirty){recDirty=false;recSave()}},5000);
function streak(){
  let n=0,d=new Date();
  if(!((REC.days[dkey(d)]||{}).ms>=60))d=dayAdd(d,-1);
  while((REC.days[dkey(d)]||{}).ms>=60){n++;d=dayAdd(d,-1)}
  let best=0,cur=0;const keys=Object.keys(REC.days).sort();
  if(keys.length){let d0=new Date(keys[0]);const end=new Date();while(d0<=end){if((REC.days[dkey(d0)]||{}).ms>=60){cur++;best=Math.max(best,cur)}else cur=0;d0=dayAdd(d0,1)}}
  return {n,best};
}
const hmK=s=>{s=Math.floor(s);const h=Math.floor(s/H),m=Math.floor(s%H/M);return h?`${h}시간 ${m}분`:m?`${m}분`:`${s}초`};
function openRecords(){
  closePop();recTick();
  const t=today(),s=streak();
  $('rToday').textContent=hmK(t.ms);
  $('rStats').innerHTML=`<li><b>${t.breaks||0}</b>번 휴식</li><li><b>${t.drowsy||0}</b>번 졸음</li><li>집중 확인 <b>${t.ok||0}/${t.asked||0}</b></li>`;
  const gl=Object.entries(t.goals||{}).filter(([,v])=>v>=1).sort((a,b)=>b[1]-a[1]);
  $('rGoals').innerHTML=gl.length?gl.map(([g,v])=>`<li><span></span>${g.replace(/[<>&]/g,'')}<em>${hmK(v)}</em></li>`).join(''):'<li class="small">아직 공부한 내용이 없어요. 자리에 앉으면 기록이 시작돼요.</li>';
  $('rStreak').textContent=s.n;$('rBest').textContent=`최장 ${s.best}일`;
  // 이번 주
  const now=new Date(),wd=(now.getDay()+6)%7,mon=dayAdd(now,-wd),days=[...Array(7)].map((_,i)=>dayAdd(mon,i));
  const last7=[...Array(7)].map((_,i)=>dayAdd(now,i-6));
  const vals=last7.map(d=>(REC.days[dkey(d)]||{}).ms||0),max=Math.max(H*2,...vals);
  const lw=[...Array(7)].map((_,i)=>(REC.days[dkey(dayAdd(now,i-13))]||{}).ms||0).reduce((a,b)=>a+b,0),tw=vals.reduce((a,b)=>a+b,0);
  $('rWeek').innerHTML=last7.map((d,i)=>`<div class="wbar${i===6?' now':''}"><span class="v">${vals[i]>=360?(vals[i]/H).toFixed(1):''}</span><i style="height:${Math.round(vals[i]/max*100)}%"></i><span class="d">${i===6?'오늘':'일월화수목금토'[d.getDay()]}</span></div>`).join('');
  const diff=tw-lw;$('rWeekNote').textContent=`최근 7일 ${hmK(tw)} · 그 전 7일보다 ${diff>=0?hmK(diff)+' 더':hmK(-diff)+' 덜'} 했어요`;
  // 공부 정원 (최근 4주)
  const g=$('rGarden');g.innerHTML='';
  const start=dayAdd(mon,-21);
  for(let i=0;i<28;i++){const d=dayAdd(start,i),ms=(REC.days[dkey(d)]||{}).ms||0,fut=d>now;
    const cell=document.createElement('div');cell.className='gc'+(dkey(d)===dkey(now)?' now':'')+(fut?' future':'');
    cell.title=`${d.getMonth()+1}월 ${d.getDate()}일 · ${ms?hmK(ms):'공부 안 함'}`;
    const c=document.createElement('canvas');c.width=16;c.height=16;cell.appendChild(c);g.appendChild(cell);if(!fut)Skin.drawGardenCell(c,ms)}
  $('rSample').hidden=!REC.sample;
  $('records').hidden=false;$('btnRecOk').focus();
}
function leaveSummary(kicked){
  recTick();recSave();const t=today(),s=streak();
  $('sumTime').textContent=hmK(t.ms);$('sumStreak').textContent=`${s.n}일 연속 공부 중`;
  $('sumTitle').textContent=kicked?'졸음이 길어져 자동으로 퇴실했어요':'오늘도 수고했어요';
  $('summary').hidden=false;
}

$('btnRec').onclick=e=>{e.stopPropagation();openRecords()};
$('btnRecOk').onclick=()=>{$('records').hidden=true};
$('records').addEventListener('click',e=>{if(e.target.id==='records')$('records').hidden=true});
$('sumRec').onclick=()=>{$('summary').hidden=true;openRecords()};
$('sumClose').onclick=()=>{$('summary').hidden=true};
document.addEventListener('keydown',e=>{if(e.key==='Escape'){$('records').hidden=true;$('summary').hidden=true}});
recLoad();
/* ---------- 시작 ---------- */
buildSeats();buildPick();layout();renderMe();
setInterval(tick,250);
setInterval(()=>{frame++;if(!animOn)renderSeats();drawDesk(frame)},600);
setInterval(()=>{if(deskOn&&me.state==='study'){$('deskClock').textContent=deskTime(me.ms)}},250);
setInterval(simStep,4500);
setTimeout(joinSim,6000);setInterval(joinSim,30000);
const acc=loadAcc();
if(acc&&acc.name){me.animal=acc.animal||'cat';me.name=acc.name;me.goal=acc.goal||'';me.provider=LOGIN_ENABLED?(acc.provider||'카카오'):'';renderMe();toast(`${me.name} 님, 어서 오세요!`);openRules(enterRoom)}
else showLogin();
}
