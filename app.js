/* =====================================================================
   연화 기능 (app.js)
   로그인, 이동, 자리, 집중 확인, 응원, 기록, 책상 화면 같은 동작을 담당해요.
   그림은 전부 스킨(Skin)에게 맡겨요. 스킨을 바꿔도 이 파일은 그대로예요.
   ===================================================================== */
{
const $=id=>document.getElementById(id);
let focusOn=false; // 집중 모드: 공부 화면만 꽉 차고 알림·팝업이 안 떠요
const CFG={normal:{check:7200,resp:180,drowsy:1800},demo:{check:15,resp:8,drowsy:15}};
let cfg=CFG.normal; // 시연 모드는 꺼 둠 (켜려면 CFG.demo)
const H=3600,M=60;
// 방 크기와 라운지 위치. PC(가로)는 232 높이 고정, 휴대폰 세로 화면은 화면을 꽉 채우는 세로 배치(3자리 × 4줄)
let HH=232,PORT=false,LY=100,LMIN=60,LMAX=140,RMIN=44,RMAX=186,PR=null;
let W=320;
const SIM_ALL=[
 {seat:0,name:'새벽공부곰',animal:'bear',goal:'공무원 국어',shirt:'#9ec5ff',state:'study',ms:2*H+13*M},
 {seat:1,name:'토익900가자',animal:'bunny',goal:'토익 RC',shirt:'#ffb3c7',state:'study',ms:48*M},
 {seat:3,name:'코테합격',animal:'frog',goal:'알고리즘',shirt:'#ffd98a',state:'break',ms:1*H+31*M},
 {seat:7,name:'국시합격기원',animal:'cat',goal:'국가고시',shirt:'#cdb8f5',state:'drowsy',ms:3*H+5*M},
 {seat:4,name:'임용D-30',animal:'duck',goal:'교육학 논술',shirt:'#a8e0e0',state:'study',ms:5*H+20*M},
 {seat:9,name:'오늘도출석',animal:'hamster',goal:'회계원리',shirt:'#b7e4a8',state:'study',ms:22*M},
 {seat:10,name:'영어쉐도잉',animal:'bluecat',goal:'영어 회화',shirt:'#ffc2a1',state:'study',ms:1*H+2*M},
];
// 시연 이용자(봇): 처음엔 4명, 나중에 3명이 더 들어와 최대 7명.
// 진짜 사람으로 꽉 차지 않는 한 빈자리는 늘 하나 남기고, 사람이 늘면 봇이 하나씩 퇴실해요.
const SIM_MAX=7,SIM_START=['새벽공부곰','코테합격','국시합격기원','임용D-30'];
const sims=SIM_ALL.filter(s=>SIM_START.includes(s.name));
const simPool=SIM_ALL.filter(s=>!SIM_START.includes(s.name)).map(s=>({name:s.name,animal:s.animal,goal:s.goal,shirt:s.shirt}));
const seats=Array(12).fill(null);
sims.forEach(s=>seats[s.seat]=s);
const me={name:'',goal:'',provider:'',animal:'cat',shirt:'#ffd98a',isMe:true,
  where:'out',state:'out',seat:null,inRest:false,res:null,px:160,py:100,ms:0,pending:0,prompt:false,next:0,resp:0,drowsy:0,log:[]};
const pos=i=>{
  if(!PORT){const sp=(W-20)/6;return {x:Math.round(10+(i%6)*sp+(sp-42)/2),y:i<6?16:180,flip:i>=6}}
  const sp=(W-12)/3;return {x:Math.round(6+(i%3)*sp+(sp-42)/2),y:[PR.t0,PR.t1,PR.b0,PR.b1][Math.floor(i/3)],flip:i>=6};
};
// 세로 화면: 책상 사이 빈 틈(세로 길)로 위아래를 오가요
const gapX=x=>{if(!PORT)return x;const sp=(W-12)/3;let best=x,bd=1e9;for(let k=0;k<=3;k++){const g=Math.min(W-14,Math.max(14,Math.round(6+k*sp))),d=Math.abs(g-x);if(d<bd){bd=d;best=g}}return best};
// 자리까지 걷는 길: (자리에서 일어나 통로로) → (세로 길로 위아래 이동) → (그 줄 통로) → 자리
function seatPath(from,si,fromSeat){
  const pts=[from];
  if(fromSeat!=null){pts.push({x:from.x,y:laneOf(fromSeat)})}
  const last=()=>pts[pts.length-1];
  if(si==null)return pts;
  const a=seatAnchor(si),ln=laneOf(si);
  if(PORT&&Math.abs(last().y-ln)>2){const g=gapX((last().x+a.x)/2);pts.push({x:g,y:last().y},{x:g,y:ln})}
  pts.push({x:a.x,y:ln},a);return pts;
}
function loungePath(from,fromSeat,to){
  const pts=[from];
  if(fromSeat!=null){pts.push({x:from.x,y:laneOf(fromSeat)});if(PORT){const l=pts[pts.length-1],g=gapX(l.x);pts.push({x:g,y:l.y},{x:g,y:to.y})}}
  pts.push(to);return pts;
}
const seatAnchor=i=>{const p=pos(i);return {x:p.x+21,y:p.flip?p.y-13:p.y+15}};
const laneOf=i=>{if(!PORT)return i<6?66:146;const r=Math.floor(i/3);return r===0?PR.t0+38:r===1?PR.t1+38:r===2?PR.b0-26:PR.b1-26};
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
  const w={u,pts,len,spawn,done,hall:u===me?(me.inRest?'rest':'hall'):(u.hall||'hall'),t0:performance.now(),dur:reduce?1:Math.max(spawn?700:300,len*13)};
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
    const o={u:w.u,hall:w.hall,x:Math.round(c.x),y:Math.round(c.y),up:c.up,step:Math.floor(c.d/5)%2?1:2};
    if(w.spawn&&c.p<.25){o.spark=c.p/.25;o.sx=w.pts[0].x;o.sy=w.pts[0].y+10;if(c.p<.1)o.hidden=true}
    if(w.u===me&&me.target&&c.p<1)o.target=me.target;
    ws.push(o);
    if(c.p>=1){fin.push(w);return false}return true;
  });
  catUpdate(now);
  const stand=me.where==='lounge'?{u:me,x:me.px,y:me.py}:null;
  const here=me.inRest?'rest':'hall',wsH=ws.filter(o=>o.hall===here),others=standers(here);
  if(me.inRest&&Skin.drawRest)Skin.drawRest({f,now,walkers:wsH,stand,others,npcs:restNpcs(now)});
  else Skin.drawRoom({f,now,cat:CAT,seats:seats.map((u,i)=>Object.assign({i,u},pos(i))),walkers:wsH,stand,others});
  placeMeTag();placeOtherTags(ws,here);syncZ($('map'),Skin.zSpots,W,HH);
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
setInterval(()=>{if(!animOn&&!focusOn&&!document.hidden)drawRoom(frame)},100);
// 책상 화면: 촛불이 일렁이도록 자주 다시 그림
setInterval(()=>{if(deskOn&&!document.hidden)drawDesk(frame)},140);
function onCat(lx,ly){const C=W/2,Y=LY+4;return Math.abs(lx-C)<16&&ly>Y-14&&ly<Y+16}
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
function moveMe(target,si,then){
  if(me.where==='out')return;
  closePop();
  const start=myPos(),fromSeat=me.where==='seat'?me.seat:null;
  walkers=walkers.filter(v=>v.u!==me);
  if(fromSeat!==null){seats[fromSeat]=null;me.prompt=false;me.pending=0;$('check').hidden=true}
  if(me.res!==null&&seats[me.res]===me)seats[me.res]=null;
  me.res=null;me.arriving=false;
  let pts;
  if(si!==null){pts=seatPath(start,si,fromSeat);seats[si]=me;me.arriving=true;me.res=si;me.target=null;me.sAt=Date.now()}
  else{pts=loungePath(start,fromSeat,target);me.target=target}
  me.where='walk';me.seat=null;
  const mw=walk(me,pts,false,()=>{
    me.target=null;
    if(si!==null){me.res=null;me.where='seat';me.seat=si;me.state='study';me.onBreak=false;me.lastSeat=si;me.next=cfg.check;me.prompt=false;me.pending=0;toast(`${si+1}번 자리에 앉았어요. 집중 시작!`);showDesk()}
    else{me.where='lounge';me.state='lounge';me.px=target.x;me.py=target.y;if(then)then()}
  });
  if(then)mw.dur=Math.min(mw.dur,1850); // 다른 방으로 갈 때: 걷기 최대 1.85초 + 전환 화면 1.1초, 어디서 출발해도 3초 안에 도착
  renderSeats();renderMe();
}
function enterRoom(){
  me.where='walk';me.state='lounge';me.ms=me.ms||0;
  const p={x:28,y:LY},st0={x:4,y:LY};
  walk(me,[st0,p],false,()=>{me.where='lounge';me.px=p.x;me.py=p.y});
  renderSeats();renderMe();
}
function free(){if(deskOn)hideDesk();
  walkers=walkers.filter(v=>v.u!==me);
  if(me.where==='seat'&&me.seat!==null)seats[me.seat]=null;
  if(me.res!==null&&seats[me.res]===me)seats[me.res]=null;
  if(me.inRest){me.inRest=false;$('map').classList.remove('resting');document.querySelectorAll('.ranchor').forEach(el=>el.remove())}
  me.res=null;me.arriving=false;me.seat=null;me.where='out';me.state='out';me.prompt=false;me.pending=0;me.target=null;
  $('check').hidden=true;
}
$('room').addEventListener('click',e=>{
  const r=e.currentTarget.getBoundingClientRect();
  {const lx=(e.clientX-r.left)/r.width*W,ly=(e.clientY-r.top)/r.height*HH;if(!me.inRest&&onCat(lx,ly)){catPoke();return}}
  if(me.where==='out'){if(!me.name){showLogin();return}toast('입장하기를 누르면 열람실에 들어가요');return}
  if(deskOn){toast('자리에서 일어나려면 휴식하기를 눌러 주세요');return}
  const lx=(e.clientX-r.left)/r.width*W,ly=(e.clientY-r.top)/r.height*HH;
  if(!me.inRest&&onCat(lx,ly)){catPoke();return}
  if(Skin.drawRest&&ly>LY-10&&ly<LY+44){
    if(!me.inRest&&lx>W-46&&lx<W-10){moveMe({x:W-28,y:LY},null,enterRest);return}
    if(me.inRest&&lx>10&&lx<46){moveMe({x:28,y:LY},null,exitRest);return}
  }
  if(Skin.bookHit&&Skin.bookHit(lx,ly,me.inRest)){closePop();openBook(me.name,toast);return}
  if(me.inRest&&Skin.restFires){const f=Skin.restFires.find(f=>Math.abs(lx-f.x)<=18&&ly>=f.y-30&&ly<=f.y+8);if(f){openFire();return}}
  if(me.inRest&&Skin.restBoard){const b=Skin.restBoard;if(lx>=b.x&&lx<=b.x+b.w&&ly>=b.y&&ly<=b.y+b.h){openNotes();return}}
  const t={x:Math.round(Math.min(W-22,Math.max(22,lx))),y:Math.round(Math.min(me.inRest?RMAX:LMAX,Math.max(me.inRest?RMIN:LMIN,ly-20)))};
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
  const rl=$('restLabel'),rb=$('restBack');
  if(rl){rl.style.left=((W-28)/W*100)+'%';rl.style.top=((LY-12)/HH*100)+'%';rb.style.left=(28/W*100)+'%';rb.style.top=((LY-12)/HH*100)+'%'}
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
  $('seatLeft').textContent=seats.filter(u=>!u).length;
}
function bubble(i,text){const b=document.createElement('span');b.className='bubble';b.textContent=text;seatEls[i].appendChild(b);setTimeout(()=>b.remove(),2600)}
function bubbleMe(text){if(me.where==='seat')bubble(me.seat,text);else if(!$('meTag').hidden){const b=document.createElement('span');b.className='bubble';b.textContent=text;$('meTag').appendChild(b);setTimeout(()=>b.remove(),2600)}}
let toastT;
function toast(t){if(focusOn)return;const el=$('toast');el.textContent=t;el.hidden=false;clearTimeout(toastT);toastT=setTimeout(()=>el.hidden=true,2800)}

/* ---------- HUD ---------- */
function renderMe(){
  {const tt=$('roomTitle');tt.textContent=me.inRest?'휴게실':'스터디홀';tt.hidden=false}
  $('btnFocus').hidden=!deskOn||me.state!=='study'
  $('myTime').textContent=hms(me.ms);
  const st=me.where==='seat'?me.state:me.where;
  const pill=$('myPill');pill.className='pill '+(st==='out'?'empty':st==='walk'?'lounge':st);
  if(me.onBreak&&me.where!=='seat'&&st!=='out')pill.className='pill break';
  pill.textContent=me.where==='seat'?`${me.seat+1}번 · ${label[st]}`:(me.name&&st==='out'?'퇴실':me.onBreak?(me.inRest?'휴게실 · 휴식 중':'휴식 중'):me.inRest?'휴게실':label[st]);
  const bm=$('btnMain');
  if(!me.name){bm.disabled=false;bm.textContent='입장하기'}
  else if(st==='out'){bm.disabled=false;bm.textContent='입장하기'}
  else if(st==='study'){bm.disabled=!!me.prompt;bm.textContent='휴식하기'}
  else if(st==='drowsy'){bm.disabled=false;bm.textContent='일어났어요'}
  else if(me.onBreak){bm.disabled=false;bm.textContent='다시 공부하기'}
  else if(me.inRest){bm.disabled=me.where==='walk';bm.textContent='스터디홀 가기'}
  else{bm.disabled=!Skin.drawRest;bm.textContent='휴게실 가기'}
  $('btnLeave').disabled=!(me.where==='seat'||(me.onBreak&&st!=='out'));
  if($('goalForm').hidden)$('goalText').textContent=me.name?(me.goal||'자유 공부'):'-';
  $('btnGoal').disabled=!me.name;
  $('acctText').textContent=me.name?(me.provider?`${me.provider} 계정 · ${me.name}`:`닉네임 · ${me.name}`):(LOGIN_ENABLED?'로그인 전':'입장 전');
  $('btnLogout').textContent=LOGIN_ENABLED?'로그아웃':'닉네임 바꾸기';
  $('btnLogout').hidden=!me.name;
  const demo=$('demo').checked;
  $('myNote').innerHTML=st==='study'?(demo&&!me.prompt?`다음 확인까지 <span class="nextcheck">${ms_(me.next)}</span>`:'공부 시간은 확인에 응답할 때마다 인증돼요.')
    :st==='break'?'휴식 중에는 시간이 쌓이지 않아요.':st==='drowsy'?'졸음 상태에서는 시간이 쌓이지 않아요.'
    :st==='out'?(me.name?'입장하기를 누르면 라운지에 내 캐릭터가 나타나요.':(LOGIN_ENABLED?'로그인하면 라운지에 내 캐릭터가 나타나요.':'닉네임을 정하면 라운지에 내 캐릭터가 나타나요.'))
    :me.onBreak?'휴식 중이라 공부 시간이 멈춰 있어요. 다시 공부하기를 누르면 자리로 돌아가요. 자리는 맡아 두지 않아요.'
    :me.inRest?'포스트잇 보드를 누르면 방명록이 열려요. 휴게실에서는 공부 시간이 쌓이지 않아요.'
    :'바닥을 누르면 걸어가고, 빈자리를 누르면 앉아요. 오른쪽 카펫을 누르면 휴게실로 가요.';
  $('drowsyBar').hidden=st!=='drowsy';
  $('drowsyLeft').textContent=ms_(me.drowsy);
  if(me.prompt)$('checkLeft').textContent=ms_(me.resp);
  pub();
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
function goDrowsy(){recEvent('drowsy');me.ms+=me.pending;me.prompt=false;me.pending=0;me.state='drowsy';me.drowsy=cfg.drowsy;$('check').hidden=true;renderSeats();renderMe()}
function wake(){if(me.state!=='drowsy')return;me.state='study';me.next=cfg.check;toast('다시 집중해볼까요?');renderSeats();renderMe()}
function kick(){leaveToLounge(true)}

/* ---------- 자리 누르기 ---------- */
const pop=$('pop');
function closePop(){pop.hidden=true}
function onSeat(i,el,e){
  e.stopPropagation();const u=seats[i];
  if(me.where==='out'){if(!me.name){showLogin();return}toast('입장하기를 누르면 열람실에 들어가요');return}
  if(!u){if(deskOn){toast('자리를 옮기려면 먼저 휴식하기를 눌러 주세요');return}moveMe(null,i);return}
  if(u.isMe){closePop();return}
  if(u.arriving)return;
  const opts=[['화이팅!','화이팅'],['수고했어요','수고했어요']];
  if(u.state==='drowsy')opts.unshift(['깨우기','일어나요!']);
  pop.innerHTML=`<span class="who">${u.name} 님 · ${u.goal}</span>`+opts.map(o=>`<button type="button" data-a="${o[0]}" data-b="${o[1]}">${o[0]}</button>`).join('');
  pop.querySelectorAll('button').forEach(b=>b.onclick=ev=>{
    ev.stopPropagation();bubble(i,b.dataset.b);closePop();
    if(u.remote){Net.send({k:'cheer',to:u.id,seat:i,name:me.name,a:b.dataset.a,b:b.dataset.b});return}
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
  const live=sims.filter(s=>s.seat>=0&&seats[s.seat]===s&&!s.arriving);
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
simPool.push(
 {name:'단어외우는중',animal:'bunny',goal:'JLPT N2',shirt:'#a8e0e0'},
 {name:'수능D-200',animal:'bear',goal:'수학 미적분',shirt:'#ffd98a'},
 {name:'개발자지망생',animal:'frog',goal:'자바스크립트',shirt:'#cdb8f5'},
 {name:'자격증러',animal:'hamster',goal:'정보처리기사',shirt:'#ffb3c7'},
);
const seatedSims=()=>sims.filter(s=>s.seat>=0&&seats[s.seat]===s);
const emptySeats=()=>seats.map((u,i)=>u?-1:i).filter(i=>i>=0);
function joinSim(){
  // 봇이 들어와도 빈자리가 하나는 남을 때만 입장
  const empty=emptySeats();
  if(seatedSims().length>=SIM_MAX||empty.length<2||!simPool.length)return;
  const i=empty[Math.floor(Math.random()*empty.length)],n=simPool.shift();
  const s={...n,seat:i,state:'study',ms:0,arriving:true};sims.push(s);seats[i]=s;
  walk(s,[{x:4,y:LY},...seatPath({x:30,y:LY},i,null)],false,()=>bubble(i,'잘 부탁해요'));
  toast(`${s.name} 님이 입장했어요`);renderSeats();
}
function retireSim(s){
  const k=sims.indexOf(s);if(k>=0)sims.splice(k,1);s.seat=-1;
  simPool.push({name:s.name,animal:s.animal,goal:s.goal,shirt:s.shirt});
}
function leaveSim(){
  // 빈자리가 없으면 봇 한 명이 인사하고 입구로 걸어 나가요 (자리는 바로 비어요)
  const c=seatedSims().filter(s=>!s.arriving);if(!c.length)return;
  const s=c[Math.floor(Math.random()*c.length)],i=s.seat,a=seatAnchor(i);
  seats[i]=null;retireSim(s);bubble(i,'수고했어요');
  if(!me.inRest)walk(s,[...loungePath(a,i,{x:30,y:LY}),{x:4,y:LY}],false,null);
  renderSeats();
}
let balT=0;
function balanceSims(){
  if(emptySeats().length>0||!seatedSims().length){balT=0;return}
  if(!balT){balT=performance.now();return}
  if(performance.now()-balT>900){balT=0;leaveSim()}
}

/* ---------- 실시간 접속자 (Supabase) ---------- */
// 다른 사람들은 remotes에 모여요. 자리에 앉으면 seats에도 들어가서 시연 이용자와 똑같이 그려져요.
const remotes=new Map(),JOIN_AT=Date.now();
function pub(){
  const where=me.where==='out'||!me.name?'out':me.where==='seat'?'seat':'lounge';
  const tgt=me.target||{x:me.px,y:me.py},seat=me.where==='seat'?me.seat:me.res;
  Net.update({name:me.name,goal:me.goal,where,hall:me.inRest?'rest':'hall',seat:where==='out'?null:(seat==null?null:seat),
    state:me.where==='seat'?me.state:(me.onBreak?'break':'lounge'),sAt:me.sAt||0,at:JOIN_AT,xr:+(tgt.x/W).toFixed(4),y:Math.round(tgt.y),dy:Math.round(tgt.y-LY),ms:Math.floor(me.ms),msAt:Date.now()});
}
function standers(here){
  const out=[];remotes.forEach(u=>{if(u.where==='lounge'&&u.hall===here&&!walkers.some(w=>w.u===u))out.push({u,x:u.px,y:u.py})});return out;
}
function placeOtherTags(ws,here){
  const box=$('map'),seen=new Set();
  const put=(u,x,y)=>{seen.add(u.id);let t=box.querySelector(`.otag[data-id="${u.id}"]`);
    if(!t){t=document.createElement('span');t.className='metag otag';t.dataset.id=u.id;box.appendChild(t)}
    if(t.dataset.l!==u.name){t.dataset.l=u.name;t.textContent=u.name}
    t.style.left=(x/W*100)+'%';t.style.top=((y+23)/HH*100)+'%'};
  ws.forEach(o=>{if(o.u.remote&&o.hall===here&&!o.hidden)put(o.u,o.x,o.y)});
  standers(here).forEach(o=>{if(!seen.has(o.u.id))put(o.u,o.x,o.y)});
  box.querySelectorAll('.otag').forEach(t=>{if(!seen.has(t.dataset.id))t.remove()});
}
function freeSeatOf(u){if(u.seat!=null&&seats[u.seat]===u)seats[u.seat]=null}
function claimSeat(u,si){
  const cur=seats[si];
  if(cur&&cur!==u){
    if(cur===me){if((me.sAt||0)<=(u.sAt||0))return false;leaveToLounge(false,true);toast('다른 분이 먼저 앉은 자리라 라운지로 나왔어요')}
    else if(cur.remote){if((cur.sAt||0)<=(u.sAt||0))return false}
    else retireSim(cur); // 시연 이용자는 자리를 비켜줘요
  }
  seats[si]=u;return true;
}
let firstSync=true;
function applyPeer(s){
  let u=remotes.get(s.id),fresh=false;
  if(u)u.goneAt=0;
  if(u&&u.t&&s.t&&s.t<u.t)return; // 이미 받은 더 새로운 상태가 있으면 무시
  if(!u){u={id:s.id,remote:true,where:'out',hall:'hall',seat:null,px:28,py:LY,animal:'cat',shirt:'#ffd98a'};remotes.set(s.id,u);fresh=true}
  u.t=s.t||u.t;u.goneAt=0;
  const was={where:u.where,hall:u.hall,seat:u.seat,px:u.px,py:u.py};
  Object.assign(u,{name:s.name||'익명',goal:s.goal||'',state:s.state,sAt:s.sAt||0,
    ms:(s.ms||0)+(s.state==='study'&&s.where==='seat'?Math.max(0,(Date.now()-(s.msAt||Date.now()))/1000):0)});
  const here=me.inRest?'rest':'hall',show=!firstSync&&!document.hidden;
  const cancel=()=>{walkers=walkers.filter(w=>w.u!==u)};
  const pos0=()=>{const w=walkers.find(v=>v.u===u);if(w&&w.cur)return {x:w.cur.x,y:w.cur.y};if(was.where==='seat'&&was.seat!=null)return seatAnchor(was.seat);return {x:was.px,y:was.py}};
  if(s.where==='out'){cancel();freeSeatOf(u);u.where='out';u.seat=null;return}
  if(s.where==='seat'&&s.seat!=null){
    if(was.where==='seat'&&was.seat===s.seat&&seats[s.seat]===u){u.where='seat';u.hall='hall';return}
    if(!claimSeat(u,s.seat)){freeSeatOf(u);u.where='out';u.seat=null;return}
    if(was.seat!=null&&was.seat!==s.seat&&seats[was.seat]===u)seats[was.seat]=null;
    const from=pos0(),a=seatAnchor(s.seat);u.seat=s.seat;u.hall='hall';u.where='seat';cancel();
    const near=was.where!=='out'&&was.hall==='hall';
    if(show&&here==='hall'){u.arriving=true;const pts=near?seatPath(from,s.seat,was.where==='seat'?was.seat:null):[{x:4,y:LY},...seatPath({x:30,y:LY},s.seat,null)];
      walk(u,pts,false,()=>{u.arriving=false;if(!near)bubble(s.seat,'잘 부탁해요')});if(!near)toast(`${u.name} 님이 입장했어요`)}
    return;
  }
  // 라운지·휴게실에 서 있거나 걸어가는 중
  freeSeatOf(u);u.seat=null;u.arriving=false;
  const ty=s.dy!=null?LY+s.dy:(s.y||LY),to={x:Math.round(Math.min(W-22,Math.max(22,s.xr!=null?s.xr*W:(s.x||28)))),y:Math.round((s.hall||'hall')==='rest'?Math.min(RMAX,Math.max(RMIN,ty)):Math.min(LMAX,Math.max(LMIN,ty)))},hall=s.hall||'hall';
  const moved=to.x!==was.px||to.y!==was.py||hall!==was.hall||was.where!=='lounge';
  u.where='lounge';
  if(!moved)return;
  const from=pos0();cancel();u.hall=hall;u.px=to.x;u.py=to.y;
  if(!show||hall!==here)return;
  if(was.where==='out'||was.hall!==hall){
    const door=hall==='rest'?{x:28,y:LY}:(was.hall==='rest'?{x:W-28,y:LY}:{x:4,y:LY});
    walk(u,[door,to],hall==='rest'||was.hall==='rest',null);
    if(was.where==='out')toast(`${u.name} 님이 들어왔어요`);
  }else walk(u,was.where==='seat'?loungePath(from,was.seat,to):[from,to],false,null);
}
// 잠깐 연결이 끊긴 사람(휴대폰 화면 꺼짐 등)은 바로 지우지 않고 잠시 기다려요
const GRACE_SEAT=120000,GRACE_LOUNGE=45000;
function dropPeer(k){const u=remotes.get(k);if(!u)return;walkers=walkers.filter(w=>w.u!==u);freeSeatOf(u);remotes.delete(k)}
Net.on('sync',list=>{
  const ids=new Set(list.map(s=>s.id)),now=Date.now();
  remotes.forEach((u,k)=>{if(!ids.has(k)&&!u.goneAt&&u.where!=='out')u.goneAt=now;if(!ids.has(k)&&u.where==='out')dropPeer(k)});
  list.forEach(applyPeer);firstSync=false;
  renderSeats();
});
Net.on('peer',s=>{applyPeer(s);firstSync=false;renderSeats()});
Net.on('bye',k=>{dropPeer(k);renderSeats()});
setInterval(()=>{const now=Date.now();let ch=false;
  remotes.forEach((u,k)=>{if(u.goneAt&&now-u.goneAt>(u.where==='seat'?GRACE_SEAT:GRACE_LOUNGE)){dropPeer(k);ch=true}});
  if(ch)renderSeats()},5000);
Net.on('event',p=>{
  if(p.k!=='cheer')return;
  const u=remotes.get(p.from);
  if(p.to===Net.id){
    if(p.a==='깨우기'&&me.where==='seat'&&me.state==='drowsy'){bubbleMe('일어나요!');addLog(p.name,'깨우기');toast(`${p.name} 님이 깨우기를 보냈어요`)}
    else{bubbleMe(p.b);addLog(p.name,p.b);toast(`${p.name} 님이 '${p.b}' 응원을 보냈어요`)}
  }else if(p.seat!=null&&seats[p.seat]&&!me.inRest)bubble(p.seat,p.b);
  if(u&&u.seat!=null&&seats[u.seat]===u&&!me.inRest&&p.to!==Net.id){} // 보낸 사람 쪽 말풍선은 생략
});
Net.on('status',st=>{document.documentElement.dataset.net=st});

/* ---------- 시계 ---------- */
let last=performance.now();
function tick(){
  const now=performance.now(),dt=Math.min(2,(now-last)/1000);last=now;
  sims.forEach(s=>{if(s.state==='study'&&seats[s.seat]===s&&!s.arriving)s.ms+=dt});
  remotes.forEach(u=>{if(u.state==='study'&&u.seat!=null&&seats[u.seat]===u&&!u.arriving)u.ms+=dt});
  if(me.where==='seat'){
    if(me.state==='study'){
      if(me.prompt){me.pending+=dt;me.resp-=dt;if(me.resp<=0){goDrowsy();toast('응답이 없어 졸음 상태가 됐어요')}}
      else{me.ms+=dt;me.next-=dt;if(me.next<=0&&!focusOn){me.prompt=true;me.resp=cfg.resp;recEvent('asked');closePop();$('check').hidden=false;$('btnConfirm').focus()}}
    }else if(me.state==='drowsy'){me.drowsy-=dt;if(me.drowsy<=0)kick()}
  }
  recTick();
  const d=new Date();$('clock').textContent=String(d.getHours()).padStart(2,'0')+':'+String(d.getMinutes()).padStart(2,'0');
  renderMe();
}

/* ---------- 화면 크기에 맞추기 ---------- */
let lastW=0;
// 세로 화면 배치 계산: 위 2줄(뒷모습) · 가운데 라운지 · 아래 2줄(앞모습)
function portGeo(){const TOP=52;PR={t0:TOP,t1:TOP+66,b1:HH-52,b0:HH-118};LMIN=PR.t1+44;LMAX=PR.b0-40;LY=Math.round((LMIN+LMAX)/2);RMIN=56;RMAX=HH-46}
function landGeo(){PR=null;LY=100;LMIN=60;LMAX=140;RMIN=44;RMAX=186}
function layout(){
  if(focusOn)return; // 집중 모드에서는 라운지가 안 보여요
  const st=$('stage');
  const port=innerWidth<640&&innerHeight>innerWidth*1.1;
  document.body.classList.toggle('port',port);
  // 반반 화면: 휴대폰은 방 크기를 그대로 두고 위아래로 밀어서 보고, PC는 방 전체가 위쪽 절반에 들어가요
  const sw=st.clientWidth,sh=st.clientHeight+(deskOn&&port?$('deskView').offsetHeight:0);
  // 긴 휴대폰은 공부 화면을 큰 세로 장면에 딱 맞는 높이로 (빈 벽이 남지 않게)
  {const need=Math.ceil(sw*170/(Skin.mobileW||186)),fit=deskOn&&port&&sh*.56>=need;$('deskView').style.flex=fit?`0 0 ${need+3}px`:''}
  let s,nw,nh;
  // PC 반반 화면(좌우): 왼쪽 칸이 길쭉하면 휴대폰처럼 3자리×4줄로 배치해서 꽉 채워요
  const tallMap=port||(deskOn&&sw<sh*1.15);
  if(tallMap){s=Math.min(sw/230,sh/392);nw=Math.floor(sw/s);nh=Math.floor(sh/s)}
  else if(deskOn){nh=232;s=Math.min(sw/300,sh/nh);nw=Math.max(300,Math.floor(sw/s))}
  else{nh=232;s=Skin.scale===1?Math.max(2,Math.floor(sh/nh)):Math.max(1.6,sh/nh);nw=Math.max(300,Math.min(520,Math.floor(sw/s)))}
  if(nw!==W||nh!==HH||tallMap!==PORT||!lastW){
    walkers.forEach(w=>{w.u.arriving=false;w.done&&w.done()});walkers=[];
    const fx=me.px/W,fy=me.py-LY,oW=W,oLY=LY;
    PORT=tallMap;W=nw;HH=nh;if(PORT)portGeo();else landGeo();
    Skin.resize(W,HH,{port:PORT,LY,LMIN,LMAX,TOP:PORT?48:0,fig:PORT?1.1:1,rows:PORT?[PR.t0,PR.t1,PR.b0,PR.b1]:null});placeSeats();
    me.px=Math.min(W-22,Math.max(22,Math.round(fx*W)));me.py=Math.min(me.inRest?RMAX:LMAX,Math.max(me.inRest?RMIN:LMIN,LY+fy));
    remotes.forEach(u=>{if(u.where==='lounge'){const r=u.hall==='rest';u.px=Math.min(W-22,Math.max(22,Math.round(u.px/oW*W)));u.py=Math.min(r?RMAX:LMAX,Math.max(r?RMIN:LMIN,u.py-oLY+LY))}});
  }
  lastW=sw;
  // 방 이름 자막은 지도 안에 붙여 둬요 (화면을 확대·축소해도 같이 움직여요)
  {const tt=$('roomTitle'),mp=$('map');if(tt.parentNode!==mp)mp.appendChild(tt);const off=Math.max(0,(sh-Math.round(HH*s))/2);tt.style.top=Math.round(tallMap?(port?32:Math.round(24*s-15)):Math.max(3,off/2-15)-off)+'px'}
  const m=$('map');m.style.setProperty('--zs',s);m.style.width=Math.round(W*s)+'px';m.style.height=Math.round(HH*s)+'px';
  renderSeats();
  st.scrollLeft=(st.scrollWidth-st.clientWidth)/2;
  // 반반 화면: 위쪽 자리(1~6번)면 방 위쪽, 아래쪽 자리(7~12번)면 방 아래쪽만 보여줘요
  st.scrollTop=deskOn&&me.seat>=6?st.scrollHeight:0;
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
  if(sims.some(s=>s.name===n)||simPool.some(s=>s.name===n)||[...remotes.values()].some(u=>u.name===n&&u.where!=='out')){err.textContent='이미 다른 사람이 쓰고 있는 닉네임이에요.';err.hidden=false;$('nick').focus();return}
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
$('btnName').onclick=e=>{e.stopPropagation();if(me.name)openEdit();else showLogin()};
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
  if(me.onBreak&&me.where!=='seat'&&me.where!=='out'){backToStudy();return}
  if(me.inRest){if(me.where!=='walk')moveMe({x:28,y:LY},null,exitRest);return}
  const st=me.where==='seat'?me.state:me.where;
  if(st==='out'){enterRoom();return}
  if(st==='study'&&!me.prompt){startBreak();return}
  else if(st==='break'){me.state='study';me.next=Math.max(me.next,1);toast('다시 집중 시작!')}
  else if(st==='drowsy'){wake();return}
  else if(Skin.drawRest&&(st==='lounge'||st==='walk')){moveMe({x:W-28,y:LY},null,enterRest);return}
  else if(st==='lounge'||st==='walk'){
    const p=myPos();let best=-1,bd=1e9;
    seats.forEach((u,i)=>{if(u)return;const a=seatAnchor(i),d=Math.hypot(a.x-p.x,a.y-p.y);if(d<bd){bd=d;best=i}});
    if(best>=0)moveMe(null,best);return;
  }
  renderSeats();renderMe();
};
// 휴식: 타이머는 멈추고 자리에서 일어나 라운지로 나와요. 자리는 맡아 두지 않아요.
function startBreak(){
  const si=me.seat;if(si==null)return;
  recEvent('breaks');if(deskOn)hideDesk();
  me.onBreak=false;me.lastSeat=si; // 휴식하기 = 퇴실
  const a=seatAnchor(si);moveMe({x:Math.round(Math.min(W-24,Math.max(24,a.x))),y:si<6?LMIN+24:LMAX-16},null);
  leaveSummary(false);
}
// 다시 공부하기: 원래 자리가 비어 있으면 그 자리로, 아니면 가까운 빈자리로. 꽉 찼으면 기다려요.
function backToStudy(){
  if(me.where==='walk'&&!me.inRest)return;
  let si=me.lastSeat;
  if(si==null||seats[si]){const p=me.inRest?{x:W-28,y:LY}:myPos();let bd=1e9;si=-1;
    seats.forEach((u,i)=>{if(u)return;const a=seatAnchor(i),d=Math.hypot(a.x-p.x,a.y-p.y);if(d<bd){bd=d;si=i}})}
  if(si<0){toast('지금은 빈자리가 없어요. 자리가 나면 다시 눌러 주세요');return}
  if(me.inRest){if(me.where==='walk')return;moveMe({x:28,y:LY},null,()=>exitRest(()=>backToStudy()));return}
  moveMe(null,si);
}
function leaveToLounge(kicked,quiet){
  if(deskOn)hideDesk(); // 방 배치를 먼저 원래대로 돌린 다음 위치를 계산해요
  if(me.where!=='seat'&&me.res==null&&me.onBreak){me.onBreak=false;renderSeats();renderMe();if(!quiet)leaveSummary(kicked);return}
  const si=me.where==='seat'?me.seat:me.res;
  const a=si!=null?seatAnchor(si):{x:28,y:LY};
  free();
  me.where='lounge';me.state='lounge';me.px=Math.round(a.x);me.py=si!=null?Math.min(LMAX,Math.max(LMIN,laneOf(si))):LY;
  renderSeats();renderMe();if(!quiet)leaveSummary(kicked);
}
$('btnLeave').onclick=()=>leaveToLounge(false);
$('btnReenter').onclick=()=>{$('kicked').hidden=true;enterRoom()};
$('demo').onchange=e=>{
  cfg=e.target.checked?CFG.demo:CFG.normal;
  if(me.where==='seat'){me.next=cfg.check;if(me.prompt)me.resp=cfg.resp;if(me.state==='drowsy')me.drowsy=cfg.drowsy}
  toast(e.target.checked?'시연 모드: 시간을 짧게 줄였어요':'실제 규칙: 2시간 · 3분 · 30분');renderMe();
};

/* ---------- 휴게실 ---------- */
// 휴게실 사람들: 위치는 스킨이 모닥불·스낵바 배치에 맞춰 정해요 (발 위치)
const restJu=[];
function restNpcs(now){return (Skin.restSpots||[]).map((p,i)=>{const ju=restJu[i]||0,k=ju>now?1-(ju-now)/700:0;return {x:p.x,y:p.y-21,back:p.back,j:k>0?Math.round(Math.sin(Math.PI*k)*7):0}})}
const REST_TALK=['화이팅!','간식 먹고 해요','수고했어요','오늘도 파이팅!','같이 힘내요','응원해요!','쉬엄쉬엄 해요','불멍 중'];
function restTalk(){
  if(!me.inRest||document.hidden)return;
  const sp=Skin.restSpots||[];if(!sp.length)return;
  const i=Math.floor(Math.random()*sp.length),p=sp[i];restJu[i]=performance.now()+700;
  const a=document.createElement('span');a.className='ranchor';a.style.left=(p.x/W*100)+'%';a.style.top=((p.y-21)/HH*100)+'%';
  const b=document.createElement('span');b.className='bubble';b.textContent=REST_TALK[Math.floor(Math.random()*REST_TALK.length)];
  a.appendChild(b);$('map').appendChild(a);setTimeout(()=>a.remove(),2600);
}
setInterval(restTalk,2000);
// 방 이동 전환 화면: 0.2초 동안 어두워지며 방 이름 카드가 뜨고, 그 사이 방이 바뀐 뒤 다시 밝아져요
let rfBusy=false;
function roomFade(name,swap){
  const o=$('roomFade');if(!o||rfBusy){swap();return}
  rfBusy=true;$('rfName').textContent=name;
  const cv=$('rfCat'),g=cv.getContext('2d');let k=0;
  const drawCat=()=>{const s=Skin.sprite&&Skin.sprite('cWalk'+(k++%2));if(s){g.clearRect(0,0,cv.width,cv.height);g.drawImage(s,0,0)}};
  drawCat();const ci=setInterval(drawCat,130);
  o.hidden=false;void o.offsetWidth;o.classList.add('on');
  setTimeout(swap,230);
  setTimeout(()=>{o.classList.add('done');o.classList.remove('on');setTimeout(()=>{o.hidden=true;o.classList.remove('done');clearInterval(ci);rfBusy=false},220)},880);
}
function enterRest(){roomFade('휴게실',enterRestNow)}
function enterRestNow(){
  me.inRest=true;$('map').classList.add('resting');me.where='walk';
  walk(me,[{x:28,y:LY},{x:56,y:LY+8}],true,()=>{me.where='lounge';me.px=56;me.py=LY+8});
  renderSeats();renderMe();setTimeout(restTalk,600);
}
function exitRest(then){roomFade('스터디홀',()=>exitRestNow(then))}
function exitRestNow(then){
  me.inRest=false;$('map').classList.remove('resting');document.querySelectorAll('.ranchor').forEach(el=>el.remove());
  me.where='walk';walk(me,[{x:W-28,y:LY},{x:W-56,y:LY+4}],true,()=>{me.where='lounge';me.px=W-56;me.py=LY+4;if(then)then()});
  toast('스터디홀로 돌아왔어요');renderSeats();renderMe();
}

/* ---------- 방명록 (휴게실 포스트잇 보드) ---------- */
// 지금은 남긴 쪽지가 이 브라우저에만 저장돼요. 서버(Supabase)를 붙이면 모두의 쪽지가 함께 보여요.
const NOTE_COLORS=['#fff3a8','#ffd6e2','#c8f2df','#cfe6ff','#e4d8ff','#ffe0c2','#e2f7c0','#fff8e6'];
const NOTE_SAMPLE=[
 {t:'공부하다 지칠 때 다들 뭐 해요?\n저는 모닥불 앞에서 불멍해요',c:'#ffe0c2',n:'불멍러'},
 {t:'시험 끝나면 제일 먼저 하고 싶은 거 하나씩 적고 가요!',c:'#c8f2df',n:'수능D-200'},
 {t:'오늘 목표 다 못 채워도 괜찮아요.\n내일의 내가 이어서 할 거니까',c:'#fff3a8',n:'새벽공부곰'},
 {t:'토익 900 찍고 다시 올게요\n다들 화이팅!!',c:'#cfe6ff',n:'토익900가자'},
 {t:'새벽 2시까지 같이 공부해준 3번 자리 분 고마워요',c:'#ffd6e2',n:'코테합격'},
 {t:'여러분 최애 공부 간식은 뭔가요?\n저는 초코 브라우니',c:'#e4d8ff',n:'오늘도출석'},
 {t:'합격하면 이 보드에 꼭 후기 남길게요',c:'#e2f7c0',n:'임용D-30'},
 {t:'혼자였으면 진작 잤을 텐데\n여기 있으니까 버텨져요',c:'#fff8e6',n:'영어쉐도잉'},
 {t:'작심삼일도 열 번 하면 한 달이래요',c:'#fff3a8',n:'단어외우는중'},
 {t:'오늘 처음 왔어요.\n조용해서 너무 좋다',c:'#cfe6ff',n:'개발자지망생'},
 {t:'공부하는 이유를 한 줄로 적어볼까요?\n나는 "내가 나를 믿고 싶어서"',c:'#ffd6e2',n:'자격증러'},
 {t:'캣타워 냥이 꼬리 흔드는 거 보다가 10분 지났어요...',c:'#c8f2df',n:'국시합격기원'},
];
const NOTE_KEY='yeonhwa-notes';
const PASTEL={'#ffe14d':'#fff3a8','#ff8fb0':'#ffd6e2','#7fe0b8':'#c8f2df','#7ec4ff':'#cfe6ff','#c9a8ff':'#e4d8ff','#ffb46a':'#ffe0c2','#b8f06a':'#e2f7c0','#fff6dc':'#fff8e6'};
function loadNotes(){try{const a=JSON.parse(localStorage.getItem(NOTE_KEY)||'[]');return Array.isArray(a)?a.map(n=>Object.assign(n,{c:PASTEL[n.c]||n.c})):[]}catch(e){return []}}
function saveNotes(){try{localStorage.setItem(NOTE_KEY,JSON.stringify(myNotes.slice(0,50)))}catch(e){}}
let myNotes=loadNotes(),noteBusy=false;
// 서버(Supabase notes 테이블)에 붙으면 모두의 쪽지를 같이 봐요. 연결이 안 되면 이 브라우저의 쪽지만 보여요.
let sharedNotes=[],notesOnline=false,lastNoteAt=(()=>{try{return +localStorage.getItem('yeonhwa-note-at')||0}catch(e){return 0}})();
const allNotes=()=>[...(notesOnline?sharedNotes:myNotes),...NOTE_SAMPLE];
async function fetchNotes(){
  const db=Net.db;if(!db)return false;
  try{const {data,error}=await db.from('notes').select('body,color,name,created_at').order('created_at',{ascending:false}).limit(60);
    if(error||!data)return false;
    sharedNotes=data.map(r=>({t:r.body,c:r.color,n:r.name,d:Date.parse(r.created_at)}));notesOnline=true;return true}catch(e){return false}
}
function scatterPile(){
  $('pile').querySelectorAll('.pnote').forEach(el=>{el.style.left=(3+Math.random()*78)+'%';el.style.top=(4+Math.random()*64)+'%';el.style.transform=`rotate(${Math.round(Math.random()*44-22)}deg)`});
}
function renderPile(){
  const p=$('pile');p.querySelectorAll('.pnote,.bignote').forEach(el=>el.remove());p.classList.remove('dim');
  allNotes().slice(0,18).forEach((n,i)=>{const d=document.createElement('div');d.className='pnote';d.style.background=n.c;d.dataset.i=i;
    d.innerHTML='<i style="top:28px"></i><i style="top:40px"></i><i style="top:52px;right:30px"></i>';p.appendChild(d)});
  scatterPile();
}
function closeBig(){clearTimeout(blendT);const p=$('pile');p.querySelectorAll('.pnote').forEach(el=>{if(el.style.opacity==='0')el.style.opacity=''});const b=p.querySelector('.bignote');if(b)b.remove();p.classList.remove('dim')}
function showNote(n){
  const p=$('pile');closeBig();
  const b=document.createElement('div');b.className='bignote';b.style.background=n.c;b.title='누르면 닫혀요';
  const t=document.createElement('div');t.textContent=n.t;
  const m=document.createElement('span');m.className='meta';m.textContent='- '+(n.n||'익명');
  if(n.t.length>55)b.classList.add('long');
  b.append(t,m);b.onclick=closeBig;p.classList.add('dim');p.appendChild(b);
}
function shuffleDraw(){
  if(noteBusy)return;noteBusy=true;closeWrite();closeBig();$('btnShuffle').disabled=true;
  const p=$('pile'),els=[...p.querySelectorAll('.pnote')];
  const done=()=>{noteBusy=false;$('btnShuffle').disabled=false};
  if(!els.length){done();return}
  // 카드 섞기: 한 번 크게 움직였다가 새 자리로, 부드러운 ease-in-out 한 번
  const rp=()=>({l:3+Math.random()*78,t:4+Math.random()*64,r:Math.round(Math.random()*36-18)});
  const anims=els.map(el=>{
    const from={l:parseFloat(el.style.left)||40,t:parseFloat(el.style.top)||40,r:parseFloat((el.style.transform.match(/-?[\d.]+/)||[0])[0])};
    const mid=rp(),end=rp();
    el.style.transition='none';el.style.left=end.l+'%';el.style.top=end.t+'%';el.style.transform=`rotate(${end.r}deg)`;
    return el.animate([from,mid,end].map(q=>({left:q.l+'%',top:q.t+'%',transform:`rotate(${q.r}deg)`})),
      {duration:1300+Math.random()*250,delay:Math.random()*120,easing:'cubic-bezier(.45,.05,.55,.95)',fill:'backwards'});
  });
  setTimeout(()=>els.forEach(el=>{el.style.zIndex=1+Math.floor(Math.random()*3)}),650); // 중간에 한 번만 위아래 순서 바뀜
  Promise.all(anims.map(an=>an.finished.catch(()=>{}))).then(()=>{
    els.forEach(el=>{el.style.zIndex='';el.style.transition=''});
    const el=els[Math.floor(Math.random()*els.length)];
    requestAnimationFrame(()=>{el.style.zIndex=4;el.style.left='calc(50% - 37px)';el.style.top='calc(50% - 37px)';el.style.transform='rotate(0deg) scale(1.7)';
      setTimeout(()=>{showNote(allNotes()[+el.dataset.i]);el.style.zIndex='';el.style.transform='rotate(0deg)';done()},420)});
  });
}
// 방금 붙인 쪽지: 1초 동안 크게 보여준 뒤, 작아지면서 보드의 다른 쪽지들 사이로 섞여 들어가요
let blendT=0;
function blendIn(i){
  clearTimeout(blendT);
  const p=$('pile'),slot=p.querySelector(`.pnote[data-i="${i}"]`);if(slot)slot.style.opacity='0';
  blendT=setTimeout(()=>{
    const b=p.querySelector('.bignote');if(!b||!slot){if(slot)slot.style.opacity='';return}
    const pr=p.getBoundingClientRect(),br=b.getBoundingClientRect(),sr=slot.getBoundingClientRect();
    const dx=(sr.left+sr.width/2)-(br.left+br.width/2),dy=(sr.top+sr.height/2)-(br.top+br.height/2),sc=sr.width/br.width;
    const rot=parseFloat((slot.style.transform.match(/-?[\d.]+/)||[0])[0]);
    p.classList.remove('dim');
    const an=b.animate([{transform:'translate(-50%,-50%) rotate(-2deg)',opacity:1},{transform:`translate(calc(-50% + ${dx}px),calc(-50% + ${dy}px)) scale(${sc}) rotate(${rot}deg)`,opacity:1}],
      {duration:700,easing:'cubic-bezier(.4,0,.2,1)',fill:'forwards'});
    an.finished.then(()=>{slot.style.opacity='';b.remove()}).catch(()=>{slot.style.opacity=''});
  },1000);
}
function openWrite(){if(noteBusy)return;clearTimeout(blendT);closeBig();$('pile').hidden=true;$('nwrite').hidden=false;$('ntext').value='';$('ncount').textContent='0 / 120';setTimeout(()=>$('ntext').focus(),30)}
function closeWrite(){$('nwrite').hidden=true;$('pile').hidden=false;$('pile').classList.remove('dim')}
// 손글씨 서체는 처음 쓸 때 내려받아서 잠깐 기본 서체가 보였어요. 접속하고 조금 뒤 미리 받아 둬요.
const loadHand=()=>{try{document.fonts&&document.fonts.load('22px "LeeSeoyun"')}catch(e){}};
(window.requestIdleCallback||setTimeout)(()=>setTimeout(loadHand,1500));
function openNotes(){loadHand();closePop();renderPile();closeWrite();$('notes').hidden=false;$('btnShuffle').focus();
  fetchNotes().then(ok=>{if(ok&&!noteBusy&&!$('notes').hidden&&$('nwrite').hidden&&!$('pile').querySelector('.bignote'))renderPile()})}
function closeNotes(){$('notes').hidden=true;closeBig()}
$('btnShuffle').onclick=shuffleDraw;
$('btnWrite').onclick=openWrite;
$('nCancel').onclick=closeWrite;
$('notesX').onclick=closeNotes;
$('notes').addEventListener('click',e=>{if(e.target.id==='notes')closeNotes()});
$('ntext').addEventListener('input',()=>{$('ncount').textContent=`${$('ntext').value.length} / 120`});
$('nwrite').addEventListener('submit',e=>{
  e.preventDefault();const t=$('ntext').value.trim();if(!t){$('ntext').focus();return}
  // 색은 고르지 않고 랜덤으로 붙어요
  {const wait=60000-(Date.now()-lastNoteAt);if(wait>0){$('ncount').textContent=`새 쪽지는 ${Math.ceil(wait/1000)}초 뒤에 붙일 수 있어요`;return}}
  const n={t,c:NOTE_COLORS[Math.floor(Math.random()*NOTE_COLORS.length)],n:(me.name||'익명').slice(0,20),d:Date.now()};
  const done=()=>{lastNoteAt=Date.now();try{localStorage.setItem('yeonhwa-note-at',lastNoteAt)}catch(e){}closeWrite();renderPile();toast('쪽지를 보드에 붙였어요');showNote(n);blendIn(0)};
  const sb=$('nwrite').querySelector('[type=submit]');if(sb)sb.disabled=true;
  const fin=()=>{if(sb)sb.disabled=false};
  if(Net.db){
    Net.db.from('notes').insert({body:n.t,color:n.c,name:n.n}).then(({error})=>{fin();
      if(error){if(!notesOnline){myNotes.unshift(n);saveNotes();done()}else $('ncount').textContent='붙이지 못했어요. 잠시 후 다시 해 주세요';return}
      notesOnline=true;sharedNotes.unshift(n);done()},()=>{fin();$('ncount').textContent='붙이지 못했어요. 잠시 후 다시 해 주세요'});
  }else{fin();myNotes.unshift(n);saveNotes();done()}
});
document.addEventListener('keydown',e=>{if(e.key!=='Escape'||$('notes').hidden)return;if(!$('nwrite').hidden)closeWrite();else if($('pile').querySelector('.bignote'))closeBig();else closeNotes()});

/* ---------- 내 책상 (1인칭 화면) ---------- */
const DW=Skin.desk.w,DH=Skin.desk.h;
let deskOn=false;
function deskFit(){
  // 정수 배율로 확대하고, 남는 부분은 장면(벽·책상)을 넓혀서 화면을 꽉 채움
  const st=$('deskView'),box=$('deskBox'),sw=st.clientWidth,sh=st.clientHeight;
  let sc=Math.min(sw/DW,sh/DH);if(Skin.scale===1)sc=focusOn?Math.max(1,Math.floor(sc)):sc; // 반반 화면은 장면 전체가 안 잘리게 딱 맞춰요
  // 세로 휴대폰: 책상 가운데(시계~포스트잇)를 화면 폭에 맞게 크게 보여주고,
  // 남는 높이는 위(벽)와 아래(책상)에 나눠요
  const tall=!!Skin.mobileW&&sh>=Math.floor(sw*170/Skin.mobileW);
  if(tall)sc=sw/Skin.mobileW;
  let lw=DW,lh=DH;
  if(Skin.setDeskSize){lw=tall?Skin.mobileW:Math.max(DW,Math.ceil(sw/sc));lh=Math.max(DH,Math.ceil(sh/sc));Skin.setDeskSize(lw,lh,tall)}
  box.style.setProperty('--zs',sc);box.style.width=Math.round(lw*sc)+'px';box.style.height=Math.round(lh*sc)+'px';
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
function showDesk(){deskOn=true;document.body.classList.add('split');$('stage').classList.add('desking');$('deskView').hidden=false;renderMe();layout();deskOverlayPos();deskFit();drawDesk(frame)}
function hideDesk(){if(focusOn)setFocus(false);deskOn=false;document.body.classList.remove('split');$('stage').classList.remove('desking');$('deskView').hidden=true;renderMe();layout()}
// 집중 모드 켜기/끄기. 켜 둔 동안 2시간이 지났으면, 직접 끈 것을 '공부 중' 확인으로 쳐요.
function setFocus(on){
  if(on&&(!deskOn||me.state!=='study'||me.prompt))return;
  if(on){closePop();clearTimeout(toastT);$('toast').hidden=true}
  focusOn=on;document.body.classList.toggle('focus',on);
  const b=$('btnFocus');b.textContent=on?'집중 끄기':'집중 모드';b.setAttribute('aria-pressed',on);
  $('deskView').style.flex='';
  if(!on&&me.next<=0)me.next=cfg.check;
  if(!on)layout();
  deskFit();drawDesk(frame);
}
$('btnFocus').onclick=()=>setFocus(!focusOn);
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&focusOn)setFocus(false)});
function drawDesk(f){
  if(!deskOn)return;
  Skin.drawDesk($('deskCv'),f,me.state);{const v=deskV();syncZ($('deskBox'),Skin.zSpots.map(p=>({x:p.x+v.ox,y:p.y+v.oy,id:p.id})),v.lw,v.lh)}
  $('deskGoal').textContent=me.goal||'자유 공부';
  $('deskClock').textContent=deskTime(me.ms);
  $('deskZ').hidden=true; // Zzz는 캔버스에 픽셀로 그려요
}
function randLounge(){
  for(let k=0;k<30;k++){const p={x:Math.round(W*.22+Math.random()*W*.56),y:Math.round(LMIN+4+Math.random()*(LMAX-LMIN-12))};
    if(Math.abs(p.x-W/2)<22&&p.y>LY-20&&p.y<LY+18)continue;return p}
  return {x:Math.round(W/2)+44,y:LY+12};
}

window.addEventListener('resize',()=>{if(deskOn){deskFit();setTimeout(()=>{if(deskOn)deskFit()},160)}});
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
buildSeats();buildPick();layout();try{Net.start()}catch(e){console.error(e)}renderMe();
// 방문 기록 (관리자 화면의 오늘/7일 방문자용): 브라우저마다 하루 한 번, 나라만 남겨요.
// 나라는 IP가 아니라 기기의 시간대로 추정해요. 시간대로 모르면 브라우저 언어의 지역을 써요.
function visitCountry(){
  const Z={Seoul:'KR',Tokyo:'JP',Shanghai:'CN',Chongqing:'CN',Hong_Kong:'HK',Taipei:'TW',Singapore:'SG',Bangkok:'TH',Ho_Chi_Minh:'VN',Saigon:'VN',Manila:'PH',
    Jakarta:'ID',Kuala_Lumpur:'MY',Kolkata:'IN',Calcutta:'IN',Dubai:'AE',Ulaanbaatar:'MN',Pyongyang:'KP',Auckland:'NZ',London:'GB',Paris:'FR',Berlin:'DE',
    Madrid:'ES',Rome:'IT',Amsterdam:'NL',Brussels:'BE',Zurich:'CH',Vienna:'AT',Stockholm:'SE',Oslo:'NO',Copenhagen:'DK',Helsinki:'FI',Warsaw:'PL',
    Lisbon:'PT',Dublin:'IE',Prague:'CZ',Istanbul:'TR',Moscow:'RU',Toronto:'CA',Vancouver:'CA',Montreal:'CA',Edmonton:'CA',Mexico_City:'MX',
    Sao_Paulo:'BR',Buenos_Aires:'AR',Santiago:'CL',Bogota:'CO',Lima:'PE',Honolulu:'US',Anchorage:'US',Guam:'GU'};
  let tz='';try{tz=Intl.DateTimeFormat().resolvedOptions().timeZone||''}catch(e){}
  const city=tz.split('/').pop();
  if(Z[city])return Z[city];
  if(/^America\/(New_York|Chicago|Denver|Los_Angeles|Phoenix|Detroit|Indiana|Kentucky|Boise)/.test(tz))return 'US';
  if(/^Australia\//.test(tz))return 'AU';
  const m=/-([A-Z]{2})$/.exec(navigator.language||'');return m?m[1]:'ZZ';
}
setTimeout(()=>{try{
  const db=Net.db;if(!db)return;
  const day=new Date().toLocaleDateString('sv',{timeZone:'Asia/Seoul'});
  if(localStorage.getItem('yeonhwa-visit')===day)return;
  let vid=localStorage.getItem('yeonhwa-vid');
  if(!vid){vid=(crypto.randomUUID?crypto.randomUUID():Math.random().toString(36).slice(2)+Date.now().toString(36));localStorage.setItem('yeonhwa-vid',vid)}
  db.from('visits').insert({vid,country:visitCountry()}).then(({error})=>{if(!error||error.code==='23505')localStorage.setItem('yeonhwa-visit',day)});
}catch(e){}},3000);
setInterval(tick,250);
setInterval(()=>{frame++;if(!animOn)renderSeats();drawDesk(frame)},600);
setInterval(()=>{if(deskOn&&me.state==='study'){$('deskClock').textContent=deskTime(me.ms)}},250);
setInterval(simStep,4500);
setTimeout(joinSim,8000);setInterval(joinSim,20000);setInterval(balanceSims,500);
let acc=null;try{acc=loadAcc()}catch(e){}
if(acc&&acc.name){me.animal=acc.animal||'cat';me.name=acc.name;me.goal=acc.goal||'';me.provider=LOGIN_ENABLED?(acc.provider||'카카오'):'';renderMe();toast(`${me.name} 님, 어서 오세요!`);enterRoom()}
else showLogin();

/* ---------- 불멍 (휴게실 모닥불 팝업) ---------- */
// 모닥불을 누르면 크게 타오르는 불을 보면서 오늘의 한 줄을 읽고, 장작을 넣거나 고민을 태울 수 있어요.
// 장작 수는 내가 오늘 넣은 것만 이 브라우저에 세요 (한국 시간 자정에 0으로 돌아가요).
const LINES=[
 {t:'불은 장작을 탓하지 않아요.\n오늘 가진 만큼 태우면 돼요.'},
 {t:'잠깐 멈추는 것도\n멀리 가는 방법 중 하나예요.'},
 {t:'다 못 한 건 실패가 아니라\n내일로 넘어간 할 일이에요.'},
 {t:'어제의 나보다 한 쪽만 더.\n그거면 충분해요.'},
 {t:'우리는 만날 때에 떠날 것을 염려하는 것과 같이\n떠날 때에 다시 만날 것을 믿습니다.',by:'한용운, 「님의 침묵」'},
 {t:'느려도 꺼지지 않으면\n결국 끝까지 타올라요.'},
 {t:'오늘 공부한 한 시간은\n어디로도 사라지지 않아요.'},
 {t:'지친 건 열심히 했다는 증거예요.\n오늘은 조금 쉬어 가도 돼요.'},
 {t:'불씨 하나로도 밤은 밝아져요.\n작게 시작해도 괜찮아요.'},
 {t:'모르는 걸 알게 되는 순간,\n그게 오늘의 가장 큰 수확이에요.'},
 {t:'엄마야 누나야 강변 살자,\n뜰에는 반짝이는 금모래 빛.',by:'김소월, 「엄마야 누나야」'},
 {t:'혼자 공부하는 것 같아도\n이 방엔 같은 마음들이 앉아 있어요.'},
 {t:'타닥타닥, 걱정도 장작처럼\n조금씩 재가 되어 날아가요.'},
 {t:'완벽한 하루보다\n포기하지 않은 하루가 더 멋져요.'},
 {t:'숨 한 번 크게 쉬고,\n다시 펜을 잡을 힘이 생기면 그때 가요.'},
 {t:'오늘의 목표가 작아 보여도\n쌓이면 내가 서 있을 땅이 돼요.'},
 {t:'불멍 3분이면 머리가 맑아진대요.\n지금 딱 그 시간이에요.'},
 {t:'틀린 문제는 다시 만날 친구예요.\n다음엔 웃으면서 인사해요.'},
 {t:'꾸준함은 재능을 이기고,\n휴식은 꾸준함을 지켜줘요.'},
 {t:'따뜻한 건 불뿐만이 아니에요.\n여기까지 온 당신도 따뜻해요.'},
 {t:'내일의 나에게 줄 선물,\n오늘의 한 페이지.'},
 {t:'빨리 가는 사람보다\n다시 앉는 사람이 끝까지 가요.'},
 {t:'모닥불 앞에선 아무 말 안 해도 돼요.\n그냥 같이 있으면 돼요.'},
 {t:'오늘 하루도 여기까지 온 나, 수고했어.'},
];
function todayLine(){const d=Math.floor((Date.now()+9*3600e3)/86400e3);return LINES[d%LINES.length]}
const kstDay=()=>new Date(Date.now()+9*3600e3).toISOString().slice(0,10);
const kstMidnight=()=>new Date(Date.parse(kstDay()+'T00:00:00+09:00')).toISOString();

// 모닥불 소리: 음원 파일 없이 브라우저가 만들어요 (낮게 웅웅대는 불소리 + 타닥타닥 튀는 소리)
const FireSnd=(()=>{
  let ctx=null,out=null,white=null,brown=null,roar=null,timer=0,on=false;
  function init(){
    ctx=new (window.AudioContext||window.webkitAudioContext)();out=ctx.createGain();out.gain.value=0;out.connect(ctx.destination);
    const n=ctx.sampleRate*2;white=ctx.createBuffer(1,n,ctx.sampleRate);brown=ctx.createBuffer(1,n,ctx.sampleRate);
    const w=white.getChannelData(0),b=brown.getChannelData(0);let last=0;
    for(let i=0;i<n;i++){w[i]=Math.random()*2-1;last=(last+.02*w[i])/1.02;b[i]=last*3.2}
  }
  function crack(t,vol,len){
    const s=ctx.createBufferSource(),f=ctx.createBiquadFilter(),g=ctx.createGain();s.buffer=white;
    f.type='highpass';f.frequency.value=1200+Math.random()*2800;
    g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(vol,t+.002);g.gain.exponentialRampToValueAtTime(.0001,t+len);
    s.connect(f);f.connect(g);g.connect(out);s.start(t,Math.random()*1.8);s.stop(t+len+.02);
  }
  function thump(t,vol){
    const s=ctx.createBufferSource(),f=ctx.createBiquadFilter(),g=ctx.createGain();s.buffer=brown;f.type='lowpass';f.frequency.value=260;
    g.gain.setValueAtTime(vol,t);g.gain.exponentialRampToValueAtTime(.0001,t+.22);s.connect(f);f.connect(g);g.connect(out);s.start(t,Math.random());s.stop(t+.25);
  }
  function loop(){
    if(!on)return;const t=ctx.currentTime+.02,b=fireBoost;
    const n=Math.random()<.18+b*.3?2+Math.floor(Math.random()*3):1;
    for(let i=0;i<n;i++)crack(t+i*(.015+Math.random()*.04),(.08+Math.random()*.22)*(1+b*.6),.006+Math.random()*.03);
    timer=setTimeout(loop,(60+Math.random()*420)*(1-b*.55));
  }
  function start(){
    try{if(!ctx)init();if(ctx.state==='suspended')ctx.resume()}catch(e){return}
    if(on)return;on=true;
    out.gain.cancelScheduledValues(ctx.currentTime);out.gain.setValueAtTime(out.gain.value,ctx.currentTime);out.gain.linearRampToValueAtTime(.9,ctx.currentTime+.8);
    if(!roar){const s=ctx.createBufferSource(),f=ctx.createBiquadFilter(),g=ctx.createGain(),lfo=ctx.createOscillator(),lg=ctx.createGain();
      s.buffer=brown;s.loop=true;f.type='lowpass';f.frequency.value=520;g.gain.value=.22;lfo.frequency.value=.23;lg.gain.value=.07;
      lfo.connect(lg);lg.connect(g.gain);s.connect(f);f.connect(g);g.connect(out);s.start();lfo.start();roar={s,lfo}}
    clearTimeout(timer);loop();
  }
  function stop(){
    if(!ctx||!on)return;on=false;clearTimeout(timer);
    out.gain.cancelScheduledValues(ctx.currentTime);out.gain.setValueAtTime(out.gain.value,ctx.currentTime);out.gain.linearRampToValueAtTime(0,ctx.currentTime+.5);
    setTimeout(()=>{if(!on&&roar){try{roar.s.stop();roar.lfo.stop()}catch(e){}roar=null}},600);
  }
  // 장작을 던질 때: 바람 가르는 휙 소리 (날아가는 시간만큼)
  function toss(dur,left){if(!on)return;const t=ctx.currentTime+.005,d=Math.max(.25,dur);
    const s=ctx.createBufferSource(),f=ctx.createBiquadFilter(),g=ctx.createGain(),pn=ctx.createStereoPanner?ctx.createStereoPanner():null;s.buffer=white;
    f.type='bandpass';f.Q.value=2.2;f.frequency.setValueAtTime(700,t);f.frequency.exponentialRampToValueAtTime(1900,t+d*.45);f.frequency.exponentialRampToValueAtTime(500,t+d);
    g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(.16,t+d*.4);g.gain.exponentialRampToValueAtTime(.0001,t+d);
    s.connect(f);f.connect(g);
    if(pn){pn.pan.setValueAtTime(left?-.7:.7,t);pn.pan.linearRampToValueAtTime(0,t+d);g.connect(pn);pn.connect(out)}else g.connect(out);
    s.start(t,Math.random()*1.5);s.stop(t+d+.05)}
  // 장작이 들어갈 때: 툭 + 타다닥
  function wood(){if(!on)return;const t=ctx.currentTime+.01;thump(t,.5);for(let i=0;i<3;i++)crack(t+.03+i*.03+Math.random()*.03,.25+Math.random()*.15,.01+Math.random()*.025)}
  // 고민이 탈 때: 화르륵
  function whoosh(){if(!on)return;const t=ctx.currentTime+.01;thump(t,.6);
    const s=ctx.createBufferSource(),f=ctx.createBiquadFilter(),g=ctx.createGain();s.buffer=white;f.type='bandpass';f.Q.value=.8;
    f.frequency.setValueAtTime(400,t);f.frequency.exponentialRampToValueAtTime(2600,t+.5);g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(.22,t+.12);g.gain.exponentialRampToValueAtTime(.0001,t+.9);
    s.connect(f);f.connect(g);g.connect(out);s.start(t);s.stop(t+1);for(let i=0;i<6;i++)crack(t+.08+i*.07+Math.random()*.05,.3,.02)}
  return {start,stop,wood,whoosh,toss};
})();
let musicWas=false,fireOn=false,fireRaf=0,fireBoost=0,fireLast=0,lineAnim=null;
const WOOD_KEY='yeonhwa-wood',FCX=60,FCY=88;
function myWood(){try{const o=JSON.parse(localStorage.getItem(WOOD_KEY)||'{}');return o.d===kstDay()?o.n||0:0}catch(e){return 0}}
function setMyWood(n){try{localStorage.setItem(WOOD_KEY,JSON.stringify({d:kstDay(),n}))}catch(e){}}
let myWoodN=0;
function renderWood(bump){
  const b=$('woodN');b.textContent='+'+myWoodN;b.classList.toggle('zero',!myWoodN);
  if(bump){b.classList.remove('bump');void b.offsetWidth;b.classList.add('bump')}
}
// 큰 모닥불 (120×150 픽셀을 키워서 보여줘요). 아래쪽은 글이 올라오는 어두운 바닥이에요
function drawBigFire(t,b){
  const cv=$('fireCv'),g=cv.getContext('2d'),FW=cv.width,FH=cv.height,cx=FCX,cy=FCY;
  const R=(c,x,y,w,h)=>{g.fillStyle=c;g.fillRect(Math.round(x),Math.round(y),w,h)};
  const ell=(x0,y0,rx,ry,c)=>{g.fillStyle=c;for(let y=-ry;y<=ry;y++){const hw=Math.round(rx*Math.sqrt(1-(y*y)/(ry*ry||1)));g.fillRect(x0-hw,y0+y,hw*2+1,1)}};
  g.fillStyle='#22162a';g.fillRect(0,0,FW,FH);
  for(let k=0;k<16;k++){const sx=(k*37+11)%FW,sy=(k*23+5)%46;if(Math.sin(t*1.3+k)>-.3)R(k%3?'#6b5a86':'#b8a8d8',sx,sy,1,1)}
  const gl=g.createRadialGradient(cx,cy-16,4,cx,cy-16,56+b*18);gl.addColorStop(0,`rgba(255,150,70,${.42+b*.22})`);gl.addColorStop(1,'rgba(255,120,60,0)');g.fillStyle=gl;g.fillRect(0,0,FW,FH);
  ell(cx,cy+4,42,9,'#2e1e2a');ell(cx,cy+3,35,7,'#3a2632');
  const stones=k=>{const a=k/12*Math.PI*2,sx=Math.round(cx+Math.cos(a)*25),sy=Math.round(cy+Math.sin(a)*8);ell(sx,sy,5,3,'#3a2a3a');ell(sx,sy-1,4,2,'#8a8296');R('#b8b0c4',sx-2,sy-2,3,1)};
  for(let k=0;k<12;k++)if(Math.sin(k/12*Math.PI*2)<0)stones(k);
  R('#3a2030',cx-21,cy-6,42,9);R('#7a4a2a',cx-20,cy-5,40,7);R('#a86a3c',cx-20,cy-5,40,2);R('#d9a070',cx-21,cy-5,3,7);R('#d9a070',cx+18,cy-5,3,7);
  R('#3a2030',cx-7,cy-13,14,17);R('#6a3e24',cx-6,cy-12,12,15);R('#a86a3c',cx-6,cy-12,3,15);
  const ph=Math.floor(t*10),hh=[0,3,1,4][ph%4],big=1+b*.75;
  const flame=(Hh,Wm,col,dy)=>{Hh=Math.round(Hh);for(let r=0;r<Hh;r++){const q=r/(Hh-1),hw=Math.max(0,Math.round(Wm*Math.min(1,Math.pow(q,.75)*1.15)*(q>.85?1-(q-.85)*1.2:1))),off=Math.round(Math.sin(ph*1.7+r*.35)*(1-q)*4);if(hw>0||r<2)R(col,cx-hw+off,cy-dy-Hh+r,hw*2+1,1)}};
  flame((40+hh*2)*big,15+b*4,'#5a2030',2);flame((36+hh*2)*big,13+b*4,'#ff5a3c',3);flame((28+hh*2)*big,9+b*3,'#ff8a3a',3);flame((19+hh)*big,6+b*2,'#ffc14d',3);flame(10*big,3,'#fff2a8',3);
  for(let k=0;k<12;k++)if(Math.sin(k/12*Math.PI*2)>=0)stones(k);
  const n=7+Math.round(b*18);
  for(let k=0;k<n;k++){const p=(t*(.6+(k%3)*.15)+k*.137)%1,ex=cx+Math.round(Math.sin(k*2.1+t*2)*(8+p*10)),ey=cy-24-Math.round(p*58*big);if(p<.85&&ey>2)R(k%2?'#ffc14d':'#ff8a3a',ex,ey,k%4?1:2,k%4?1:2)}
}
function fireLoop(now){
  if(!fireOn)return;
  const dt=Math.min(.1,(now-fireLast)/1000);fireLast=now;
  fireBoost=Math.max(0,fireBoost-dt*.35);
  drawBigFire(now/1000,fireBoost);
  fireRaf=setTimeout(()=>requestAnimationFrame(fireLoop),70);
}
function flare(v){fireBoost=Math.min(1,fireBoost+v)}
function fireNote(txt){const st=$('fireStage');st.querySelectorAll('.firenote').forEach(e=>e.remove());const d=document.createElement('div');d.className='firenote';d.textContent=txt;st.appendChild(d);setTimeout(()=>d.remove(),2900)}
// 팝업을 상단바와 하단바 사이 가운데에 둬요
function fitFire(){
  const o=$('fire'),bar=document.querySelector('.bar'),hud=document.querySelector('.hud'),vv=window.visualViewport;
  const vh=vv?vv.height:innerHeight,vt=vv?vv.offsetTop:0,kb=vh<innerHeight*.78;
  o.style.setProperty('--vh',Math.round(vh)+'px');o.style.setProperty('--vt',Math.round(vt)+'px');
  if(o.classList.contains('kb')){
    // 앱 안 미리보기에서는 키보드 높이를 알 수 없어서, 화면이 안 줄었으면 키보드 자리를 넉넉히 비워 둬요
    const real=vh<kbBase*.85,st=$('fireStage');
    o.style.setProperty('--ft','calc(8px + env(safe-area-inset-top,0px))');o.style.setProperty('--fb',(real?8:Math.round(Math.min(350,kbBase*.47)))+'px');
    const cvH=$('fireCv').offsetHeight,pt=$('worryPaper').offsetTop+$('worryForm').offsetTop;
    st.style.setProperty('--up',Math.round(Math.max(0,cvH*.64-pt))+'px');return;
  }
  if(kb){o.style.setProperty('--ft','10px');o.style.setProperty('--fb','10px');return}
  const t=bar?bar.getBoundingClientRect().bottom:0,h=hud&&hud.offsetParent?hud.getBoundingClientRect().top:innerHeight;
  o.style.setProperty('--ft',Math.max(12,Math.round(t+12))+'px');o.style.setProperty('--fb',Math.max(12,Math.round(innerHeight-h+12))+'px');
}
if(window.visualViewport){const vf=()=>{if(fireOn){fitFire();rollLine()}};visualViewport.addEventListener('resize',vf);visualViewport.addEventListener('scroll',vf)}
// 포물선 비행: 시작점에서 끝점까지, 가운데에서 높이 hgt만큼 솟아요
function arcFrames(x0,y0,x1,y1,hgt,r0,r1,s0,s1,n){const f=[];for(let i=0;i<=n;i++){const k=i/n,x=x0+(x1-x0)*k,y=y0+(y1-y0)*k-4*hgt*k*(1-k);f.push({transform:`translate(${x}px,${y}px) rotate(${r0+(r1-r0)*k}deg) scale(${s0+(s1-s0)*k})`})}return f}
// 불 가운데(화면 기준 좌표)
function fireXY(){const st=$('fireStage'),w=st.clientWidth,h=$('fireCv').offsetHeight,up=st.classList.contains('kb')?parseFloat(st.style.getPropertyValue('--up'))||0:st.classList.contains('writing')?h*.17:0;return {x:w*FCX/120,y:h*(FCY-10)/150-up}}
const reduceMo=()=>matchMedia('(prefers-reduced-motion: reduce)').matches;
// 오늘의 한 줄: 아래에서 천천히 올라오며 나타났다 사라져요 (계속 반복)
function rollLine(){
  if(lineAnim){lineAnim.cancel();lineAnim=null}
  const win=$('lineWin'),roll=$('lineRoll');if(!fireOn)return;
  const wh=win.clientHeight,rh=roll.offsetHeight;
  if(reduceMo()||!roll.animate){roll.style.transform=`translateY(${Math.max(0,(wh-rh)/2)}px)`;return}
  const dist=wh+rh,dur=dist/14*1000; // 1초에 14px, 천천히 읽힐 만큼
  lineAnim=roll.animate([{transform:`translateY(${wh}px)`},{transform:`translateY(${-rh}px)`}],{duration:dur,iterations:Infinity,easing:'linear'});
}
function openFire(){
  closePop&&closePop();
  const L=todayLine();$('lineText').textContent=L.t.replace(/\s*\n\s*/g,' ');$('lineBy').textContent=L.by?'— '+L.by:'';$('lineBy').hidden=!L.by;
  myWoodN=myWood();closeWorry();renderWood();fitFire();$('fire').hidden=false;$('fireStage').style.transform='';$('fireStage').style.opacity='';
  fireOn=true;fireLast=performance.now();clearTimeout(fireRaf);requestAnimationFrame(fireLoop);
  requestAnimationFrame(rollLine);FireSnd.start();
  // 불멍 중에는 배경음악을 잠시 멈추고, 닫으면 다시 틀어요 (켜기/끄기 설정은 그대로)
  musicWas=typeof Music!=='undefined'&&Music.on;if(musicWas)Music.stop();
}
function closeFire(){
  FireSnd.stop();fireOn=false;if(musicWas&&typeof Music!=='undefined')Music.start();musicWas=false;clearTimeout(fireRaf);if(lineAnim){lineAnim.cancel();lineAnim=null}
  $('fire').hidden=true;$('fireStage').querySelectorAll('.flylog,.worrypaper,.paperball,.firenote').forEach(e=>e.remove());
}
// 장작: 누를 때마다 바로 한 개씩 날아가요
const LOG_SVG=`<svg viewBox="0 0 32 32" aria-hidden="true"><g transform="rotate(-28 16 16)"><rect x="3" y="11" width="23" height="10" rx="3" fill="#f2c88e" stroke="#8a5a2e" stroke-width="2"/><path d="M7 14.5h9M10 18h11" stroke="#cf9a5c" stroke-width="1.6" stroke-linecap="round"/><ellipse cx="26" cy="16" rx="3.4" ry="5" fill="#fff0d2" stroke="#8a5a2e" stroke-width="2"/><ellipse cx="26" cy="16" rx="1.3" ry="2.1" fill="none" stroke="#d9a868" stroke-width="1.2"/></g></svg>`;
function addWood(){
  const st=$('fireStage'),W=st.clientWidth,H=st.clientHeight,f=fireXY();
  const ex=f.x+(Math.random()*16-8),ey=f.y+(Math.random()*8-4);
  const land=()=>{flare(.32);FireSnd.wood();myWoodN++;setMyWood(myWoodN);renderWood(true)};
  if(reduceMo()){land();return}
  const left=Math.random()<.5,sx=left?-20:W+20,sy=H*(.35+Math.random()*.35);
  const el=document.createElement('div');el.className='flylog';el.innerHTML=LOG_SVG;st.appendChild(el);
  const spin=(left?1:-1)*(300+Math.random()*240),r0=Math.random()*60-30;
  const fr=arcFrames(sx,sy,ex,ey,H*(.18+Math.random()*.14),r0,r0+spin,1.15,.6,14);
  fr.push({transform:`translate(${ex}px,${ey+4}px) rotate(${r0+spin}deg) scale(.45)`,opacity:0});
  const dur=620+Math.random()*120;FireSnd.toss(dur/1000,left);
  const a=el.animate(fr,{duration:dur,easing:'linear'});
  a.onfinish=()=>{el.remove();land()};
}
// 고민 태우기: 종이가 구겨져 공이 된 뒤 불 속으로 던져져요
let kbBase=innerHeight;
function setKb(on){$('fire').classList.toggle('kb',on);$('fireStage').classList.toggle('kb',on)}
function openWorry(){$('worryForm').hidden=false;$('fireStage').classList.add('writing');if(matchMedia('(pointer:coarse)').matches){kbBase=innerHeight;setKb(true);fitFire()}$('lineBand').classList.add('off');$('btnWorry').setAttribute('aria-pressed','true');const t=$('worryText');t.value='';$('worryCount').textContent='0 / 60';t.focus()}
function closeWorry(){if($('fire').classList.contains('kb')){$('worryText').blur();setKb(false);fitFire();rollLine()}$('worryForm').hidden=true;$('fireStage').classList.remove('writing');$('lineBand').classList.remove('off');$('btnWorry').setAttribute('aria-pressed','false')}
const CRUMPLE=[
 {c:'polygon(0 0,100% 0,100% 100%,0 100%)',t:'scale(1) rotate(0deg)',o:1},
 {c:'polygon(3% 6%,48% 0,97% 4%,100% 52%,94% 97%,50% 92%,4% 100%,0 46%)',t:'scale(.9,.8) rotate(-4deg)',o:.85},
 {c:'polygon(10% 12%,40% 2%,72% 10%,96% 4%,88% 44%,100% 78%,64% 92%,34% 100%,6% 84%,12% 50%)',t:'scale(.72,.6) rotate(7deg)',o:.6},
 {c:'polygon(20% 14%,52% 4%,84% 18%,94% 52%,80% 86%,46% 96%,14% 82%,4% 48%)',t:'scale(.5,.44) rotate(-9deg)',o:.35},
 {c:'polygon(28% 18%,62% 8%,88% 34%,86% 70%,60% 92%,26% 86%,8% 58%,12% 30%)',t:'scale(.34,.32) rotate(13deg)',o:.15},
 {c:'polygon(34% 22%,66% 16%,86% 44%,78% 76%,50% 90%,22% 76%,14% 46%)',t:'scale(.2) rotate(-6deg)',o:0},
];
function burnWorry(text){
  const st=$('fireStage'),sr=st.getBoundingClientRect(),fr=$('worryPaper').getBoundingClientRect();
  const box={l:fr.left-sr.left,t:fr.top-sr.top,w:fr.width,h:Math.min(fr.height,110)};
  closeWorry();
  const done=()=>{flare(1);FireSnd.whoosh();fireNote('고민이 재가 되어 날아갔어요')};
  if(reduceMo()||!st.animate){setTimeout(done,200);return}
  const pp=document.createElement('div');pp.className='worrypaper';
  const tx=document.createElement('span');tx.textContent=text;pp.appendChild(tx);
  Object.assign(pp.style,{left:box.l+'px',top:box.t+'px',width:box.w+'px',height:box.h+'px'});st.appendChild(pp);
  // 1) 스탑모션 구기기: 한 장면씩 툭툭 끊기며 작아져요 (구김 그림자도 장면마다 바뀌어요)
  const shade=i=>i?`radial-gradient(circle at ${20+i*13}% ${30+(i%2)*30}%,rgba(140,110,80,${.12+i*.05}),transparent 55%),linear-gradient(${30+i*47}deg,transparent 45%,rgba(150,120,90,${.1+i*.04}) 50%,transparent 56%),linear-gradient(${120+i*33}deg,transparent 40%,rgba(150,120,90,${.08+i*.04}) 46%,transparent 52%)`:'linear-gradient(transparent,transparent)';
  const a1=pp.animate(CRUMPLE.map((f,i)=>({clipPath:f.c,transform:f.t,backgroundImage:shade(i),easing:'steps(1,end)'})),{duration:CRUMPLE.length*110,fill:'forwards'});
  tx.animate(CRUMPLE.map(f=>({opacity:f.o,easing:'steps(1,end)'})),{duration:CRUMPLE.length*110,fill:'forwards'});
  a1.onfinish=()=>{
    const cx=box.l+box.w/2,cy=box.t+box.h/2;pp.remove();
    const ball=document.createElement('div');ball.className='paperball';st.appendChild(ball);
    const f=fireXY(),H=st.clientHeight;
    // 2) 구겨진 공을 포물선으로 휙 던져요
    const fr2=arcFrames(cx,cy,f.x,f.y,H*.28,0,480,1,.5,16);
    fr2[fr2.length-2].filter='brightness(.75) sepia(.6)';
    fr2.push({transform:`translate(${f.x}px,${f.y+4}px) rotate(500deg) scale(.3)`,filter:'brightness(.3) sepia(1)',opacity:0});
    FireSnd.toss(.8,false);const a2=ball.animate(fr2,{duration:820,easing:'linear'});
    a2.onfinish=()=>{ball.remove();done()};
  };
}
$('worryForm').addEventListener('submit',e=>{e.preventDefault();const t=$('worryText').value.trim();if(!t){$('worryText').focus();return}$('worryText').value='';burnWorry(t)});
$('worryText').addEventListener('input',()=>{$('worryCount').textContent=`${$('worryText').value.length} / 60`});
$('btnWood').onclick=addWood;
$('btnWorry').onclick=()=>{if($('worryForm').hidden)openWorry();else closeWorry()};
$('worryCancel').onclick=closeWorry;
$('fireCv').onclick=()=>{flare(.25)};
$('fire').addEventListener('click',e=>{if(e.target.id!=='fire')return;$('worryText').blur();closeWorry();closeFire()});
// 팝업을 위로 쓸어 올리면 닫혀요 (버튼·글쓰기 칸에서는 안 움직여요)
{let sy=null,sx=0,t0=0,dy=0;const pop=$('fireStage');
  pop.addEventListener('pointerdown',e=>{if(e.target.closest('button,textarea,form')||!$('worryForm').hidden)return;sy=e.clientY;sx=e.clientX;t0=performance.now();dy=0});
  pop.addEventListener('pointermove',e=>{if(sy==null)return;dy=Math.min(0,e.clientY-sy);if(dy<-6){pop.style.transition='none';pop.style.transform=`translateY(${dy}px)`;pop.style.opacity=String(Math.max(.3,1+dy/400))}});
  const end=()=>{if(sy==null)return;const v=dy/Math.max(1,performance.now()-t0);sy=null;pop.style.transition='transform .25s ease-out,opacity .25s ease-out';
    if(dy<-90||(dy<-30&&v<-.6)){pop.style.transform='translateY(-110vh)';pop.style.opacity='0';setTimeout(()=>{closeFire();pop.style.transition='';pop.style.transform='';pop.style.opacity=''},240)}
    else{pop.style.transform='';pop.style.opacity=''}};
  pop.addEventListener('pointerup',end);pop.addEventListener('pointercancel',end);
  // 쓸어 올린 뒤에는 불 누르기(불꽃 키우기)가 같이 일어나지 않게
  pop.addEventListener('click',e=>{if(dy<-6){e.stopPropagation();dy=0}},true);
}
document.addEventListener('visibilitychange',()=>{if(!fireOn)return;if(document.hidden)FireSnd.stop();else{FireSnd.start();if(typeof Music!=='undefined'&&Music.on){musicWas=true;Music.stop()}}});
document.addEventListener('keydown',e=>{if(e.key!=='Escape'||$('fire').hidden)return;if(!$('worryForm').hidden)closeWorry();else closeFire()});
addEventListener('resize',()=>{if(fireOn){fitFire();rollLine()}});
}
