/* 이달의 추천 책: 라운지·휴게실 책장을 누르면 열려요.
   새 책은 BOOKS 맨 앞에 같은 칸 이름으로 하나 더 넣으면 돼요 (지난 책은 책장에 자동으로 꽂혀요). */
const BOOKS=[{
  id:'storybrand',month:'12월',title:'무기가 되는 스토리',
  by:'도널드 밀러 지음 · 이지연 옮김 · 윌북',cover:'books/storybrand.jpg',
  line:'브랜드는 주인공이 아니라, 고객을 돕는 가이드',
  intro:'"우리 이렇게 좋아요"라는 말은 왜 잘 안 들릴까요? 이 책은 고객을 이야기의 주인공에 놓고, 브랜드가 하는 일을 7단계 흐름으로 정리해 쉽고 분명하게 말하는 법을 알려줘요.',
  who:['내 가게·서비스를 한 문장으로 설명하기 어려운 사장님','상세페이지나 콘텐츠를 만드는데 반응이 없는 분','처음 브랜드를 만들어 보는 분'],
  gain:['고객 입장에서 말하는 관점','소개 문구와 첫 화면을 다듬는 순서','내 메시지에서 빠진 것을 찾는 점검 기준'],
  keys:[
    {k:'주인공은 고객',d:'브랜드가 자기 자랑을 할수록 고객은 멀어져요. 이야기의 가운데에 고객을 두세요.'},
    {k:'브랜드는 가이드',d:'고객의 어려움에 공감하고 해결할 계획을 보여주는 역할이에요.',flow:['캐릭터','난관','가이드','계획','행동 촉구','실패 피하기','성공']},
    {k:'분명해야 팔려요',d:'무엇을 해주는지, 다음에 뭘 하면 되는지 바로 보여야 해요.'}],
}];
(()=>{
  const LIKE_SHOW=30; // 실제 추천이 이만큼 모이기 전에는 숫자를 숨겨요
  let nick='',toast=()=>{};
  const css=document.createElement('style');
  css.textContent=`
.bookbox{width:min(520px,100%);position:relative;word-break:keep-all}
.bookbox h3{padding-right:40px}
.bookhead{display:flex;gap:16px;align-items:flex-start;margin:12px 0}
.bookhead img{width:112px;flex:none;border:2px solid var(--ink);box-shadow:4px 4px 0 rgba(60,30,50,.2)}
.bookhead b{display:block;font:400 21px/1.3 var(--f-display)}
.bookhead span{display:block;font-size:12px;color:var(--muted);margin-top:4px}
.bookhead em{display:block;font-style:normal;font-weight:700;color:var(--accent);margin-top:10px;line-height:1.5}
.bsec{border-top:2px dashed var(--line);padding:14px 0 2px;margin-top:8px}
.bsec h4{margin:0 0 8px;font:400 18px var(--f-display)}
.dialog .bsec p{color:var(--ink);font-size:14px;line-height:1.7;margin:0 0 10px}
.bsec ul{margin:0 0 10px;padding-left:18px;font-size:14px;line-height:1.7}
.bkey{display:flex;gap:10px;background:var(--sheet);border:2px solid var(--line);padding:10px 12px;margin-bottom:8px}
.bkey>i{font:400 30px/1 var(--f-digit);font-style:normal;color:var(--accent)}
.bkey b{font:400 16px var(--f-display)}
.bkey div{font-size:13.5px;line-height:1.6}
.bflow{display:flex;flex-wrap:wrap;gap:4px;margin-top:6px}
.bflow span{font-size:11.5px;background:var(--accent-soft);border:1px solid var(--line-2);padding:0 6px}
.bookbox textarea{width:100%;background:#fff;border:2px solid var(--line-2);color:var(--ink);padding:10px;font:inherit;font-size:16px}
.brow{display:flex;justify-content:space-between;align-items:center;gap:8px;margin:6px 0 8px}
.brow small{color:var(--muted);font-size:12px}
.bookbox .brow .btn{margin:0}
.bhead{display:flex;justify-content:space-between;align-items:center;gap:8px;margin-bottom:8px}
.bsec .bhead h4{margin:0}
.blike{display:flex;align-items:center;gap:5px;background:#fff;border:2px solid var(--line-2);border-radius:20px;padding:2px 12px;font-size:13px}
.blike[aria-pressed=true]{background:var(--accent);border-color:var(--accent);color:#fff}
.bnotes{margin-bottom:10px}
.bnotes div{padding:6px 2px;border-bottom:1px solid var(--line);font:19px/1.4 "LeeSeoyun","Gaegu",cursive;white-space:pre-wrap;overflow-wrap:anywhere}
.bnotes small{margin-left:8px;font-size:14px;opacity:.6}
.bmore{display:block;margin:6px auto 0;background:none;border:0;color:var(--accent);font-size:13px;text-decoration:underline;padding:4px 10px}
.bshelf{display:flex;align-items:flex-end;gap:10px;border-bottom:8px solid #c98a52;padding:0 8px;margin-bottom:12px}
.bshelf img,.bshelf span{width:52px;height:77px;flex:none}
.bshelf img{border:2px solid var(--ink);cursor:pointer}
.bshelf span{display:flex;align-items:center;justify-content:center;text-align:center;font-size:11px;color:var(--muted);border:2px dashed var(--line-2)}
@media (max-width:420px){.bookhead img{width:92px}}
#book .bookbox{box-shadow:none}
@media (max-width:640px){#book .bookbox{max-height:64%;position:relative;top:-3%}}`;
  document.head.appendChild(css);
  const o=document.createElement('div');o.className='overlay';o.id='book';o.hidden=true;
  o.innerHTML='<div class="dialog bookbox" role="dialog" aria-label="이달의 추천 책"></div>';
  document.body.appendChild(o);
  const box=o.firstChild;
  const load=(k,d)=>{try{const v=JSON.parse(localStorage.getItem(k));return v??d}catch(e){return d}};
  const save=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}};
  const el=(t,c,txt)=>{const n=document.createElement(t);if(c)n.className=c;if(txt!=null)n.textContent=txt;return n};
  const li=a=>'<ul>'+a.map(t=>`<li>${t}</li>`).join('')+'</ul>';
  function render(b){
    box.innerHTML=`<button type="button" class="xclose" aria-label="닫기">✕</button>
<h3>${b===BOOKS[0]?'이달의 추천 책':b.month+'의 책'}</h3>
<div class="bookhead"><img src="${b.cover}" alt="『${b.title}』 표지"><div><b>${b.title}</b><span>${b.by}</span><em>${b.line}</em></div></div>
<div class="bsec"><h4>어떤 책이에요?</h4><p>${b.intro}</p></div>
<div class="bsec"><h4>핵심 3가지</h4>${b.keys.map((k,i)=>`<div class="bkey"><i>${i+1}</i><div><b>${k.k}</b><br>${k.d}${k.flow?'<div class="bflow">'+k.flow.map(f=>`<span>${f}</span>`).join('')+'</div>':''}</div></div>`).join('')}</div>
<div class="bsec"><h4>이런 분께 추천해요</h4>${li(b.who)}</div>
<div class="bsec"><h4>읽으면 얻어 갈 것</h4>${li(b.gain)}</div>
<div class="bsec"><div class="bhead"><h4>한 줄 감상</h4><button type="button" class="blike" id="bLike" title="이 책 추천하기">추천 <svg viewBox="0 0 24 24" width="17" height="17" aria-hidden="true"><path fill="currentColor" d="M2 10h4v11H2zM8 21V10l5-8c1.7 0 2.7 1.2 2.4 2.8L14.6 9H20c1.3 0 2.3 1.2 2 2.5l-1.8 8c-.2.9-1 1.5-2 1.5z"/></svg> <b id="bLikeN" hidden></b></button></div><div class="bnotes" id="bNotes"></div><textarea id="bNote" maxlength="80" rows="2" placeholder="이 책에 대한 한마디를 남겨주세요" aria-label="한 줄 감상"></textarea><div class="brow"><small id="bCount">0 / 80</small><button type="button" class="btn primary" id="bAdd">남기기</button></div></div>
<div class="bsec"><h4>지난 책장</h4><div class="bshelf" id="bShelf"></div></div>`;
    const q=s=>box.querySelector(s),key='yeonhwa-book-'+b.id;
    q('.xclose').onclick=close;
    let total=null,shared=null,sending=false; // total: 서버의 추천 수, shared: 서버의 감상
    const like=()=>{const on=load(key+'-like',false),w=q('#bLike'),n=total??(on?1:0),c=q('#bLikeN');w.setAttribute('aria-pressed',on);c.textContent=n;c.hidden=n<LIKE_SHOW};
    const sendLike=on=>db()&&db().rpc('book_like_set',{p_book:b.id,p_vid:vid(),p_on:on}).then(r=>{if(!r.error){total=r.data;like()}},()=>{});
    q('#bLike').onclick=()=>{const on=!load(key+'-like',false);save(key+'-like',on);if(total!=null)total+=on?1:-1;like();sendLike(on)};like();
    if(db())db().rpc('book_like_count',{p_book:b.id}).then(r=>{if(r.error)return;total=r.data;like()},()=>{});
    let more=false;
    const notes=()=>{const w=q('#bNotes'),a=shared||load(key+'-notes',[]);w.textContent='';
      if(!a.length){w.appendChild(el('p',null,'아직 감상이 없어요. 첫 번째로 남겨보세요.'));return}
      a.slice(0,more?10:3).forEach(n=>{const d=el('div',null,n.t);d.appendChild(el('small',null,'- '+n.n));w.appendChild(d)});
      if(a.length>3){const m=el('button','bmore',more?'접기':'더 보기');m.type='button';m.setAttribute('aria-expanded',more);m.onclick=()=>{more=!more;notes()};w.appendChild(m)}};
    notes();
    q('#bNote').oninput=()=>{q('#bCount').textContent=`${q('#bNote').value.length} / 80`};
    const fetchNotes=()=>db()&&db().from('book_comments').select('body,name').eq('book',b.id).order('created_at',{ascending:false}).limit(10)
      .then(r=>{if(!r.error&&r.data){shared=r.data.map(x=>({t:x.body,n:x.name}));notes()}},()=>{});
    fetchNotes();
    q('#bAdd').onclick=()=>{const t=q('#bNote').value.trim(),c=q('#bCount');if(!t){q('#bNote').focus();return}
      if(sending)return;
      const wait=60000-(Date.now()-load('yeonhwa-book-at',0));
      if(wait>0){c.textContent=`새 감상은 ${Math.ceil(wait/1000)}초 뒤에 남길 수 있어요`;return}
      const n={t,n:(nick||'익명').slice(0,20)};
      const done=()=>{save('yeonhwa-book-at',Date.now());q('#bNote').value='';c.textContent='0 / 80';notes()};
      const local=()=>{save(key+'-notes',[n,...load(key+'-notes',[])].slice(0,30));done()};
      if(!db()){local();return}
      sending=true;
      const fail=()=>{sending=false;if(shared)c.textContent='남기지 못했어요. 잠시 후 다시 해 주세요';else local()};
      db().from('book_comments').insert({book:b.id,body:n.t,name:n.n}).then(r=>{if(r.error){fail();return}sending=false;shared=[n,...(shared||[])];done()},fail)};
    const sh=q('#bShelf');
    BOOKS.forEach(x=>{const i=el('img');i.src=x.cover;i.alt=x.month+' '+x.title;i.title=i.alt;i.onclick=()=>render(x);sh.appendChild(i)});
    for(let n=BOOKS.length;n<4;n++)sh.appendChild(el('span',null,n===BOOKS.length?'1월 책 준비 중':''));
    box.scrollTop=0;
  }
  function close(){o.hidden=true}
  // 서버(Supabase)에 붙으면 모두의 감상·추천을 같이 봐요. 안 되면 이 브라우저에만 저장돼요.
  const db=()=>(typeof Net!=='undefined'&&Net.db)||null;
  const vid=()=>{let v=load('yeonhwa-like-vid','');if(!v){v=Date.now().toString(36)+Math.random().toString(36).slice(2,12);save('yeonhwa-like-vid',v)}return v};
  window.openBook=(name,say)=>{nick=name||'';if(say)toast=say;render(BOOKS[0]);o.hidden=false;box.scrollTop=0};
  o.addEventListener('click',e=>{if(e.target===o)close()});
  document.addEventListener('keydown',e=>{if(e.key==='Escape')close()});
})();
