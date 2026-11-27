/* =====================================================================
   연화 스킨: 픽셀 (1차 시안)
   ---------------------------------------------------------------------
   그림만 담당해요. 기능(app.js)은 아래 약속된 이름만 불러요.
   새 스킨을 만들 때도 같은 이름으로 만들면 기능은 그대로 써요.

   Skin.name                  스킨 이름
   Skin.scale                 지도 캔버스 배율 (논리 좌표 1칸 = scale 도트)
   Skin.attach(canvas)        지도 캔버스 연결
   Skin.resize(W, HH)         방 크기가 정해지거나 바뀔 때 (배경 다시 그리기)
   Skin.drawRoom(view)        방 한 장면 그리기
       view.f        애니메이션 프레임 번호
       view.now      performance.now()
       view.cat      라운지 고양이 {pose, jump}  pose: sleep|sit|look|stretch|groom|roll
       view.seats    [{i, u, x, y, flip}]  u: 앉은 사람 또는 null, u.state: study|break|drowsy
       view.walkers  [{u, x, y, up, step, spark, sx, sy, hidden, target}]
       view.stand    라운지에 서 있는 내 캐릭터 {u, x, y} 또는 null
   Skin.desk                  1인칭 책상 화면 크기 {w, h}
   Skin.drawDesk(canvas, f, state)   state: study|break|drowsy
   Skin.drawGardenCell(canvas, ms)   기록 페이지의 공부 정원 한 칸
   ===================================================================== */
const Skin=(()=>{
let W=320,HH=232;
const DW=240,DH=135,H=3600;
const ANIMALS={
  cat:{ko:'고양이',w:'#fbf8ff',ear:'#ffaecb'},
  bunny:{ko:'토끼',w:'#fff4f6',ear:'#ffaecb'},
  bear:{ko:'곰',w:'#cf9a6c',ear:'#9c6440',muz:'#f3dcc2'},
  frog:{ko:'개구리',w:'#9ed885',ear:'#9ed885'},
  duck:{ko:'오리',w:'#ffe07a',ear:'#f0bd45'},
  hamster:{ko:'햄스터',w:'#f6c58a',ear:'#ffaecb',muz:'#fff2e0'},
  bluecat:{ko:'파랑 고양이',w:'#dce9ff',ear:'#ffaecb'},
};
const EYE='#3a2440';

/* ---------- 색 단계 도구 ---------- */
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

/* ---------- 캐릭터: 머리 12×10 꼬마 비율 ---------- */
function ears(t,a,hx,hy,front){
  const r=ramp(a.w);
  if(t==='cat'||t==='bluecat'){
    [0,1].forEach(m=>{const ox=m?hx+8:hx;
      paint(ox,hy-3,4,5,(px,py)=>{const q=m?3-px:px;return py>=Math.max(0,(q-.5)*1.3)},
        (px,py,e)=>{const q=m?3-px:px;return e?r[0]:(front&&q===1&&py>=2?a.ear:r[3])});
    });
  }else if(t==='bunny'){
    [hx+2,hx+7].forEach(ox=>paint(ox,hy-7,3,9,blobIn(3,9,2),(px,py,e)=>e?r[0]:(front&&px===1&&py>1&&py<7?a.ear:r[3])));
  }else if(t==='bear'||t==='hamster'){
    [hx-1,hx+9].forEach(ox=>{sblob(ox,hy-1,4,4,a.w,2,true);if(front)R(a.ear,ox+1,hy,2,2)});
  }else if(t==='frog'){
    [hx,hx+7].forEach(ox=>sblob(ox,hy-2,5,5,a.w,2,true));
  }else if(t==='duck'){R(r[0],hx+5,hy-2,1,3);R(r[0],hx+7,hy-1,1,2)}
}
/* 열람실 친구 '몽글이': 별 더듬이 + 분홍 지느러미 귀, 머리는 크고 몸은 작게 */
const CRE={w:'#f3eeff',ear:'#ffb3cc'};
function head(t,a,hx,hy,front,face){
  const r=ramp(CRE.w),pk=ramp('#ffbcd3');
  // 별 더듬이
  R(r[0],hx+7,hy-4,1,4);R(r[3],hx+8,hy-3,1,2);
  R('#c98a1a',hx+5,hy-7,5,3);R('#c98a1a',hx+6,hy-8,3,5);R('#ffe27a',hx+6,hy-7,3,3);R('#ffe27a',hx+7,hy-8,1,5);R('#ffe27a',hx+5,hy-6,5,1);R('#fff8d0',hx+7,hy-7,1,1);
  // 양옆 지느러미 귀
  [0,1].forEach(m=>{const ox=m?hx+12:hx-3;paint(ox,hy+2,5,6,(px,py)=>{const q=m?px:4-px;return q<=4-Math.abs(py-2.5)*1.2},(px,py,e)=>e?pk[0]:(py<3?pk[3]:pk[2]))});
  sblob(hx,hy,14,12,CRE.w,2.2);
  if(!front){R(r[1],hx+5,hy+2,1,1);R(r[1],hx+7,hy+1,1,1);R(r[1],hx+9,hy+2,1,1);return}
  const E=X=>{
    if(face==='down')R(EYE,X,hy+7,2,1);
    else if(face==='sleep'){R(EYE,X,hy+7,2,1);R(EYE,X-1,hy+6,1,1);R(EYE,X+2,hy+6,1,1)}
    else if(face==='happy'){R(EYE,X,hy+5,2,1);R(EYE,X-1,hy+6,1,1);R(EYE,X+2,hy+6,1,1)}
    else{R(EYE,X,hy+5,2,3);R('#fff',X+1,hy+5,1,1)}
  };
  E(hx+3);E(hx+9);
  R('#ffa3c2',hx+1,hy+8,2,1);R('#ffa3c2',hx+11,hy+8,2,1);
  R(EYE,hx+5,hy+8,1,1);R(EYE,hx+6,hy+9,2,1);R(EYE,hx+8,hy+8,1,1);
}
function tail(t,a,bx,by){R('#e0708f',bx+8,by+3,3,3);R('#ffbcd3',bx+9,by+3,1,2)}
function paw(a,px,py){sblob(px,py,3,3,CRE.w,2,true)}
function body(u,bx,by,w,h){sblob(bx,by,w,h,CRE.w,2.2)}

/* ---------- 가구 ---------- */
const WOOD=['#7a4a30','#d09462','#e8b884','#f4d3a4','#fde8c6'];
function desk(dx,dt){
  shadow(dx+23,dt+18,44,5);
  paint(dx,dt,42,18,()=>true,(px,py,e)=>{
    if(e||py===12)return WOOD[0];
    if(py===1)return WOOD[4];
    if(py<12)return ((py===4&&px%13<5)||(py===8&&(px+6)%11<4))?WOOD[2]:WOOD[3];
    if(py===13)return WOOD[2];
    return py<16?'#b97c4c':WOOD[1];
  });
  R(WOOD[0],dx+18,dt+14,6,2);R(WOOD[4],dx+19,dt+14,4,1);
}
function lamp(dx,dt,lit){
  if(lit){x.fillStyle='rgba(255,220,140,.3)';x.beginPath();x.arc(dx+7,dt+4,15,0,7);x.fill()}
  R('#7a5a44',dx+5,dt+2,4,8);R('#fff1d6',dx+6,dt+3,2,6);R('#e3cba6',dx+7,dt+3,1,6);
  sblob(dx+1,dt-4,12,8,lit?'#ff9fb8':'#dcb3c0',2.2);
  R('#fff',dx+4,dt-2,2,1);R('#fff',dx+8,dt-3,1,1);R('#fff',dx+7,dt-1,1,1);
}
function books(dx,dt){
  [['#8fb8f5',0],['#ff9fbb',3],['#a6dc92',6]].forEach(([c,o],k)=>{const r=ramp(c);R(r[0],dx+30-k,dt+1+o,10,4);R(r[2],dx+31-k,dt+2+o,8,2);R(r[3],dx+31-k,dt+2+o,8,1);R(r[1],dx+37-k,dt+2+o,1,2)});
}
function openBook(cx,dt){R('#6b5a7a',cx-8,dt+2,16,9);R('#fff',cx-7,dt+3,14,7);R('#e6dcf3',cx,dt+3,1,7);R('#efe8fa',cx-7,dt+9,14,1);for(let l=0;l<3;l++){R('#c6b6dc',cx-6,dt+4+l*2,4,1);R('#c6b6dc',cx+2,dt+4+l*2,4,1)}}
function mug(X,Y,b){R('#6b5a7a',X,Y,7,7);R('#fff',X+1,Y+1,5,5);R('#9a6640',X+1,Y+1,5,2);R('#ffaecb',X+1,Y+4,5,1);R('#6b5a7a',X+7,Y+2,2,4);R('#fff',X+7,Y+3,1,2);R('#fff',X+2+(b?1:0),Y-3,1,2);R('#fff',X+4-(b?1:0),Y-4,1,2)}
function note(cx,dt){const r=ramp('#a6dc92');R(r[0],cx-6,dt+3,11,7);R(r[2],cx-5,dt+4,9,5);R(r[1],cx-5,dt+4,1,5);R('#fff',cx-2,dt+6,5,1)}
function chair(cx,y){sblob(cx-9,y,18,6,WOOD[3],3)}

/* ---------- 책상 위 소품 (자리마다 조금씩 달라요) ---------- */
function deskDecor(i,dx,dt){
  const k=i%4;
  if(k===0){const p=ramp('#e39a72');R(p[0],dx+3,dt+3,6,6);R(p[2],dx+4,dt+4,4,4);R(p[3],dx+4,dt+4,4,1);sblob(dx+2,dt-1,8,5,'#7cc47a',2,true);R('#a8e090',dx+4,dt,2,1)}
  else if(k===1){R('#6b5a7a',dx+3,dt+2,6,7);R('#c6aef3',dx+4,dt+3,4,5);R('#ff9fbb',dx+4,dt,1,3);R('#ffd27a',dx+6,dt-1,1,4);R('#8fb8f5',dx+7,dt+1,1,2)}
  else if(k===2){R('#d98aa0',dx+3,dt+3,7,6);R('#ffc2d6',dx+4,dt+4,5,4);R('#fff',dx+5,dt+5,3,1);R('#fff',dx+5,dt+7,2,1)}
  else{sblob(dx+3,dt+1,7,8,'#fff3c8',2);R(EYE,dx+6,dt+3,1,3);R(EYE,dx+6,dt+5,2,1)}
}

/* ---------- 연화 캐릭터 '구름이' (두 배 해상도로 그려요) ---------- */
const LINE='#2f2c52',SKIN='#fff1ea';
const CL=['#5b6aa8','#c9dbf7','#e6effd','#ffffff','#ffffff'];
function puff(x0,y0,w,h){paint(x0,y0,w,h,blobIn(w,h,2),(px,py,e)=>{if(e)return CL[0];const nx=(px+.5-w/2)/(w/2),ny=(py+.5-h/2)/(h/2),v=nx*.45+ny*.9;return v>.55?CL[1]:v>-.1?CL[2]:CL[3]})}
function puffs(list){list.forEach(([a,b,w,h])=>puff(a,b,w,h||w))}
function kFace(cx,y0,expr){
  paint(cx-11,y0,22,18,blobIn(22,18,2.4),(px,py,e)=>e?(py>9&&py<15?'#efc9be':SKIN):(py>14?'#ffe6de':SKIN));
  [cx-8,cx+3].forEach(X=>{
    const Y=y0+8;
    if(expr==='sleep'){R(LINE,X,Y+3,4,1);R(LINE,X-1,Y+2,1,1);R(LINE,X+4,Y+2,1,1);R(LINE,X+4,Y+4,1,1)}
    else if(expr==='happy'){R(LINE,X,Y+1,4,1);R(LINE,X-1,Y+2,1,2);R(LINE,X+4,Y+2,1,2)}
    else if(expr==='down'){R(LINE,X,Y+3,5,1);R(LINE,X,Y+4,5,2);R('#4f86e0',X+1,Y+4,3,1);R('#9fd0ff',X+1,Y+5,3,1)}
    else{const Y2=Y-1;R(LINE,X,Y2,5,7);R(SKIN,X,Y2,1,1);R(SKIN,X+4,Y2,1,1);R(SKIN,X,Y2+6,1,1);R(SKIN,X+4,Y2+6,1,1);R('#2f4f9a',X+1,Y2+1,3,2);R('#4f86e0',X+1,Y2+3,3,2);R('#9fd0ff',X+1,Y2+5,3,1);R('#ffffff',X+1,Y2+1,2,2);R('#ffffff',X+3,Y2+4,1,1)}
  });
  R('#ffb3c7',cx-10,y0+13,4,2);R('#ffb3c7',cx+6,y0+13,4,2);R('#ffffff',cx-9,y0+13,1,1);R('#ffffff',cx+7,y0+13,1,1);
  if(expr==='happy'){R(LINE,cx-2,y0+14,4,1);R('#ff8fa8',cx-1,y0+15,2,1)}else{R('#d9768f',cx-1,y0+15,2,1);R(LINE,cx-2,y0+14,1,1);R(LINE,cx+1,y0+14,1,1)}
}
function starPin(xx,yy){R('#c98a1a',xx,yy+1,7,3);R('#c98a1a',xx+2,yy-1,3,7);R('#c98a1a',xx+1,yy+3,5,2);R('#ffe27a',xx+1,yy+2,5,1);R('#ffe27a',xx+3,yy,1,5);R('#ffe27a',xx+2,yy+1,3,3);R('#fff8d0',xx+3,yy+1,1,1)}
const SUIT=['#2f4c8f','#86b9f2','#a9d4ff','#cbe5ff','#eef7ff'];
function kSuit(cx,y0,back,step){
  [cx-7,cx+2].forEach((lx,k)=>{const up=(step===1&&k===0)||(step===2&&k===1)?1:0;paint(lx,y0+13-up,6,4,blobIn(6,4,2),(px,py,e)=>e?LINE:(py<1?'#8fa6e6':'#3d4f9a'))});
  [cx-12,cx+7].forEach((ax,m)=>{paint(ax,y0+3,5,6,blobIn(5,6,2),(px,py,e)=>e?SUIT[0]:(m?SUIT[1]:SUIT[3]));paint(ax+(m?1:0),y0+7,4,3,blobIn(4,3,2),(px,py,e)=>e?'#d9a89c':SKIN)});
  paint(cx-9,y0,18,15,blobIn(18,15,2.6),(px,py,e)=>{if(e)return SUIT[0];const nx=(px+.5-9)/9,ny=(py+.5-7.5)/7.5,v=nx*.5+ny*.85;return v>.6?SUIT[1]:v>-.2?SUIT[2]:v>-.75?SUIT[3]:SUIT[4]});
  (back?[[-5,6],[2,9],[-1,4]]:[[-6,9],[3,10],[-3,12]]).forEach(([a,b])=>{R('#ffffff',cx+a,y0+b,3,1);R('#ffffff',cx+a+1,y0+b-1,1,1)});
  if(!back){R('#c98a1a',cx-1,y0+5,3,3);R('#ffe27a',cx,y0+5,1,3);R('#ffe27a',cx-1,y0+6,3,1)}
  else puff(cx-3,y0+9,7,5);
}
function kumoDraw(expr,back,step){
  const cx=24;
  puffs([[4,22,11],[33,22,11],[3,12,13],[32,12,13],[9,3,14],[25,3,14],[16,0,16]]);
  if(back){kSuit(cx,30,true,step);puffs([[8,8,32,28]]);puffs([[9,24,12,10],[27,24,12,10],[18,26,12,10]]);starPin(32,9);return}
  kSuit(cx,30,false,step);kFace(cx,16,expr);
  puffs([[8,8,12,11],[16,5,16,12],[28,8,12,11],[6,16,7,9],[35,16,7,9]]);
  [[13,18],[18,17],[27,17],[32,18]].forEach(([a,b])=>{R(CL[2],a,b,3,1);R(CL[0],a,b+1,3,1);R(CL[0],a-1,b,1,1);R(CL[0],a+3,b,1,1)});
  R(CL[3],19,7,5,1);R('#ffffff',13,10,3,1);
  starPin(33,8);
}
// 화면 좌표(논리 1칸=2도트)로 그려요. clipY가 있으면 그 아래는 그리지 않아요.
function drawKumo(lx,ly,expr,back,step,clipY){
  x.save();x.setTransform(1,0,0,1,0,0);
  if(clipY!=null){x.beginPath();x.rect(0,0,W*2,clipY*2);x.clip()}
  x.translate(Math.round(lx*2)-24,Math.round(ly*2));kumoDraw(expr,back,step||0);x.restore();
}

/* ---------- 자리 하나 ---------- */
function seat(i,u,f,g){
  if(u&&u.arriving)u=null;
  const {x:dx,y:dt,flip}=g;const cx=dx+21;
  const st=u?u.state:'empty',b=f%2;
  if(!flip){
    desk(dx,dt);deskDecor(i,dx,dt);books(dx,dt);
    if(st==='study')openBook(cx,dt);else if(st==='break')mug(cx+2,dt+3,b);else note(cx,dt);
    if(!u){shadow(cx+1,dt+31,16,3);chair(cx,dt+24);return}
    const hy=(st==='drowsy'?dt+8:dt+10+b)+(st==='break'?3:0);
    shadow(cx,hy+24,18,4);
    drawKumo(cx,hy,'',true);
    chair(cx,hy+19);
  }else{
    if(u){
      chair(cx,dt-26);
      if(st!=='drowsy'){const hy=st==='break'?dt-24:dt-22+b;drawKumo(cx,hy,'',false)}
    }else{shadow(cx+1,dt-3,16,3);chair(cx,dt-10)}
    desk(dx,dt);deskDecor(i,dx,dt);books(dx,dt);
    if(!u){note(cx,dt);return}
    if(st==='study'){openBook(cx,dt);[cx-8,cx+5].forEach(hx=>{R('#d9a89c',hx,dt+1,4,3);R(SKIN,hx+1,dt+1,2,2)});const k=[0,1,2,1][f%4];R('#6b5a7a',cx+7,dt-2+k,2,6);R('#ffcf4a',cx+7,dt-1+k,1,4);R('#ff9ab8',cx+7,dt-2+k,1,1)}
    else if(st==='break')mug(cx+9,dt+3,b);
    else if(st==='drowsy'){drawKumo(cx,dt-13,'sleep',false,0,dt+7);[cx-9,cx+6].forEach(hx=>{R('#2f4c8f',hx,dt+3,5,4);R('#cbe5ff',hx+1,dt+4,3,2)})}
  }
}
/* ---------- 방 배경 ---------- */
const bg=document.createElement('canvas');
function rnd(seed){let s=seed;return ()=>(s=(s*9301+49297)%233280)/233280}
function bookShelf(bx,by,k){
  const sh=ramp('#e8b88a');
  shadow(bx+17,by+14,36,5);
  paint(bx,by,34,12,()=>true,(px,py,e)=>e?sh[0]:(py<2?sh[4]:py<3?sh[3]:(py===7?sh[1]:sh[2])));
  [[bx+3,by+4],[bx+18,by+4]].forEach(([a,c],n)=>{R(sh[1],a,c,13,3);R(n===k?'#ffd9e5':'#d6e8ff',a+1,c,11,2)});
  R(sh[0],bx+16,by+3,1,8);
  const cols=k?['#ffd27a','#a6dc92','#c6aef3','#ff9fbb','#8fb8f5']:['#8fb8f5','#ff9fbb','#a6dc92','#ffd27a','#c6aef3'];
  const hs=k?[6,8,7,8,6]:[7,8,6,8,7,6];
  let q=k?bx+14:bx+3;
  hs.forEach((h,n)=>{const c=ramp(cols[n%5]);R(c[0],q,by-h,3,h);R(c[2],q+1,by-h+1,2,h-1);R(c[4],q+1,by-h+1,2,1);q+=3});
  if(k){const c=ramp('#ff9fbb');R(c[0],bx+3,by-3,9,3);R(c[2],bx+4,by-2,7,1);const d=ramp('#ffd27a');R(d[0],bx+4,by-5,8,2);R(d[3],bx+5,by-5,6,1);R(ramp('#a6dc92')[0],bx+5,by-7,6,2);R('#c8f0b8',bx+6,by-7,4,1)}
  else{const c=ramp('#ffd27a');R(c[0],bx+21,by-3,9,3);R(c[2],bx+22,by-2,7,1);const d=ramp('#9ddcdc');R(d[0],bx+22,by-5,8,2);R(d[3],bx+23,by-5,6,1)}
}
function basket(X,Y){
  shadow(X+8,Y+12,18,4);
  R('#a8714b',X+2,Y-3,1,5);R('#a8714b',X+13,Y-3,1,5);R('#a8714b',X+3,Y-4,10,1);
  const fl=[['#ff9fbb',2,0],['#ffd96a',7,-1],['#c6aef3',11,1],['#ffffff',5,2],['#ff9fbb',10,3]];
  [[3,4],[9,3],[13,4]].forEach(([a,c])=>{R('#5ea868',X+a,Y+c,2,2);R('#8fd17e',X+a,Y+c,1,1)});
  fl.forEach(([c,a,b])=>{const r=ramp(c);R(r[1],X+a-1,Y+b,4,2);R(r[1],X+a,Y+b-1,2,4);R(c,X+a,Y+b,2,2);R('#ffd34d',X+a,Y+b,1,1)});
  paint(X,Y+5,16,8,(px,py)=>py<8&&px>=Math.floor(py/4)&&px<16-Math.floor(py/4),(px,py,e)=>e?'#7a5236':((px+py)%3===0?'#c99a64':(py%2?'#dcb07a':'#e8c08c')));
  R('#ffb3cc',X+6,Y+8,4,2);R('#ffd0de',X+6,Y+8,2,1);
}
function tinyPlant(px,py,kind,pot){
  shadow(px+1,py+7,10,3);
  const pr=ramp(pot);R(pr[0],px-3,py+1,7,6);R(pr[2],px-2,py+2,5,4);R(pr[3],px-2,py+2,5,1);R(pr[4],px-3,py+1,7,1);
  R(EYE,px-1,py+4,1,1);R(EYE,px+1,py+4,1,1);R('#ff8fb0',px-2,py+5,1,1);R('#ff8fb0',px+2,py+5,1,1);
  if(kind===0){sblob(px-4,py-6,9,8,'#8fd17e',2.2)}
  else if(kind===1){R('#4f9460',px,py-3,1,4);sblob(px-4,py-6,4,3,'#a3dc8f',2,true);sblob(px+1,py-7,4,3,'#8fd17e',2,true)}
  else{sblob(px-5,py-9,11,10,'#8fd17e',2.2);[[px-2,py-6],[px+2,py-7],[px,py-4],[px+3,py-3]].forEach(([a,c])=>{R('#ff6f91',a,c,2,2);R('#ffd0de',a,c,1,1)})}
}
function plant(px,py,big){
  shadow(px+1,py+12,14,4);
  const pot=ramp('#e39a72');
  paint(px-5,py+4,10,8,(qx,qy)=>qx>0&&qx<9||qy>1,(qx,qy,e)=>e?pot[0]:qy<2?pot[3]:qx>6?pot[1]:pot[2]);
  R(pot[4],px-3,py+5,4,1);
  const s=big?1.4:1;
  [[-10,-1,8,6,'#5fa865'],[3,-3,8,7,'#5fa865'],[-8,-6,9,8,'#74bd6f'],[0,-9,9,9,'#74bd6f'],[-4,-13,9,9,'#8fd17e']].forEach(([a,b2,w,h,c])=>{
    sblob(px+Math.round(a*s),py+Math.round(b2*s),Math.round(w*s),Math.round(h*s),c,2);
  });
}
function drawBg(){
  bg.width=W;bg.height=HH;
  const keep=x;x=bg.getContext('2d');const rr=rnd(7);
  // 마루: 판자마다 색을 조금씩 다르게
  const planks=['#f7e2c0','#f3dcb6','#f9e8ca','#f5dfbc'];
  for(let r=0,j=10;j<222;j+=7,r++){
    for(let s0=8-((r*23)%56);s0<W-8;s0+=56){
      const a0=Math.max(8,s0),b0=Math.min(W-8,s0+56);
      R(planks[(r*3+Math.floor(s0/56))&3],a0,j,b0-a0,7);
      R('#e6c595',a0,j,1,7);
      R('#fff3dd',a0+1,j+1,b0-a0-1,1);
    }
    R('#e6c595',8,j,W-16,1);
    for(let k=0;k<4;k++){const gx=8+Math.floor(rr()*(W-24)),gy=j+3+Math.floor(rr()*3);R('#ecd2a8',gx,gy,3+Math.floor(rr()*4),1)}
    if(rr()<.25){const kx=10+Math.floor(rr()*(W-24));R('#e6c595',kx,j+3,2,2);R('#ecd2a8',kx+2,j+3,1,1)}
  }
  // 벽: 위·옆·아래 모두 얇은 원목 벽
  const wl=ramp('#e0b38a');
  R('rgba(150,100,60,.1)',8,10,W-16,4);R('rgba(150,100,60,.06)',8,14,W-16,3);
  R('rgba(150,100,60,.08)',8,10,4,212);R('rgba(150,100,60,.08)',W-12,10,4,212);
  R(wl[1],0,0,W,10);R(wl[2],0,2,W,6);R(wl[3],0,8,W,1);R(wl[0],8,9,W-16,1);
  R(wl[1],0,0,8,232);R(wl[2],2,0,5,232);R(wl[3],6,10,1,212);R(wl[0],7,10,1,212);
  R(wl[1],W-8,0,8,232);R(wl[2],W-7,0,5,232);R(wl[3],W-8,10,1,212);R(wl[0],W-8,10,1,212);
  R(wl[1],0,222,W,10);R(wl[3],0,222,W,1);R(wl[0],8,221,W-16,1);
  const cx=Math.round(W/2);
  // 라운지 러그 (작게)
  const rw=66,rh=30,rx=cx-rw/2,ry=96,rg=ramp('#e6d8fb');
  shadow(cx+1,ry+rh/2+2,rw,rh);
  paint(rx,ry,rw,rh,blobIn(rw,rh,3.2),(px,py,e)=>{
    if(e)return rg[0];
    if(!blobIn(rw-4,rh-4,3.2)(px-2,py-2))return '#fff5d6';
    return ((px+py)%6===0&&(px-py+60)%6===0)?'#f4eeff':rg[2];
  });
  [[rx+7,ry+14],[rx+rw-10,ry+14]].forEach(([a,c])=>{R('#fff3c8',a,c,3,1);R('#fff3c8',a+1,c-1,1,3);R('#ffd76a',a+1,c,1,1)});
  // 고양이 방석
  shadow(cx+1,117,26,5);sblob(cx-12,109,25,9,'#ffbfd0',2.2);R('#ffe1ea',cx-8,111,4,1);R('#fff',cx-9,113,1,1);R('#fff',cx+9,113,1,1);
  // 낮은 선반 위의 책들 (두 개)
  bookShelf(W-60,110,0);bookShelf(54,152,1);
  // 아주 작은 화분들
  // 왼쪽 입구: 구름 모양 카페트와 꼬마 나무
  {const X=16,Y=96,w=24,h=42,cr=ramp('#d6e8ff');shadow(X+w/2+1,Y+h/2+2,w,h-6);
   paint(X,Y,w,h,()=>true,(px,py,e)=>e?cr[0]:(px<3||py<3||px>w-4||py>h-4?'#fff6e0':cr[2]));
   for(let k=X+4;k<X+w-4;k+=3){R('#ff9fbb',k,Y+4,2,1);R('#ff9fbb',k,Y+h-5,2,1)}
   for(let k=Y+6;k<Y+h-5;k+=3){R('#ff9fbb',X+4,k,1,2);R('#ff9fbb',X+w-5,k,1,2)}
   const fl=(a,c,col)=>{R(col,a,c-1,1,1);R(col,a-1,c,1,1);R(col,a+1,c,1,1);R(col,a,c+1,1,1);R('#ffd34d',a,c,1,1)};
   fl(X+8,Y+10,'#ffffff');fl(X+15,Y+16,'#ffb3cc');fl(X+9,Y+22,'#c6aef3');fl(X+15,Y+28,'#ffffff');fl(X+9,Y+33,'#ffb3cc');
   [[X+11,Y+13],[X+12,Y+19],[X+12,Y+25],[X+12,Y+31]].forEach(([a,c])=>R('#8fd17e',a,c,1,1))}
  tinyPlant(28,86,2,'#ffd9b0');
  tinyPlant(W-24,142,2,'#ffc2d6');tinyPlant(W-84,146,0,'#bfe8d6');
  if(W>400)tinyPlant(Math.round(W*.72),148,1,'#fff0bf');
  cuteProps(cx);
  x=keep;
}


/* ---------- 아기자기한 소품 ---------- */
function heartRug(X,Y,c){const r=ramp(c);const inn=(px,py)=>px>=0&&py>=0&&px<16&&py<14&&(Math.hypot(px+.5-4.5,py+.5-4.5)<=4.4||Math.hypot(px+.5-11.5,py+.5-4.5)<=4.4||(py>=4&&Math.abs(px+.5-8)<=8*(14-py-.5)/10));shadow(X+9,Y+12,16,4);paint(X,Y,16,14,inn,(px,py,e)=>e?r[0]:(Math.hypot(px-3.5,py-3)<1.6||Math.hypot(px-10.5,py-3)<1.6?r[4]:(py>9?r[1]:r[2])))}
function cushion(X,Y,c){shadow(X+6,Y+8,13,3);const r=ramp(c);paint(X,Y,12,8,()=>true,(px,py,e)=>e?r[0]:(py<2?r[3]:py>5?r[1]:r[2]));R(r[0],X+5,Y+3,2,2);R(r[4],X+1,Y+1,2,1)}
function cuteProps(cx){
  // 털실 공
  const yx=cx+24,yy=112;shadow(yx+3,yy+7,9,3);sblob(yx,yy,7,7,'#ff9fbb',2);R('#ffd0de',yx+2,yy+2,3,1);R('#e0708f',yx+1,yy+4,5,1);
  for(let k=0;k<8;k++)R('#ff9fbb',yx+7+k,yy+6+Math.round(Math.sin(k/1.5)),1,1);
  // 꽃바구니 여러 개
  basket(66,122);basket(cx-52,106);basket(cx+42,108);
  if(W>380)basket(Math.round(W*.58),140);
}


/* ---------- 걷는 모습, 반짝이 ---------- */
function sparkle(px,py,k){const c='#fff6c8';const r=2+k*6;R(c,px-r,py,2,2);R(c,px+r,py,2,2);R(c,px,py-r,2,2);R(c,px,py+r,2,2);R('#ffd76a',px-1,py-1,3,3)}
function figure(u,px,py,up,step){
  shadow(px,py+21,14,3);
  drawKumo(px,py-4-(step?1:0),'',up,step);
}
function target(t){const tx=t.x,ty=t.y+21;R('#7a5cc9',tx-3,ty,7,1);R('#7a5cc9',tx,ty-3,1,7);R('#cdb8f5',tx-1,ty-1,3,3)}

const KITTY={w:'#fbf8ff',ear:'#ffaecb'};
function catEyes(hx,hy,kind,f){
  const E=(X)=>{
    if(kind==='closed'){R(EYE,X-1,hy+4,1,1);R(EYE,X,hy+5,1,1);R(EYE,X+1,hy+4,1,1)}
    else if(kind==='happy'){R(EYE,X-1,hy+5,1,1);R(EYE,X,hy+4,1,1);R(EYE,X+1,hy+5,1,1)}
    else{const o=kind==='side'?(f%4<2?-1:1):0;R(EYE,X+o,hy+4,1,2);R('#fff',X+o,hy+4,1,0)}
  };
  E(hx+3);E(hx+8);
  R('#ffa3c2',hx+1,hy+6,2,1);R('#ffa3c2',hx+8,hy+6,2,1);R('#ff8fb0',hx+5,hy+6,1,1);
}
function catHead(hx,hy,eyes,f){ears('cat',KITTY,hx,hy,true);sblob(hx,hy,11,9,KITTY.w,2.3);catEyes(hx,hy,eyes,f)}
function collar(cx,y){R('#ff8fb0',cx-3,y,7,1);sblob(cx-1,y,3,3,'#ffd34d',2,true)}
function catTailUp(bx,by,f){const r=ramp(KITTY.w),s=f%2;[[0,0],[1,-1],[1,-2],[2,-3],[2,-4],[2+s,-5],[1+s,-6]].forEach(([a,b])=>{R(r[0],bx+a-1,by+b,3,1);R(r[2],bx+a,by+b,1,1)})}
function catSit(C,Y,eyes,f,lift){
  const y=Y-(lift||0);
  catTailUp(C+6,y+8,f);
  sblob(C-5,y+1,11,10,KITTY.w,2.4);sblob(C-3,y+3,6,6,'#ffffff',2,true);
  const r=ramp(KITTY.w);R(r[0],C-2,y+6,1,5);R(r[0],C+2,y+6,1,5);R('#ffc2d6',C-3,y+10,2,1);R('#ffc2d6',C+2,y+10,2,1);
  catHead(C-6,y-7,eyes,f);collar(C,y+1);
}
function kitty(f,CAT,now){
  if(CAT.pose==='walk'||CAT.pose==='play'||CAT.pose==='jump')CAT={pose:'sit',jump:now-CAT.start<1200?CAT.start+1200:0};
  const C=Math.round(W/2),Y=104;
  const r=ramp(KITTY.w),b=f%2;
  if(CAT.jump){
    const t=1-(CAT.jump-now)/1200,lift=Math.round(Math.abs(Math.sin(t*Math.PI*2))*6);
    shadow(C,Y+12,14-lift,3);catSit(C,Y,'happy',f,lift);
    const hy=Y-14-Math.round(t*8);[[C-9,hy],[C+7,hy+3]].forEach(([a,c])=>{R('#ff6f91',a,c,2,1);R('#ff6f91',a+3,c,2,1);R('#ff6f91',a,c+1,5,1);R('#ff6f91',a+1,c+2,3,1);R('#ff6f91',a+2,c+3,1,1)});
    return;
  }
  const p=CAT.pose;
  if(p==='sleep'){
    paint(C+5,Y+7,7,4,blobIn(7,4,2),(px,py,e)=>e?r[0]:r[2]);
    sblob(C-6,Y+3-b,15,9+b,KITTY.w,2.6);
    catHead(C-8,Y+1,'closed',f);collar(C-3,Y+9);
    const z=f%3,zc='#7a5cc9';R(zc,C+6+z,Y-2-z*2,3,1);R(zc,C+7+z,Y-1-z*2,1,1);R(zc,C+6+z,Y-z*2,3,1);
  }else if(p==='sit')catSit(C,Y,f%7===0?'closed':'open',f);
  else if(p==='look')catSit(C,Y,'side',f);
  else if(p==='stretch'){
    catTailUp(C+8,Y+4,f);
    sblob(C+2,Y+1,8,8,KITTY.w,2.2);
    sblob(C-9,Y+6,16,6,KITTY.w,2.6);
    sblob(C-14,Y+9,5,3,KITTY.w,2,true);sblob(C-10,Y+10,5,3,KITTY.w,2,true);
    catHead(C-16,Y+1,f%2?'closed':'happy',f);
  }else if(p==='groom'){
    catTailUp(C+6,Y+8,f);
    sblob(C-5,Y+1,11,10,KITTY.w,2.4);sblob(C-3,Y+3,6,6,'#ffffff',2,true);
    R(r[0],C+2,Y+6,1,5);R('#ffc2d6',C+2,Y+10,2,1);
    catHead(C-7,Y-7+(b?1:0),'closed',f);collar(C-1,Y+1);
    sblob(C-5,Y-2+(b?0:1),4,5,KITTY.w,2,true);R('#ffc2d6',C-4,Y-2+(b?0:1),2,1);
    if(b)R('#ff8fb0',C-2,Y-1,1,1);
  }else if(p==='roll'){
    const w=b?1:0;
    sblob(C+6,Y+8,6,3,KITTY.w,2,true);
    sblob(C-7,Y+4,15,9,KITTY.w,2.6);sblob(C-4,Y+6,8,5,'#fff6fb',2,true);
    [[C-5,Y+1-w],[C-1,Y+w],[C+2,Y+1-w],[C+5,Y+w]].forEach(([a,c])=>{sblob(a,c,3,4,KITTY.w,2,true);R('#ffc2d6',a+1,c,1,1)});
    catHead(C-16,Y+4,'happy',f);
  }
}

/* ---------- 1인칭 책상 ---------- */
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
function drawDesk(canvas,f,st){
  const keep=x;x=canvas.getContext('2d');x.setTransform(1,0,0,1,0,0);
  const b=f%2;
  // 큰 창문 (실제 시간에 맞춘 하늘)
  const sky=skyOf(new Date().getHours());
  R('#f3e6d6',0,0,DW,80);
  const wx=30,wy=10,ww=180,wh=56;
  R('#e8d6c2',0,0,DW,2);R('#fbf1e6',0,2,DW,6);
  for(let j=0;j<wh;j++)R(mix(sky.t,sky.b,j/wh),wx,wy+j,ww,1);
  if(sky.night){
    const sr=rnd(11);for(let k=0;k<26;k++){const a=Math.floor(sr()*ww),c=Math.floor(sr()*(wh-10))+2;if((f+k)%4)R('#fff6c8',wx+a,wy+c,1,1);else{R('#fff6c8',wx+a-1,wy+c,3,1);R('#fff6c8',wx+a,wy+c-1,1,3)}}
    sblob(wx+130,wy+8,16,16,'#fff3c4',2);R(sky.t,wx+137,wy+7,10,13);
  }else{
    for(let k=0;k<3;k++){const a=((f*2+k*70)%(ww+40))-20,c=10+k*16;if(a>-20&&a<ww){const X=wx+Math.max(0,a),w0=Math.min(24,ww-Math.max(0,a));R('#ffffff',X,wy+c,w0,5);R('#ffffff',X+4,wy+c-3,Math.max(0,Math.min(12,w0-4)),3)}}
  }
  // 창틀
  R('#ffffff',wx-3,wy-3,ww+6,3);R('#e4d2bf',wx-3,wy-1,ww+6,1);R('#ffffff',wx-3,wy,3,wh+4);R('#ffffff',wx+ww,wy,3,wh+4);R('#ffffff',wx+ww/2-1,wy,3,wh);R('#ffffff',wx,wy+wh/2,ww,2);
  R('#d9c4b0',wx-3,wy+wh,ww+6,2);R('#ffffff',wx-3,wy+wh+2,ww+6,3);R('#e4d2bf',wx-3,wy+wh+5,ww+6,1);
  // 책상면 (아래로 갈수록 넓어지는 원근)
  for(let j=76;j<DH;j++){R(mix('#f6dbb1','#e9b884',(j-76)/59),0,j,DW,1)}
  R('#d9a679',0,76,DW,1);
  [[86,70],[96,130],[106,90],[118,150]].forEach(([y,x0])=>R('#e6b37e',x0,y,26,1));
  // 양옆 칸막이 (독서실 책상)
  const inL=y=>y<76?30:Math.round(30-(y-76)*.5),inR=y=>DW-inL(y);
  for(let y=0;y<DH;y++){
    const l=inL(y),r=inR(y);
    for(let q=0;q<l-3;q++){const bd=Math.floor(q/9);R(q%9===0?'#d9a26c':((q*7+bd*13+((y>>2)%5===bd%5?1:0))%11===0?'#e9b884':['#f3cf9f','#f0c895','#f5d4a8'][bd%3]),q,y,1,1)}
    R('#c48a5c',l-3,y,1,1);R('#fbe2bd',l-2,y,1,1);R('#e8b88a',l-1,y,1,1);
    for(let q=r+3;q<DW;q++){const k=DW-1-q,bd=Math.floor(k/9);R(k%9===0?'#d9a26c':((k*7+bd*13+((y>>2)%5===bd%5?1:0))%11===0?'#e9b884':['#f3cf9f','#f0c895','#f5d4a8'][bd%3]),q,y,1,1)}
    R('#e8b88a',r,y,1,1);R('#fbe2bd',r+1,y,1,1);R('#c48a5c',r+2,y,1,1);
  }
  R('#e8b88a',0,0,30,2);R('#e8b88a',DW-30,0,30,2);
  // 칸막이에 붙인 메모와 시간표
  R('#ffffff',5,18,20,24);R('#e6dcf3',5,18,20,4);for(let k=0;k<4;k++){R('#e6dcf3',7,24+k*4,16,1)}R('#ff8fb0',14,16,3,3);
  R('#e6c440',212,20,24,22);R('#ffe98a',212,20,24,21);R('#fff6c0',212,20,24,2);R('#ff6f91',223,19,3,2);
  R('#ffc2d6',214,48,18,14);R('#ff6f91',219,52,2,1);R('#ff6f91',223,52,2,1);R('#ff6f91',219,53,6,2);R('#ff6f91',220,55,4,1);R('#ff6f91',221,56,2,1);
  // 탁상 타이머
  shadow(184,98,40,5);R('#6b5a7a',166,79,36,19);R('#fffaf5',167,80,34,17);R('#2f2c52',169,82,30,12);R('#ffcf4a',166,96,4,2);R('#ffcf4a',198,96,4,2);
  // 귀여운 화분 두 개
  // 창가의 아주 작은 화분 두 개
  tinyPlant(104,63,0,'#ffc2d6');tinyPlant(117,63,2,'#bfe8d6');
  // 내 앞에 펼쳐진 공책
  shadow(120,122,92,8);
  R('#6b5a7a',74,86,92,40);R('#fff',76,88,43,37);R('#fff',121,88,43,37);R('#e6dcf3',118,88,4,37);R('#f2ecfb',76,121,86,4);
  for(let l=0;l<7;l++){R('#cdbfe0',82,94+l*4,32,1);R('#cdbfe0',126,94+l*4,32,1)}
  R('#ff8fb0',152,84,3,10);R('#ff6f91',152,93,3,2);
  R('#7a5cc9',82,93,24,1);R('#7a5cc9',82,97,30,1);R('#7a5cc9',82,101,18,1);R('#ffb3cc',100,101,4,1);
  if(st==='study'){const w=(f%6)*4;R('#7a5cc9',126,93,30,1);R('#7a5cc9',126,97,22,1);R('#7a5cc9',126,101,4+w,1)}
  if(st==='break'){shadow(56,112,22,5);R('#6b5a7a',44,94,20,20);R('#fff',45,95,18,18);R('#9a6640',46,96,16,5);R('#ffb3cc',45,106,18,3);R('#6b5a7a',64,99,4,10);R('#fff',64,100,2,8);
    [[50,86],[56,82]].forEach(([a,c],k)=>{const o=(f+k)%2;R('#ffffff',a+o,c,2,5);R('#ffffff',a+1-o,c-4,2,4)})}
  // 내 손
  const sl=SUIT,hy=st==='break'?10:st==='drowsy'?6:0;
  const sleeve=(cx0,cy0)=>{paint(cx0-14,cy0,28,24,blobIn(28,24,2.4),(px,py,e)=>e?sl[0]:(px>20?sl[1]:py<4?sl[3]:sl[2]));R('#ffffff',cx0-6,cy0+5,4,1);R('#ffffff',cx0+3,cy0+9,3,1)};
  const hand=(cx0,cy0)=>paint(cx0-7,cy0,14,11,blobIn(14,11,2.2),(px,py,e)=>e?'#d9a89c':(py<3?'#ffffff':SKIN));
  sleeve(96,122+hy);hand(100,114+hy);
  if(st==='study'){const k=[0,2,4,2][f%4];sleeve(146,120);hand(142,112);R('#6b5a7a',139+k,98,4,18);R('#ffcf4a',140+k,99,2,14);R('#ff9ab8',140+k,98,2,3);R('#3a2440',140+k,114,2,2)}
  else{sleeve(150,122+hy);hand(146,114+hy)}
  if(st==='drowsy'){x.fillStyle='rgba(40,30,70,.45)';x.fillRect(0,0,DW,DH)}
  x=keep;
}


/* ---------- 기록: 공부 정원 칸 ---------- */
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

return {
  name:'pixel',
  scale:2,
  desk:{w:240,h:135},
  attach(c){cv=c;x=c.getContext('2d')},
  resize(w,h){W=w;HH=h;cv.width=W*2;cv.height=HH*2;drawBg()},
  drawRoom(v){
    x.setTransform(1,0,0,1,0,0);x.imageSmoothingEnabled=false;x.drawImage(bg,0,0,W*2,HH*2);x.setTransform(2,0,0,2,0,0);
    kitty(v.f,v.cat,v.now);
    v.seats.forEach(s=>seat(s.i,s.u,v.f+s.i,s));
    v.walkers.forEach(w=>{if(w.spark!=null)sparkle(w.sx,w.sy,w.spark);if(w.hidden)return;if(w.target)target(w.target);figure(w.u,w.x,w.y,w.up,w.step)});
    if(v.stand)figure(v.stand.u,v.stand.x,v.stand.y,false,0);
  },
  drawDesk,
  drawGardenCell:gardenCell,
};
})();
