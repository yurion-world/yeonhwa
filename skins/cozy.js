/* =====================================================================
   연화 스킨: 코지 픽셀 (2차 시안)
   ---------------------------------------------------------------------
   점 하나하나를 직접 찍은 스프라이트로 그려요. 모든 그림이 같은 픽셀 크기(1배)이고,
   화면에는 정수 배율로 확대해요. 약속된 이름(Skin.*)은 픽셀 1차 스킨과 같아요.
   ===================================================================== */
const Skin=(()=>{
let W=320,HH=232,G={port:false,LY:100,LMIN:60,LMAX:140,TOP:0};
const DW=240,DH=135,H=3600;
const EYE='#3a2440';
const hx2=h=>{const n=parseInt(h.slice(1),16);return [n>>16,(n>>8)&255,n&255]};
const rgb=(a)=>'#'+a.map(v=>Math.max(0,Math.min(255,Math.round(v))).toString(16).padStart(2,'0')).join('');
const mix=(a,b,t)=>{const A=hx2(a),B=hx2(b);return rgb(A.map((v,i)=>v+(B[i]-v)*t))};
const RAMPS={};
// [외곽선, 그늘, 기본, 밝은 면, 하이라이트] — 외곽선은 물체 색을 진하게 한 색
function ramp(base){
  if(RAMPS[base])return RAMPS[base];
  const r=[mix(base,'#2e1a2a',.62),mix(base,'#5a3050',.2),base,mix(base,'#fffbea',.35),mix(base,'#ffffff',.7)];
  return RAMPS[base]=r;
}

let cv=null,x=null;
const R=(c,a,b,w,h)=>{x.fillStyle=c;x.fillRect(a,b,w,h)};
function paint(x0,y0,w,h,inside,col){
  for(let py=0;py<h;py++)for(let px=0;px<w;px++){
    if(!inside(px,py))continue;
    const e=!inside(px-1,py)||!inside(px+1,py)||!inside(px,py-1)||!inside(px,py+1)||px===0||py===0||px===w-1||py===h-1;
    const c=col(px,py,e);if(c)R(c,x0+px,y0+py,1,1);
  }
}
const blobIn=(w,h,p)=>(px,py)=>Math.abs((px+.5-w/2)/(w/2))**p+Math.abs((py+.5-h/2)/(h/2))**p<=1;
// 빛은 왼쪽 위에서: 위치에 따라 4단계로 칠해요
function tone(r,px,py,w,h){
  const nx=(px+.5-w/2)/(w/2),ny=(py+.5-h/2)/(h/2),v=nx*.55+ny*.85;
  return v>.62?r[1]:v>-.2?r[2]:v>-.78?r[3]:r[4];
}
function sblob(x0,y0,w,h,base,p,flat){
  const r=ramp(base);
  paint(x0,y0,w,h,blobIn(w,h,p||2.4),(px,py,e)=>e?r[0]:(flat?(py>=h-2?r[1]:r[2]):tone(r,px,py,w,h)));
}
function shadow(cx,cy,w,h){x.fillStyle='rgba(150,100,70,.15)';x.beginPath();x.ellipse(cx,cy,w/2,h/2,0,0,7);x.fill()}

const LINE='#2f2c52',SKIN='#fff1ea';
const SUIT=['#2f4c8f','#86b9f2','#a9d4ff','#cbe5ff','#eef7ff'];
function rnd(seed){let s=seed;return ()=>(s=(s*9301+49297)%233280)/233280}
function tinyPlant(px,py,kind,pot){
  shadow(px+1,py+7,10,3);
  const pr=ramp(pot);R(pr[0],px-3,py+1,7,6);R(pr[2],px-2,py+2,5,4);R(pr[3],px-2,py+2,5,1);R(pr[4],px-3,py+1,7,1);
  R(EYE,px-1,py+4,1,1);R(EYE,px+1,py+4,1,1);R('#ff8fb0',px-2,py+5,1,1);R('#ff8fb0',px+2,py+5,1,1);
  if(kind===0){sblob(px-4,py-6,9,8,'#8fd17e',2.2)}
  else if(kind===1){R('#4f9460',px,py-3,1,4);sblob(px-4,py-6,4,3,'#a3dc8f',2,true);sblob(px+1,py-7,4,3,'#8fd17e',2,true)}
  else{sblob(px-5,py-9,11,10,'#8fd17e',2.2);[[px-2,py-6],[px+2,py-7],[px,py-4],[px+3,py-3]].forEach(([a,c])=>{R('#ff6f91',a,c,2,2);R('#ffd0de',a,c,1,1)})}
}

/* ---------- 손으로 찍은 스프라이트 ---------- */
// 팔레트: 그늘은 붉은 보라 쪽으로, 밝은 면은 노랑 쪽으로 색을 틀었어요
const PAL={
  O:'#2f2a52',o:'#3d2b2e',
  '1':'#5a3428','2':'#7e4a33','3':'#a8683f','4':'#c98a4f','5':'#e2ad6a','6':'#f3cf91',
  g:'#2f5e3f',G:'#4a8a4a',l:'#7cbf55',L:'#b8e070',
  r:'#a8405c',p:'#ff9db4',P:'#ffd0da',
  y:'#ffd34d',Y:'#fff0a8',z:'#c47f26',
  b:'#3b5ea8',B:'#6f9ee0',u:'#b4d4f5',U:'#e3f1ff',
  v:'#7a5cc9',V:'#b9a2ec',
  w:'#ffffff',c:'#f4ead8',C:'#d9c7ad',
  h:'#e4e9fb',s:'#b8c2e8',d:'#8b95c8',
  k:'#ffeade',K:'#f2c3b2',e:'#2b2550',E:'#4f7fd9',m:'#c4556e',
  t:'#b5583a',T:'#e08a5c',a:'#8c8a99',A:'#c9c7d6',
  q:'#5c4a72',x:'#e2dcef',X:'#c2b6dc',n:'#ff7f9f',
};
const SPR={};
function defS(name,rows){
  const w=Math.max(...rows.map(r=>r.length)),h=rows.length,c=document.createElement('canvas');c.width=w;c.height=h;
  const g=c.getContext('2d');
  rows.forEach((row,y)=>{for(let i=0;i<row.length;i++){const k=row[i];if(k==='.'||k===' ')continue;g.fillStyle=PAL[k]||k;g.fillRect(i,y,1,1)}});
  SPR[name]=c;
}
function S(name,X,Y,flip){const c=SPR[name];if(!c)return;if(flip){x.save();x.translate(X+c.width,Y);x.scale(-1,1);x.drawImage(c,0,0);x.restore()}else x.drawImage(c,X,Y)}
// 픽셀 그림을 살짝 크게: 작은 캔버스에 1배로 그린 뒤 확대해서 붙여요 (기준점은 그대로)
const TMP=document.createElement('canvas');
function scaled(k,bx,by,bw,bh,ax,ay,fn){
  if(!k||k===1){fn();return}
  TMP.width=bw;TMP.height=bh;const tg=TMP.getContext('2d');tg.imageSmoothingEnabled=false;
  const keep=x;x=tg;x.setTransform(1,0,0,1,-bx,-by);try{fn()}finally{x.setTransform(1,0,0,1,0,0);x=keep}
  x.imageSmoothingEnabled=false;x.drawImage(TMP,0,0,bw,bh,Math.round(ax-(ax-bx)*k),Math.round(ay-(ay-by)*k),Math.round(bw*k),Math.round(bh*k));
}
const PK=()=>G.port?1.15:1; // 세로 화면 화분 크기
const plantAt=(fn,cx,base)=>scaled(PK(),cx-16,base-34,32,40,cx,base,fn);
function soft(cx,cy,w,h,a){x.fillStyle=`rgba(90,45,35,${a||.2})`;for(let j=0;j<h;j++){const t=1-Math.abs((j+.5-h/2)/(h/2)),hw=Math.round(w/2*Math.sqrt(t));x.fillRect(Math.round(cx-hw),Math.round(cy-h/2+j),hw*2,1)}}

/* 구름이 (18×21) */
const KU_TOP=[
".....OOOO.OOOO....",
"....OwwwwOwwwwO...",
"..OOOwwwwwwwwhwOO.",
".OwwwwwwwwwwwwhhwO",
"OwwwwwwwwwwwwwhhsO",
"OwwwwhwwwwhwwwhhsO"];
const KU_FACE={
 open:["OwwhskkkkkkkkshwsO","OwwskkkkkkkkkkswsO","OwhskewkkkkewkshsO","OwhskeEkkkkeEkshsO","OshskpkkmmkkpkshsO"],
 sleep:["OwwhskkkkkkkkshwsO","OwwskkkkkkkkkkswsO","OwhskkkkkkkkkkshsO","OwhskeekkkkeekshsO","OshskpkkmmkkpkshsO"],
};
const KU_FRONT_LOW=[
"OsdskkkkkkkkkksdsO",
".OsddKkkkkkkKddsO.",
"..OOdOuuuuuuOdOO..",
"...OuuuuyyuuuuO...",
"..OkBBBBzzBBBBkO..",
"...OBBuBBBBuBBO...",
"...ObBBBBBBBBbO...",
"....ObbbbbbbbO...."];
const KU_BACK_MID=[
"OwwwhwwwwwwwwhhwsO",
"OwwwwwwwwwwwwhhwsO",
"OwwhwwwwwwwwhyzhsO",
"OwhwwwwwwwwwhzyhsO",
"OshwwwwwwwwhhhhdsO",
"OsdhhhhhhhhhhhsdsO",
".OsddsssssssddsO..",
"..OOOuuuuuuuuOOO..",
"...OubbbbbbbbuO...",
"..OkBBBBBBBBBBkO..",
"...OBBuBBBBuBBO...",
"...ObBBBhhBBBbO...",
"....ObbbbbbbbO...."];
const FEET=[["....ObbO..ObbO....","....OOOO..OOOO...."],["...ObbO....ObbO...","...OOOO....OOOO..."],["....ObbO...ObbO...","....OOOO...OOOO..."]];
['open','sleep'].forEach(f=>FEET.forEach((ft,i)=>defS(`kuF_${f}_${i}`,[...KU_TOP,...KU_FACE[f],...KU_FRONT_LOW,...ft])));
FEET.forEach((ft,i)=>defS(`kuB_${i}`,[...KU_TOP,...KU_BACK_MID,...ft]));

/* 라운지 고양이 */
defS('catSit',[
"qq....qq......",
"qpq..qpq......",
"qwpqqqqpwq....",
"qwwwwwwwwq....",
"qwwewwewwq....",
"qwwewwewwq....",
"qpwwppwwpq....",
".qxwwwwxq.....",
".qnnnynnnq...q",
".qwwwwwwwq..qx",
"qwwxwwwxwwq.qx",
"qwwqwwwqwwq.qx",
"qwwqwwwqwwxqx.",
".qqqqqqqqqqq.."]);
defS('catSitShut',[
"qq....qq......",
"qpq..qpq......",
"qwpqqqqpwq....",
"qwwwwwwwwq....",
"qwwwwwwwwq....",
"qweewweewq....",
"qpwwppwwpq....",
".qxwwwwxq.....",
".qnnnynnnq...q",
".qwwwwwwwq..qx",
"qwwxwwwxwwq.qx",
"qwwqwwwqwwq.qx",
"qwwqwwwqwwxqx.",
".qqqqqqqqqqq.."]);
defS('catLoaf',[
"qq....qq........",
"qpq..qpq........",
"qwpqqqqpwq......",
"qwwwwwwwwqqqqq..",
"qwwwwwwwwwwwwwq.",
"qweewweewwwwwxq.",
"qpwwppwwpwwwwxxq",
"qxwwwwwwxwwwxxXq",
".qnnynnqwwwwxxXq",
"..qqqqqqqqqqqqq."]);
defS('catStretch',[
"..........qqqq....",
"..........qwwwq.q.",
"qq....qq..qwwwwqxq",
"qpq..qpq.qwwwwwqq.",
"qwpqqqqpwqwwwwwwq.",
"qwwwwwwwwwwwwwxxq.",
"qweewweewwwwwxxXq.",
"qpwwppwwpqxxxxXXq.",
".qqwwqwwqq.qwwq...",
"..qqqqqqq..qqqq..."]);
defS('catRoll',[
"....qwq.qwq.....",
"....qwq.qwq.....",
"qq..qqqqqqqqqq..",
"qpq.qwwwwwwwwwq.",
"qwpqqwwPPPPwwwxq",
"qwwwwwwPPPPwwwxq",
"qewwewwwwwwwwxXq",
"qpwwpqwwwwwwxXXq",
".qqqq.qqqqqqqqq."]);

/* 소품 */
defS('books',[
".oooooooo",
".obbbbBBo",
"ooooooooo",
"orrrrrppo",
"ooooooooo",
".oGGGGllo",
".oooooooo"]);
defS('pencils',[
".p.y.B",
".p.y.B",
"oooooo",
"oVVVVo",
"ovVVVo",
"ovVVVo",
"oooooo"]);
defS('potPlant',[
"..lL...",
".lGlL..",
"lGGlLl.",
".GgGl..",
"ottttTo",
".otttTo",
".otttto",
"..oooo."]);
defS('clock',[
".ooooo.",
"oYYYYYo",
"oYYeYYo",
"oYYeeYo",
"oYYYYYo",
".ooooo.",
".o...o."]);
defS('mug',[
".....w.",
"..w...w",
"oooooo.",
"o2222oo",
"owwwwo.o",
"oppppoo",
".oooo.."]);
defS('noteClosed',[
"oooooooooo",
"oGlllllllo",
"oGlwwwwllo",
"oGllllllLo",
"oGllllllLo",
"oooooooooo"]);
defS('notebook',[
"oooooooooooooooo",
"owwwwwwVwwwwwwwo",
"owAAAAwVwAAAAwwo",
"owwwwwwVwwwwwwwo",
"owAAAwwVwAAAAAwo",
"owwwwwwVwwwwwwwo",
"oUUUUUUVUUUUUUUo",
"oooooooooooooooo"]);

/* 의자 등받이 */
defS('chairBack',[
".oooooooooooooo.",
"o66666666666666o",
"o55555555555554o",
"o44444444444443o",
"oo3oooooooooo3oo",
".o3o........o3o.",
".ooo........ooo."]);

/* ---------- 가구 (3/4 시점, 픽셀 정확히) ---------- */
function deskSprite(dx,dt){
  soft(dx+22,dt+20,46,6,.22);
  const P=(k,a,b,w,h)=>R(PAL[k],dx+a,dt+b,w,h);
  P('o',0,0,42,12);P('5',1,1,40,10);P('6',1,1,40,1);P('4',1,10,40,1);
  [[3,4,7],[14,7,9],[27,3,6],[33,8,5]].forEach(([a,b,w])=>P('4',a,b,w,1));
  P('o',0,11,42,1);P('o',1,12,40,6);P('3',2,12,38,5);P('2',2,12,38,1);
  P('o',4,13,15,3);P('4',5,14,13,1);P('o',23,13,15,3);P('4',24,14,13,1);
  P('6',10,14,3,1);P('6',29,14,3,1);
  P('o',2,17,3,1);P('o',37,17,3,1);
}
const RACKC=['#ff6b6b','#ffd93d','#6bcb77','#4d96ff','#c77dff','#ff9f45','#ff8fab','#5ce1e6'];
function deskRack(X,Y,i){
  // 작은 책꽂이: 테두리는 모두 1px, 책 2~3권 세움
  const r=rnd(101+i*37),n=2+(r()<.5?1:0),w=n*3+1;
  R(OL,X,Y-6,w,6);R('#f2c99a',X+1,Y-5,w-2,5);
  let bx=X;
  for(let k=0;k<n;k++){const h=3+Math.floor(r()*3),c=RACKC[Math.floor(r()*RACKC.length)];
    if(k>0)R(OL,bx,Y-5,1,5);
    if(h<5)R(OL,bx+1,Y-h-1,2,1);
    R(c,bx+1,Y-h,2,h);R('rgba(255,255,255,.35)',bx+1,Y-h,1,h);R('#ffd36a',bx+1,Y-2,2,1);bx+=3}
  R(OL,X,Y,w,2);R('#b97842',X+1,Y,w-2,1);
}
function deskItems(i,dx,dt){
  const k=i%4;
  if(k===0)S('potPlant',dx+3,dt-3);
  else if(k===1)S('pencils',dx+3,dt-2);
  else if(k===2)S('clock',dx+3,dt+1);
  else S('potPlant',dx+3,dt-3,true);
  deskRack(dx+30,dt+8,i);
}

/* ---------- 자리 하나 ---------- */
function seat(i,u,f,g){
  if(u&&u.arriving)u=null;
  const {x:dx,y:dt,flip}=g,cx=dx+21,st=u?u.state:'empty',b=f%2;
  if(!flip){
    deskSprite(dx,dt);deskItems(i,dx,dt);
    if(st==='study')S('notebook',cx-8,dt+2);else if(st==='break')S('mug',cx-3,dt+2);else S('noteClosed',cx-5,dt+3);
    if(!u){soft(cx,dt+32,16,3,.18);S('chairBack',cx-8,dt+25);return}
    const hy=(st==='drowsy'?dt+8:dt+10+b)+(st==='break'?2:0);
    soft(cx,hy+21,18,4,.2);
    S('kuB_0',cx-9,hy);
    S('chairBack',cx-8,hy+16);
    if(st==='drowsy')zStream(cx+6,hy+3,'s'+i);
  }else{
    if(u){
      if(st!=='drowsy'){const hy=dt-17+b;S('kuF_open_0',cx-9,hy)}}
    else{soft(cx,dt-4,16,3,.18);S('chairBack',cx-8,dt-12)}
    deskSprite(dx,dt);deskItems(i,dx,dt);
    if(!u){S('noteClosed',cx-5,dt+3);return}
    if(st==='study'){S('notebook',cx-8,dt+2);const k=[0,1,2,1][f%4];R(PAL.o,cx+4+k,dt-3,2,7);R(PAL.y,cx+4+k,dt-2,1,5);R(PAL.p,cx+4+k,dt-3,1,1);R(PAL.k,cx-7,dt+3,3,2);R(PAL.k,cx+3,dt+3,3,2)}
    else if(st==='break')S('mug',cx+8,dt+2);
    else if(st==='drowsy'){S('notebook',cx-8,dt+2);
      x.save();x.beginPath();x.rect(0,0,W,dt+8);x.clip();S('kuF_sleep_0',cx-9,dt-10);x.restore();
      R(PAL.O,cx-8,dt+4,5,4);R(PAL.B,cx-7,dt+5,3,2);R(PAL.O,cx+3,dt+4,5,4);R(PAL.B,cx+4,dt+5,3,2);
      zStream(cx+7,dt-10,'s'+i)}
  }
}

/* ---------- 방 배경 ---------- */
const bg=document.createElement('canvas');
function floorTiles(g0){
  const pl=['#e3b27a','#e8ba84','#dda96f','#ebc18d'],seam='#b9824f',hi='#f6d6a6',grain='#d29d63',knot='#a8703f';
  const r=rnd(3);
  for(let row=0,j=10;j<HH-10;j+=8,row++){
    for(let s0=8-((row*29)%48);s0<W-8;s0+=48){
      const a=Math.max(8,s0),b=Math.min(W-8,s0+48);
      R(pl[(row*7+Math.floor((s0+48)/48))&3],a,j,b-a,8);
      R(hi,a,j,b-a,1);R(seam,a,j+7,b-a,1);R(seam,a,j,1,8);
      for(let k=0;k<3;k++){const gx=a+2+Math.floor(r()*(b-a-8)),gy=j+2+Math.floor(r()*4);R(grain,gx,gy,2+Math.floor(r()*5),1)}
      if(r()<.18){const kx=a+3+Math.floor(r()*(b-a-8));R(knot,kx,j+3,2,2);R(grain,kx-1,j+3,1,2)}
    }
  }
  // 벽 쪽 그늘 (디더링)
  for(let k=8;k<W-8;k++){R('rgba(90,45,35,.18)',k,10,1,2);if(k%2)R('rgba(90,45,35,.1)',k,12,1,1)}
  for(let j=10;j<HH-10;j++){R('rgba(90,45,35,.14)',8,j,2,1);R('rgba(90,45,35,.14)',W-10,j,2,1);if(j%2){R('rgba(90,45,35,.08)',10,j,1,1);R('rgba(90,45,35,.08)',W-11,j,1,1)}}
}
function walls(){
  const wl=['#4f3226','#6b4430','#8c5a3c','#b07a50','#d6a774'];
  R(wl[1],0,0,W,10);R(wl[2],0,2,W,6);R(wl[3],0,2,W,1);R(wl[4],0,1,W,1);R(wl[0],0,9,W,1);
  for(let i=6;i<W;i+=24){R(wl[1],i,3,1,5)}
  R(wl[1],0,0,8,HH);R(wl[2],2,0,4,HH);R(wl[3],2,10,1,HH-20);R(wl[0],7,10,1,HH-20);
  R(wl[1],W-8,0,8,HH);R(wl[2],W-6,0,4,HH);R(wl[3],W-6,10,1,HH-20);R(wl[0],W-8,10,1,HH-20);
  R(wl[1],0,HH-10,W,10);R(wl[3],0,HH-9,W,1);R(wl[4],0,HH-10,W,1);R(wl[0],8,HH-11,W-16,1);
}
function patternRug(X,Y,w,h,cols,round){
  const [edge,base,mid,light,accent]=cols;
  for(let j=0;j<h;j++)for(let i=0;i<w;i++){
    let inside=true;
    if(round){const nx=(i+.5-w/2)/(w/2),ny=(j+.5-h/2)/(h/2);inside=Math.abs(nx)**3+Math.abs(ny)**3<=1}
    if(!inside)continue;
    let c=base;
    const bd=round?(()=>{const nx=(i+.5-w/2)/(w/2-3),ny=(j+.5-h/2)/(h/2-3);return Math.abs(nx)**3+Math.abs(ny)**3>1})():(i<3||j<3||i>w-4||j>h-4);
    const bd2=round?(()=>{const nx=(i+.5-w/2)/(w/2-5),ny=(j+.5-h/2)/(h/2-5);return Math.abs(nx)**3+Math.abs(ny)**3>1})():(i<5||j<5||i>w-6||j>h-6);
    if(bd)c=((i+j)%2?mid:edge);else if(bd2)c=light;
    else{const dx=(i-Math.floor(w/2)+60)%8,dy=(j-Math.floor(h/2)+60)%8;if((dx===0&&dy===0)||(Math.abs(dx-4)+Math.abs(dy-4)===1))c=accent;else if((i+j)%4===0&&(i-j+80)%4===0)c=mid}
    R(c,X+i,Y+j,1,1);
  }
  if(!round){for(let i=1;i<w-1;i+=2){R(cols[3],X+i,Y-1,1,1);R(cols[3],X+i,Y+h,1,1)}}
}
function bigPlant(X,Y){
  soft(X+7,Y+20,16,4,.22);
  const L=[['G',3,0,4,3],['l',1,2,5,3],['G',7,1,5,4],['l',8,0,4,2],['G',0,5,6,3],['l',8,4,6,3],['L',4,3,3,2],['g',5,6,4,3],['L',10,5,2,1],['L',2,6,2,1]];
  L.forEach(([k,a,b,w,h])=>{R(PAL.g,X+a-1+1,Y+b+1,w,h);R(PAL[k],X+a,Y+b,w,h)});
  R(PAL.o,X+3,Y+9,9,8);R(PAL.t,X+4,Y+10,7,6);R(PAL.T,X+4,Y+10,2,6);R(PAL.o,X+2,Y+9,11,2);R(PAL.T,X+3,Y+9,9,1);
}
function smallPlant(X,Y,flower){
  soft(X+4,Y+10,10,3,.2);
  R(PAL.o,X+1,Y+5,7,5);R(PAL.t,X+2,Y+6,5,3);R(PAL.T,X+2,Y+6,1,3);R(PAL.o,X,Y+4,9,2);R(PAL.T,X+1,Y+4,7,1);
  R(PAL.g,X+2,Y,5,4);R(PAL.G,X+2,Y,4,3);R(PAL.l,X+3,Y,2,2);
  if(flower){R(PAL.p,X+1,Y-1,2,2);R(PAL.Y,X+6,Y,2,2);R(PAL.P,X+4,Y-2,2,2)}
}
function shelf(X,Y,k){
  soft(X+17,Y+14,36,5,.22);
  R(PAL.o,X,Y,34,13);R(PAL['5'],X+1,Y+1,32,3);R(PAL['6'],X+1,Y+1,32,1);R(PAL['3'],X+1,Y+4,32,8);
  R(PAL.o,X+16,Y+4,1,8);R(PAL['2'],X+2,Y+4,14,1);R(PAL['2'],X+18,Y+4,14,1);
  R(k?PAL.u:PAL.P,X+3,Y+6,11,5);R(k?PAL.U:PAL.c,X+3,Y+6,11,1);R(PAL.c,X+19,Y+6,11,5);R(PAL.C,X+19,Y+10,11,1);
  const cols=k?['G','y','v','p','B','t']:['B','p','G','y','v','r'];
  let q=X+2;[7,8,6,8,7,6].forEach((h,n)=>{const c=PAL[cols[n]];R(PAL.o,q,Y-h,3,h);R(c,q+1,Y-h+1,1,h-1);R(PAL.w,q+1,Y-h+1,1,1);q+=3});
  R(PAL.o,X+22,Y-3,10,3);R(PAL.y,X+23,Y-2,8,1);R(PAL.o,X+23,Y-6,8,3);R(PAL.B,X+24,Y-5,6,1);
}
function basketS(X,Y){
  soft(X+8,Y+12,18,4,.2);
  R(PAL['2'],X+2,Y-3,1,5);R(PAL['2'],X+13,Y-3,1,5);R(PAL['2'],X+3,Y-4,10,1);
  [[2,0,'p'],[6,-1,'Y'],[10,1,'V'],[4,2,'w'],[9,3,'p']].forEach(([a,b,c])=>{R(PAL.r,X+a,Y+b,3,2);R(PAL[c],X+a,Y+b,2,2);R(PAL.y,X+a,Y+b,1,1)});
  [[3,4],[8,3],[12,4]].forEach(([a,b])=>{R(PAL.G,X+a,Y+b,2,2)});
  for(let j=0;j<7;j++){const ins=Math.floor(j/3);for(let i=ins;i<16-ins;i++){const e=i===ins||i===15-ins||j===6||j===0;R(e?PAL.o:((i+j)%3===0?PAL['3']:(j%2?PAL['4']:PAL['5'])),X+i,Y+5+j,1,1)}}
}
function ell(cx,cy,rx,ry,c){for(let j=-ry;j<=ry;j++){const hw=Math.round(rx*Math.sqrt(Math.max(0,1-(j/(ry+.5))**2)));if(hw>0)R(c,cx-hw,cy+j,hw*2,1)}}
/* ---------- 라운지 소품 (3/4 각도) ---------- */
const OL='#3d2b2e';
// 둥근 덩어리들을 테두리 → 채움 순서로 (잎, 꽃)
function blobs(list){
  list.forEach(([cx,cy,r])=>{for(let j=-r-1;j<=r+1;j++)for(let i=-r-1;i<=r+1;i++)if(i*i+j*j<=(r+1)*(r+1)-1)R(OL,cx+i,cy+j,1,1)});
  list.forEach(([cx,cy,r,c,hi,sh])=>{for(let j=-r;j<=r;j++)for(let i=-r;i<=r;i++){if(i*i+j*j>r*r)continue;R(sh&&(i+j>r*.6)?sh:(hi&&i+j<-r*.5?hi:c),cx+i,cy+j,1,1)}});
}
// 참고 그림 스타일 화분 (짙은 테두리, 연살구 테두리 띠, 보랏빛 흙, 진한 띠, 아래쪽 밝은 몸통)
const PP={o:'#2a1414',r:'#f2a283',R:'#d8785a',d:'#5e2020',b:'#c8603e',B:'#e8895b',s:'#4a2232',S:'#6b3a44',
  k:'#4f6248',g:'#5f8f2e',G:'#8cc04a',h:'#b5d96a',l:'#8a9a4e',L:'#b7c070',y:'#f6b73c',Y:'#ffe08a',O:'#e88a2a',p:'#e8506a',P:'#ff8a9c',q:'#b8324a'};
function defP(name,rows){const w=Math.max(...rows.map(r=>r.length)),c=document.createElement('canvas');c.width=w;c.height=rows.length;const g=c.getContext('2d');
  rows.forEach((row,y)=>{for(let i=0;i<row.length;i++){const k=row[i];if(!PP[k])continue;g.fillStyle=PP[k];g.fillRect(i,y,1,1)}});SPR[name]=c}
const POT=[
"orrsssssssrro",
"oRrrsssssrrRo",
"oRRrrrrrrrRRo",
".odddddddddo.",
".obBBBBBBBbo.",
"..obBBBBBbo..",
"..obbbbbbbo..",
"...ooooooo..."];
const VP={o:'#5a321c',g:'#6f8a3a',G:'#a4b85e',d:'#4f6a2a',k:'#3f5a26'};
(()=>{const rows=[
".....oo....oo.......",
"...oogGo..oGgoo.....",
"..ogGGgo.ogGGggo....",
".ogGgggoogggGGgoo...",
".ogggdgoGgdggggGo...",
"oGggoogGgggoogggo...",
"oggdo.oggGgo.ogdgo..",
".ooo..oggggo..oggGo.",
"..ok..ogdgo...ogggo.",
".ogGo..ooo.....oko..",
".oggo...ok....ogGo..",
"..oo...ogGo...oggo..",
"......ogggo....oo...",
".......ooo..........",
"........ok..........",
".......ogGo.........",
".......oggo.........",
"........oo.........."
];
const w=Math.max(...rows.map(r=>r.length)),c=document.createElement('canvas');c.width=w;c.height=rows.length;const g=c.getContext('2d');
rows.forEach((row,y)=>{for(let i=0;i<row.length;i++){const k=row[i];if(!VP[k])continue;g.fillStyle=VP[k];g.fillRect(i,y,1,1)}});SPR.vine=c})();
defP('potOrange',[
".....YY......",
"...yyOyy.y...",
"..yYyyyyyOy..",
"..yyOykyyyy..",
"...yykGyyOy..",
"..gGgkGgy....",
"...gGkGGg.gG.",
"..gGgkGhGgg..",
"...gGkkGgG...",
"..ogGgkGgGo..",
...POT]);
defP('potRose',[
"....pPp......",
"...pPPpp.....",
"...pqpp.LL...",
".LL..k.LpPp..",
"lLLl.k.pPPpp.",
".pPpkLk.pqpl.",
"pPPpkklLLll..",
"pqpplkkll....",
".llLkkkkLl...",
"..lkkkkkkl...",
...POT]);
defP('potLeaf',[
"..gGGgg..",
"..gGGgg..",
"..ggggg..",
"..kkkkk..",
"oBBBBBBBo",
"ooooooooo",
".oBbbbbo.",
".oBbbbbo.",
".ooooooo."]);
function potPlantRose(cx,base){soft(cx,base,16,4,.24);S('potRose',cx-6,base-18)}
function potPlantOrange(cx,base){soft(cx,base,16,4,.24);S('potOrange',cx-6,base-18)}
function potPlantLeaf(cx,base){soft(cx,base,11,3,.24);S('potLeaf',cx-4,base-9)}
// 낮은 원목 선반 (3/4 각도) + 위에 세워 둔 밝은 책들
const BOOKC=['#ff6b6b','#ffd93d','#6bcb77','#4d96ff','#c77dff','#ff9f45','#ff8fab','#5ce1e6','#9be15d'];
function bookcase(X,base,k){
  // k: 크기 배율 (확대하지 않고 직접 크게 그려서 선이 깔끔해요)
  k=k||1;const w=Math.round(38*k),h=Math.round(18*k),d=Math.round(5*k),Y=base-h,r=rnd(29),dw=Math.floor((w-6)/2);
  soft(X+w/2+3,base,w+10,5,.25);
  for(let q=1;q<=d;q++){R(OL,X+w+q-1,Y-q,1,h+1);if(q<d)R(q<2?'#9a5d33':'#7d4a2a',X+w+q-1,Y-q+1,1,h-1)}
  for(let q=1;q<=d;q++)R(OL,X+q-1,Y-q,w+1,1);
  for(let q=1;q<d;q++)R(q===1?'#f2c98e':'#e6b277',X+q,Y-q,w-1,1);
  R(OL,X-1,Y,w+2,h+1);R('#c98a52',X,Y,w,h);R('#e2a46a',X,Y,w,1);
  // 앞면: 닫힌 문 두 짝 (패널 + 손잡이)
  [X+2,X+4+dw].forEach(dx=>{R(OL,dx,Y+3,dw,h-6);R('#d99a5e',dx+1,Y+4,dw-2,h-8);R('#e9b47a',dx+1,Y+4,dw-2,1);R('#b97842',dx+1,Y+h-5,dw-2,1);
    R('#b97842',dx+3,Y+6,dw-6,h-12);R('#d99a5e',dx+4,Y+7,dw-8,h-14);R('#e9b47a',dx+4,Y+7,dw-8,1)});
  const hy=Y+Math.round(h/2)-1;R(OL,X+dw,hy,2,3);R('#f0c25a',X+dw,hy,1,2);R(OL,X+4+dw,hy,2,3);R('#f0c25a',X+4+dw,hy,1,2);
  R('#e2a46a',X+1,Y+h-2,w-2,1);
  // 윗면 위: 세워 둔 책 줄 + 북엔드 + 작은 화분
  const top=Y-2;let bx=X+3;
  const pal=['#ff5a5a','#4d7dff','#ffd23d','#b86bff','#ff8fc0'];for(let q=pal.length-1;q>0;q--){const j=Math.floor(r()*(q+1));[pal[q],pal[j]]=[pal[j],pal[q]]}
  for(let n=0;n<5;n++){const bw=n===2?4:3,bh=8+Math.floor(r()*5),c=pal[n];
    if(n===0)R(OL,bx-1,top-bh,1,bh);
    R(OL,bx,top-bh,bw,bh);R(c,bx,top-bh+1,bw-1,bh-1);R('rgba(255,255,255,.55)',bx,top-bh+3,bw-1,1);R('rgba(255,255,255,.4)',bx,top-bh+1,1,1);bx+=bw}
  S('potLeaf',X+w-12,top-8);
}
// 빈티지 페르시안 카펫 (입구, 세로)
function vintageRug(X,Y,w,h){
  soft(X+w/2+1,Y+h,w+8,6,.18);
  const BD='#7e2f36',FD='#b8474c',FL='#c65a5c',CR='#f5e7c8';
  R(BD,X,Y,w,h);R(FD,X+2,Y+2,w-4,h-4);
  R(CR,X+4,Y+4,w-8,1);R(CR,X+4,Y+h-5,w-8,1);R(CR,X+4,Y+4,1,h-8);R(CR,X+w-5,Y+4,1,h-8);
  R(FL,X+5,Y+5,w-10,1);
  const cx=X+Math.floor(w/2),cy=Y+Math.floor(h/2);for(let k=0;k<4;k++){R(CR,cx-k,cy-3+k,1,1);R(CR,cx+k-1,cy-3+k,1,1);R(CR,cx-k,cy+3-k,1,1);R(CR,cx+k-1,cy+3-k,1,1)}
  for(let i=1;i<w-1;i+=2){R(CR,X+i,Y-2,1,2);R(CR,X+i,Y+h,1,2)}
}
// 겹치지 않게 흩어 놓기 (화면 너비마다 같은 배치)
let LCASE=null; // 라운지 책장 위치 (누르면 이달의 책)
const caseRect=(X,base,k)=>({x:X-2,y:base-34*k,w:45*k,h:37*k});
function scatter(cx){
  LCASE=null;
  const r=rnd(4021+W*3),placed=[],out=[];
  const L=G.LY;
  if(G.port){ // 세로 화면: 러그 오른쪽 아래 책장, 화분은 빈 곳에
    // 세로 화면: 책장 없이 화분 5개 (15% 크게) - 책상 사이 틈과 라운지에 랜덤으로
    const rr=rnd(811+W*5+HH*3),sp=(W-12)/3,rows=G.rows||[];
    const gaps=[];rows.forEach((ry,ri)=>[1,2].forEach(k=>gaps.push([Math.round(6+k*sp),ri<2?ry+20:ry+20])));
    const lounge=[[cx-46,L-14],[cx+50,L-12],[cx-50,L+42],[cx+50,L+44],[cx+2,L+52],[cx-58,L+14]];
    const pick=(arr,n)=>{const a=arr.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(rr()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a.slice(0,n)};
    const kinds=[potPlantRose,potPlantOrange,potPlantLeaf];
    [...pick(gaps,2),...pick(lounge,3)].sort((a,b)=>a[1]-b[1]).forEach(([px,py],n)=>{const f=kinds[Math.floor(rr()*3)];plantAt(()=>f(px,py),px,py)});
    return;
  }
  const avoid=[[cx-46,84,92,52],[0,0,50,HH],[W-50,0,50,HH]];
  const items=[['case',50,44],['rose',16,22],['orange',16,22]];
  if(W>440)items.push(['rose',16,22]);
  const hit=(a,b)=>a[0]<b[0]+b[2]+6&&a[0]+a[2]+6>b[0]&&a[1]<b[1]+b[3]+6&&a[1]+a[3]+6>b[1];
  items.forEach((it,n)=>{
    const [t,w,h]=it;
    for(let k=0;k<400;k++){
      const xx=Math.round(52+r()*(W-64-w)),bb=Math.round((t==='case'?122:104)+r()*(150-(t==='case'?122:104))),rc=[xx,bb-h,w,h];
      if(avoid.some(a=>hit(rc,a))||placed.some(p=>hit(rc,p)))continue;
      placed.push(rc);out.push([t,xx,bb,n]);return;
    }
  });
  const cs=out.find(o=>o[0]==='case');
  if(cs){const lx=cs[1]-14,rx=cs[1]+52;out.push(['rose',rx+12<W-52?rx:lx,cs[2]+4,99])}
  out.sort((a,b)=>a[2]-b[2]).forEach(([t,xx,bb,n])=>{
    if(t==='case'){bookcase(xx,bb);LCASE=caseRect(xx,bb,1)}else if(t==='rose')potPlantRose(xx+8,bb);else if(t==='orange')potPlantOrange(xx+8,bb);else potPlantLeaf(xx+6,bb);
  });
}
function drawBg(){
  bg.width=W;bg.height=HH;
  const keep=x;x=bg.getContext('2d');x.imageSmoothingEnabled=false;
  floorTiles();walls();
  const cx=Math.round(W/2);
  // 라운지 러그 (둥근 패턴 러그) + 고양이 방석
  const L=G.LY;
  soft(cx+1,L+13,70,30,.18);
  patternRug(cx-34,L-3,68,30,['#5e7a4a','#9cb57a','#7d9a5e','#d8d9a8','#f2e6b8'],true);
  soft(cx,L+17,26,5,.2);
  {const cw=26,ch=9,X=cx-13,Y=L+9;for(let j=0;j<ch;j++)for(let i=0;i<cw;i++){const nx=(i+.5-cw/2)/(cw/2),ny=(j+.5-ch/2)/(ch/2);const d=nx*nx+ny*ny;if(d>1)continue;R(d>.78?PAL.r:(j<3&&i<cw*.55?PAL.P:(j>ch-3?'#e86f8b':PAL.p)),X+i,Y+j,1,1)}
   [[X+6,Y+4],[X+19,Y+4],[X+13,Y+2]].forEach(([a,b])=>R(PAL.r,a,b,1,1))}
  // 입구 러그 (빈티지 페르시안 카펫)
  vintageRug(16,L-4,26,46);
  // 휴게실로 가는 카펫 (오른쪽)
  vintageRug(W-42,L-4,26,46);
  // 책장 · 화분 (겹치지 않게 흩어 놓기)
  scatter(cx);
  x=keep;
}

/* ---------- 걷는 모습 ---------- */
function sparkle(px,py,k){const r=2+Math.round(k*6);[[-r,0],[r,0],[0,-r],[0,r]].forEach(([a,b])=>R(PAL.Y,px+a,py+b,1,1));R(PAL.y,px-1,py,3,1);R(PAL.y,px,py-1,1,3)}
// 서 있거나 걷는 캐릭터: 세로 화면에서는 조금 크게 (발 위치는 그대로)
function SF(name,X,Y){const c=SPR[name];if(!c)return;const k=G.fig||1;if(k===1){x.drawImage(c,X,Y);return}
  const w=Math.round(c.width*k),h=Math.round(c.height*k);x.drawImage(c,Math.round(X-(w-c.width)/2),Math.round(Y-(h-c.height)),w,h)}
function figure(u,px,py,up,step){
  soft(px,py+21,Math.round(14*(G.fig||1)),3,.22);
  const fr=step===1?1:step===2?2:0,bob=step?1:0;
  SF(up?`kuB_${fr}`:`kuF_open_${fr}`,px-9,py-bob);
}
function target(t){const tx=t.x,ty=t.y+21;R(PAL.v,tx-3,ty,7,1);R(PAL.v,tx,ty-3,1,7);R(PAL.V,tx-1,ty-1,3,3)}

/* ---------- 라운지 고양이 (흰 고양이 · 보라 테두리 · 라벤더 음영) ---------- */
const CP={o:'#3b2a4c',w:'#fdfaff',s:'#ddd2f2',S:'#b3a3db',p:'#f28db5',c:'#ffc6d8',e:'#3b2a4c',n:'#f59bb8',t:'#8f7cc4'};
function defC(name,rows){
  const w=Math.max(...rows.map(r=>r.length)),h=rows.length,c=document.createElement('canvas');c.width=w;c.height=h;
  const g=c.getContext('2d');rows.forEach((row,y)=>{for(let i=0;i<row.length;i++){const k=row[i];if(!CP[k])continue;g.fillStyle=CP[k];g.fillRect(i,y,1,1)}});SPR[name]=c;
}
const C_HEAD=[
".oo......oo.",
".opoooooopo.",
"owpwwwwwwpwo"];
const C_BODY=[
".osswwwwsso.",
".oswwwwwwso.",
".oswwwwwwso.",
".oswowwowso.",
".oSwowwowSo."];
// 앉은 자세 (정면, 날씬하게 12x13)
defC('cSit',[...C_HEAD,"owwewwwwewwo","owcewnnwecwo","oswwwwwwwwso",...C_BODY,"..oooooooo.."]);
// 눈 감고 웃는 얼굴 (놀 때)
defC('cSitHappy',[...C_HEAD,"owwwwwwwwwwo","owceewweecwo","oswwwnnwwwso",...C_BODY,"..oooooooo.."]);
// 공중에서 다리를 늘어뜨린 자세
defC('cAir',[...C_HEAD,"owwewwwwewwo","owcewnnwecwo","oswwwwwwwwso",...C_BODY.slice(0,4),"..owo..owo..","..ooo..ooo.."]);
// 옆으로 누워 자는 자세 (머리 왼쪽, 앞발 모으고, 꼬리는 따로 세움)
defC('cSleepSide',[
".o...o............",
"opo.opo...........",
"owwoowwoooooooooo.",
"owwwwwwwwwwwwwwwo.",
"oeeweewwwwwwwwwwso",
"ocwnwcwwwwwwwwwwso",
".owwwowwwwwwwwwsSo",
"..owwwwwwwwwwwwsSo",
"..owwwwwwwwwwwssSo",
"..owwoowwwwwwsSSo.",
"...oo..ooooooooo.."]);
// 자는 식빵 자세 (예비)
defC('cSleep',[...C_HEAD,"owwwwwwwwwwo","oweewnnweewo","owcwwwwwwcwo","oswwwwwwwwso","oSssssssssSo",".oooooooooo."]);
// 옆모습 걷기 (오른쪽 보기, 앉은 자세와 같은 크기, 꼬리 끝만 진한 색)
const C_SIDE_TOP=[
"..........oo...oo..",
"..........opooopo..",
".........owpwwwpwo.",
".o.......owwwwwwwo.",
"oto......owwwwwewo.",
"oto......owwwwcwwno",
".oso..ooooowwwwwwo.",
"..osoowwwwwwwwwwwo.",
"...owwwwwwwwwwwwso.",
"...owwwwwwwwwwwwso.",
"...oswwwwwwwwwwsso.",
"...ossswSSSSSwssso."];
defC('cWalk0',[...C_SIDE_TOP,"....owo..owo.owo...","....ooo..ooo.ooo..."]);
defC('cWalk1',[...C_SIDE_TOP,".....owo..owo.owo..",".....ooo..ooo.ooo.."]);
// 털실 공 (9px) + 구불구불 삐져나온 실 한 가닥
function yarn(X,Y,tail){
  if(tail!==false){const tx=X+1,ty=Y+7;let py=null;for(let k=0;k<9;k++){const yy=ty+Math.round(Math.sin(k*.7)*1.5)+Math.floor(k/4);if(py!==null&&Math.abs(yy-py)>1)R('#d9506f',tx-k+1,Math.min(yy,py)+1,1,Math.abs(yy-py)-1);R('#d9506f',tx-k,yy,1,1);py=yy}}
  for(let j=0;j<9;j++)for(let i=0;i<9;i++){const d=(i-4)**2+(j-4)**2;if(d>17)continue;
    let c=d>11?PAL.r:PAL.p;if(d<=11){if((i+j)%3===0||(i-j+9)%4===0&&j>4)c='#e86f8b';if(i<4&&j<4&&d<9)c=PAL.P}
    R(c,X+i,Y+j,1,1)}
  R('#ffffff',X+2,Y+2,1,1);
}
function heart(X,Y,c){R(c,X,Y,2,1);R(c,X+3,Y,2,1);R(c,X,Y+1,5,1);R(c,X+1,Y+2,3,1);R(c,X+2,Y+3,1,1)}
// 위로 세운 꼬리 (끝부분만 진한 색, 살랑살랑)
function waveTail(X0,Y0,now,len,lean){
  const tt=now/1000;let prev=0;
  for(let j=0;j<len;j++){
    const amp=Math.min(j,5)*.45,ox=Math.round(Math.min(j,3)*lean+Math.sin(tt*3.4-j*.55)*amp);
    const y=Y0-j,c=j>=len-2?CP.t:(j===len-3?CP.S:CP.w);
    const a=Math.min(ox,prev),b=Math.max(ox,prev);
    R(CP.o,X0+a-1,y,b-a+4,1);R(c,X0+ox,y,2,1);prev=ox;
  }
  R(CP.o,X0+prev,Y0-len,2,1);
}
// 채팅창 같은 흰 말풍선 + 검은 하트
const BHEART=[".xx.xx.","xxxxxxx","xxxxxxx",".xxxxx.","..xxx..","...x..."];
function bubble(cx,by){
  const w=15,h=11,X=Math.round(cx-w/2),Y=by,O='#1e1418';
  R(O,X+1,Y,w-2,1);R(O,X+1,Y+h-1,w-2,1);R(O,X,Y+1,1,h-2);R(O,X+w-1,Y+1,1,h-2);
  R('#ffffff',X+1,Y+1,w-2,h-2);R('#e0e1ff',X+1,Y+h-3,w-2,1);R('#b3b4ec',X+1,Y+h-2,w-2,1);
  // 꼬리: 왼쪽은 수직, 오른쪽은 계단 (직각으로 아래로)
  const tx=X+5;R('#b3b4ec',tx+1,Y+h-1,2,1);R('#b3b4ec',tx+1,Y+h,1,1);
  R(O,tx,Y+h-1,1,3);R(O,tx+3,Y+h-1,1,1);R(O,tx+2,Y+h,1,1);R(O,tx+1,Y+h+1,1,1);
  BHEART.forEach((row,j)=>{for(let i=0;i<row.length;i++)if(row[i]==='x')R('#1e1418',X+4+i,Y+2+j,1,1)});
  R('#ffffff',X+5,Y+3,1,1);
}
// 흰 z + 1px 검정 테두리
// Zzz는 그림이 아니라 글자(HTML)로 띄워요: 여기서는 위치만 모아서 앱에 넘김
let ZS=[];
function zStream(X,Y,id){ZS.push({x:X,y:Y,id})}
function sitCat(name,cx,base,now){const X=cx-6,Y=base-12;waveTail(X+10,Y+11,now,11,.6);S(name,X,Y)}
function kitty(f,CAT,now){
  const C=Math.round(W/2),base=G.LY+16;
  const t=CAT.start?(now-CAT.start)/1000:99;
  let cx=C,bubbleOn=CAT.pose!=='sleep'&&t<2.4;
  if(CAT.pose==='walk'){
    // 러그 위를 좌우로 왔다 갔다
    const ph=t*1.1,px=Math.round(C+Math.sin(ph)*18),dir=Math.cos(ph)>=0,fr=Math.floor(t*6)%2;
    soft(px,base+1,14,3,.22);S(fr?'cWalk1':'cWalk0',px-9,base-13,!dir);cx=px;
    yarn(C+27,G.LY+8);
  }else if(CAT.pose==='play'){
    // 제자리에 앉아 털실 공을 앞발로 톡톡
    const roll=Math.round(Math.abs(Math.sin(t*3))*6),hit=Math.floor(t*3)%2===0;
    cx=C-6;soft(cx,base+1,14,3,.22);sitCat(hit?'cSitHappy':'cSit',cx,base,now);
    soft(C+8+roll,base+1,10,2,.2);yarn(C+4+roll,base-9,false);
    for(let k=0;k<6;k++)R(PAL.p,C+11+roll+k,base-1+Math.round(Math.sin(k/1.5+t*4)),1,1);
    if(hit){R(CP.o,cx+3,base-5,4,3);R(CP.w,cx+4,base-4,2,1);R(CP.c,cx+5,base-4,1,1)}
  }else if(CAT.pose==='jump'){
    // 제자리에서 폴짝폴짝 두 번
    const T=.8,k=t<T*2?(t%T)/T:1,hgt=Math.round(Math.sin(Math.PI*k)*12),air=hgt>2;
    soft(C,base+1,Math.max(8,14-hgt),3,.22-hgt*.008);
    const X=C-6,Y=base-12-hgt;waveTail(X+10,Y+11,now,11,.6);S(air?'cAir':'cSit',X,Y);
    if(!air&&t<T*2+.1&&t>.1){R('#efe3c8',C-9,base-1,2,1);R('#efe3c8',C+8,base-1,2,1)}
    bubbleOn=t>T*2&&t<T*2+1.6;
    yarn(C-26,base-9);
  }else{
    soft(C,base+1,14,3,.2);
    const X=C-9,Y=base-11;waveTail(X+14,Y+3,now,10,.35);S('cSleepSide',X,Y);
    yarn(C-26,base-9);
  }
  if(bubbleOn){const bob=Math.round(Math.sin(t*5));CAT.pose==='walk'?bubble(cx,base-25+bob):bubble(cx-12,base-26+bob)}
}

/* ---------- 1인칭 책상 · 기록 정원 (1차 스킨과 같은 그림) ---------- */
function skyOf(h){
  if(h<5||h>=20)return {t:'#2b3577',b:'#5363b0',night:true};
  if(h<7||h>=18)return {t:'#ffb8a8',b:'#ffe2c4',night:false};
  return {t:'#8fd0ff',b:'#d8f0ff',night:false};
}
function deskPlant(px,py,kind,pot){
  shadow(px+1,py+22,30,6);
  const pr=ramp(pot);
  paint(px-11,py+6,22,16,(qx,qy)=>qx>=Math.floor(qy/5)&&qx<22-Math.floor(qy/5),(qx,qy,e)=>e?pr[0]:(qy<3?pr[3]:qx>15?pr[1]:pr[2]));
  R(pr[4],px-10,py+6,20,1);R(pr[0],px-11,py+9,22,1);
  R(EYE,px-5,py+13,2,2);R(EYE,px+3,py+13,2,2);R('#fff',px-5,py+13,1,1);R('#fff',px+3,py+13,1,1);
  R('#ff8fb0',px-8,py+16,3,1);R('#ff8fb0',px+5,py+16,3,1);R(EYE,px-1,py+16,2,1);
  if(kind===0){
    [[-12,-3,12,11,'#74bd6f'],[0,-4,12,11,'#74bd6f'],[-7,-10,14,12,'#8fd17e']].forEach(([a,c,w,h,col])=>sblob(px+a,py+c,w,h,col,2.2));
    [[px-6,py-5],[px+3,py-1],[px-1,py+2]].forEach(([a,c])=>{R('#ff6f91',a,c,2,2);R('#ffd0de',a,c,1,1)});
  }else{
    R('#4f9460',px,py-8,2,15);R('#74bd6f',px+1,py-8,1,15);
    sblob(px-9,py-4,9,6,'#8fd17e',2.2);sblob(px+2,py-1,9,6,'#74bd6f',2.2);
    sblob(px-5,py-18,12,11,'#ffd27a',2.2);[[px-5,py-15],[px+5,py-15],[px,py-19],[px,py-11]].forEach(([a,c])=>R('#ffb84a',a,c,2,2));sblob(px-2,py-15,6,5,'#ff9f43',2,true);
  }
}
/* ---------- 1인칭 책상: 밝은 원목 오두막 ---------- */
let lampOn=true;try{lampOn=localStorage.getItem('yeonhwa-lamp')!=='off'}catch(e){}
const LAMP={x0:188,y0:70,x1:214,y1:104};
function lampHit(a,b){if(OFF){a-=OFF.lamp[0];b-=OFF.lamp[1]}return a>=LAMP.x0&&a<=LAMP.x1&&b>=LAMP.y0&&b<=LAMP.y1}
function deskClick(a,b){if(!lampHit(a,b))return false;lampOn=!lampOn;try{localStorage.setItem('yeonhwa-lamp',lampOn?'on':'off')}catch(e){}return true}
const DO='#5a321c'; // 따뜻한 짙은 갈색 테두리
// 화면 비율에 맞춰 책상 장면을 옆·위로 넓혀서 꽉 채움 (픽셀은 정수 배율 유지)
let DV={lw:DW,lh:DH,ox:0,oy:0};
// 모바일(세로 휴대폰): 폭 186짜리 세로 장면. 긴 창문 아래에 [그림][선반][포스트잇], 책상 소품은 가운데로 모아요
const MW=186,DESK0={goal:{x:207,y:29},clock:{x:44,y:100}};
const DESK={w:240,h:135,clockHM:true,goal:{...DESK0.goal},clock:{...DESK0.clock}};
let ML=null,LCV=null,OFF=null;
function setDeskSize(lw,lh,mobile){
  if(!mobile){
    // PC: 창문을 키운 만큼 벽 소품은 양옆으로(화면이 넓으면 더), 책상 소품은 간격을 조금 벌려요
    DV={lw,lh,ox:Math.floor((lw-DW)/2),oy:lh-DH};ML=null;const e=Math.max(5,DV.ox-5); // 화면 끝에서 10칸 여백까지 바깥으로
    OFF={desk:[0,0],pic:[-e,0],shelf:[-e,0],note:[e,0],clock:[-6,0],book:[0,0],pen:[3,0],lamp:[6,0],mug:[8,0]};
    DESK.goal={x:DESK0.goal.x+e,y:DESK0.goal.y};DESK.clock={x:DESK0.clock.x-6,y:DESK0.clock.y};return}
  lh=Math.max(lh,170);DV={lw:MW,lh,ox:0,oy:0};
  const DY=lh-DH,rb=DY+79,gap=8,sx=Math.round((MW-(30+42+34+gap*2))/2);
  // 창문은 커튼이 양 끝에 닿게, 위쪽에 스피커 들어갈 만큼 띄움 / 공책·손이 화면 가운데
  ML={DY,desk:[0,DY],pic:[sx-24,rb-48],shelf:[sx+38-14,rb-79],note:[sx+88-198,rb-57],
      clock:[-20,DY],book:[-29,DY],pen:[-33,DY],lamp:[-34,DY-5],mug:[-40,DY],wx:10,ww:MW-20,wy:26,wh:Math.max(40,rb-73)};
  OFF=ML;DESK.goal={x:207+ML.note[0],y:29+ML.note[1]};DESK.clock={x:44+ML.clock[0],y:100+ML.clock[1]};
}
function drawDesk(canvas,f,st){
  ZS=[];const keep=x;if(canvas.width!==DV.lw||canvas.height!==DV.lh){canvas.width=DV.lw;canvas.height=DV.lh}
  x=canvas.getContext('2d');x.setTransform(1,0,0,1,DV.ox,DV.oy);x.imageSmoothingEnabled=false;
  const X0=-DV.ox,Y0=-DV.oy,LW=DV.lw;
  const T=k=>{const o=OFF&&k?OFF[k]:[0,0];x.setTransform(1,0,0,1,DV.ox+o[0],DV.oy+o[1])},WB=ML?ML.DY+83:83;
  const hr=new Date().getHours(),night=hr<5||hr>=19,dusk=!night&&(hr<7||hr>=17);
  // ── 나무색 벽 (가로줄 없이, 은은한 결 텍스처)
  R('#ecc896',X0,Y0,LW,WB-Y0);
  const kr=rnd(7);
  for(let k=0;k<Math.round(420*LW*(WB-Y0)/(DW*83));k++){const a=X0+Math.floor(kr()*LW),b=Y0+Math.floor(kr()*(WB-Y0)),v=kr();R(v<.45?'#e2ba84':(v<.8?'#f4d6a8':'#dab07a'),a,b,1,1)}
  for(let k=0;k<Math.round(46*LW/DW);k++){const a=X0+Math.floor(kr()*LW),b=Y0+Math.floor(kr()*(WB-7-Y0)),h=2+Math.floor(kr()*5);R(kr()<.5?'#e0b47e':'#f2d2a2',a,b,1,h)}
  for(let k=0;k<5;k++){const a=Math.floor(kr()*(DW-4)),b=6+Math.floor(kr()*64);R('#d4a46c',a,b,3,2);R('#c8945c',a+1,b,1,1)}
  // ── 왼쪽 벽: 추상화 액자
  T('pic');
  R(DO,12,16,30,26);R('#e8b84a',13,17,28,24);R('#f6d27a',13,17,28,1);R(DO,14,18,26,22);
  R('#f6ecd8',15,19,24,20);
  ell(21,25,4,4,'#e0a03a');R('#f6ecd8',17,26,9,4);           // 반원 (머스터드)
  ell(32,33,5,4,'#c8603e');ell(32,33,3,2,'#e08a5c');          // 테라코타 원
  R('#2f4a7a',16,33,9,3);R('#2f4a7a',18,32,5,1);              // 남색 언덕
  R('#8fb08a',27,21,7,5);R('#8fb08a',29,20,3,1);R('#8fb08a',28,26,5,1); // 세이지 덩어리
  R('#5a321c',23,28,1,6);R('#5a321c',24,27,4,1);              // 가는 선
  // 선반 (조금 아래로)
  T('shelf');
  const SY=66;
  R(DO,5,SY,42,4);R('#e0a466',6,SY,40,2);R('#f6d29a',6,SY,40,1);R('#b87a44',6,SY+2,40,1);R(DO,9,SY+4,3,5);R(DO,40,SY+4,3,5);R('#c98a52',10,SY+4,1,4);R('#c98a52',41,SY+4,1,4);
  // 녹아내린 초 (기울어진 윗면 + 촛농 + 접시)
  {const X=12,T=SY-12;
   R(DO,X-2,SY-1,13,2);R('#e8b84a',X-1,SY-1,11,1);
   R(DO,X,T+1,8,10);R('#fff3dc',X+1,T+2,6,9);R('#f2dcb8',X+5,T+2,2,9);
   R(DO,X+1,T,3,1);R('#fff3dc',X+1,T+1,2,1);
   R(DO,X-1,T+3,1,5);R('#fffaf0',X,T+3,1,5);R(DO,X,T+8,1,1);
   R(DO,X+8,T+4,1,3);R('#fffaf0',X+7,T+4,1,3);R(DO,X+7,T+7,1,1);
   R('#fffaf0',X+3,T+2,1,3);
   const t=performance.now()/1000,fl=Math.floor(t*7)%4,ox=[0,1,0,-1][fl],tl=[0,1,1,0][fl];
   R('rgba(255,210,120,.18)',X+1+ox,T-6-tl,7,1);
   R('#ff9a3c',X+2+ox,T-3-tl,5,3+tl);R('#ff9a3c',X+3+ox,T-4-tl,3,1);R('#ff9a3c',X+4+ox,T-5-tl,1,1);
   R('#ffd46b',X+3+ox,T-3-tl,3,2+tl);R('#ffd46b',X+4+ox,T-4-tl,1,1);R('#fff6c8',X+4+ox,T-2,1,2)}
  // 덩굴 식물 (레퍼런스 스타일: 올리브 잎, 검은 테두리, 위는 빽빽 · 아래로 짧게)
  {const cx=32,base=SY;
   R(DO,cx-5,base-7,11,7);R('#c8603e',cx-4,base-6,9,6);R('#e08a5c',cx-4,base-6,2,6);R(DO,cx-6,base-8,13,2);R('#e08a5c',cx-5,base-8,11,1);
   S('vine',cx-9,base-10)}
  // ── 창 (숲과 하늘)
  T(0);
  // 커튼이 화면 맨 위에 딱 붙도록 창문을 위로 늘려요 (높이는 짝수로 맞춰 창살이 흐려지지 않게)
  const wx=ML?ML.wx:56,ww=ML?ML.ww:128,wb=ML?ML.wy+ML.wh:74,w0=(ML?0:Y0)+8,wy=w0-(wb-w0)%2,wh=wb-wy;
  const bands=night?['#1b2350','#222d62','#2b3a74','#34468a']:dusk?['#e98a76','#f2a585','#f7c196','#fbdcae']:['#86c4ea','#9bd0ef','#b2dcf3','#cbe8f6'];
  for(let j=0;j<wh;j++){const q=Math.min(3,Math.floor(j/(wh/4))),rem=(j%(wh/4))/(wh/4);for(let i=0;i<ww;i++)R(rem>.7&&((i+j)%2===0)?bands[Math.min(3,q+1)]:bands[q],wx+i,wy+j,1,1)}
  if(night){const sr=rnd(11);for(let k=0;k<18;k++){const a=wx+2+Math.floor(sr()*(ww-4)),c=wy+2+Math.floor(sr()*(wh-22));R((f+k)%5?'#e9e3c4':'#fff8dc',a,c,1,1)}
    // 달: 휴대폰에서는 2배 크기로, 창 위쪽 1/5 높이까지 내려요
    const ms=ML?2:1.5,mx=wx+Math.round(ww*.62),my=wy+Math.round(wh*.18);
    for(let j=0;j<11*ms;j++)for(let i=0;i<11*ms;i++){const u=(i+.5)/ms,v=(j+.5)/ms,d1=Math.hypot(u-5.5,v-5.5),d2=Math.hypot(u-8,v-3.8);if(d1<=5&&d2>3.9)R(d1>4.1||u<2?'#d9c27e':'#f6e7b0',mx+i,my+j,1,1)}
    // 별똥별: 5개가 제각각 다른 주기·속도·길이로, 오른쪽 위에서 왼쪽 아래로 떨어져요
    {const t=performance.now()/1000;
     for(let s=0;s<5;s++){
       const cyc=2.2+s*.83+(s%2)*.6,ph=s*1.37,n=Math.floor((t+ph)/cyc),r2=rnd(n*13+s*101+7);
       const dur=.45+r2()*.8,p=((t+ph)%cyc)/dur;if(p>=1)continue;
       const sx=wx+Math.round(ww*(.25+r2()*.7)),sy=wy+Math.round(wh*(.03+r2()*.35)),L=Math.round(30+r2()*26),tail=Math.round(L*.3),hd=Math.round(p*L);
       for(let k=0;k<tail;k++){const d=hd-k;if(d<0)break;const px=sx-d,py=sy+Math.round(d*.55);
         if(px<wx||px>=wx+ww||py<wy||py>=wy+wh-14)continue;const q=k/tail;R(k===0?'#ffffff':q<.3?'#fff6c8':q<.6?'rgba(255,240,190,.6)':'rgba(255,240,190,.3)',px,py,1,1)}}}}
  else{
    // 휴대폰: 구름을 2배로 키우고 창 위쪽 1/4~1/3 높이로 내려요
    const cs=2,sp=ww+60,o=Math.floor(f*1.2)%sp-15*cs,cl=[[o,Math.round(wh*.2)],[o-Math.round(ww*.55),Math.round(wh*.33)]];
    cl.forEach(([a,c])=>{for(const [dx,dy,w] of [[2,0,7],[0,1,11],[1,2,10]]){const X0=Math.max(wx,wx+a+dx*cs),X1=Math.min(wx+ww,wx+a+(dx+w)*cs);if(X1>X0)R(dy===2?'#e6eef2':'#fbf8ee',X0,wy+c+dy*cs,X1-X0,cs)}})}
  const far=night?'#26325a':dusk?'#b07082':'#8fb0bc',near=night?'#16223a':dusk?'#6a4256':'#4f8060',nn=night?'#0f1a2c':dusk?'#4e3044':'#3a6a4c';
  for(let i=0;i<ww;i++){const h=Math.round(10+Math.sin(i/13)*4+Math.sin(i/5.3)*1.5);R(far,wx+i,wy+wh-h,1,h)}
  const pine=(px,py,h,c)=>{for(let j=0;j<h;j++){const hw=Math.floor((j%5+1+j/3)/1.6);R(c,px-hw,py+j,hw*2+1,1)}R(c,px,py+h,1,2)};
  [[6,26,16],[18,30,14],[30,24,18],[96,25,17],[108,29,15],[86,32,12],[44,34,10],[70,33,11]].forEach(([a,b,h],k)=>pine(wx+Math.round(a*ww/112),wy+wh-58+b,h,k%2?near:nn));
  R(nn,wx,wy+wh-3,ww,3);
  // 크림색 창틀
  const F='#f6ecd2',Fs='#d8c8a0';
  R(DO,wx-5,wy-5,ww+10,5);R(F,wx-4,wy-4,ww+8,3);R(Fs,wx-4,wy-2,ww+8,1);
  R(DO,wx-5,wy,5,wh);R(F,wx-4,wy,3,wh);R(Fs,wx-2,wy,1,wh);R(DO,wx+ww,wy,5,wh);R(F,wx+ww+1,wy,3,wh);R(Fs,wx+ww+1,wy,1,wh);
  R(DO,wx+ww/2-2,wy,4,wh);R(F,wx+ww/2-1,wy,2,wh);R(DO,wx,wy+wh/2-2,ww,4);R(F,wx,wy+wh/2-1,ww,2);
  R('rgba(255,255,255,.22)',wx+3,wy+3,1,6);R('rgba(255,255,255,.22)',wx+4,wy+3,1,3);
  // 창턱
  R(DO,wx-8,wy+wh,ww+16,4);R(F,wx-7,wy+wh+1,ww+14,2);R('#fffaf0',wx-7,wy+wh+1,ww+14,1);
  // 커튼 (레퍼런스 구조: 위 주름 발란스 + 양옆으로 걷어 묶은 드레이프, 노란 끈) · 테두리 1px 통일
  {const CB='#b8423a',CH='#d0624f',CF='#943230',L=wx-11,Rr=wx+ww+11,top=wy+3,bot=wy+wh+7,TY=wy+Math.round(wh*38/58);
   const panel=(outer,dir)=>{
     for(let y=top;y<=bot;y++){
       const j=y-top,T=TY-top;let w;
       if(y<=TY)w=Math.round(10+13*Math.cos(Math.PI/2*j/T));else w=Math.round(10+(y-TY)/(bot-TY)*13);
       if(y>bot-2)w=Math.max(4,w-(y-(bot-2))*4);
       for(let i=0;i<w;i++){const px=outer+dir*i;let c=CB;
         for(let k=1;k<=3;k++){const fx=Math.round(w*k/4);if(i===fx)c=CF;else if(i===fx-1)c=CH}
         if(i===0||i===w-1||y===bot)c=DO;R(c,px,y,1,1)}
       // 아래 끝 바깥쪽으로 퍼지는 사선
       if(y===bot)for(let i=0;i<w;i++)R(DO,outer+dir*i,y,1,1);
     }
     // 노란 끈 (2px + 1px 테두리)
     const tw=11;for(let i=-1;i<=tw;i++){R(DO,outer+dir*i,TY-2,1,1);R(DO,outer+dir*i,TY+2,1,1)}
     for(let i=0;i<tw;i++){R('#ffe08a',outer+dir*i,TY-1,1,1);R('#e8b84a',outer+dir*i,TY,1,1);R('#c08a2a',outer+dir*i,TY+1,1,1)}
     R(DO,outer+dir*tw,TY-1,1,3)};
   panel(L,1);panel(Rr,-1);
   // 발란스: 위 작은 주름 띠 + 주름 몸통 + 물결 밑단
   const VL=wx-13,VW=ww+26;
   for(let i=0;i<VW;i++){const px=VL+i;
     for(let y=(ML?0:Y0);y<wy-5;y++)R(i%3===0?CF:CH,px,y,1,1);
     R(DO,px,wy-5,1,1);
     const hem=wy+3+Math.round((Math.sin(i/3.3)+1)*1.5);
     for(let y=wy-4;y<hem;y++)R(i%4===3?CF:(i%4===0?CH:CB),px,y,1,1);
     R(DO,px,hem,1,1)}
   R(DO,VL-1,wy-9,1,13);R(DO,VL+VW,wy-9,1,13)}
  T('note');
  // ── 오른쪽 벽: 포스트잇 3장 (네모 · 하트 · 조금 작은 네모, 크기는 비슷하게)
  const note=(X,Y,w,h,c,c2,pin)=>{R(DO,X-1,Y-1,w+2,h+2);R(c,X,Y,w,h);R(c2,X,Y+h-2,w,2);R('rgba(255,255,255,.5)',X,Y,w,1);R(pin,X+Math.floor(w/2)-1,Y-2,3,2);R('#ffffff',X+Math.floor(w/2)-1,Y-2,1,1)};
  note(199,22,16,14,'#ffe68a','#f5d260','#e0505a');R('#d8b440',201,26,12,1);R('#d8b440',201,29,10,1);R('#d8b440',201,32,7,1);
  note(219,27,12,11,'#bfe8d8','#9fd8c2','#7c6cd8');R('#7fb89e',221,31,8,1);R('#7fb89e',221,33,6,1);
  const HM=["...xxxx...xxxx...","..xxxxxx.xxxxxx..",".xxxxxxxxxxxxxxx.","xxxxxxxxxxxxxxxxx","xxxxxxxxxxxxxxxxx","xxxxxxxxxxxxxxxxx",".xxxxxxxxxxxxxxx.","..xxxxxxxxxxxxx..","...xxxxxxxxxxx...","....xxxxxxxxx....",".....xxxxxxx.....","......xxxxx......",".......xxx.......","........x........"];
  const hmx=202,hmy=41;
  HM.forEach((row,j)=>{for(let i=0;i<row.length;i++){if(row[i]!=='x')continue;const edge=j===0||i===0||i===row.length-1||row[i-1]!=='x'||row[i+1]!=='x'||!HM[j-1]||HM[j-1][i]!=='x'||!HM[j+1]||HM[j+1][i]!=='x';R(edge?DO:(j<3&&i<6?'#ffd0dc':'#ffb0c4'),hmx+i,hmy+j,1,1)}});
  R('#7cb0e8',hmx+8,hmy+1,2,1);
  // ── 책상 (밝은 오크 판자, 나뭇결, 못 자국)
  T('desk');
  const DK=['#d9995a','#e2a464','#d69456','#dea060','#d39052','#e0a262'];
  for(let j=84;j<DH;j++){const row=Math.floor((j-84)/11);R(DK[row%6],X0,j,LW,1);if(j>85&&(j-84)%11===0)R('#9a5e32',X0,j,LW,1);if(j>85&&(j-84)%11===1)R('#f0c286',X0,j,LW,1)}
  const gr=rnd(4);for(let k=0;k<Math.round(40*LW/DW);k++){const a=X0+Math.floor(gr()*LW),b=86+Math.floor(gr()*48);R('#c07e46',a,b,4+Math.floor(gr()*10),1);if(k%4===0)R('#eab478',a+2,b-1,3,1)}
  for(let row=0;row<5;row++){const y=84+row*11+5;[(row*41+11)%DW,(row*41+120)%DW].forEach(a=>{R('#9a5e32',a,y,1,1)})}
  R('#9a5e32',X0,83,LW,1);
  // ── 공책 (가운데, 얇은 테두리)
  T('book');
  R('rgba(90,45,20,.25)',78,126,90,3);
  R(DO,76,88,91,38);R('#fffcf4',77,89,44,36);R('#fffcf4',122,89,44,36);R('#f2e8d4',77,123,44,2);R('#f2e8d4',122,123,44,2);
  R('#e6dcc6',120,89,1,36);R('#c9b48a',121,89,1,36);R('#e6dcc6',122,89,1,36);
  for(let l=0;l<6;l++)R('#dfe5ee',81,96+l*4,36,1);
  {const prog=st==='study'?((f%40)+1)*5:(st==='drowsy'?90:216);let left=prog;
   for(let l=0;l<6;l++){if(left<=0)break;const n=Math.min(36,left);left-=36;R('#dfe5ee',126,96+l*4,n,1)}}
  R('#e0505a',158,86,3,10);R('#ff8a90',158,86,1,9);R('#e0505a',158,96,1,1);R('#e0505a',160,96,1,1);
  // ── 필기도구 (연필 + 길쭉한 지우개)
  T('pen');
  {R('rgba(90,45,20,.3)',174,123,20,2);
   R(DO,173,100,4,22);R('#ffd24a',174,104,2,17);R('#ffe88a',174,104,1,17);R('#f0c090',174,101,2,3);R('#3a2a2a',174,100,2,1);R('#ff9fb4',174,121,2,1);R('#c0c0c8',174,120,2,1);
   R(DO,180,110,6,13);R('#ffffff',181,111,4,4);R('#7cc0e8',181,115,4,7);R('#a8d8f4',181,115,1,7)}
  // ── 앞쪽: 빨간 프레임 시계 (얇은 테두리, 큰 정사각 화면)
  T('clock');
  {const X=33,Y=89,S2=22;R('rgba(90,45,20,.3)',X+2,Y+S2,S2-2,3);
   const O=DO,F='#c0401a';
   R(O,X+1,Y,S2-2,S2);R(O,X,Y+1,S2,S2-2);R(F,X+1,Y+1,S2-2,S2-2);R('#e06a3a',X+1,Y+1,S2-2,1);
   R('#2a2440',X+2,Y+2,S2-4,S2-4);R('#3a3458',X+3,Y+2,S2-6,1);
   [[X+2,Y+2],[X+S2-3,Y+2],[X+2,Y+S2-3],[X+S2-3,Y+S2-3]].forEach(([a,b])=>R(F,a,b,1,1))}
  // ── 휴식 중 머그잔 (오른쪽 앞)
  T('mug');
  if(st==='break'){R('rgba(90,45,20,.3)',204,120,24,3);R(DO,202,102,19,19);R('#fffaf0',203,103,17,17);R('#7a4a2a',204,104,15,4);R('#f08fa8',203,112,17,3);R('#ffd0dc',203,112,17,1);R(DO,221,107,5,9);R('#fffaf0',221,108,3,7);
    [[207,94],[213,90]].forEach(([a,c],k)=>{const o=(f+k)%2;R('#ffffff',a+o,c,2,5);R('#ffffff',a+1-o,c-4,2,4)})}
  T('lamp');
  // 휴대폰: 램프를 따로 그려서 10% 크게 (받침 가운데 기준)
  let LK=null;if(ML){LK=x;const oc=LCV||(LCV=document.createElement('canvas'));oc.width=84;oc.height=60;x=oc.getContext('2d');x.imageSmoothingEnabled=false;x.setTransform(1,0,0,1,-160,-60)}
  // ── 뱅커스 램프 (가로 25 · 세로 35)
  const lx=201,lb=101;
  R('rgba(90,45,20,.3)',lx-9,lb+1,20,3);
  ell(lx,lb,8,1,DO);ell(lx,lb-1,7,1,'#c08a2a');R('#e8b84a',lx-6,lb-2,12,1);R('#fff0a8',lx-5,lb-2,3,1);
  const st0=72;
  R(DO,lx-2,st0+8,4,lb-st0-9);R('#e8b84a',lx-1,st0+8,2,lb-st0-9);R('#fff0a8',lx-1,st0+8,1,lb-st0-9);
  R(DO,lx-4,lb-9,8,2);R('#e8b84a',lx-3,lb-9,6,1);
  const shC=lampOn?['#5fb07a','#3f8a5e','#2a6a46','#9ee0b4']:['#3f7a58','#2f6a4a','#204a34','#5f9a78'];
  for(let j=0;j<8;j++){const hw=Math.round(5+j*.95);R(DO,lx-hw-1,st0+j,hw*2+2,1);R(j<2?shC[3]:(j<6?shC[0]:shC[1]),lx-hw,st0+j,hw*2,1);R(shC[2],lx+hw-2,st0+j,2,1)}
  R(DO,lx-12,st0+8,24,1);R('#e8b84a',lx-11,st0+7,22,1);R('rgba(255,255,255,.4)',lx-3,st0+1,4,1);
  R('#e8b84a',lx+8,st0+8,1,6);R('#fff0a8',lx+7,st0+14,3,2);
  if(lampOn){
    R('#fff6c8',lx-10,st0+9,20,1);R('#ffe9a0',lx-9,st0+10,18,1);
    for(let k=5;k>=1;k--)ell(lx,lb+1,8+k*6,3+k*2,`rgba(255,210,130,${.05+(6-k)*.02})`);
    for(let k=2;k>=1;k--)ell(lx,st0+9,10+k*3,2+k,`rgba(255,226,150,${.05+(3-k)*.03})`);
  }
  if(LK){const oc=x.canvas,s=1.1,o=ML.lamp,ax=201,ay=101;x=LK;T(0);x.imageSmoothingEnabled=false;
    x.drawImage(oc,Math.round(o[0]+ax-(ax-160)*s),Math.round(o[1]+ay-(ay-60)*s),Math.round(84*s),Math.round(60*s))}
  // ── 구름이 손 (우주복 소매)
  T('book');
  const inS=(i,j)=>{const nx=(i+.5-14)/14,ny=(j+.5-12)/12;return Math.abs(nx)**2.4+Math.abs(ny)**2.4<=1};
  const inH=(i,j)=>{const nx=(i+.5-7)/7,ny=(j+.5-5.5)/5.5;return nx*nx+ny*ny<=1};
  const edge=(f2,i,j)=>!f2(i-1,j)||!f2(i+1,j)||!f2(i,j-1)||!f2(i,j+1);
  const sleeve=(cx0,cy0)=>{for(let j=0;j<24;j++)for(let i=0;i<28;i++){if(!inS(i,j))continue;R(edge(inS,i,j)?PAL.O:(i>20?PAL.b:(j<4?PAL.u:PAL.B)),cx0-14+i,cy0+j,1,1)}R(PAL.u,cx0-6,cy0+6,4,1);R(PAL.u,cx0+4,cy0+10,3,1)};
  const hand=(cx0,cy0)=>{for(let j=0;j<11;j++)for(let i=0;i<14;i++){if(!inH(i,j))continue;R(edge(inH,i,j)?'#c98f7f':(j<3?'#fff6f0':PAL.k),cx0-7+i,cy0+j,1,1)}};
  const hy=st==='break'?10:st==='drowsy'?6:0;
  sleeve(98,122+hy);hand(102,114+hy);
  if(st==='study'){const k=[0,1,2,3,2,1][Math.floor(performance.now()/180)%6],x0=138+k,y0=94;
    // 연필: 위쪽이 뾰족한 끝(흑심), 아래는 손에 잡힘
    R(DO,x0+2,y0,1,1);
    R(DO,x0+1,y0+1,1,1);R('#3a3a44',x0+2,y0+1,1,1);R(DO,x0+3,y0+1,1,1);
    R(DO,x0+1,y0+2,1,1);R('#e8b07a',x0+2,y0+2,1,1);R(DO,x0+3,y0+2,1,1);
    R(DO,x0,y0+3,1,1);R('#f6d29a',x0+1,y0+3,1,1);R('#e8b07a',x0+2,y0+3,2,1);R(DO,x0+4,y0+3,1,1);
    R(DO,x0,y0+4,1,16);R(DO,x0+4,y0+4,1,16);R('#ffd24a',x0+1,y0+4,3,16);R('#ffe88a',x0+1,y0+4,1,16);R('#e0a828',x0+3,y0+4,1,16);
    sleeve(147+k,120);hand(142+k,112)}
  else{sleeve(148,122+hy);hand(144,114+hy)}
  if(st==='drowsy'){T(0);x.fillStyle='rgba(40,30,70,.4)';x.fillRect(X0,Y0,LW,DV.lh);zStream(ML?95:124,ML?ML.DY+70:70,'desk')}
  x=keep;
}
function gardenCell(c,ms){
  const keep=x;x=c.getContext('2d');x.clearRect(0,0,16,16);
  R('#e8c9a0',1,12,14,3);R('#d9b085',1,14,14,1);
  if(ms>=60){
    R('#c97a57',5,10,6,5);R('#e39a72',5,10,6,1);
    const h=ms/H;
    if(h<1){R('#5ea868',7,7,2,3);R('#8fd17e',6,6,2,1);R('#8fd17e',8,5,2,1)}
    else if(h<3){R('#5ea868',7,5,2,5);R('#8fd17e',4,5,3,2);R('#8fd17e',9,4,3,2);R('#a3dc8f',5,5,1,1)}
    else if(h<5){R('#5ea868',7,4,2,6);R('#8fd17e',4,6,3,2);R('#8fd17e',9,5,3,2);R('#ff9fbb',6,1,4,3);R('#ffd0de',7,1,1,1)}
    else{R('#5ea868',7,4,2,6);R('#8fd17e',3,6,4,2);R('#8fd17e',9,5,4,2);R('#ff6f91',5,0,6,4);R('#ff9fbb',6,1,4,2);R('#ffd34d',7,1,2,2)}
  }
  x=keep;
}

/* ---------- 휴게실 (라운지 오른쪽 카펫으로 들어가는 방) ---------- */
const restBg=document.createElement('canvas');
let RL={items:[],spots:[]};
// 스낵바: 원목 카운터 + 유리 진열장(음식 두 줄) + 옆에 커피·음료
const FOODS=[
 (a,b)=>{R('#fff3dc',a,b+2,5,3);R('#ff9fbb',a,b+1,5,1);R('#e0505a',a+2,b,1,1)},                       // 딸기 케이크
 (a,b)=>{R('#c98a4f',a,b+1,5,3);R('#ff8fb0',a,b+1,5,2);R('#cfe9f5',a+2,b+2,1,1)},                      // 도넛
 (a,b)=>{R('#c97a2a',a,b+3,6,1);R('#e8a040',a,b+2,6,1);R('#f6c870',a+1,b+1,4,1)},                      // 크루아상
 (a,b)=>{R('#fff3dc',a,b+1,5,1);R('#6bcb77',a,b+2,5,1);R('#ff6b6b',a,b+3,5,1);R('#fff3dc',a,b+4,5,1)}, // 샌드위치
 (a,b)=>{R('#b9a2ec',a,b+1,4,1);R('#fff3dc',a,b+2,4,1);R('#b9a2ec',a,b+3,4,1);R('#ffd0da',a+5,b+1,1,3)},// 마카롱
 (a,b)=>{R('#e2ad6a',a,b+3,5,2);R('#ff6b6b',a,b+2,2,1);R('#ffd93d',a+2,b+2,1,1);R('#6bcb77',a+3,b+2,2,1)},// 과일 타르트
 (a,b)=>{R('#7e4a33',a,b+1,5,4);R('#5a3428',a,b+1,5,1);R('#ffffff',a+1,b+2,1,1)},                      // 초코 브라우니
 (a,b)=>{R('#ffd34d',a,b+2,5,3);R('#fff0a8',a,b+2,5,1);R('#c47f26',a+1,b+4,3,1)},                      // 푸딩
];
const DRINKS=[
 (a,b)=>{R(OL,a,b,5,6);R('#ffffff',a+1,b+1,3,4);R('#7a4a2a',a+1,b+1,3,1);R(OL,a+5,b+2,1,2);R('#ffffff',a+1,b-3,1,2);R('#ffffff',a+3,b-4,1,2)}, // 따뜻한 커피
 (a,b)=>{R(OL,a,b-2,5,8);R('#e8f6ff',a+1,b-1,3,6);R('#8a5a3a',a+1,b+2,3,3);R('#ff6b6b',a+3,b-5,1,4)},  // 아이스 라떼
 (a,b)=>{R(OL,a,b-2,5,8);R('#e8f6ff',a+1,b-1,3,6);R('#ff9fbb',a+1,b+1,3,4);R('#6bcb77',a+1,b-5,1,4)},  // 딸기 스무디
 (a,b)=>{R(OL,a+1,b-5,3,3);R(OL,a,b-3,5,9);R('#ffb84a',a+1,b-2,3,7);R('#ffffff',a+1,b,3,2)},          // 오렌지 주스 병
 (a,b)=>{R(OL,a+1,b-5,3,3);R(OL,a,b-3,5,9);R('#8fd17e',a+1,b-2,3,7);R('#ffffff',a+1,b,3,2)},          // 녹차 병
];
// 카페 카운터 (참고: 픽셀 카페): 원목 상판 + 남색 앞판, 에스프레소 머신 · 유리 진열장 · 종이컵 · 음료, 앞에 바 스툴 두 개
function cafeCounter(X,Y,seed){
  // 카페 카운터 (크게): 원목 상판 + 남색 앞판, 에스프레소 머신 · 유리 진열장 · 종이컵 · 음료, 앞에 바 스툴 세 개
  const r=rnd(seed);
  soft(X+42,Y+36,92,8,.22);
  R(OL,X,Y,84,12);R('#e2ad6a',X+1,Y+1,82,10);R('#f3cf91',X+1,Y+1,82,1);R('#c98a4f',X+1,Y+10,82,1);
  for(let k=0;k<5;k++)R('#d69c5c',X+3+Math.floor(r()*70),Y+3+Math.floor(r()*6),4+Math.floor(r()*7),1);
  R(OL,X,Y+11,84,22);R('#34405e',X+1,Y+12,82,19);R('#46557a',X+1,Y+12,82,1);
  for(let q=X+7;q<X+82;q+=7)R('#27304a',q,Y+13,1,17);
  R('#c98a4f',X+1,Y+29,82,3);R('#e2ad6a',X+1,Y+29,82,1);R(OL,X,Y+32,84,1);
  {const ex=X+3,ey=Y-14;
   R(OL,ex,ey,19,17);R('#c9c7d6',ex+1,ey+1,17,15);R('#eceaf2',ex+1,ey+1,17,2);R('#2a2440',ex+1,ey+4,17,4);
   R('#ff6b6b',ex+3,ey+5,2,2);R('#8fd17e',ex+6,ey+5,2,2);R('#ffd34d',ex+9,ey+5,2,2);R('#7ec4ff',ex+13,ey+5,3,2);
   R(OL,ex+6,ey+9,7,2);R('#8c8a99',ex+7,ey+9,5,1);
   R(OL,ex+6,ey+12,6,5);R('#ffffff',ex+7,ey+12,4,4);R('#7a4a2a',ex+7,ey+12,4,1);R(OL,ex+12,ey+13,1,2);
   R('#ffffff',ex+8,ey-3,1,2);R('#ffffff',ex+9,ey-5,1,2);R('#ffffff',ex+8,ey-7,1,1)}
  {const cx=X+25,cy=Y-19,cw=36,ch=22;
   R(OL,cx,cy,cw,ch);R('#d6eef8',cx+1,cy+1,cw-2,ch-2);R('#b7d8e8',cx+1,cy+1,cw-2,1);
   R(OL,cx+1,cy+10,cw-2,1);R('#a8683f',cx,cy+ch-3,cw,3);R('#c98a4f',cx,cy+ch-3,cw,1);R(OL,cx,cy+ch-1,cw,1);
   for(let row=0;row<2;row++)for(let k=0;k<4;k++)FOODS[Math.floor(r()*FOODS.length)](cx+2+k*8,cy+3+row*9);
   R('rgba(255,255,255,.8)',cx+2,cy+1,1,8);R('rgba(255,255,255,.8)',cx+3,cy+1,1,4);R('rgba(255,255,255,.5)',cx+cw-3,cy+12,1,5)}
  {const px=X+64,py=Y-15;R(OL,px,py,7,17);R('#ffffff',px+1,py+1,5,15);[4,8,12].forEach(d=>R('#d9d4e0',px+1,py+d,5,1));R('#c98a4f',px+1,py+1,5,1)}
  DRINKS[Math.floor(r()*DRINKS.length)](X+72,Y-1);DRINKS[Math.floor(r()*DRINKS.length)](X+78,Y-1);
  [X+14,X+42,X+70].forEach(sx=>{const sy=Y+37;soft(sx,sy+10,12,2,.2);R(OL,sx,sy+3,1,7);R(OL,sx-2,sy+9,5,1);R(OL,sx-5,sy,11,4);R('#c98a4f',sx-4,sy+1,9,2);R('#e0b878',sx-4,sy+1,9,1)});
}
// 포근한 카우치: 둥근 등받이 · 동글동글 팔걸이 · 볼록한 방석 두 개 · 쿠션
function couch(X,Y,col,pil){
  const lt=mix(col,'#fffbea',.22),dk=mix(col,'#2e1a2a',.14);
  soft(X+30,Y+32,66,7,.24);
  R(OL,X+7,Y+29,3,3);R(OL,X+50,Y+29,3,3);
  sblob(X+3,Y,54,19,col,3.2);
  sblob(X+9,Y+21,42,10,dk,3,true);
  sblob(X+9,Y+11,22,14,lt,2.6);sblob(X+29,Y+11,22,14,lt,2.6);
  sblob(X,Y+7,15,24,col,2.3);sblob(X+45,Y+7,15,24,col,2.3);
  sblob(X+12,Y+4,12,10,pil[0],2.2);sblob(X+36,Y+4,12,10,pil[1],2.2);
}
// 큰 책장 (휴게실): 세 칸에 알록달록 책과 작은 화분
function bigShelf(X,B,seed){
  const r=rnd(seed),w=60,h=44,Y=B-h,d=5;
  soft(X+w/2+3,B,w+10,5,.25);
  for(let q=1;q<=d;q++){R(OL,X+w+q-1,Y-q,1,h+1);if(q<d)R(q<2?'#9a5d33':'#7d4a2a',X+w+q-1,Y-q+1,1,h-1)}
  for(let q=1;q<=d;q++)R(OL,X+q-1,Y-q,w+1,1);
  for(let q=1;q<d;q++)R(q===1?'#f2c98e':'#e6b277',X+q,Y-q,w-1,1);
  R(OL,X-1,Y,w+2,h+1);R('#c98a52',X,Y,w,h);R('#e2a46a',X,Y,w,1);
  for(let sh=0;sh<3;sh++){const sy=Y+3+sh*13,bot=sy+11;R('#6b3e28',X+3,sy,w-6,11);R('#4f2c1e',X+3,sy,w-6,1);
    let bx=X+4;
    while(bx<X+w-8){
      const bw=2+Math.floor(r()*2),bh=6+Math.floor(r()*4),c=BOOKC[Math.floor(r()*BOOKC.length)];
      R(OL,bx,bot-bh,bw+1,bh);R(c,bx,bot-bh+1,bw,bh-1);R('rgba(255,255,255,.45)',bx,bot-bh+2,1,1);R('rgba(255,255,255,.3)',bx,bot-3,bw,1);
      bx+=bw+1;if(r()<.12)bx+=3}
    R('#e2a46a',X+2,bot,w-4,1);R('#b97842',X+2,bot+1,w-4,1)}
  R('#e2a46a',X+1,B-2,w-2,1);
}
// 포스트잇 보드 (크게): 흰 보드 + 파란 프레임, 색색 포스트잇과 사진, 다리 달린 보드
function noteBoard(X,B,seed){
  const r=rnd(seed),BW=72,BH=44,Y=B-BH-10;
  soft(X+BW/2,B,BW+6,5,.22);
  [X+8,X+BW-11].forEach(lx=>{R(OL,lx,Y+BH-2,3,12);R('#ffc4d2',lx+1,Y+BH-2,1,11)});
  R(OL,X,Y,BW,BH);R('#ff9db4',X+1,Y+1,BW-2,BH-2);R('#ffc4d2',X+1,Y+1,BW-2,1);R('#e87f9a',X+1,Y+BH-2,BW-2,1);
  R('#ffffff',X+3,Y+3,BW-6,BH-6);R('#eef3ff',X+3,Y+BH-5,BW-6,2);
  const C=[['#ffe14d','#f0c020'],['#ff8fb0','#e86890'],['#7fe0b8','#4cc494'],['#7ec4ff','#4ea0ee'],['#c9a8ff','#a882f0'],['#ffb46a','#f08a3a']],PIN=['#e0505a','#4d7dff','#2fae6a','#ffb020','#9a5cf0'];
  const slots=[];for(let row=0;row<3;row++)for(let col=0;col<7;col++)slots.push([X+5+col*9,Y+5+row*12]);
  slots.sort(()=>r()-.5).slice(0,15).forEach(([a,b])=>{a+=Math.round(r()*2-1);b+=Math.round(r()*2-1);const [c,c2]=C[Math.floor(r()*C.length)];
    R(c,a,b,8,8);R(c2,a,b+7,8,1);R(c2,a+7,b,1,7);R('rgba(60,40,60,.45)',a+1,b+2,5,1);R('rgba(60,40,60,.45)',a+1,b+4,6,1);R('rgba(60,40,60,.45)',a+1,b+6,3,1);R(PIN[Math.floor(r()*PIN.length)],a+3,b-1,2,2)});
}
// 캣타워 (참고: 원목 + 삼줄 기둥): 뼈다귀 받침, 아치 숨숨집, 옆 계단 쿠션, 옆 선반, 맨 위 둥근 침대에서 자는 회색 고양이
const TABBY=(()=>{const P={o:'#4a4658',g:'#9a98aa',G:'#c4c2d0',w:'#fbfaff',p:'#f2a0b8',s:'#77758a'};const rows=[
"..o....o..........",
".ogo..ogo.........",
".ogpoopgoooooooo..",
"ogGggggggGggwwwgo.",
"ogsswgssgGgwwwwggo",
"owwwwwwwwgwwwwwgso",
".owwwnwwwggsggsgso",
"..owwwwwogggggggo.",
"...ooooooooooooo.."];
  P.n='#f59bb8';const c=document.createElement('canvas');c.width=18;c.height=rows.length;const g=c.getContext('2d');
  rows.forEach((row,y)=>{for(let i=0;i<row.length;i++){const k=row[i];if(!P[k])continue;g.fillStyle=P[k];g.fillRect(i,y,1,1)}});return c})();
// 캣타워 (참고: 원목 + 삼줄 기둥) — 바닥과 구분되게 민트·화이트, 높이는 예전의 2/3
function catTower(X,B,now){
  const BD=['#5fa894','#8ccfbb','#bfe8d8','#e6f7f0'],SI=['#d8c49a','#efe2c0','#fbf4e0'],CU=['#ff9db4','#ffc4d2','#ffe4ec'];
  const rope=(px,top,bot,w)=>{R(OL,px,top,w,bot-top);for(let y=top+1;y<bot-1;y++){R(y%3===0?SI[0]:SI[1],px+1,y,w-2,1);R(SI[2],px+1,y,1,1)}R(BD[1],px+1,top+1,w-2,1);R(BD[1],px+1,bot-2,w-2,1)};
  soft(X+24,B+1,56,7,.25);
  // 뼈다귀 모양 받침
  ell(X+10,B-3,10,4,OL);ell(X+38,B-3,10,4,OL);R(OL,X+10,B-7,28,8);
  ell(X+10,B-3,9,3,BD[2]);ell(X+38,B-3,9,3,BD[2]);R(BD[2],X+10,B-6,28,6);R(BD[3],X+3,B-6,42,1);R(BD[1],X+5,B,38,1);
  // 옆 계단 쿠션 (왼쪽)
  rope(X+3,B-18,B-4,6);ell(X+6,B-19,7,3,OL);ell(X+6,B-19,6,2,CU[1]);R(CU[2],X+2,B-21,7,1);
  // 숨숨집 다리
  rope(X+17,B-15,B-4,6);rope(X+35,B-15,B-4,6);
  // 숨숨집 (아치 입구)
  R(OL,X+12,B-38,30,24);R(BD[2],X+13,B-37,28,22);R(BD[3],X+13,B-37,28,2);R(BD[1],X+38,B-35,3,20);
  R(SI[1],X+17,B-31,12,16);R(SI[2],X+17,B-31,12,1);R(OL,X+19,B-29,8,14);R('#3b2a4c',X+20,B-28,6,13);
  R(SI[1],X+19,B-29,1,1);R(SI[1],X+26,B-29,1,1);R(CU[1],X+20,B-19,6,3);R(CU[2],X+20,B-19,6,1);
  R(OL,X+11,B-16,32,3);R(BD[1],X+12,B-15,30,1);
  R(OL,X+10,B-41,34,4);R(BD[3],X+11,B-40,32,1);R(BD[2],X+11,B-39,32,1);
  // 옆 선반 (오른쪽)
  // (침대와 겹치지 않게 오른쪽 아래로 떨어뜨림)
  rope(X+43,B-45,B-41,5);R(OL,X+38,B-48,17,4);R(BD[2],X+39,B-47,15,2);R(BD[3],X+39,B-47,15,1);R(OL,X+39,B-51,15,4);R(CU[1],X+40,B-50,13,2);R(CU[2],X+40,B-50,13,1);
  // 가운데 기둥 + 맨 위 둥근 침대
  rope(X+20,B-57,B-41,7);
  ell(X+23,B-59,14,5,OL);ell(X+23,B-59,13,4,CU[0]);ell(X+23,B-60,11,3,CU[1]);ell(X+23,B-61,8,2,CU[2]);
  // 위로 세운 꼬리가 살랑살랑 (몸 뒤)
  {const t=now/1000,px=X+28,y0=B-65;let top=0;for(let j=0;j<10;j++){const ox=Math.round(Math.sin(t*2.6-j*.5)*Math.min(j,6)*.42+Math.min(j,3)*.4);R(OL,px+ox-1,y0-j,4,1);R(j>7?'#77758a':(j%3===1?'#9a98aa':'#c4c2d0'),px+ox,y0-j,2,1);top=ox}
   R(OL,px+top,y0-10,2,1)}
  x.drawImage(TABBY,X+14,B-70);
  // 흔들리는 털 공
  const sw=Math.round(Math.sin(now/500)*2);R(SI[0],X+52+sw,B-44,1,6);R(OL,X+50+sw,B-38,5,5);R(CU[1],X+51+sw,B-37,3,3);R(CU[2],X+51+sw,B-37,1,1);
}
function drawRestBg(){
  restBg.width=W;restBg.height=HH;
  const keep=x;x=restBg.getContext('2d');x.imageSmoothingEnabled=false;
  floorTiles();walls();
  const L=G.LY,T=G.TOP,B=HH-232; // T: 세로 화면 위쪽 제목 자리, B: 늘어난 높이
  vintageRug(16,L-4,26,46); // 열람실로 돌아가는 카펫
  // ── 배치 (화면 폭마다 같은 랜덤 배치, 겹치지 않게)
  const r=rnd(7349+W*11+HH*7),placed=[[8,L-10,G.port?72:40,56],G.port?[W-82,24+T,72,92]:[W-70,22+T,64,84]].concat(T?[[Math.round(W/2)-40,0,80,T]]:[]),items=[],hit=(a,b)=>a[0]<b[0]+b[2]&&a[0]+a[2]>b[0]&&a[1]<b[1]+b[3]&&a[1]+a[3]>b[1];
  const put=(w,h,x0,x1,y0,y1,pad)=>{for(let k=0;k<600;k++){const X=Math.round(x0+r()*(x1-x0)),Y=Math.round(y0+r()*(y1-y0)),rc=[X-pad,Y-pad,w+pad*2,h+pad*2];if(placed.some(p=>hit(rc,p)))continue;placed.push([X,Y,w,h]);return [X,Y]}return null};
  items.push(['tower',G.port?W-76:W-66,G.port?112+T:102+T]);
  // 위쪽 벽: 포스트잇 보드 1개 + 책장 1~2개
  {const p=put(74,56,G.port?16:48,G.port?W-150:W-140,2+T,4+T,3);if(p)items.push(['board',p[0],p[1]+54])}
  {const p=put(68,50,G.port?16:48,W-136,4+T,6+T+(G.port?70:0),3);if(p)items.push(['shelf',p[0],p[1]+50])}
  // 카페 카운터 3개
  for(let n=0;n<2;n++){const p=put(92,68,G.port?12:46,W-100,44+T,150+B,5);if(p)items.push(['snack',p[0]+4,p[1]+20])}
  // 카우치 (넓으면 2개)
  const CC=[['#b8ecd0',['#ffc4d2','#fff1a8']],['#ffcadb',['#c4ecff','#fff6dc']],['#c8dcff',['#ffd9b0','#ffc4d2']],['#fff0a8',['#c8b8ff','#b8ecd0']],['#e2d4ff',['#ffe4a0','#bff0e0']]];
  // 모닥불 2~3개 (세로 화면은 소파보다 먼저 자리를 잡아요)
  const fires=[],placeFires=()=>{for(let n=0;n<(W>400?3:2);n++){const p=put(34,28,G.port?30:52,W-50,60+T,180+B,G.port?12:16);if(p){fires.push([p[0]+17,p[1]+22]);items.push(['fire',p[0]+17,p[1]+22])}}};
  if(G.port)placeFires();
  for(let n=0;n<(W>400||G.port?2:1);n++){const p=put(62,34,G.port?12:46,W-70,44+T,184+B,5);if(p){const c=CC[Math.floor(r()*CC.length)];items.push(['couch',p[0],p[1],c[0],c[1]])}}
  if(!G.port)placeFires();
  // 화분 많이
  const kinds=['big','rose','orange','small','big','rose','orange','leaf','small','big','rose','orange'];
  for(let n=0;n<(W>400?12:9);n++){const k=kinds[n],p=put(16,22,20,W-30,14+T,196+B,2);if(p)items.push([k,p[0],p[1]+22])}
  // 사람들: 모닥불 주변과 카운터 앞에 우글우글
  const spots=[],ok=(X,Y)=>X>14&&X<W-14&&Y>30+T&&Y<HH-14;
  fires.forEach(([fx,fy])=>{[[-23,3,0],[22,5,0],[-11,27,1],[12,26,1],[2,-14,0]].sort(()=>r()-.5).slice(0,3).forEach(([dx,dy,bk])=>{const X=fx+dx+Math.round(r()*4-2),Y=fy+dy+Math.round(r()*4-2);if(ok(X,Y))spots.push({x:X,y:Y,back:!!bk})})});
  items.filter(i=>i[0]==='snack').forEach(([,X,Y])=>{[[12,55],[42,57],[72,55]].sort(()=>r()-.5).slice(0,2).forEach(([dx,dy])=>{const a=X+dx+Math.round(r()*4-2),b=Y+dy+Math.round(r()*3);if(ok(a,b))spots.push({x:a,y:b,back:true})})});
  RL={items,spots};
  x=keep;
}
function campfire(cx,cy,t){
  soft(cx,cy+3,34,8,.25);
  for(let k=0;k<9;k++){const a=k/9*Math.PI*2,sx=Math.round(cx+Math.cos(a)*12),sy=Math.round(cy+Math.sin(a)*5);ell(sx,sy,3,2,PAL.o);ell(sx,sy,2,1,PAL.A);R(PAL.a,sx-1,sy+1,3,1)}
  R(PAL.o,cx-9,cy-3,18,5);R(PAL['2'],cx-8,cy-2,16,3);R(PAL['3'],cx-8,cy-2,16,1);
  R(PAL.o,cx-3,cy-6,6,8);R(PAL['2'],cx-2,cy-5,4,6);
  const ph=Math.floor(t*10),hh=[0,2,1,3][ph%4];
  const flame=(Hh,Wm,col,dy)=>{for(let r=0;r<Hh;r++){const q=r/(Hh-1),hw=Math.max(0,Math.round(Wm*Math.min(1,Math.pow(q,.75)*1.15)*(q>.85?1-(q-.85)*1.2:1))),off=Math.round(Math.sin(ph*1.7+r*.6)*(1-q)*2);if(hw>0||r<2)R(col,cx-hw+off,cy-dy-Hh+r,hw*2+1,1)}};
  flame(19+hh,7,PAL.o,1);flame(17+hh,6,PAL.t,2);flame(13+hh,4,PAL.T,2);flame(9+hh,3,PAL.y,2);flame(5,1,PAL.Y,2);
  for(let k=0;k<4;k++){const p=(t*.8+k*.27)%1,ex=cx+Math.round(Math.sin(k*2.1+t*2)*5),ey=cy-16-Math.round(p*18);if(p<.8)R(k%2?PAL.y:PAL.T,ex,ey,1,1)}
}
function drawRest(v){
  ZS=[];x.setTransform(1,0,0,1,0,0);x.imageSmoothingEnabled=false;x.drawImage(restBg,0,0);
  const t=v.now/1000,o=[];
  RL.items.forEach(([k,X,Y],n)=>{
    if(k==='tower')o.push([Y,()=>catTower(X,Y,v.now)]);
    else if(k==='case')o.push([Y,()=>bookcase(X,Y)]);
    else if(k==='snack')o.push([Y+34,()=>cafeCounter(X,Y,991+n*37)]);
    else if(k==='shelf')o.push([Y,()=>bookcase(X+7,Y,1.2)]); // 라운지와 같은 선반, 휴게실에서는 20% 크게 (직접 크게 그림)
    else if(k==='couch')o.push([Y+30,()=>couch(X,Y,RL.items[n][3],RL.items[n][4])]);
    else if(k==='board')o.push([Y,()=>noteBoard(X,Y,577+n*13)]);
    else if(k==='fire')o.push([Y+4,()=>campfire(X,Y,t+n)]);
    else if(k==='big')o.push([Y,()=>plantAt(()=>bigPlant(X,Y-20),X+7,Y)]);
    else if(k==='rose')o.push([Y,()=>plantAt(()=>potPlantRose(X+8,Y),X+8,Y)]);
    else if(k==='orange')o.push([Y,()=>plantAt(()=>potPlantOrange(X+8,Y),X+8,Y)]);
    else if(k==='leaf')o.push([Y,()=>plantAt(()=>potPlantLeaf(X+6,Y),X+6,Y)]);
    else if(k==='small')o.push([Y,()=>plantAt(()=>smallPlant(X+4,Y-10,true),X+8,Y)]);
  });
  (v.npcs||[]).forEach(p=>o.push([p.y+21,()=>{soft(p.x,p.y+21,Math.max(8,Math.round(14*(G.fig||1))-p.j),3,.22);SF(p.back?'kuB_0':'kuF_open_0',p.x-9,p.y-p.j)}]));
  (v.walkers||[]).forEach(w=>o.push([w.y+21,()=>{if(w.spark!=null)sparkle(w.sx,w.sy,w.spark);if(w.hidden)return;if(w.target)target(w.target);figure(w.u,w.x,w.y,w.up,w.step)}]));
  (v.others||[]).forEach(q=>o.push([q.y+21,()=>figure(q.u,q.x,q.y,false,0)]));
  if(v.stand)o.push([v.stand.y+21,()=>figure(v.stand.u,v.stand.x,v.stand.y,false,0)]);
  o.sort((a,b)=>a[0]-b[0]).forEach(e=>e[1]());
}

return {
  name:'cozy',
  scale:1,
  desk:DESK,mobileW:MW,
  deskClick,deskHit:lampHit,setDeskSize,get deskView(){return DV},
  attach(c){cv=c;x=c.getContext('2d')},
  resize(w,h,g){W=w;HH=h;if(g)G=Object.assign({},G,g);cv.width=W;cv.height=HH;drawBg();drawRestBg()},
  drawRest,get restSpots(){return RL.spots},
  get restFires(){return RL.items.filter(i=>i[0]==='fire').map(i=>({x:i[1],y:i[2]}))},
  get restBoard(){const b=RL.items.find(i=>i[0]==='board');return b?{x:b[1],y:b[2]-56,w:72,h:56}:null},
  get zSpots(){return ZS},
  bookHit(a,b,rest){const s=rest?RL.items.filter(i=>i[0]==='shelf').map(i=>caseRect(i[1]+7,i[2],1.2)):(LCASE?[LCASE]:[]);return s.some(r=>a>=r.x&&a<=r.x+r.w&&b>=r.y&&b<=r.y+r.h)},
  drawRoom(v){
    ZS=[];x.setTransform(1,0,0,1,0,0);x.imageSmoothingEnabled=false;x.drawImage(bg,0,0);
    kitty(v.f,v.cat,v.now);
    v.seats.forEach(s=>seat(s.i,s.u,v.f+s.i,s));
    v.walkers.forEach(w=>{if(w.spark!=null)sparkle(w.sx,w.sy,w.spark);if(w.hidden)return;if(w.target)target(w.target);figure(w.u,w.x,w.y,w.up,w.step)});
    (v.others||[]).forEach(q=>figure(q.u,q.x,q.y,false,0));
    if(v.stand)figure(v.stand.u,v.stand.x,v.stand.y,false,0);
  },
  drawDesk,
  drawGardenCell:gardenCell,
  sprite:n=>SPR[n],
};
})();
