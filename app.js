{
// 이름과 금액 숨기기. 계산과 저장은 늘 진짜 값으로 하고 글자로 바꿀 때만 가린다. 비율(%, 배)과 비율이 드러나는 원·막대 모양도 가린다. 켜고 끈 상태는 이 폰에 남는다.
let HIDE=false;try{HIDE=localStorage.getItem('naebu.hide')=='1'}catch(e){}
const DOT='•••',GUIDE='보이기를 누르면 볼 수 있습니다.',cut=s=>s.replace(/(?:\d[\d.]*~)?(?:[+−]?\d[\d,.]*|•••)(?:억원|억|만원|만|원(?!금)|%p?|배)/g,DOT);
const $=x=>document.getElementById(x),n=x=>HIDE?DOT:Math.round(x).toLocaleString('ko-KR'),sg=x=>HIDE?DOT:(Math.round(x)>0?'+':Math.round(x)<0?'−':'')+n(Math.abs(x)),ok=v=>HIDE?DOT:(v/1e4).toFixed(2)+'억',pc=(v,d=1)=>(v>0?'+':v<0?'−':'')+Math.abs(v).toFixed(d)+'%';
let D=null,DEALS={asOf:'',deals:[],history:[]},H=[],HF=[],I0=0,R0=0,B0=0,RN=0,MX=0,NOW=0,LEFT=0,BOR=0,FL=2,P0=0,DEF={},S={},MY=[];const U={basis:'all',hx:'price',hy:'year',pm:0,lp:0};
const FD={p:['지금 집값','억',4,7,.01],N:['몇 년 뒤를 볼까','년 뒤',0,15,1],S:['이 구간의 길이','년',1,10,1],g1:['집값 한 해 변화','%',-6,8,.1],r1:['대출금리','%',2,8,.01],g2:['집값 한 해 변화','%',-6,8,.1],r2:['대출금리','%',2,8,.01],x:['해마다 원금 추가 상환','만원',0,5000,100],buy:['취득가','억',1,9,.01],sell:['팔 때 드는 비용','%',0,3,.1],alt:['다른 투자 수익률(한 해)','%',0,15,.5],lr:['앞으로의 금리','%',2,8,.01],lo:['지금 한 번에 더 갚기','만원',0,10000,100],lx:['해마다 더 갚기','만원',0,3000,50],gl:['목표 이익','만원',0,30000,500]};
// 막대가 한 번에 움직이는 양, －/＋ 한 번, 숫자를 적는 간격, (다르면) 눈금을 긋는 간격
const GR={p:[.25,.05,1],N:[1,1,3],S:[1,1,3],g1:[.2,.2,2,1],r1:[.05,.05,1,.5],g2:[.2,.2,2,1],r2:[.05,.05,1,.5],x:[500,100,1000],buy:[.25,.05,1],sell:[.5,.1,1],alt:[1,.5,5],lr:[.05,.05,1,.5],lo:[500,100,2500],lx:[100,50,1000],gl:[1000,500,10000]};
const mk=(box,ks)=>$(box).innerHTML=ks.map(k=>{const f=FD[k];return(/억|만원|%/.test(f[1])?`<p class="sub mask">${f[0]}: ${GUIDE}</p>`:'')+`<div class="ctl${/억|만원|%/.test(f[1])?' mny':''}"><label for="n_${k}">${f[0]}</label><span class="v"><input type="number" id="n_${k}" inputmode="decimal" min="${f[2]}" max="${f[3]}" step="any">${f[1]}</span><div class="sl"><button type="button" class="nd" data-k="${k}" data-w="-1" aria-label="${f[0]} 한 칸 내리기">−</button><div class="tr" id="z_${k}"><input type="range" id="s_${k}" aria-label="${f[0]} 막대" min="${f[2]}" max="${f[3]}" step="${f[4]}"><div class="tk" id="t_${k}" aria-hidden="true"></div></div><button type="button" class="nd" data-k="${k}" data-w="1" aria-label="${f[0]} 한 칸 올리기">＋</button></div><p class="lg" id="l_${k}"></p></div>`}).join('');
mk('c0',['p','N']);mk('c1',['S','g1','r1']);mk('c2',['g2','r2']);mk('c3',['x']);mk('c4',['buy','sell','alt']);mk('c5',['lr','lo','lx']);mk('c6',['gl']);
function sim(o,N){let b=B0,p=o.p*1e4,ci=0,cp=0;const P=[p],I=[0],F=[],Bl=[b];for(let m=1;m<=N*12;m++){const one=m<=o.S*12,r=(one?o.r1:o.r2)/1200,k=LEFT-m+1,pay=b<=0?0:r?b*r/(1-(1+r)**-k):b/k,it=b*r;let pr=Math.min(b,pay-it);b-=pr;if(m%12==0){const e=Math.min(b,o.x);b-=e;pr+=e}ci+=it;cp+=pr;p*=(1+(one?o.g1:o.g2)/100)**(1/12);P.push(p);I.push(ci);F.push(it+pr);Bl.push(b)}return{P,I,F,p,ci,cp,b,Bl}}
const all=()=>U.basis=='all',start=o=>all()?o.buy*1e4+I0:o.p*1e4;
const net=(o,N=o.N,z=sim(o,N))=>z.p*(1-o.sell/100)-start(o)-z.ci,be=(o,z)=>(start(o)+z.ci)/(1-o.sell/100);
function irr(o,z){const f=all()?[-(o.buy*1e4-BOR),...HF.map(v=>-v),...z.F.map(v=>-v)]:[-(o.p*1e4-B0),...z.F.map(v=>-v)],end=z.p*(1-o.sell/100)-z.b;if(f.length<2)return null;const T=f.length-1,fv=q=>f.reduce((a,v,t)=>a+v*(1+q)**(T-t),0)+end;let lo=-.05,hi=.1;if(fv(lo)<0||fv(hi)>0)return{r:null,end,alt:-(fv((1+o.alt/100)**(1/12)-1)-end),put:-f.reduce((a,b)=>a+b,0)};for(let i=0;i<80;i++){const m=(lo+hi)/2;fv(m)>0?lo=m:hi=m}return{r:((1+lo)**12-1)*100,end,alt:-(fv((1+o.alt/100)**(1/12)-1)-end),put:-f.reduce((a,b)=>a+b,0)}}
// 집값 추정 = 내 면적 6층 이상의 최근 3개월 평균 × 최근 1년 5층 이하 비율. 비율은 모든 면적에서, 같은 면적의 앞뒤 3개월 6층 이상 평균과 견준다. update_deals.py와 같은 식이다.
let DL=[],AL=[],LR=[];const avg=a=>a.reduce((x,y)=>x+y,0)/a.length;
function lows(){LR=[];for(const x of AL)if(x.f<=5){const h=AL.filter(y=>y.k==x.k&&y.f>5&&Math.abs(y.t-x.t)<=3);if(h.length>=3)LR.push({t:x.t,r:x.v/avg(h.map(y=>y.v))})}}
const lowOf=t=>{for(const w of[12,24,36]){const a=LR.filter(d=>d.t<=t&&d.t>t-w);if(a.length>=3)return avg(a.map(d=>d.r))}return LR.length?avg(LR.map(d=>d.r)):null},
  highOf=t=>{for(const w of[3,6,9,12]){const a=DL.filter(d=>d.f>5&&d.t<=t&&d.t>t-w);if(a.length>=3||w==12&&a.length)return avg(a.map(d=>d.v))}return null},
  mine=(h,l)=>FL>5?h:l?h*l:null,est=t=>{const h=highOf(t);return h&&mine(h,lowOf(t))};
const T=(x,y,s,a='start',c='')=>`<text x="${x}" y="${y}" text-anchor="${a}" ${c}>${s}</text>`,B='style="font-weight:700;fill:var(--ink)"',HT='style="font-weight:700;fill:var(--hot)"',halo='paint-order="stroke" stroke="var(--bg)" stroke-width="4"';
const ticks=(lo,hi)=>{const s=[2500,5000,10000,20000,50000].find(v=>(hi-lo)/v<=6)||1e5,a=[];for(let v=Math.ceil(lo/s)*s;v<=hi;v+=s)a.push(v);return a};
function main(z){const s=$('main'),w=s.clientWidth,h=400,l=50,r=10;if(!w)return;const N=S.N,pa=[],bb=[];let ci=0;
H.forEach(q=>{ci+=q.it;const t=q.t+.5,e=est(t);if(t>=NOW)return;if(e)pa.push([t,e]);bb.push([t,S.buy*1e4+ci])});pa.push([NOW,S.p*1e4]);
const fp=z.P.map((v,m)=>[NOW+m,v]),fb=z.I.map((v,m)=>[NOW+m,(start(S)+v)/(1-S.sell/100)]),A=[...pa.slice(0,-1),...fp],Q=all()?[...bb.filter(d=>d[0]>=pa[0][0]&&d[0]<NOW),...fb]:fb;
const v=[...A,...Q].map(d=>d[1]),lo=Math.min(...v)-1200,hi=Math.max(...v)+3200,x0=A[0][0],x1=Math.max(fp.at(-1)[0],NOW+3),x=t=>l+(t-x0)/(x1-x0)*(w-l-r),y=q=>h-28-(q-lo)/(hi-lo)*(h-44),pt=a=>a.map((d,i)=>(i?'L':'M')+x(d[0]).toFixed(1)+' '+y(d[1]).toFixed(1)).join('');
const at=(a,t)=>{let i=a.findIndex(d=>d[0]>=t);if(i<=0)return a[Math.max(i,0)][1];const p=a[i-1],q=a[i];return p[1]+(q[1]-p[1])*(t-p[0])/((q[0]-p[0])||1)};
let sh='',run=[],sn=0;const fl=()=>{if(run.length>1)sh+=`<path d="${run.map((d,i)=>(i?'L':'M')+x(d[0])+' '+y(d[1])).join('')}${[...run].reverse().map(d=>'L'+x(d[0])+' '+y(d[2])).join('')}Z" fill="var(--${sn>0?'a':'neg'})" opacity=".17"/>`};
for(const d of Q){const t=d[0],p=at(A,t),g=p>=d[1]?1:-1;if(g!=sn&&run.length){fl();run=[run.at(-1)]}sn=g;run.push([t,p,d[1]])}fl();
let yr='';const st=(x1-x0)/12>(w<560?7:13)?2:1;for(let q=Math.ceil(x0/12);q*12<=x1;q++)if(q%st==0)yr+=T(x(q*12),h-8,w<560?"'"+String(q).slice(2):q,'middle');
const pe=y(z.p),qe=y(fb.at(-1)[1]),up=pe<=qe,nx=x(NOW);
s.innerHTML=ticks(lo,hi).map(q=>`<line x1="${l}" x2="${w-r}" y1="${y(q)}" y2="${y(q)}" stroke="var(--line)"/>`+T(l-7,y(q)+4,(q/1e4).toFixed(1)+'억','end')).join('')+yr+sh+`<line x1="${nx}" x2="${nx}" y1="14" y2="${h-28}" stroke="var(--sub)" stroke-dasharray="3 4"/>`+T(nx,10,'지금','middle',B)
+`<path d="${pt(A.filter(d=>d[0]<=NOW))}" fill="none" stroke="var(--a)" stroke-width="2.5"/><path d="${pt(fp)}" fill="none" stroke="var(--a)" stroke-width="3" stroke-dasharray="8 4"/><path d="${pt(Q.filter(d=>d[0]<=NOW))}" fill="none" stroke="var(--b)" stroke-width="2.5"/><path d="${pt(fb)}" fill="none" stroke="var(--b)" stroke-width="3" stroke-dasharray="8 4"/>`
+`<circle cx="${x(fp.at(-1)[0])}" cy="${pe}" r="5" fill="var(--a)"/><circle cx="${x(fp.at(-1)[0])}" cy="${qe}" r="5" fill="var(--b)"/>`+`<g ${halo}>`+T(w-r,up?pe-13:pe+25,'집값 '+ok(z.p),'end',B)+T(w-r,up?qe+25:qe-13,'본전 '+ok(fb.at(-1)[1]),'end',B)+'</g>'
+[...A.filter((d,i)=>d[0]<=NOW||i%3==0)].map(d=>{const q=d[0]>=Q[0][0]?at(Q,d[0]):null,t=Math.floor(d[0]);return`<rect x="${x(d[0])-6}" y="0" width="12" height="${h-28}" fill="transparent" data-t="${Math.floor(t/12)}년 ${t%12+1}월: 집값 ${ok(d[1])}${q?`, 본전 ${ok(q)}, ${sg(d[1]-q)}만원`:''}"/>`}).join('');
const s0=fp[0][1]>=fb[0][1];if(U.basis=='now'){const e=net(S,S.N,z)>=0;$('ch').textContent=N?`지금부터 보면 ${N}년 뒤 ${e?'이득':'손해'}입니다`:'보는 시점을 늘려 보세요'}else{const cr=[];let cur=s0;for(let m=1;m<fp.length;m++){const g=fp[m][1]>=fb[m][1];if(g!=cur){cr.push(m);cur=g}}const nm=m=>{const t=Math.floor(NOW+m);return Math.floor(t/12)+'년 '+(t%12+1)+'월'},wd=g=>g?'이득':'손해';$('ch').textContent=!cr.length?(N?`${N}년 내내 ${wd(s0)}입니다`:`지금은 ${wd(s0)}입니다`):cr.length==1?`${nm(cr[0])}부터 ${wd(!s0)}로 바뀝니다`:`${nm(cr[0])}부터 ${nm(cr[1])}까지는 ${wd(!s0)}, 그 뒤 다시 ${wd(s0)}`}}
function years(){const Y=[...new Set([1,2,3,5,7,10,...S.N?[S.N]:[]])].sort((a,b)=>a-b);
  $('yrs').innerHTML=Y.map(N=>{const z=sim(S,N),e=net(S,N,z);return`<button type="button" class="yr${N==S.N?' on':''}" data-n="${N}"><span>${N}년 뒤</span><b>${ok(be(S,z))} 넘으면 이득</b><span class="sub">예상 집값 ${ok(z.p)}이면 <strong style="color:var(--${e<0?'neg':'a'})">${n(Math.abs(e))}만원 ${e<0?'손해':'이득'}</strong></span></button>`}).join('')}
const near=(a,v)=>a.reduce((x,y,i)=>Math.abs(y-v)<Math.abs(a[x]-v)?i:x,0);
function heat(z){const px=U.hx=='price',c=Math.round(S.p*10)/10,CX=px?[-.8,-.4,0,.4,.8,1.2].map(d=>+(c+d).toFixed(1)):[-2,0,1,2,3,4],RY={year:[1,2,3,5,7,10],rate:[3.5,4,4.5,5,5.5,6],extra:[0,300,500,1000,2000,3000]}[U.hy],Nn=Math.max(S.N,1),ge=S.N?((z.p/(S.p*1e4))**(1/S.N)-1)*100:0,ar=(Math.min(S.S,Nn)*S.r1+Math.max(0,Nn-S.S)*S.r2)/Nn;
const mx=near(CX,px?z.p/1e4:ge),my=near(RY,U.hy=='year'?S.N:U.hy=='rate'?ar:S.x);
$('hh').textContent=U.hy=='year'?(px?'그때 집값이 얼마면 이득일까':'한 해 몇 % 오르면 이득일까'):`${Nn}년 뒤, ${px?'집값':'상승률'}과 ${U.hy=='rate'?'금리':'추가 상환'}를 같이 보면`;
$('heat').innerHTML='<span class="h"></span>'+CX.map(v=>`<span class="h">${px?v.toFixed(1)+'억':pc(v,0).replace(/^0/,'0')}</span>`).join('')+RY.map((v,j)=>{const N=U.hy=='year'?v:Nn,o={...S,...(U.hy=='rate'?{r1:v,r2:v}:U.hy=='extra'?{x:v}:{})},q=sim(o,N);return`<span class="h">${U.hy=='year'?v+'년 뒤':U.hy=='rate'?v.toFixed(1)+'%':v?n(v)+'만':'없음'}</span>`+CX.map((u,i)=>{const P=px?u*1e4:S.p*1e4*(1+u/100)**N,e=P*(1-S.sell/100)-start(S)-q.ci,k=Math.min(62,8+Math.abs(e)/9000*54);return`<button data-x="${u}" data-y="${v}" class="${i==mx&&j==my?'me':''}" style="background:color-mix(in srgb,var(--${e<0?'neg':'a'}) ${k}%,var(--mid))" aria-label="${px?u+'억':u+'%'}, ${v}: ${sg(e)}만원">${sg(e)}</button>`}).join('')}).join('');
{const m=$('heat').querySelector('.me'),v=+m.dataset.y,u=+m.dataset.x,t=m.textContent;$('hread').textContent=`빨간 테두리 칸 읽는 법: ${U.hy=='year'?v+'년 뒤':`${Nn}년 뒤, ${U.hy=='rate'?`금리 ${v}%에`:(v?`해마다 ${n(v)}만원 더 갚고`:'추가 상환 없이')}`} ${px?`집값이 ${u.toFixed(1)}억이면`:`집값이 해마다 ${pc(u,0)}면`} ${t.slice(1)}만원 ${t[0]=='+'?'이득':'손해'}입니다.`}}
const PR=()=>[['지금 그대로 유지',`집값 0%, 금리 ${RN}%`,{S:2,g1:0,r1:RN,g2:0,r2:RN}],['유지하다 오름','2년 0%, 그 뒤 해마다 2%',{S:2,g1:0,r1:RN,g2:2,r2:RN}],['꾸준히 오름','해마다 3%, 금리는 그대로',{S:2,g1:3,r1:RN,g2:3,r2:RN}],['내렸다가 회복','3년 동안 −3%, 그 뒤 3%. 금리 5.5%에서 4.5%',{S:3,g1:-3,r1:5.5,g2:3,r2:4.5}],['금리만 크게 오름',`집값 0%, 금리는 내 최고였던 ${MX}%`,{S:2,g1:0,r1:MX,g2:0,r2:MX}],['둘 다 나쁨',`집값 해마다 −2%, 금리 ${MX}%`,{S:2,g1:-2,r1:MX,g2:-2,r2:MX}]];
const same=(a,b)=>['S','g1','r1','g2','r2'].every(k=>Math.abs(a[k]-b[k])<1e-6)&&(b.x===undefined||a.x==b.x);
function scen(){const L=[...PR().map(p=>[p[0],p[1],{...S,...p[2]},-1]),...MY.map((m,i)=>[m.name,`${m.S.S}년 ${pc(m.S.g1)} 뒤 ${pc(m.S.g2)}, 금리 ${m.S.r1.toFixed(2)}%→${m.S.r2.toFixed(2)}%, 추가 상환 ${n(m.S.x)}만원`,{...S,...m.S,N:S.N},i])].map(d=>[...d,net(d[2],S.N)]),mx=Math.max(...L.map(d=>Math.abs(d[4])),1);
$('sh').textContent=S.N?`${S.N}년 뒤, 상황별로 비교하면`:'상황별 비교';
$('scen').replaceChildren(...L.map((d,k)=>{const b=document.createElement('button');b.className='sc'+(same(S,d[2])&&S.x==d[2].x?' on':'');const a=document.createElement('span'),v=document.createElement('b'),i=document.createElement('i'),t=document.createElement('span');a.textContent=d[0];v.textContent=sg(d[4])+'만원';t.className='sub';t.textContent=d[1];i.style.cssText=`width:${Math.max(1,Math.abs(d[4])/mx*100)}%;background:var(--${d[4]<0?'neg':'a'})`;b.append(a,v,t,i);b.onclick=()=>{S={...d[2]};run()};if(d[3]<0)return b;const w=document.createElement('div'),x=document.createElement('button');x.className='del';x.textContent='이 저장 지우기';x.onclick=()=>{MY.splice(d[3],1);run()};w.append(b,x);return w}))}
function tor(){const s=$('tor'),w=s.clientWidth;if(!w)return;const b=net(S,S.N),q=(o,N=S.N)=>net({...S,...o},N)-b,L=[['집값 상승률 ±1%p',q({g1:S.g1-1,g2:S.g2-1}),q({g1:S.g1+1,g2:S.g2+1})],['대출금리 ±1%p',q({r1:S.r1+1,r2:S.r2+1}),q({r1:Math.max(0,S.r1-1),r2:Math.max(0,S.r2-1)})],['지금 집값 추정이 5% 틀리면',all()?q({p:S.p*.95}):0,all()?q({p:S.p*1.05}):0],['1년 일찍, 1년 늦게 보면',S.N?q({},S.N-1):0,q({},S.N+1)],['해마다 1,000만원 더 갚으면',0,q({x:S.x+1000})]].map(d=>[d[0],Math.min(d[1],d[2],0),Math.max(d[1],d[2],0)]).sort((a,b)=>b[2]-b[1]-a[2]+a[1]),mx=Math.max(...L.flatMap(d=>[-d[1],d[2]]),1),m=w/2,k=(m-74)/mx;
{const k0=L.find(d=>!/추정/.test(d[0]))[0];$('th').textContent=`앞으로를 가장 크게 좌우하는 것은 ${/상승률/.test(k0)?'집값 상승률':/금리/.test(k0)?'대출금리':/갚으면/.test(k0)?'추가 상환':'보는 시점'}`}
s.innerHTML=L.map((d,i)=>{const Y=i*66;return T(0,Y+15,d[0],'start',B)+(d[1]<-.5?`<rect x="${m+d[1]*k}" y="${Y+24}" width="${-d[1]*k}" height="26" rx="3" fill="var(--neg)"/>`+T(m+d[1]*k-6,Y+42,sg(d[1]),'end'):'')+(d[2]>.5?`<rect x="${m}" y="${Y+24}" width="${d[2]*k}" height="26" rx="3" fill="var(--a)"/>`+T(m+d[2]*k+6,Y+42,sg(d[2])):'')}).join('')+`<line x1="${m}" x2="${m}" y1="20" y2="322" stroke="var(--sub)"/>`}
const row=(a,b,s='')=>`<div class="row"><span>${a}${s?`<span class="sub">${s}</span>`:''}</span><b>${b}</b></div>`;
function rateC(){const s=$('rate'),w=s.clientWidth,h=280;if(!w)return;const A=[];H.forEach((r,i)=>{i%3?0:A.push([r.ym,r.rate,0,0]);A.at(-1)[2]+=r.it;A.at(-1)[3]++});const b=w/A.length,mx=Math.max(...A.map(d=>d[1])),nar=b<40;$('rh').textContent=`금리는 ${H[0].rate}%에서 ${mx}%까지 올랐다가 지금 ${RN}%입니다`;
s.innerHTML=A.map((d,k)=>{const Hh=d[1]/mx*(h-64),Xx=k*b+b/2,L=k==A.length-1;return`<rect x="${Xx-b*.39}" y="${h-26-Hh}" width="${b*.78}" height="${Hh}" rx="3" fill="var(--${L?'hot':'b'})"/>`+(nar&&(k%3||A.length-k<3)&&!L&&d[1]!=mx?'':T(L?w:Xx,h-32-Hh,HIDE?DOT:d[1].toFixed(nar?1:2),L?'end':'middle',L?HT:B))+(nar?'':T(Xx,h-36,n(d[2]),'middle','style="fill:#fff;font-weight:500"'))+(nar&&(k%4||A.length-k<3)&&!L?'':T(L?w:Xx,h-7,L?'지금':d[0].slice(2).replace('-','.'),L?'end':'middle'))+`<rect x="${k*b}" y="0" width="${b}" height="${h-26}" fill="transparent" data-t="${d[0]}부터 ${d[3]}달: 금리 ${d[1]}%, 이자 ${n(d[2])}만원"/>`}).join('')}
function deal(){const s=$('deal'),w=s.clientWidth,h=340,l=48,r=8;if(!w||!DL.length)return;const v=DL.map(d=>d.v),p=S.p*1e4,lo=Math.min(...v,p)-1500,hi=Math.max(...v,p)+1500,x0=DL[0].t-.5,x1=NOW+.5,x=t=>l+(t-x0)/(x1-x0)*(w-l-r),y=q=>h-28-(q-lo)/(hi-lo)*(h-40);let yr='';for(let q=Math.ceil(x0/12);q*12<=x1;q++)yr+=T(x(q*12),h-8,q,'middle');
s.innerHTML=ticks(lo,hi).map(q=>`<line x1="${l}" x2="${w-r}" y1="${y(q)}" y2="${y(q)}" stroke="var(--line)"/>`+T(l-7,y(q)+4,(q/1e4).toFixed(1)+'억','end')).join('')+yr+`<line x1="${l}" x2="${w-r}" y1="${y(p)}" y2="${y(p)}" stroke="var(--hot)" stroke-width="2" stroke-dasharray="6 5"/>`+T(l+5,y(p)-8,'내 집 '+ok(p),'start',HT)+DL.map(d=>`<circle cx="${x(d.t)}" cy="${y(d.v)}" r="5.5" fill="var(--${d.f<=5?'b':d.f<=9?'c':'a'})" stroke="var(--soft)" stroke-width="1.5"/><circle cx="${x(d.t)}" cy="${y(d.v)}" r="11" fill="transparent" data-t="${d.d[0]}년 ${d.d[1]}월 ${d.d[2]}일, ${d.f}층, ${n(d.v)}만원"/>`).join('')}
function run(skip){const z=sim(S,S.N),e=net(S,S.N,z),b=be(S,z),p0=S.p*1e4,w=S.N?S.N+'년 뒤':'지금 팔면',win=e>=0;
for(const k in DEF){if(skip!='n_'+k)$('n_'+k).value=+(+S[k]).toFixed(2);show(k,S[k])}
$('head').textContent=!S.N&&!all()?'몇 년 뒤를 볼지 정해 주세요':`${w} ${n(Math.abs(e))}만원 ${win?'이득':'손해'}`;
$('say').textContent=S.N?`집값이 ${ok(p0)}에서 ${ok(z.p)}이 되고, 그동안 이자를 ${n(z.ci)}만원 더 냅니다. ${ok(b)}보다 비싸게 팔 수 있으면 이득입니다.`:all()?`취득한 뒤 집값은 ${sg(p0-S.buy*1e4)}만원, 실제로 낸 이자는 ${n(I0)}만원입니다.`:'보는 시점을 1년 뒤 이상으로 옮기면 앞으로의 손익이 나옵니다.';
$('b0').textContent=w+' 손익';$('b1').textContent=sg(e)+'만원';$('b1').style.color=`var(--${win?'a':'neg'})`;$('b2').textContent=ok(b);$('b3').textContent=ok(z.p);
$('p1h').textContent=`처음 ${S.S}년`;$('p2h').textContent=`그 뒤 (${S.S+1}년째부터)`;$('p2').classList.toggle('off',S.N<=S.S);
const ng=S.N?((b/p0)**(1/S.N)-1)*100:0;$('need').innerHTML=S.N?row('본전을 지키는 데 필요한 집값 변화',(ng>0?'해마다 ':'해마다 ')+pc(ng),ng<0?`해마다 ${Math.abs(ng).toFixed(1)}%씩 내려도 ${S.N}년 뒤 본전입니다.`:`해마다 이만큼은 올라야 ${S.N}년 뒤 본전입니다.`)+row('예상 집값에서 남는 여유',sg(z.p-b)+'만원',`집값이 예상보다 ${Math.abs((b/z.p-1)*100).toFixed(1)}% ${b<z.p?'낮아도 본전':'높아야 본전'}`)+row('그때 남은 대출',n(z.b)+'만원',`지금 ${n(B0)}만원에서 원금 ${n(z.cp)}만원을 갚은 뒤`):'';
main(z);simShare(z);years();heat(z);scen();tor();rateC();deal();
const q=irr(S,z),when=S.N?S.N+'년 뒤에 팔면':'지금 팔면',man=v=>n(Math.abs(v))+'만원';
$('ih').textContent=!q?'팔면 내 손에 얼마가 남을까':q.end>=0?`${when} 내 손에 ${ok(q.end)}이 남습니다`:`${when} 대출을 다 못 갚고 ${man(q.end)}이 모자랍니다`;
$('invd').hidden=!q;$('inv').innerHTML=q?row('팔아서 대출 갚고 남는 돈',ok(q.end),z.b<1?'그때는 대출을 다 갚은 뒤입니다.':`집값 ${ok(z.p)}에서 남은 대출 ${ok(z.b)}을 갚은 뒤`)+row('그때까지 내가 넣은 돈',ok(q.put),all()?`처음 낸 ${n(S.buy*1e4-BOR)}만원과 그동안 은행에 낸 돈을 모두 더한 값`:'지금 이 집에 든 내 돈과 앞으로 은행에 낼 돈을 더한 값')+row(q.end>=q.put?'그래서 버는 돈':'그래서 잃는 돈',sg(q.end-q.put)+'만원'):'<p class="sub">보는 시점을 1년 뒤 이상으로 옮겨 보세요.</p>';
const qn=all()&&S.N?irr(S,sim(S,0)):null;$('inv2').innerHTML=q?row(`같은 돈을 해마다 ${S.alt}%로 불렸다면`,ok(q.alt),`집보다 ${man(q.end-q.alt)} ${q.end>=q.alt?'적습니다':'많습니다'}. ${S.alt}%는 보장된 수익이 아닙니다.`)+(q.r===null?'':row('이 집은 해마다 몇 %짜리일까',pc(q.r),`내가 넣은 돈이 해마다 ${Math.abs(q.r).toFixed(1)}%씩 ${q.r<0?'줄어드는':'불어나는'} 셈입니다.`))+(qn&&qn.r!==null?row('지금 바로 판다면',pc(qn.r),`지금까지는 해마다 ${Math.abs(qn.r).toFixed(1)}%씩 ${qn.r<0?'줄어든':'불어난'} 셈입니다.`):''):'';
const g0=p0-S.buy*1e4,own=S.buy*1e4-BOR+R0,g1=g0-I0;$('pasth').textContent='지금 손익은 이렇게 나옵니다';
$('past').innerHTML=row(g0<0?'집값이 내린 돈':'집값이 오른 돈',sg(g0)+'만원',`${ok(S.buy*1e4)}에 사서 지금 ${ok(p0)}(추정)`)+row('그동안 낸 이자','−'+n(I0)+'만원',kym(H[0].ym)+'부터 '+kym(H.at(-1).ym)+'까지')+row('이자를 빼고 나면',sg(g1)+'만원');
$('past2').innerHTML=row('내가 넣은 돈',n(own)+'만원',`처음 낸 ${n(S.buy*1e4-BOR)}만원과 지금까지 갚은 원금 ${n(R0)}만원`)+row('넣은 돈과 비교하면',pc(g1/own*100,0),`${n(own)}만원을 넣어 ${man(g1)}을 ${g1<0?'잃었습니다':'벌었습니다'}.`)+row('대출 없이 샀다면',pc(g0/(S.buy*1e4)*100,0),`${ok(S.buy*1e4)}을 모두 내 돈으로 내고 ${man(g0)}을 ${g0<0?'잃은':'번'} 셈입니다.`);
extra();tabs();for(const k of['basis','hx','hy'])$(k).querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.v==U[k]));
keep('naebu.sim',{S,U,MY})}
for(const k in FD)$('n_'+k).addEventListener('input',e=>{const f=FD[k],v=parseFloat(e.target.value);if(!isFinite(v)||v<f[2]||v>f[3])return;S[k]=k=='N'||k=='S'?Math.round(v):v;if(k=='p')U.pm=1;run('n_'+k)});
// 막대: 톡 누르거나 스치면 안 움직이고, 옆으로 밀 때만 한 눈금씩 걸리며 넘어간다. 손을 떼면 계산한다.
const home=k=>({p:P0,r1:RN,r2:RN,lr:RN,buy:D?.home.buy})[k],at=(k,v)=>(v-FD[k][2])/(FD[k][3]-FD[k][2]);
function show(k,v){const s=$('s_'+k);s.value=v;s.style.setProperty('--f',Math.min(1,Math.max(0,at(k,v))))}
const grid=(k,g,o=0)=>{const f=FD[k],a=[];for(let i=Math.ceil((f[2]-o)/g-1e-9);i*g+o<=f[3]+1e-9;i++)a.push(+(i*g+o).toFixed(2));return a},
  stops=(k,g)=>grid(k,g,/^l?r/.test(k)?RN-Math.floor(RN/g)*g:0); // 금리는 지금 금리에서 정확히 한 칸씩 움직인다
function ruler(k){const f=FD[k],[m,b,l,g=m]=GR[k],h=home(k),u=f[1].replace(' 뒤',''),px=v=>`left:calc(13px + (100% - 26px)*${at(k,v).toFixed(4)})`,big=v=>Math.abs((k=='S'?v-1:v)/l-Math.round((k=='S'?v-1:v)/l))<1e-6;
  $('t_'+k).innerHTML=grid(k,g).map(v=>`<i class="${big(v)?'b':''}" style="${px(v)}"></i>`+(big(v)?`<em style="${px(v)}">${v.toLocaleString('ko-KR').replace('-','−')}</em>`:'')).join('')+(h>=f[2]&&h<=f[3]?`<i class="h" style="${px(h)}"></i>`:'');
  $('l_'+k).innerHTML=(g!=m?`작은 눈금 ${n2(g)}${u}, 막대와 －＋ 한 번에 ${n2(m)}${u}`:`눈금 한 칸 ${n2(g)}${u}, －＋ 한 번 ${n2(b)}${u}`)+(h?`<span><i></i>${k=='p'?'실거래 추정':k=='buy'?'내 취득가':'지금 금리'} ${h}${u}</span>`:'')}
const n2=v=>v.toLocaleString('ko-KR',{maximumFractionDigits:2});
const put=(k,v)=>{S[k]=v;if(k=='p')U.pm=+(v!==P0);run()},buzz=()=>{try{navigator.vibrate?.(15)}catch(e){}};
for(const k in FD){const z=$('z_'+k),m=$('n_'+k);let g=null;const face=v=>{show(k,v);m.value=+(+v).toFixed(2)};
  z.addEventListener('pointerdown',e=>{g=e.isPrimary?{x:e.clientX,o:S[k],v:S[k],on:0}:null});
  z.addEventListener('pointermove',e=>{if(!g)return;if(!g.on){if(Math.abs(e.clientX-g.x)<12)return;g.on=1;g.x=e.clientX;z.setPointerCapture(e.pointerId);z.classList.add('on')}
    const f=FD[k],st=GR[k][0],raw=g.o+(e.clientX-g.x)/Math.max(14,(z.clientWidth-26)*st/(f[3]-f[2]))*st,a=stops(k,st); // 한 칸 넘기려면 적어도 14px은 밀어야 한다
    let v=g.v,q;
    while((q=a.find(x=>x>v+1e-6))!==undefined&&raw>v+(q-v)*.7)v=q; // 다음 눈금까지 70% 넘게 밀어야 넘어간다
    while((q=a.filter(x=>x<v-1e-6).pop())!==undefined&&raw<v-(v-q)*.7)v=q;
    if(v!==g.v){g.v=v;face(v);buzz()}});
  const end=ok=>{if(!g)return;const v=g.v,on=g.on;g=null;z.classList.remove('on');if(ok&&on&&v!==S[k])put(k,v);else if(on)face(S[k])};
  z.addEventListener('pointerup',()=>end(1));z.addEventListener('pointercancel',()=>end(0));
  $('s_'+k).addEventListener('keydown',e=>{const w={ArrowRight:1,ArrowUp:1,ArrowLeft:-1,ArrowDown:-1}[e.key];if(w)nudge(k,w);if(e.key!='Tab')e.preventDefault()})}
function nudge(k,w){const h=home(k),a=stops(k,GR[k][1]);if(h>=FD[k][2]&&h<=FD[k][3]&&!a.includes(h)){a.push(h);a.sort((x,y)=>x-y)}const v=w>0?a.find(x=>x>S[k]+1e-6):a.filter(x=>x<S[k]-1e-6).pop();if(v!==undefined){put(k,v);buzz()}}
document.querySelectorAll('.nd').forEach(b=>b.onclick=()=>nudge(b.dataset.k,+b.dataset.w));
for(const k in FD)$('n_'+k).addEventListener('change',e=>{const f=FD[k],v=parseFloat(e.target.value);const q=isFinite(v)?Math.min(f[3],Math.max(f[2],k=='N'||k=='S'?Math.round(v):v)):S[k];if(q===S[k])e.target.value=+(+q).toFixed(2);else{S[k]=q;if(k=='p')U.pm=1;later()}});
for(const k of['basis','hx','hy'])$(k).onclick=e=>{const b=e.target.closest('[data-v]');if(b){U[k]=b.dataset.v;run()}};
$('fy').onclick=e=>{const b=e.target.closest('[data-n]');if(b){S.N=+b.dataset.n;run()}};
$('yrs').onclick=e=>{const b=e.target.closest('.yr');if(b){S.N=+b.dataset.n;run()}};
$('heat').onclick=e=>{const d=e.target.dataset;if(d.x===undefined)return;const y=+d.y,x=+d.x;if(U.hy=='year')S.N=y;else if(!S.N)S.N=1;if(U.hy=='rate')S.r1=S.r2=y;if(U.hy=='extra')S.x=y;const g=U.hx=='g'?x:((x/S.p)**(1/S.N)-1)*100;S.g1=S.g2=g;run()};
$('save').onclick=()=>{if(MY.length>=6)MY.shift();let i=1;while(MY.some(m=>m.name=='내 조건 '+i))i++;MY.push({name:'내 조건 '+i,S:{S:S.S,g1:S.g1,r1:S.r1,g2:S.g2,r2:S.r2,x:S.x}});run()};
const tip=v=>{const t=v.target.closest?.('[data-t]')?.dataset.t,o=$('tip');if(!t)return void(o.style.display='none');o.textContent=t;o.style.display='block';o.style.left=Math.max(8,Math.min(innerWidth-o.offsetWidth-8,v.clientX+10))+'px';o.style.top=Math.max(8,v.clientY-o.offsetHeight-12)+'px'};addEventListener('pointermove',tip);addEventListener('pointerdown',tip);
let W=innerWidth;addEventListener('resize',()=>{if(W!=innerWidth){W=innerWidth;H.length?run():deal()}});new ResizeObserver(()=>{const w=$('main').clientWidth;if(H.length&&w!=run.w){run.w=w;run()}}).observe($('main'));

// ---- 폰에만 저장하는 자료 ----
const keep=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v));return true}catch(e){return false}},read=k=>{try{return JSON.parse(localStorage.getItem(k)||'null')}catch(e){return null}};
const mi=d=>+d.slice(0,4)*12+ +d.slice(5,7)-1,tt=d=>mi(d)+ +d.slice(8,10)/31,kym=y=>+y.slice(0,4)+'년 '+ +y.slice(5,7)+'월',kd=d=>kym(d)+' '+ +d.slice(8,10)+'일';
const today=()=>{const d=new Date();return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')};
const num=(v,a,b)=>typeof v=='number'&&isFinite(v)&&v>=a&&v<=b,isD=d=>/^\d{4}-\d\d-\d\d$/.test(d)&&!isNaN(new Date(d))&&new Date(d).toISOString().slice(0,10)==d;
function valid(o){
  if(!o||o.type!='my-home'||!o.loan||!o.home||!Array.isArray(o.pays)||!o.pays.length)return'내 부동산 대출 파일이 아닙니다.';
  if(!num(o.loan.amount,1,1e11)||!num(o.loan.months,1,600)||!num(o.home.buy,.01,1000)||!num(o.home.floor,1,200))return'대출금, 취득가, 층 정보가 올바르지 않습니다.';
  const seen=new Set;let b=o.loan.amount;
  for(const p of o.pays){if(!isD(p.d)||!num(p.rate,0,30)||!num(p.pr,0,1e11)||!num(p.it,0,1e10))return'납입 내역에 잘못된 줄이 있습니다.';const m=p.d.slice(0,7);if(seen.has(m))return kym(m)+' 납입이 두 번 있습니다.';seen.add(m);b-=p.pr}
  for(const e of o.extras||[]){if(!isD(e.d)||!num(e.pr,1,1e11))return'추가 상환에 잘못된 줄이 있습니다.';b-=e.pr}
  if(b<0)return'갚은 원금이 대출금보다 많습니다.';
  if(o.pays.length>o.loan.months)return'납입 횟수가 전체 회차보다 많습니다.';
  return''}
const clean=o=>({type:'my-home',version:1,home:{name:String(o.home.name||'').slice(0,60),floor:Math.round(o.home.floor),buy:o.home.buy},loan:{amount:o.loan.amount,months:o.loan.months},pays:o.pays.map(p=>({d:p.d,rate:p.rate,pr:p.pr,it:p.it,...(p.a?{a:1}:{})})).sort((a,b)=>a.d<b.d?-1:1),extras:(o.extras||[]).map(e=>({d:e.d,pr:e.pr})).sort((a,b)=>a.d<b.d?-1:1),nr:Object.fromEntries(Object.entries(o.nr||{}).filter(([k,v])=>/^\d{4}-\d\d$/.test(k)&&num(v,.1,20)))});

// ---- 납입 자동 계산 ----
// 금리는 세 번 낼 때마다 바뀐다. 그 첫 달에만 새 금리(nr)가 있어야 하고, 나머지는 납입일이 되면 스스로 넣는다.
const y_m=m=>Math.floor(m/12)+'-'+String(m%12+1).padStart(2,'0');
function nextDue(){const m=mi(D.pays.at(-1).d)+1,ds=D.pays.map(p=>+p.d.slice(8)),dd=Math.min(28,ds.reduce((a,v)=>ds.filter(x=>x==v).length>ds.filter(x=>x==a).length?v:a)),d=y_m(m)+'-'+String(dd).padStart(2,'0'),t=new Date(d),w=t.getUTCDay();
  if(w%6==0)t.setUTCDate(t.getUTCDate()+(w?2:1));const e=t.toISOString().slice(0,10);return e.slice(0,7)==d.slice(0,7)?e:d} // 주말이면 다음 월요일
// 은행과 같은 방식: 이자는 원 아래를 버리고, 월 납입은 금리가 바뀔 때 반올림한다.
function calc(rate,d){const l=D.pays.at(-1),r=rate/1200,k=D.loan.months-D.pays.length,b=D.loan.amount-D.pays.reduce((a,p)=>a+p.pr,0)-D.extras.reduce((a,e)=>a+(e.d<=d?e.pr:0),0),it=Math.floor(b*r+1e-6),same=rate==l.rate&&!D.extras.some(e=>e.d>l.d&&e.d<=d),pay=same?l.pr+l.it:Math.round(r?b*r/(1-(1+r)**-k):b/k);return{it,pr:k<2?b:Math.max(0,Math.min(b,pay-it)),b}}
const isChg=()=>D.pays.length%3==0,chgYm=()=>y_m(mi(D.pays.at(-1).d)+1+(3-D.pays.length%3)%3);
function fill(){let c=0;while(D.pays.length<D.loan.months){const d=nextDue();if(d>today())break;const rate=isChg()?D.nr[d.slice(0,7)]:D.pays.at(-1).rate;if(rate===undefined)break;const q=calc(rate,d);if(q.b<=0)break;D.pays.push({d,rate,pr:q.pr,it:q.it,a:1});c++}return c}

// ---- 자료에서 계산의 출발점 만들기 ----
function setup(){
  const old=RN,oldBuy=DEF.buy;FL=D.home.floor;BOR=D.loan.amount/1e4;NOW=tt(today());
  let b=D.loan.amount;const T0=mi(D.pays[0].d)-1,ex=D.extras;
  H=D.pays.map(p=>{b-=p.pr;return{ym:p.d.slice(0,7),d:p.d,t:mi(p.d),rate:p.rate,pr:p.pr/1e4,it:p.it/1e4}});
  b-=ex.reduce((a,e)=>a+e.pr,0);B0=b/1e4;I0=H.reduce((a,r)=>a+r.it,0);R0=(D.loan.amount-b)/1e4;
  RN=H.at(-1).rate;MX=Math.max(...H.map(r=>r.rate));LEFT=Math.max(1,D.loan.months-H.length);
  const end=Math.max(H.at(-1).t,...ex.map(e=>mi(e.d)));HF=Array(end-T0).fill(0);
  H.forEach(r=>HF[r.t-T0-1]+=r.it+r.pr);ex.forEach(e=>HF[Math.max(0,mi(e.d)-T0-1)]+=e.pr/1e4);
  const q=DL.length&&est(tt(DEALS.asOf));const lp=U.lp||read('naebu.sim')?.U?.lp;P0=q?Math.round(q/100)/100:num(lp,.1,1000)?lp:D.home.buy;const saved=q?P0:lp||0;
  DEF={p:P0,N:5,S:2,g1:0,r1:RN,g2:2,r2:RN,x:0,buy:D.home.buy,sell:0,alt:8,lr:RN,lo:0,lx:0,gl:Math.ceil(Math.max(0,P0*1e4-D.home.buy*1e4-I0)/5000+1)*5000};FD.lo[3]=Math.min(10000,Math.floor(B0/100)*100);FD.gl[3]=Math.max(30000,DEF.gl);
  FD.p[3]=Math.max(7,Math.ceil(P0+1));FD.p[2]=Math.min(4,Math.max(.5,Math.floor(P0-1)));FD.buy[2]=Math.max(.1,D.home.buy-1);FD.buy[3]=D.home.buy+2;
  for(const k of['p','buy'])for(const c of['n_','s_']){$(c+k).min=FD[k][2];$(c+k).max=FD[k][3];}for(const k in FD)ruler(k)
  if(S.N===undefined)S={...DEF};if(!U.pm)S.p=P0;U.lp=saved;
  if(old&&old!=RN)for(const k of['r1','r2','lr'])if(S[k]==old)S[k]=RN;
  if(oldBuy&&S.buy==oldBuy)S.buy=DEF.buy}
function takeSim(s){const lp=U.lp;S={...DEF};for(const k in DEF)if(s?.S&&num(s.S[k],-1e6,1e6))S[k]=s.S[k];for(const k in U)if(s?.U&&k in s.U)U[k]=s.U[k];U.lp=lp;if(!['all','now'].includes(U.basis))U.basis='all';if(!['price','g'].includes(U.hx))U.hx='price';if(!['year','rate','extra'].includes(U.hy))U.hy='year';
  MY=(Array.isArray(s?.MY)?s.MY:[]).filter(m=>m&&m.S&&['S','g1','r1','g2','r2','x'].every(k=>num(m.S[k],-1e6,1e6))).slice(0,6).map(m=>({name:String(m.name).slice(0,30),S:m.S}));if(!U.pm)S.p=P0}
const store=()=>{if(!keep('naebu.loan',D))note('저장하지 못했습니다. 폰 저장 공간을 확인해 주세요.')};

// ---- 홈에 추가된 표시 ----
function netBy(v){const b=U.basis;U.basis=v;const r=net(S,S.N);U.basis=b;return r}
const set=(q,v)=>document.querySelectorAll(q).forEach(e=>e.textContent=v);
function extra(){
  for(const v of['all','now'])$('v_'+v).textContent=v=='now'&&!S.N?'0만원':sg(netBy(v))+'만원';
  $('who').textContent=HIDE?'이름, 금액, 비율을 숨기고 있습니다.':`${D.home.name} ${FL}층, 취득가 ${ok(S.buy*1e4)}, 대출 ${ok(D.loan.amount/1e4)}`;
  hideBtn();
  $('auto').hidden=!U.pm;$('pnote').textContent=U.pm?`직접 넣은 집값입니다. 실거래로 추정한 값은 ${ok(P0*1e4)}입니다.`:'집값은 실거래로 추정한 값이고, 거래가 새로 들어오면 따라 바뀝니다.';
  set('[data-own]',n(S.buy*1e4-BOR));set('[data-cnt]',H.length);set('[data-left]',LEFT);set('[data-t0]',(m=>Math.floor(m/12)+'년 '+(m%12+1)+'월')(H[0].t-1));set('[data-span]',kym(H[0].ym)+'~'+kym(H.at(-1).ym));
  week()}
function fresh(){const a=DEALS.asOf;if(!a)return'실거래 자료를 읽지 못했습니다.';const d=Math.floor((new Date(today())-new Date(a))/864e5);return`실거래 마지막 갱신 성공: ${kd(a)}`+(d>10?`. ${d}일째 새 자료를 받지 못해 예전 자료로 계산합니다.`:'')}
function week(){
  const h=DEALS.history||[],z=h.at(-1);$('fresh').textContent=fresh();
  const p=z&&[...h].reverse().find(q=>(new Date(z.asOf)-new Date(q.asOf))/864e5>=6);
  if(!p){const t=DEALS.asOf?tt(DEALS.asOf):0,a=t&&est(t-1),b=t&&est(t);if(!a||!b){$('wh').textContent='지난주와 비교';$('week').innerHTML='<p class="sub">비교할 지난 기록이 아직 없습니다.</p>';return}
    const dp=b-a,di=-H.filter(q=>q.t+ +q.d.slice(8)/31>t-1).reduce((s,q)=>s+q.it,0),v=dp+di;$('wh').textContent=`한 달 전보다 손익이 ${man_(Math.abs(v))} ${v<0?'나빠졌습니다':'좋아졌습니다'}`;$('week').innerHTML=row('집값 몫',sg(dp)+'만원',`실거래 추정 ${ok(a)}에서 ${ok(b)}`)+row('이자 몫',sg(di)+'만원','최근 한 달에 낸 이자')+'<p class="sub" style="margin:8px 0 0">한 달 전 날짜까지의 거래로 같은 계산을 다시 해서 비교했습니다. 자동 갱신이 한 주 더 쌓이면 지난주와 비교로 바뀝니다.</p>';return}
  const r=q=>Math.round(mine(q.base,q.low)/100)*100,a=r(p),b=r(z),dp=b-a,di=-H.filter(q=>q.d>p.asOf&&q.d<=z.asOf).reduce((s,q)=>s+q.it,0),t=dp+di,days=Math.round((new Date(z.asOf)-new Date(p.asOf))/864e5);
  $('wh').textContent=`${days<=8?'지난주':kd(p.asOf)}보다 손익이 ${Math.round(t)?n(Math.abs(t))+'만원 '+(t>0?'좋아졌습니다':'나빠졌습니다'):'그대로입니다'}`;
  $('week').innerHTML=row('집값 몫',sg(dp)+'만원',`실거래 추정 ${ok(a)}에서 ${ok(b)}`)+row('이자 몫',sg(di)+'만원',di?'이 기간에 낸 이자':'이 기간에 낸 이자가 없습니다')+`<p class="sub" style="margin:8px 0 0">${kd(p.asOf)}과 ${kd(z.asOf)}의 지금 손익(처음부터 전부)을 비교했습니다.</p>`}
function dealText(){$('dh').textContent=`실거래 ${DL.length}건`;const q=D&&DL.length&&est(tt(DEALS.asOf));$('ds').textContent='점 하나가 거래 한 건입니다.'+(q?` 6층 이상의 최근 3개월 평균은 ${ok(highOf(tt(DEALS.asOf)))}입니다.`+(FL>5?` 이 값을 내 집값으로 봤습니다.`:` 최근 1년 동안 이 단지의 5층 이하는 6층 이상 평균의 ${(lowOf(tt(DEALS.asOf))*100).toFixed(1)}%에 팔렸습니다(다른 면적 포함). 둘을 곱해 ${ok(P0*1e4)}으로 추정했습니다.`):'');set('[data-asof]',DEALS.asOf?kd(DEALS.asOf):'');if(!D)$('fresh').textContent=fresh()}

// ---- 탭 화면 ----
let TAB='home';
const ym=t=>{t=Math.floor(t+1e-6);return Math.floor(t/12)+'년 '+(t%12+1)+'월'},yy=t=>Math.floor((t+1e-6)/12),man_=v=>n(v)+'만원',big=v=>Math.abs(v)>=1e4?ok(v)+'원':man_(v),span_=m=>(m>=12?Math.floor(m/12)+'년':'')+(m%12?(m>=12?' ':'')+m%12+'개월':'');
const cycle=()=>H.every((q,i)=>!i||q.rate==H[i-1].rate||i%3==0); // 금리가 세 번 낼 때마다 바뀌었는지
const pmt=(b,r,k)=>b<=0||k<1?0:r?b*r/(1-(1+r)**-k):b/k;
// 앞으로 갚을 표. term=1이면 월 납입을 그대로 두고 기간을 줄이고, 0이면 기간을 그대로 두고 월 납입을 줄인다.
function sched(rate,lo=0,lx=0,term=1){const r=rate/1200,p0=pmt(B0,r,LEFT);let b=B0,it=0;const rows=[],e0=Math.min(b,lo);b-=e0;
  for(let m=1;m<=LEFT&&b>1e-6;m++){const i=b*r,p=term?p0:pmt(b,r,LEFT-m+1);let q=Math.min(b,p-i);if(m==LEFT)q=b;b-=q;let e=0;if(m%12==0&&lx){e=Math.min(b,lx);b-=e}it+=i;rows.push({i,q,e,b:Math.max(0,b)})}
  return{rows,it,m:rows.length,p:rows[0]?rows[0].i+rows[0].q:0,e0,tot:it+B0}}
const BLANK='<i style="width:100%;background:var(--line)"></i>';
const seg=(id,L)=>{const t=L.reduce((a,d)=>a+d[1],0);$(id).innerHTML=HIDE?BLANK:L.map(d=>`<i style="width:${d[1]/t*100}%;background:var(--${d[2]})" data-t="${d[0]} ${big(d[1])}, ${(d[1]/t*100).toFixed(1)}%"></i>`).join('')};
// 집값을 원으로 나눈 그림. 바깥의 얇은 선이 내 순자산이고, 이자는 집값에 들어 있지 않아 아래에 따로 그린다.
function donut(id,L,eq,rate,own,it,pr,net){const t=L.reduce((a,d)=>a+d[1],0),R=92,Q=2*Math.PI*R,R2=116,Q2=2*Math.PI*R2,me=Math.max(0,Math.min(1,eq/t)),paid=pr+it;let o=0;
  const arc=(r,len,all,off,c,w,x='')=>`<circle cx="130" cy="130" r="${r}" fill="none" stroke="var(--${c})" stroke-width="${w}" stroke-dasharray="${len} ${all-len}" stroke-dashoffset="${-off}" transform="rotate(-90 130 130)" ${x}/>`;
  $(id).innerHTML=`<svg viewBox="0 0 260 260" role="img" aria-label="${HIDE?'숨긴 그래프':`순자산율 ${rate}, ${L.map(d=>d[0]+' '+d[3]).join(', ')}`}">`+(HIDE?arc(R,Q,Q,0,'line',28):L.map(d=>{const l=d[1]/t*Q,g=L.length>1?Math.min(3,l*.4):0,s=arc(R,l-g,Q,o+g/2,d[2],28,`data-t="${d[0]} ${big(d[1])}, 집값의 ${d[3]}"`);o+=l;return s}).join(''))
    +(me>.02&&!HIDE?arc(R2,me*Q2-3,Q2,1.5,'ink',3,'stroke-linecap="round" opacity=".75"'):'')
    +`<text x="130" y="104" text-anchor="middle" class="d1">내 순자산율</text><text x="130" y="143" text-anchor="middle" class="d2">${rate}</text><text x="130" y="169" text-anchor="middle" class="d1">${big(eq).replace('-','−')}</text></svg>`
    +`<div class="dl lgd">${L.map(d=>`<span>${dot(d[2])}${d[0]}<b>${d[3]}</b></span>`).join('')}</div>`
    +`<div class="ds"><div><span>순수 내 돈</span><b>${man_(own+pr)}</b></div><div><span>낸 이자</span><b>${man_(it)}</b></div><div><span>이자 뺀 ${net<0?'손실':'수익'}</span><b style="color:var(--${net<0?'neg':'a'})">${sg(net)}만원</b></div></div>`
    +(paid>0?`<div class="di"><p><span>은행에 낸 돈</span><b>${man_(paid)}</b></p><div class="stk">${HIDE?BLANK:`<i style="width:${pr/paid*100}%;background:var(--c)" data-t="상환한 원금 ${man_(pr)}"></i><i style="width:${it/paid*100}%;background:var(--neg)" data-t="이자 ${man_(it)}"></i>`}</div><p class="lgd"><span>${dot('c')}원금 ${(100-Math.round(it/paid*100))}%</span><span>${dot('neg')}이자 ${Math.round(it/paid*100)}%</span></p></div>`:'')}
const dot=c=>`<i style="background:var(--${c})"></i>`;
// 집값(v)을 처음 넣은 돈, 상환한 원금(pr), 집값 변화, 남은 대출(b)로 나눈다. 앞의 셋을 더하면 내 몫이고, 낸 이자(it)는 내 몫에 남지 않아 따로 뺀다.
function share(id,o,s,w=['지금까지','집값이']){const by=S.buy*1e4,own=by-BOR,g=o.v-by,eq=o.v-o.b,net=g-o.it,part=own>=0&&g>=0,t=c=>part?dot(c):'',
  // 집값을 100%로 본 비율. 보이는 숫자끼리 더해도 맞도록 소수 첫째 자리에서 맞춘 값으로 더하고 뺀다.
  f=x=>Math.round(x/o.v*1000)/10,p1=f(own),p2=f(o.pr),pd=f(o.b),q=(x,v)=>x+`<span class="pct">집값의 ${v<0&&v>-.05?'0.0':v.toFixed(1).replace('-','−')}%</span>`;
  const pt=v=>(v<0&&v>-.05?0:v).toFixed(1).replace('-','−')+'%';
  donut(id,(part?[['처음 넣은 내 돈',own,'a',pt(p1)],['상환한 원금',o.pr,'c',pt(p2)],['집값이 오른 돈',g,'d',pt(100-pd-p1-p2)]]:[['내 몫',Math.max(eq,0),'a',pt(100-pd)]]).concat([['남은 대출',o.b,'b',pt(pd)]]).filter(d=>d[1]>0),eq,pt(100-pd),own,o.it,o.pr,net);
  return row(t('a')+'처음 넣은 내 돈',q(man_(own),p1))+row(t('c')+'상환한 원금',q(man_(o.pr),p2),`${w[0]} 은행에 낸 돈 ${man_(o.pr+o.it)}에서 이자 ${man_(o.it)}을 뺀 돈`)+row('<b>순수 내 돈</b>',q(man_(own+o.pr),p1+p2),'처음 넣은 돈 + 상환한 원금')
    +row(t('d')+w[1]+(g<0?' 내린 돈':' 오른 돈'),q(sg(g)+'만원',100-pd-p1-p2))+row(`<b>${part?'':dot('a')}내 몫</b>`,q(man_(eq),100-pd),`순수 내 돈 ${g<0?'−':'+'} ${w[1]} ${g<0?'내린':'오른'} 돈`)+row(dot('b')+'남은 대출',q(man_(o.b),pd),s)
    +row(`<b>이자까지 뺀 ${net<0?'손실':'수익'}</b>`,`<span style="color:var(--${net<0?'neg':'a'})">${sg(net)}만원</span>`,`${w[1]} ${g<0?'내린':'오른'} 돈 ${sg(g)}만원에서 이자 ${man_(o.it)}을 뺀 돈`)}
function simShare(z){const v=z.p*(1-S.sell/100),e=v-z.b,d=e-(S.p*1e4-B0),w=S.N?S.N+'년 뒤':'지금';
  $('fsh').textContent=e>=0?`${w} 내 몫은 ${ok(e)}입니다`:`${w} 대출이 집값보다 ${man_(-e)} 많습니다`;
  $('fss').textContent=`${w} 집값 ${ok(z.p)}에서 ${S.sell?`파는 비용 ${S.sell}%와 `:''}남은 대출 ${ok(z.b)}을 뺀 돈입니다.${S.N?` 지금 내 몫 ${ok(S.p*1e4-B0)}보다 ${man_(Math.abs(d))} ${d<0?'적습니다':'많습니다'}.`:''}`;
  $('fl2').innerHTML=share('fb',{v,b:z.b,pr:R0+z.cp,it:I0+z.ci},S.N?`지금 ${man_(B0)}에서 ${man_(z.cp)}을 더 갚은 뒤`:'',[S.N?'그때까지':'지금까지',S.sell?'파는 비용을 빼고 집값이':'집값이'])+'<p class="sub" style="margin:8px 0 0">집을 산 때부터 모두 더한 값입니다.</p>';
  $('fy').querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed',+b.dataset.n==S.N))}
function home_(){const p=S.p*1e4,by=S.buy*1e4,g=p-by-I0,eq=p-B0;
  $('top').textContent=`지금까지 ${man_(Math.abs(g))} ${g<0?'손해':'이득'}`;$('tops').textContent=`집값이 ${man_(Math.abs(p-by))} ${p<by?'내리는':'오르는'} 동안 이자를 ${man_(I0)} 냈습니다.`;
  $('k_p').textContent=ok(p);$('k_b').textContent=ok(B0);$('k_e').textContent=ok(eq);
  // 월별 손익
  const A=[];let ci=0;H.forEach(q=>{ci+=q.it;const t=q.t+.97,e=t<NOW?est(t):null;if(e)A.push([t,e-by-ci,e,ci])});A.push([NOW,g,p,I0]);
  let c=null;for(let i=1;i<A.length;i++)if((A[i][1]>=0)!=(A[i-1][1]>=0))c=A[i][0];
  $('mh').textContent=c?`${ym(c)}부터 ${g<0?'손해':'이득'}입니다`:`계속 ${g<0?'손해':'이득'}입니다`;
  const s=$('pl'),w=s.clientWidth,h=270,l=62,r=10;if(w){const v=A.map(d=>d[1]),lo=Math.min(0,...v)*1.15-300,hi=Math.max(0,...v)*1.12+500,x0=A[0][0],x=t=>l+(t-x0)/(NOW-x0)*(w-l-r),y=q=>h-28-(q-lo)/(hi-lo)*(h-44),z=y(0),pt=A.map((d,i)=>(i?'L':'M')+x(d[0]).toFixed(1)+' '+y(d[1]).toFixed(1)).join(''),ar=pt+`L${x(NOW)} ${z}L${x(x0)} ${z}Z`;
    let yr='';for(let q=Math.ceil(x0/12);q*12<=NOW;q++)yr+=T(x(q*12),h-8,q,'middle');
    s.innerHTML=`<clipPath id="cu"><rect x="0" y="0" width="${w}" height="${z}"/></clipPath><clipPath id="cd"><rect x="0" y="${z}" width="${w}" height="${h}"/></clipPath>`+ticks(lo,hi).map(q=>`<line x1="${l}" x2="${w-r}" y1="${y(q)}" y2="${y(q)}" stroke="var(--${q?'line':'sub'})"/>`+T(l-7,y(q)+4,q?sg(q):'0','end')).join('')+yr
    +`<path d="${ar}" fill="var(--a)" opacity=".2" clip-path="url(#cu)"/><path d="${ar}" fill="var(--neg)" opacity=".25" clip-path="url(#cd)"/><path d="${pt}" fill="none" stroke="var(--a)" stroke-width="3" clip-path="url(#cu)"/><path d="${pt}" fill="none" stroke="var(--neg)" stroke-width="3" clip-path="url(#cd)"/><circle cx="${x(NOW)}" cy="${y(g)}" r="5" fill="var(--${g<0?'neg':'a'})"/>`+`<g ${halo}>`+T(w-r,y(Math.max(...A.slice(-9).map(d=>d[1])))-12,'지금 '+sg(g),'end',B)+'</g>'
    +A.map(d=>`<rect x="${x(d[0])-5}" y="0" width="10" height="${h-28}" fill="transparent" data-t="${ym(d[0])}: 집값 ${ok(d[2])}, 낸 이자 ${n(d[3])}만원, 손익 ${sg(d[1])}만원"/>`).join('')}
  // 해마다 손익
  const Y=[],yn=yy(NOW);let pv=by;for(let q=yy(H[0].t);q<=yn;q++){const T1=q==yn?NOW:q*12+11.97,e=q==yn?p:est(T1),it=H.filter(d=>yy(d.t)==q).reduce((a,d)=>a+d.it,0);if(!e){Y.push([q,null,it]);continue}const few=q!=yn&&DL.filter(d=>d.f>5&&d.t<=T1&&d.t>T1-12).length<3;Y.push([q,e-pv,it,few]);pv=e}
  const V=Y.map(d=>(d[1]||0)-d[2]),mn=Math.min(0,...V),mxx=Math.max(0,...V),R=mxx-mn||1,z0=-mn/R*100;
  const last=V.at(-1);$('yh').textContent=`올해는 ${man_(Math.abs(last))} ${last<0?'손해':'이득'}입니다`;
  $('yl').innerHTML=Y.map((d,i)=>`<div class="yb"><b>${d[0]}</b><span class="t" style="--z:${z0}%"><i style="left:${V[i]<0?z0+V[i]/R*100:z0}%;width:${Math.max(.6,Math.abs(V[i])/R*100)}%;background:var(--${V[i]<0?'neg':'a'})"></i></span><b>${sg(V[i])}만원</b><span class="sub">집값 ${d[1]===null?'거래 없음':sg(d[1])+'만원'}, 이자 −${n(d[2])}만원${d[3]?'. 거래가 적어 대략입니다':''}</span></div>`).reverse().join('');
  // 내 몫
  const own=by-BOR;$('eh').textContent=eq>=0?`집값 ${ok(p)} 중 ${ok(eq)}이 내 몫입니다`:`대출이 집값보다 ${man_(-eq)} 많습니다`;
  $('el').innerHTML=share('eb',{v:p,b:B0,pr:R0,it:I0},`처음에는 집값의 ${(BOR/by*100).toFixed(1)}%였습니다.`)+(eq>0?row('집값이 1% 움직이면',`내 몫 ${(p/eq).toFixed(1)}%`,`집값 1%는 ${man_(p/100)}입니다. 대출이 있어 내 돈은 더 크게 움직입니다.`)+row('이자까지 지키는 집값',ok(by+I0),`지금보다 ${Math.abs((1-(by+I0)/p)*100).toFixed(1)}% ${by+I0<p?'떨어져도 본전입니다.':'올라야 본전입니다.'}`):'')}
function loan_(){const z=sched(RN),end=H.at(-1).t+LEFT,paid=I0+R0,o=sched(S.lr,S.lo,S.lx,1),o2=sched(S.lr,S.lo,S.lx,0),b=sched(S.lr),ex=S.lo||S.lx,nx=pmt(B0,RN/1200,LEFT),ni=B0*RN/1200;
  $('lh').textContent=`${ok(BOR)} 빌려 ${man_(R0)} 갚았습니다`;$('ls').textContent=`${D.loan.months}번 중 ${H.length}번 냈고 ${LEFT}번 남았습니다. 마지막 납입은 ${ym(end)}입니다.`;
  seg('lb',[['갚은 원금',R0,'a'],['남은 대출',B0,'b']]);
  $('ll').innerHTML=row(dot('b')+'남은 대출',man_(B0),`원금의 ${(R0/BOR*100).toFixed(1)}%를 갚았습니다.`)+row(dot('a')+'갚은 원금',man_(R0))+row('지금까지 낸 이자',man_(I0),`한 달 평균 ${man_(I0/H.length)}`)+row('지금까지 은행에 낸 돈',man_(paid),`이 가운데 ${(I0/paid*100).toFixed(0)}%가 이자입니다.`)+row('지금 금리와 한 달 납입',`${RN}%, ${(H.at(-1).it+H.at(-1).pr).toFixed(1)}만원`,`다음 납입은 이자 ${ni.toFixed(1)}만원, 원금 ${(nx-ni).toFixed(1)}만원`)
    +(cycle()?(k=>row('다음 금리 변경',ym(H.at(-1).t+k),k==1?'다음 납입부터 새 금리로 계산됩니다.':`${k}번 뒤 납입부터 새 금리로 계산됩니다.`))((3-H.length%3)%3+1):'');
  const same_=S.lr==RN;
  $('ph0').textContent=`앞으로 ${ok(o.tot)}을 더 냅니다`;$('ps0').textContent=`금리 ${S.lr}%가 끝까지 그대로${ex?'이고 아래만큼 더 갚을':'일'} 때입니다. ${ym(H.at(-1).t+o.m)}까지 ${o.m}번 냅니다.`;
  seg('pb',[['앞으로 갚을 원금',B0,'a'],['앞으로 낼 이자',o.it,'b']]);
  $('pr0').className='lgd';$('pr0').innerHTML=row(dot('a')+'그중 원금',man_(B0))+row(dot('b')+'그중 이자',man_(o.it),`한 달 평균 ${man_(o.it/o.m)}`)+row('처음부터 끝까지 모두 더하면',ok(paid+o.tot),`${ok(BOR)}을 빌려 이자만 ${ok(I0+o.it)}을 내는 셈입니다. 빌린 돈의 ${((paid+o.tot)/BOR).toFixed(2)}배입니다.`)+row('다 갚는 때',ym(H.at(-1).t+o.m),`앞으로 ${span_(o.m)}`);
  // 조건 효과
  const sv=b.it-o.it,sm=LEFT-o.m,s2=b.it-o2.it;
  $('xh').textContent=ex?`이자 ${man_(sv)} 줄고 ${span_(sm)||'한 달 안쪽'} 일찍 끝납니다`:same_?'조건을 바꾸면 여기에 차이가 나옵니다':`한 달에 ${man_(Math.abs(b.p-z.p))} ${b.p>z.p?'더':'덜'} 냅니다`;
  $('xr').innerHTML=(ex?row('월 납입은 그대로, 기간을 줄이면',`이자 −${n(sv)}만원`,`${ym(H.at(-1).t+o.m)}에 끝납니다. 더 갚는 돈은 모두 ${man_(S.lo+o.rows.reduce((a,d)=>a+d.e,0))}입니다.`)+row('기간은 그대로, 월 납입을 줄이면',`이자 −${n(s2)}만원`,S.lo?`다음 납입이 ${o2.p.toFixed(1)}만원으로 ${(b.p-o2.p).toFixed(1)}만원 줄어듭니다.`:`1년 뒤부터 조금씩 줄어 5년 뒤에는 ${(o2.rows[60]?o2.rows[60].i+o2.rows[60].q:0).toFixed(1)}만원이 됩니다.`):'')
    +row('한 달 납입',b.p.toFixed(1)+'만원',same_?`지금 금리 ${RN}% 기준`:`지금 금리 ${RN}%일 때보다 ${Math.abs(b.p-z.p).toFixed(1)}만원 ${b.p>z.p?'많습니다':'적습니다'}.`)+row('앞으로 낼 이자',man_(o.it),same_&&!ex?'':`지금 조건 그대로일 때보다 ${man_(Math.abs(o.it-z.it))} ${o.it>z.it?'많습니다':'적습니다'}.`);
  $('bn').textContent=(ex?'파란 선이 더 갚았을 때, 회색 점선이 그대로 갚을 때입니다. ':'남은 대출이 줄어드는 모습입니다. ')+'중도상환수수료는 넣지 않았으니 갚기 전에 은행에 확인하세요.';
  {const s=$('lbal'),w=s.clientWidth,h=300,l=50,r=10;if(w){let q=BOR;const P=[[H[0].t-1,BOR]];H.forEach(d=>{q-=d.pr+D.extras.filter(e=>e.d.slice(0,7)==d.ym).reduce((a,e)=>a+e.pr/1e4,0);P.push([d.t,q])});P.at(-1)[1]=B0;const t0=P.at(-1)[0],F=[[t0,B0-S.lo],...o.rows.map((d,i)=>[t0+i+1,d.b])],G=[[t0,B0],...b.rows.map((d,i)=>[t0+i+1,d.b])],x0=P[0][0],x=t=>l+(t-x0)/(end-x0)*(w-l-r),y=v=>h-28-v/(BOR*1.06)*(h-44),pt=a=>a.map((d,i)=>(i?'L':'M')+x(d[0]).toFixed(1)+' '+y(d[1]).toFixed(1)).join('');
    let yr='';for(let q=Math.ceil(x0/60)*5;q*12<=end;q+=5)yr+=T(x(q*12),h-8,q,'middle');
    s.innerHTML=[0,1,2,3,4,5,6,8,10].filter(v=>v*1e4<=BOR*1.06).map(v=>`<line x1="${l}" x2="${w-r}" y1="${y(v*1e4)}" y2="${y(v*1e4)}" stroke="var(--line)"/>`+T(l-7,y(v*1e4)+4,v?v+'억':'0','end')).join('')+yr+(ex?`<path d="${pt(G)}" fill="none" stroke="var(--sub)" stroke-width="2" stroke-dasharray="5 5"/>`:'')+`<path d="${pt(P)}" fill="none" stroke="var(--a)" stroke-width="3"/><path d="${pt(F)}" fill="none" stroke="var(--a)" stroke-width="3" stroke-dasharray="8 4"/><line x1="${x(t0)}" x2="${x(t0)}" y1="14" y2="${h-28}" stroke="var(--sub)" stroke-dasharray="3 4"/><g ${halo}>`+T(x(t0)+6,y(B0)-10,'지금 '+ok(B0),'start',B)+'</g>'
      +F.filter((d,i)=>i%6==0||i==F.length-1).map(d=>`<rect x="${x(d[0])-6}" y="0" width="12" height="${h-28}" fill="transparent" data-t="${ym(d[0])}: 남은 대출 ${big(d[1])}"/>`).join('')}}
  // 해마다 원금과 이자
  {const Y={},add=(t,k,v,f)=>{const q=yy(t);(Y[q]??={p:0,i:0,fp:0,fi:0})[(f?'f':'')+k]+=v};H.forEach(d=>{add(d.t,'p',d.pr);add(d.t,'i',d.it)});D.extras.forEach(e=>add(mi(e.d),'p',e.pr/1e4));o.rows.forEach((d,i)=>{const t=H.at(-1).t+i+1;add(t,'p',d.q+d.e+(i?0:o.e0),1);add(t,'i',d.i,1)});
    const ix=o.rows.findIndex(d=>d.q>d.i);$('cyh').textContent=ix<0?'해마다 갚는 원금과 이자':ix==0?'이미 이자보다 원금을 더 많이 갚고 있습니다':`${ym(H.at(-1).t+ix+1)}부터 이자보다 원금을 더 많이 갚습니다`;
    const s=$('lyr'),w=s.clientWidth,h=300,l=50,K=Object.keys(Y).map(Number),mx=Math.max(...K.map(k=>Y[k].p+Y[k].i+Y[k].fp+Y[k].fi));if(w){const bw=(w-l)/K.length,y=v=>v/mx*(h-46),st=[500,1000,2000,5000].find(v=>mx/v<=5)||1e4;let g='';for(let v=0;v<=mx;v+=st)g+=`<line x1="${l}" x2="${w}" y1="${h-26-y(v)}" y2="${h-26-y(v)}" stroke="var(--line)"/>`+T(l-7,h-22-y(v),n(v),'end');
      s.innerHTML=g+K.map((k,j)=>{const d=Y[k],X=l+j*bw+bw*.12,W=bw*.76;let u=h-26;const R=(v,c,f)=>{if(v<=0)return'';const H_=y(v);u-=H_;return`<rect x="${X}" y="${u}" width="${W}" height="${H_}" fill="var(--${c})" opacity="${f?.5:1}"/>`};return R(d.p,'a')+R(d.fp,'a',1)+R(d.i,'b')+R(d.fi,'b',1)+(k%(w<560?5:2)==0?T(X+W/2,h-7,k,'middle'):'')+`<rect x="${l+j*bw}" y="0" width="${bw}" height="${h-26}" fill="transparent" data-t="${k}년: 원금 ${n(d.p+d.fp)}만원, 이자 ${n(d.i+d.fi)}만원${d.fi?(d.i?' (앞으로 낼 돈 포함)':' (예상)'):''}"/>`}).join('')}}
  // 금리표
  const L=[...new Set([-1,-.5,0,.5,1].map(d=>+(RN+d).toFixed(2)).concat(MX))].filter(v=>v>0).sort((a,c)=>a-c),h5=sched(RN+.5);
  $('rth').textContent=`금리가 0.5%p 오르면 한 달에 ${(h5.p-z.p).toFixed(1)}만원 더 냅니다`;$('rts').textContent=`그 금리가 끝까지 이어질 때입니다. ${MX}%는 지금까지 내가 낸 가장 높은 금리입니다.`;
  $('rt').innerHTML=L.map(v=>{const q=sched(v),d=q.p-z.p;return`<tr class="${v==RN?'on':''}"><td>${v}%${v==RN?' (지금)':''}</td><td>${q.p.toFixed(1)}만원</td><td>${v==RN?'0':HIDE?DOT:(d>0?'+':'−')+Math.abs(d).toFixed(1)}</td><td>${ok(q.it)}</td></tr>`}).join('')}
function price_(){const t=DEALS.asOf?tt(DEALS.asOf):0;if(!t||!DL.length)return;const by=S.buy*1e4+I0,lw=lowOf(t),hi=highOf(t),me=S.p*1e4,cv=d=>FL>5?(d.f>5?d.v:null):d.f>5?lw&&d.v*lw:d.v;
  // 범위: 최근 1년 5층 이하가 6층 이상보다 가장 싸게, 가장 비싸게 팔린 비율을 지금 평균에 곱한다
  const lr=LR.filter(d=>d.t>t-12).map(d=>d.r),rc=DL.filter(d=>d.t>t-3&&d.f>5).map(d=>d.v),a=FL>5?Math.min(...rc):hi*Math.min(...lr),b=FL>5?Math.max(...rc):hi*Math.max(...lr),okr=(FL>5?rc:lr).length>=3;
  $('gh').textContent=okr?`내 집은 ${ok(a)}에서 ${ok(b)} 사이로 봅니다`:'집값 범위를 볼 거래가 부족합니다';
  $('gs').textContent=!okr?'':FL>5?'최근 3개월 6층 이상 거래의 가장 싼 값과 비싼 값입니다.':`최근 1년 5층 이하 거래 ${lr.length}건은 6층 이상 평균의 ${(Math.min(...lr)*100).toFixed(0)}~${(Math.max(...lr)*100).toFixed(0)}%에 팔렸습니다. 지금 6층 이상 평균 ${ok(hi)}에 곱했습니다.`;
  $('gr').innerHTML=okr?[['낮게 보면',a],['추정값',me],['높게 보면',b]].map(d=>row(d[0]+' '+ok(d[1]),sg(d[1]-by)+'만원')).join('')+'<p class="sub" style="margin:8px 0 0">오른쪽은 그 값일 때 지금 손익입니다.</p>':'';
  {const s=$('rng'),w=s.clientWidth,l=6,r=6;if(w&&okr){const lo=Math.min(by,a,me)-1500,h_=Math.max(b,me,by)+1500,x=v=>l+(v-lo)/(h_-lo)*(w-l-r),ty=v=>x(v)<70?'start':x(v)>w-70?'end':'middle';s.innerHTML=`<line x1="${l}" x2="${w-r}" y1="60" y2="60" stroke="var(--line)" stroke-width="6" stroke-linecap="round"/><line x1="${x(a)}" x2="${x(b)}" y1="60" y2="60" stroke="var(--a)" stroke-width="14" stroke-linecap="round" opacity=".45"/><circle cx="${x(me)}" cy="60" r="9" fill="var(--hot)" stroke="var(--bg)" stroke-width="3"/>`+T(x(me),36,'추정 '+ok(me),ty(me),HT)+`<line x1="${x(by)}" x2="${x(by)}" y1="46" y2="74" stroke="var(--b)" stroke-width="4"/>`+T(x(by),36,'본전 '+ok(by),ty(by),B)+T(x(a),96,ok(a),'middle')+T(x(b),96,ok(b),ty(b))}}
  // 층별: 같은 면적, 앞뒤 3개월 10층 이상 평균과 견준다
  const G=[['1~3층',1,3],['4~5층',4,5],['6~9층',6,9],['10~19층',10,19],['20층 이상',20,99]].map(g=>{const q=[];for(const d of AL)if(d.f>=g[1]&&d.f<=g[2]&&d.t>t-36){const h=AL.filter(e=>e.k==d.k&&e.f>=10&&e!=d&&Math.abs(e.t-d.t)<=3);if(h.length>=3)q.push(d.v/avg(h.map(e=>e.v)))}return[g[0],q.length?avg(q)*100:null,q.length,FL>=g[1]&&FL<=g[2]]}).filter(g=>g[2]);
  const mg=G.find(g=>g[3]);$('fh').textContent=mg&&mg[1]<99.5?`내 층은 고층보다 ${(100-mg[1]).toFixed(0)}% 싸게 팔립니다`:'층에 따라 이만큼 다릅니다';
  $('fl').innerHTML=G.map(g=>`<div class="yb" style="grid-template-columns:76px minmax(0,1fr) auto"><span${g[3]?' style="color:var(--hot);font-weight:700"':''}>${g[0]}</span><span class="t" style="--z:0%"><i style="left:0;width:${Math.min(100,g[1]/1.05)}%;background:var(--${g[3]?'hot':'a'})"></i></span><b>${g[1].toFixed(1)}%</b><span class="sub">${g[3]?'내 층, ':''}최근 3년 ${g[2]}건${g[2]<5?'이라 참고만 하세요':''}</span></div>`).join('');
  // 거래량
  const N1=Math.floor(t),V=Array.from({length:24},(_,i)=>{const m=N1-23+i;return[m,AL.filter(d=>Math.floor(d.t)==m).length]}),c3=(i,j)=>V.slice(i,j).reduce((a,d)=>a+d[1],0),r6=c3(16,22),o6=c3(10,16);
  $('vh').textContent=`최근 여섯 달 ${r6}건, 그 전 여섯 달 ${o6}건`;
  {const s=$('vol'),w=s.clientWidth,h=210,l=30;if(w){const mx=Math.max(4,...V.map(d=>d[1])),bw=(w-l)/24;s.innerHTML=[0,Math.ceil(mx/2),mx].map(v=>`<line x1="${l}" x2="${w}" y1="${h-26-v/mx*(h-44)}" y2="${h-26-v/mx*(h-44)}" stroke="var(--line)"/>`+T(l-7,h-22-v/mx*(h-44),v,'end')).join('')+V.map((d,i)=>{const H_=d[1]/mx*(h-44);return`<rect x="${l+i*bw+bw*.14}" y="${h-26-H_}" width="${bw*.72}" height="${H_}" rx="2" fill="var(--a)" opacity="${i>21?.45:1}"/>`+(d[0]%6==0?T(l+i*bw+bw/2,h-7,String(Math.floor(d[0]/12)).slice(2)+'.'+(d[0]%12+1),'middle'):'')+`<rect x="${l+i*bw}" y="0" width="${bw}" height="${h-26}" fill="transparent" data-t="${ym(d[0])}: ${d[1]}건${i>21?' (신고가 더 들어올 수 있음)':''}"/>`}).join('')}}
  // 면적별
  const hv=(k,u,W)=>{const q=AL.filter(d=>d.k==k&&d.f>5&&d.t<=u&&d.t>u-W);return[q.length?avg(q.map(d=>d.v)):null,q.length]};
  $('sz').innerHTML=[...new Set(AL.map(d=>d.k))].map(k=>[k||74,k]).sort((x,y)=>x[0]-y[0]).map(([nm,k])=>{let W=3;while(W<6&&(hv(k,t,W)[1]<2||hv(k,t-12,W)[1]<2))W+=3;const p=hv(k,t,W),q=hv(k,t-12,W);return`<tr class="${k?'':'on'}"><td>${nm}㎡${k?'':' (내 집)'}</td><td>${p[0]?ok(p[0]):'없음'}</td><td>${q[0]?ok(q[0]):'없음'}</td><td>${p[0]&&q[0]?pc((p[0]/q[0]-1)*100):'-'}</td></tr>`}).join('');
  $('rc').innerHTML=[...DL].reverse().filter(d=>cv(d)).slice(0,7).map(d=>row(`${d.d[0]}년 ${d.d[1]}월 ${d.d[2]}일, ${d.f}층`,ok(cv(d)),`${n(d.v)}만원에 거래${d.f>5&&FL<=5?`, 내 층으로 바꾸면 ×${(lw*100).toFixed(1)}%`:', 저층이라 그대로'}`)).join('')}
function goal_(){const f=N=>{const z=sim(S,N);return[be(S,z)+S.gl/(1-S.sell/100),z.p]},g=N=>{const v=f(N)[0];return((v/(S.p*1e4))**(1/N)-1)*100},N=Math.max(1,S.N);
  $('goh').textContent=`${man_(S.gl)} 벌려면 ${N}년 뒤 ${ok(f(N)[0])}에 팔아야 합니다`;
  $('go').innerHTML=[...new Set([1,3,5,7,10,N])].sort((a,b)=>a-b).map(k=>{const v=f(k),r=g(k);return row(`${k}년 뒤에 판다면`,ok(v[0]),r<=0?`지금보다 낮아도 됩니다(해마다 ${pc(r)}).`:`해마다 ${pc(r)} 올라야 합니다. ${v[1]>=v[0]?'지금 넣은 조건이면 넘습니다.':'지금 넣은 조건으로는 '+man_(v[0]-v[1])+' 모자랍니다.'}`)}).join('')}
function tabs(){home_();({loan:loan_,price:price_,sim:goal_})[TAB]?.()}
function go(k){TAB=k;for(const v of['home','loan','price','sim','rec'])$('t-'+v).hidden=v!=k;$('toph').hidden=k=='sim'&&!!D;$('nav').querySelectorAll('button').forEach(b=>b.setAttribute('aria-selected',b.dataset.tab==k));$('sc').scrollTo(0,0);if(D)run()}
$('nav').onclick=e=>{const b=e.target.closest('[data-tab]');if(b)go(b.dataset.tab)};$('duego').onclick=()=>{if(HIDE)return note(GUIDE);fixr=0;go('rec');rbox();$('rt_v').focus()};
$('nav').querySelectorAll('button').forEach(b=>b.setAttribute('aria-selected',b.dataset.tab=='home'));

// ---- 납입 관리 ----
let full=0,ed=null,hand=0;
const items=()=>[...D.pays.map((p,i)=>({k:'pays',i,...p})),...D.extras.map((p,i)=>({k:'extras',i,...p}))].sort((a,b)=>a.d<b.d?1:a.d>b.d?-1:a.k<b.k?-1:1);
function list(){const L=items(),b={};let q=D.loan.amount;for(const r of[...L].reverse()){q-=r.pr;b[r.k+r.i]=q}
  $('plist').innerHTML=L.slice(0,full?1e4:6).map(r=>`<button class="pay" data-k="${r.k}" data-i="${r.i}"><span>${kd(r.d)}</span><b>${r.k=='pays'?n(r.pr+r.it):n(r.pr)}원</b><span class="sub">${r.k=='pays'?`금리 ${r.rate}%, 이자 ${n(r.it)}원, 원금 ${n(r.pr)}원${r.a?' (자동 계산)':''}`:'추가 상환'}, 남은 대출 ${n(b[r.k+r.i])}원</span></button>`).join('');
  $('more').hidden=L.length<=6;$('more').textContent=full?'최근 것만 보기':`전체 ${L.length}건 보기`;
  const last=D.pays.at(-1),d=nextDue(),end=D.pays.length>=D.loan.months,ch=isChg(),has=ch&&D.nr[d.slice(0,7)]!==undefined,wait=!end&&ch&&!has,late=d<=today();
  $('due').textContent=`${kym(last.d)} 납입까지 들어 있습니다. `+(end?'모든 납입이 끝났습니다.':wait?`${kym(d)} 납입부터는 새 금리가 필요합니다.`:late?'빠진 납입은 앱을 다시 열면 계산해서 넣습니다.':`다음 ${kd(d)} 납입은 그날이 되면 ${ch?D.nr[d.slice(0,7)]:last.rate}%로 계산해 넣습니다.`);
  $('duebox').hidden=!(wait&&(late||(new Date(d)-new Date(today()))/864e5<=14));$('duet').textContent=`${kym(d)} 납입부터 새 금리를 넣어 주세요`;rbox()}
// 금리 넣는 칸: 다음에 바뀔 금리, 또는 방금 넣은 금리 고치기
let fixr=0;
function lastChg(){const i=Math.floor((D.pays.length-1)/3)*3,L=D.pays.slice(i);return i&&L.every(p=>p.a)?L[0]:null}
function rbox(){const l=lastChg(),f=fixr&&l,y=f?l.d.slice(0,7):chgYm(),v=f?l.rate:D.nr[y];$('ratebox').hidden=D.pays.length>=D.loan.months;$('rt_h').textContent=`${kym(y)}부터 낼 금리`;$('rt_v').value=v??'';$('rt_e').textContent='';
  $('rt_s').textContent=f?'잘못 넣은 금리를 고치면 그달부터의 이자와 원금을 다시 계산합니다.':v!==undefined?`${v}%로 넣어 두었습니다. 그달이 되면 이 금리로 계산합니다.`:'은행이 알려준 금리만 넣으세요. 이자와 원금은 앱이 계산해 석 달 동안 넣습니다. 금리가 그대로여도 한 번 넣어 주세요.';
  $('rt_f').hidden=!l;$('rt_f').textContent=f?'다음 금리로 돌아가기':`${l?kym(l.d):''} 금리 고치기`}
function saveRate(){const v=$('rt_v').value.trim()===''?NaN:Number($('rt_v').value);if(!num(v,.1,20)){$('rt_e').textContent='금리를 3.5처럼 넣어 주세요.';return}
  const l=lastChg(),f=fixr&&l,y=f?l.d.slice(0,7):chgYm(),old=D;D=clean({...D,nr:{...D.nr,[y]:v},pays:f?D.pays.filter(p=>p.d.slice(0,7)<y):D.pays});const c=fill(),w=valid(D);if(w){D=old;$('rt_e').textContent=w;return}fixr=0;$('rt_v').blur();change(D,c?`${v}%로 ${c}달치를 계산해 넣었습니다.`:`${kym(y)}부터 ${v}%로 계산합니다.`)}
$('ratebox').onsubmit=e=>{e.preventDefault();saveRate()};$('rt_f').onclick=()=>{fixr=!fixr;rbox()};
const bal=()=>D.loan.amount-items().reduce((a,r)=>a+r.pr,0);
function guess(){const r=parseFloat($('f_rate').value),d=$('f_d').value;if(hand||!(r>=0)||D.pays.length>=D.loan.months)return;const q=calc(r,isD(d)?d:'9999');$('f_it').value=q.it;$('f_pr').value=q.pr}
function open_(k,i){if(HIDE)return note(GUIDE);ed={k,i};hand=i>=0;const p=k=='pays',o=i>=0?D[k][i]:null;$('dt').textContent=(p?'납입 ':'추가 상환 ')+(o?'고치기':'추가');$('err').textContent='';document.querySelectorAll('[data-p]').forEach(e=>e.hidden=!p);$('prl').textContent=p?'원금(원)':'추가로 갚은 돈(원)';$('del').hidden=!o;$('del').textContent='지우기';
  if(o){$('f_d').value=o.d;$('f_rate').value=o.rate??'';$('f_it').value=o.it??'';$('f_pr').value=o.pr;$('fnote').textContent=''}
  else if(p){$('f_d').value=nextDue();$('f_rate').value=D.nr[nextDue().slice(0,7)]??D.pays.at(-1).rate;guess();$('fnote').textContent='보통은 앱이 알아서 넣으니 쓸 일이 없습니다. 이자와 원금은 금리로 계산한 값입니다.'}
  else{$('f_d').value=today();$('f_pr').value='';$('fnote').textContent=`지금 남은 대출은 ${n(bal())}원입니다.`}
  $('dlg').showModal()}
function change(o,m){D=clean(o);store();setup();list();dealText();run();$('dlg').close();note(m)}
$('form').onsubmit=e=>{e.preventDefault();const p=ed.k=='pays',v=x=>$(x).value.trim()===''?NaN:Number($(x).value),r=p?{d:$('f_d').value,rate:v('f_rate'),pr:Math.round(v('f_pr')),it:Math.round(v('f_it'))}:{d:$('f_d').value,pr:Math.round(v('f_pr'))};
  if(!isD(r.d)||(p&&(!num(r.rate,0,30)||!num(r.it,0,1e10)))||!num(r.pr,p?0:1,1e11)){$('err').textContent='빈칸이나 잘못된 숫자가 있습니다.';return}
  if(r.d>today()){$('err').textContent='아직 오지 않은 날짜입니다.';return}
  if(!p&&r.d<D.pays[0].d){$('err').textContent='첫 납입일보다 빠른 날짜입니다.';return}
  const o={...D,[ed.k]:[...D[ed.k]]};if(ed.i>=0)o[ed.k][ed.i]=r;else o[ed.k].push(r);const w=valid(o);if(w){$('err').textContent=w;return}change(o,'저장했습니다.')};
$('del').onclick=()=>{if($('del').textContent=='지우기'){$('del').textContent='한 번 더 누르면 지워집니다';return}const o={...D,[ed.k]:D[ed.k].filter((_,i)=>i!=ed.i)},w=valid(o);if(w){$('err').textContent=o.pays.length?w:'마지막 한 건은 지울 수 없습니다.';return}change(o,'지웠습니다.')};
$('cls').onclick=()=>$('dlg').close();$('f_rate').oninput=guess;$('f_it').oninput=$('f_pr').oninput=()=>hand=1;
$('addpay').onclick=()=>open_('pays',-1);$('addex').onclick=()=>open_('extras',-1);$('more').onclick=()=>{full=!full;list()};
$('plist').onclick=e=>{const b=e.target.closest('.pay');if(b)open_(b.dataset.k,+b.dataset.i)};

// ---- 백업 ----
let nt;function note(m){$('msg').textContent=m;$('msg').hidden=false;clearTimeout(nt);nt=setTimeout(()=>$('msg').hidden=true,3500)}
$('out').onclick=()=>{if(HIDE)return note('보이기를 누르면 내보낼 수 있습니다.');const a=document.createElement('a'),u=URL.createObjectURL(new Blob([JSON.stringify({...D,sim:{S,U,MY}},null,1)],{type:'application/json'}));a.href=u;a.download=`내부동산_백업_${today()}.json`;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(u),6e4);note('백업 파일을 내려받았습니다.')};
document.querySelectorAll('[data-pick]').forEach(b=>b.onclick=()=>$('file').click());
const ask=(q,d)=>new Promise(r=>{$('aq').textContent=q;$('ad').textContent=d;$('ask').onclose=()=>r($('ask').returnValue=='y');$('ayes').onclick=()=>$('ask').close('y');$('ano').onclick=()=>$('ask').close('');$('ask').returnValue='';$('ask').showModal()});
$('file').onchange=async()=>{const f=$('file').files[0];$('file').value='';if(!f)return;let o;try{o=JSON.parse(await f.text())}catch(e){return note('읽을 수 없는 파일입니다.')}
  await take(o)};
async function take(o){const w=valid(o);if(w)return note(w);if(D&&JSON.stringify(clean(o))==JSON.stringify(D)&&!o.sim)return note('이미 들어 있는 자료입니다.');
  if(D&&!await ask('지금 폰에 있는 자료를 바꿀까요?',`불러올 파일에는 납입 ${o.pays.length}건, 추가 상환 ${(o.extras||[]).length}건이 있습니다. 지금 자료(납입 ${D.pays.length}건)는 사라집니다.`))return;
  const cur={S,U:{...U},MY};D=clean(o);fill();store();S={};setup();takeSim(o.sim||(cur.S.N!==undefined?{...cur,S:{...cur.S,buy:D.home.buy,r1:RN,r2:RN}}:null));begin();note('불러왔습니다. 이 폰에만 저장됩니다.');navigator.storage?.persist?.()}
// 내 전용 QR: 주소의 # 뒤는 서버로 보내지지 않는다. 읽자마자 주소에서 지운다.
const say=m=>{if(D)note(m);else{$('qmsg').textContent=m;$('qmsg').hidden=false}};
async function fromQR(){const h=location.hash,q=location.search.startsWith('?q');if(!h.startsWith('#d=')){if(q){history.replaceState(null,'',location.pathname);if(!D)say('QR의 대출 내용이 빠진 채 열렸습니다. 폰 기본 카메라로 다시 찍어 주세요.')}return}
  history.replaceState(null,'',location.pathname);let o;
  try{const b=Uint8Array.from(atob(h.slice(3).replace(/-/g,'+').replace(/_/g,'/')),c=>c.charCodeAt(0));let i=0;
    const g=()=>{let v=0,k=1,x;do{if(i>=b.length)throw 0;x=b[i++];v+=(x&127)*k;k*=128}while(x>127);return v%2?-(v+1)/2:v/2},d=x=>String(x).replace(/(....)(..)(..)/,'$1-$2-$3');
    if(g()!=1)throw 0;const floor=g(),buy=g()/1e4,amount=g(),months=g();let m=g(),r=0,t=0,q=amount,n=g();const pays=[],extras=[];
    // 회차마다 앞 회차와 다른 만큼만 담겨 있다: 일+100×건너뛴 달, 금리 차이, 납입액 차이, 이자의 계산값과 차이
    while(n--){const a=g();m+=1+Math.floor(a/100);r+=g();t+=g();const it=Math.floor((2*q*r+120000)/240000)+g(),pr=t-it;q-=pr;pays.push({d:Math.floor(m/12)+'-'+String(m%12+1).padStart(2,'0')+'-'+String(a%100).padStart(2,'0'),rate:r/100,pr,it})}
    n=g();while(n--)extras.push({d:d(g()),pr:g()});
    o={type:'my-home',home:{name:new TextDecoder().decode(b.slice(i)),floor,buy},loan:{amount,months},pays,extras}}catch(e){return say('QR을 읽지 못했습니다. 다시 찍어 주세요.')}
  await take(o)}
addEventListener('hashchange',fromQR);
// 어느 화면에서 눌러도 앱 전체가 숨고 보인다. 공용 함수가 미처 가리지 못한 금액은 화면에 그려지기 직전에 한 번 더 가린다.
function hideBtn(){document.body.classList.toggle('hide',HIDE);document.querySelectorAll('.hid').forEach(b=>{b.hidden=!D;b.textContent=HIDE?'보이기':'숨기기';b.setAttribute('aria-pressed',HIDE)})}
document.querySelectorAll('.hid').forEach(b=>b.onclick=()=>{HIDE=!HIDE;$('tip').style.display='none';if(!keep('naebu.hide',+HIDE))note('다음에 열 때는 이 상태가 남지 않습니다.');for(const k in FD)ruler(k);list();dealText();run()});
const veil=e=>{const w=document.createTreeWalker(e,NodeFilter.SHOW_TEXT);for(let t=e.nodeType==3?e:w.nextNode();t;t=w.nextNode()){const c=cut(t.data);if(c!==t.data)t.data=c}};
new MutationObserver(L=>{if(HIDE)for(const m of L){if(m.type=='characterData')veil(m.target);else m.addedNodes.forEach(veil)}}).observe(document.body,{childList:true,characterData:true,subtree:true});
$('auto').onclick=()=>{U.pm=0;S.p=P0;run()};

// ---- 숫자를 고친 직후 누른 버튼이 사라지지 않게, 누르는 동안에는 다시 그리지 않는다 ----
let pend=0,lt;function flush(){clearTimeout(lt);if(pend){pend=0;run()}}
function later(){pend=1;clearTimeout(lt);lt=setTimeout(function f(){if(held)lt=setTimeout(f,100);else flush()},400)}
let held=0;addEventListener('pointerdown',()=>held=1,true);for(const k of['pointerup','pointercancel'])addEventListener(k,()=>held=0,true);addEventListener('click',()=>setTimeout(flush));

// ---- 시작 ----
{const l=document.createElement('link');l.rel='stylesheet';l.href='https://fonts.googleapis.com/css2?family=IBM+Plex+Sans+KR:wght@400;500;700&display=swap';document.head.append(l)} // 글꼴이 늦어도 앱은 바로 열린다
function begin(){$('empty').hidden=!!D;$('app').hidden=$('nav').hidden=!D;$('basis').hidden=$('hint').hidden=!D;$('top').textContent='내 부동산';$('k3').hidden=!D;hideBtn();if(!D){$('tops').textContent='대출을 끼고 산 집이 이자를 빼고도 이득인지 보는 앱입니다.';return}list();dealText();run()}
(async()=>{D=read('naebu.loan');if(D&&valid(D))D=null;
  try{const r=await fetch('data/deals.json',{cache:'no-cache'});if(!r.ok)throw 0;const j=await r.json();if(!Array.isArray(j.deals)||!isD(j.asOf))throw 0;DEALS=j}catch(e){}
  AL=DEALS.deals.map(d=>({t:d[0]*12+d[1]-1+d[2]/31,f:d[3],v:d[4],k:d[5]||0,d}));DL=AL.filter(d=>!d.k);lows(); // 여섯째 칸이 있으면 다른 면적
  let c=0;if(D){D=clean(D);c=fill();if(c)store();setup();takeSim(read('naebu.sim'));const s=read('naebu.sim');if(s?.RN&&s.RN!=RN)for(const k of['r1','r2','lr'])if(S[k]==s.RN)S[k]=RN}
  begin();if(c)note(`${c}달치 납입을 계산해 넣었습니다.`);fromQR();if('serviceWorker'in navigator)navigator.serviceWorker.register('sw.js').catch(()=>{})})();
// 새 버전이 올라왔으면 스스로 새로 연다. 입력 중이거나 창이 열려 있으면 다음 기회로 미룬다.
const VER=16;$('ver').textContent='앱 버전 '+VER;
async function fresher(){try{const t=await(await fetch('./?t='+Date.now(),{cache:'no-store'})).text(),v=+(t.match(/app\.js\?v=(\d+)/)||[])[1];if(v>VER&&!document.querySelector('dialog[open]')&&!/INPUT/.test(document.activeElement?.tagName)&&read('naebu.up')!==v){keep('naebu.up',v);location.reload()}}catch(e){}}
fresher();addEventListener('visibilitychange',()=>{if(!document.hidden)fresher()});
addEventListener('visibilitychange',()=>{if(!document.hidden&&D&&Math.floor(tt(today())*31)!=Math.floor(NOW*31)){if(fill())store();setup();list();run()}});
}
