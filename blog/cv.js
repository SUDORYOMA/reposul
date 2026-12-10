// 比較記事（試し版）：3問の診断 → 相談のフォーム
{
const TYPES={
  kanri:{name:'案件管理型',why:'案件ごとの​写真・工程表・図面・原価まで​まとめられる型です。',items:[['レポスル原価',10,300],['ANDPAD',10,1000],['KANNA',10,1000],['サクミル',10,300],['Anymore施工管理',5,50],['現場ポケット',5,50]]},
  ninku:{name:'日報・人工集計型',why:'日報の人工から、​出勤簿・出面・請求書まで​作れる型です。',items:[['レポスル日報',10,300],['CORECA',5,50],['日報365',5,50],['Neo日報',10,500],['i勤怠＠工事日報',5,30],['GENLY（ゲンリー）',5,100]]},
  chohyo:{name:'帳票電子化型',why:'今の紙や​Excelの形のまま​電子にできる型です。​作り込む人と​時間が要ります。',items:[['i-Reporter',30,1000],['kintone',10,1000]]},
  hanyo:{name:'汎用の日報・共有型',why:'無料や少ない費用で、​日報を出す習慣から​始められる型です。​人工の集計や請求は​手作業が​残りがちです。',items:[['LINE WORKS',1,1000],['houren.so',1,30],['gamba!',5,300],['nanoty',10,200]]},
};
const RANGE={};Object.values(TYPES).forEach(T=>T.items.forEach(([nm,lo,hi])=>RANGE[nm]=[lo,hi]));
const LINE=['レポスル日報','CORECA','GENLY（ゲンリー）','Anymore施工管理'];
const ans={};
const ids={};
document.querySelectorAll('.hk-row').forEach(r=>{const n=r.querySelector('.hk-nm');if(n)ids[n.textContent.trim()]=r.id;});
const res=document.getElementById('cv-res');
const esc=t=>String(t).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const track=(n,p)=>{try{window.gtag&&gtag('event',n,p||{});}catch(e){}};

document.querySelectorAll('.cv-q').forEach(q=>{
  q.querySelectorAll('button').forEach(b=>b.addEventListener('click',()=>{
    q.querySelectorAll('button').forEach(x=>x.classList.toggle('on',x===b));
    ans[q.dataset.q]={v:b.dataset.v,t:b.textContent};
    const nx=q.nextElementSibling;
    if(nx&&nx.classList.contains('cv-q')&&!ans[nx.dataset.q]) nx.scrollIntoView({behavior:'smooth',block:'center'});
    if(ans.size&&ans.pain&&ans.partner) show();
  }));
});

function pick(){
  const p=ans.pain.v,n=+ans.size.v;
  if(p==='photo') return 'kanri';
  if(p==='excel') return 'chohyo';
  if(p==='sum') return 'ninku';
  return n<=10&&ans.partner.v==='few'?'hanyo':'ninku';
}
function show(){
  const k=pick(),T=TYPES[k],n=+ans.size.v;
  let list=T.items.filter(([,lo,hi])=>n>=lo&&n<=hi);
  if(!list.length) list=T.items;
  const chips=list.map(([nm])=>`<a href="#${ids[nm]||''}" class="${nm.startsWith('レポスル')?'own':''}">${esc(nm)}</a>`).join('');
  const line=ans.partner.v==='many'?`<p class="cv-tip">協力会社が多いなら、​職人がアプリを入れずに​LINEから日報を出せる製品​（${LINE.join('・')} など）も​候補です。</p>`:'';
  res.innerHTML=`<p class="cv-k">あなたの会社に近いのは</p><p class="cv-t">${esc(T.name)}</p><p>${esc(T.why)}</p>`
    +`<p class="cv-k">規模に合う候補</p><div class="cv-chips">${chips}</div>${line}`
    +`<div class="cv-acts"><a class="btn cv-go cv-map" href="#map" data-cv="result-map">分布図を見る ↓</a>`
    +`<a class="btn btn-primary cv-go" href="#soudan" data-cv="result">この結果をもとに​無料で相談する →</a></div>`
    +`<p class="cv-small">他社製品も含めて、​候補の絞り方を​一緒に整理します。</p>`;
  res.hidden=false;
  // 分布図に自社の人数の列を出し、その人数に合わない製品を薄くする
  document.querySelectorAll('.hk-bands i').forEach((b,i)=>{const [a,z]=b.dataset.band.split('-').map(Number);const me=n>a&&n<=z||(a===1&&n<=z);b.classList.toggle('me',me);document.querySelectorAll('.hk-tk').forEach(t=>t.children[i]&&t.children[i].classList.toggle('me',me));});
  document.querySelectorAll('.hk-bar').forEach(b=>{const nm=b.textContent.trim();const r=RANGE[nm];b.classList.toggle('dim',!!r&&(n<r[0]||n>r[1]));});
  const d=`人数：${ans.size.t}／楽にしたい：${ans.pain.t}／協力会社：${ans.partner.t} → ${T.name}`;
  document.getElementById('cv-diag').value=d;
  const m=document.getElementById('cv-msg'); if(m&&!m.value) m.value='診断の結果：'+T.name+'\n';
  {const a=document.getElementById('cv-bar').querySelector('a');a.textContent='無料で相談する';a.href='#soudan';a.dataset.cv='bar';}
  res.scrollIntoView({behavior:'smooth',block:'start'});
  track('shindan_done',{type:T.name});
}

// 広告のどこから来たか（utm_*）を問い合わせに添える
try{const u=new URLSearchParams(location.search);const v=[...u].filter(([k])=>k.startsWith('utm_')).map(([k,x])=>k+'='+x).join('&');document.getElementById('cv-utm').value=v;}catch(e){}

document.addEventListener('click',e=>{const a=e.target.closest('[data-cv]');if(a)track('cv_click',{place:a.dataset.cv});});

const f=document.getElementById('cv-f');
f.addEventListener('submit',async e=>{
  e.preventDefault();
  const btn=f.querySelector('.cv-send');btn.disabled=true;btn.textContent='送っています…';
  document.getElementById('cv-err').hidden=true;
  try{
    const r=await fetch(f.action,{method:'POST',body:new FormData(f),headers:{Accept:'application/json'}});
    if(!r.ok) throw 0;
    f.hidden=true;document.getElementById('cv-done').hidden=false;track('generate_lead',{place:'blog_hikaku_test'});
  }catch(_){document.getElementById('cv-err').hidden=false;btn.disabled=false;btn.textContent='この内容で送る';}
});

// 画面の下のボタン：フォームが見えている間は隠す
const bar=document.getElementById('cv-bar'),form=document.getElementById('soudan');
const io=new IntersectionObserver(es=>es.forEach(x=>bar.classList.toggle('hide',x.isIntersecting)));
io.observe(form);
}

// 診断は「診断する」を押すまで折りたたむ（上の「10秒で診断する」・下の帯から来ても開く）
(function(){
  const q=document.getElementById('shindan'); if(!q) return;
  const open=()=>{ if(!q.classList.contains('closed')) return; q.classList.remove('closed'); track('quiz_open',{}); };
  const b=q.querySelector('.cv-open'); if(b) b.addEventListener('click',()=>{open(); q.querySelector('.cv-q').scrollIntoView({behavior:'smooth',block:'start'});});
  document.querySelectorAll('a[href="#shindan"]').forEach(a=>a.addEventListener('click',open));
  if(location.hash==='#shindan') open();
})();
