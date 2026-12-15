/* ---------- 社交、PK、陣營戰、煉丹煉器、交易行、排行榜 ---------- */
const EL=(tag,cls,txt)=>{const e=document.createElement(tag);if(cls)e.className=cls;if(txt!=null)e.textContent=txt;return e};
const SID=Math.random().toString(36).slice(2,10);
let evSeq=0,hitSeq=0,dieSeq=0,tgtP=null,lastHitBy=null,myPt='',hitAcc=0,hitTo='',hitT=0,phantomT=-1e9,chatCh='',socT=0,warLead=0,warTally=null,warPush=0,rankT=0,pkWarn=0;
const facN=f=>f==='正派'?1:f==='反派'?2:0,FACS=['','正派','反派'];
const str=(v,n)=>typeof v==='string'?v.slice(0,n):'';
const matTot=()=>Object.values(P.mats).reduce((a,b)=>a+b,0);
const matStr=()=>{const m=Object.entries(P.mats);return m.length?m.map(([k,v])=>`${k}×${v}`).join('、'):'尚無'};
function takeMats(n){for(const k of Object.keys(P.mats)){const t=Math.min(n,P.mats[k]);P.mats[k]-=t;n-=t;if(!P.mats[k])delete P.mats[k];if(!n)break}}
function mkItem(sl,ri,lv,afk){sl=Math.max(0,Math.min(5,sl|0));ri=Math.max(0,Math.min(4,ri|0));lv=Math.max(0,Math.min(27,lv|0));const b=SLOTBASE[sl],k=Math.pow(1.3,lv)*RAR[ri].m,it={id:P.iid++,sl,ri,lv,atk:Math.round((b.atk||0)*k),hp:Math.round((b.hp||0)*k),def:Math.round((b.def||0)*k)};
  if(ri>=1){const a=AFFIX.find(x=>x.k===afk)||AFFIX[Math.floor(Math.random()*4)];it.af={k:a.k,n:a.n,v:Math.round(a.v*RAR[ri].m)}}return it}
const itName=it=>`${RAR[it.ri].n}${SLOTS[it.sl]}`;
const itDesc=it=>{const p=[];if(it.atk)p.push('攻'+it.atk);if(it.hp)p.push('血'+it.hp);if(it.def)p.push('防'+it.def);if(it.af)p.push(`${it.af.n}${it.af.v}%`);return`${realmName(it.lv)} · `+p.join(' ')};
function ask(h,p,yes,yl='接受',nl='拒絕'){$('askH').textContent=h;$('askP').textContent=p;$('askY').textContent=yl;$('askN').textContent=nl;$('ask').classList.add('on');$('askY').onclick=()=>{$('ask').classList.remove('on');yes()};$('askN').onclick=()=>$('ask').classList.remove('on')}
const sendEv=(t,k,x)=>{if(room)room.presence({e:{i:++evSeq,t,k,...(x||{})}}).catch(()=>{})};
function row(p,t,info,bt,fn,dis,col){const r=EL('div','upr'),l=EL('div'),b=EL('b',null,t);if(col)b.style.color=col;l.append(b,EL('small',null,info));r.append(l);if(bt){const x=EL('button','gbtn sm2',bt);x.disabled=!!dis;x.onclick=fn;r.append(x)}p.append(r);return r}

/* 連線資料 */
function cleanX(s){const k=s.k&&typeof s.k==='object'?{i:s.k.i|0,t:str(s.k.t,12),d:Math.max(0,+s.k.d||0)}:null,e=s.e&&typeof s.e==='object'?{i:s.e.i|0,t:str(s.e.t,12),k:str(s.e.k,8),p:str(s.e.p,12)}:null,
  z=s.z&&typeof s.z==='object'?{i:s.z.i|0,by:str(s.z.by,12),red:s.z.red?1:0,w:s.z.w?1:0,it:s.z.it&&typeof s.z.it==='object'?{sl:s.z.it.sl|0,ri:s.z.it.ri|0,lv:s.z.it.lv|0,af:str(s.z.it.af,6)}:null}:null;
  return{sid:str(s.sid,12),u:str(s.u,80),lv:Math.max(0,Math.min(27,s.lv|0)),f:[0,1,2].includes(s.f)?s.f:0,q:Math.max(0,Math.min(999,s.q|0)),h:Math.max(0,Math.min(100,s.h==null?100:s.h|0)),gd:str(s.gd,8),pt:str(s.pt,12),pw:Math.max(0,+s.pw||0)|0,ch:str(s.c&&s.c.ch,1),cg:str(s.c&&s.c.g,90),k,e,z}}
const meX=()=>P?{sid:SID,u:myId||'',lv:P.r,f:facN(P.fac),q:Math.floor(P.sq||0),h:Math.max(0,Math.round(HP/stats().hp*100)),gd:P.gd?P.gd.n:'',pt:myPt,pw:lastPow|0}:{sid:SID};
function peerX(key,o,v){Object.assign(o,{sid:v.sid,u:v.u,lv:v.lv,f:v.f,q:v.q,h:v.h,gd:v.gd,pt:v.pt,pw:v.pw});
  if(v.k&&v.k.i!==o.lastK){o.lastK=v.k.i;if(v.k.t===SID)pvpRecv(o,key,v.k.d)}
  if(v.z&&v.z.i!==o.lastZ){o.lastZ=v.z.i;if(v.z.by===SID)pvpKill(o,v.z);else if(o.reg===curReg)sys(`【PK】${o.n} 被擊敗了。`)}
  if(v.e&&v.e.i!==o.lastE){o.lastE=v.e.i;if(v.e.t===SID)evIn(o,key,v.e)}}
function chatIn(o,v){const ch=v.ch;if(ch==='p'){if(!myPt||v.cg!==myPt)return}else if(ch==='g'){if(!P||!P.gd||v.cg!==P.gd.id)return}o.say={t:v.c.t,at:Date.now()};addLog(v.n,v.c.t,SECTS[v.s].c,ch)}
$('chBtn').addEventListener('click',()=>{chatCh=chatCh===''?'p':chatCh==='p'?'g':'';$('chBtn').textContent=chatCh==='p'?'隊伍':chatCh==='g'?'宗門':'世界';$('msg').placeholder=(chatCh==='p'?'隊伍':chatCh==='g'?'宗門':'世界')+'頻道…'});

/* 邀請與回應 */
const addFr=o=>{if(!o.u||P.fr.some(f=>f.u===o.u)||P.fr.length>=50)return;P.fr.push({u:o.u,n:o.n,s:o.s});dirty=true;sys(`【好友】${o.n} 已成為你的好友。`)};
function evIn(o,key,e){if(!P)return;switch(e.k){
  case'pt':ask('組隊邀請',`${o.n} 邀請你組隊。同區的隊友越多，修為加成越高（每人 +10%）。`,()=>{myPt=e.p||o.sid;sendMe(true);sys(`【組隊】你加入了 ${o.n} 的隊伍。`)});break;
  case'fr':if(!o.u||P.fr.some(f=>f.u===o.u))break;ask('好友邀請',`${o.n} 想加你為好友。`,()=>{addFr(o);sendEv(o.sid,'frok')});break;
  case'frok':addFr(o);break;
  case'dao':if(P.dao||!o.u||P.r<4)break;ask('道侶之約',`${o.n} 想與你結為道侶。同區相伴時修為 +50%，每日可雙修一次。`,()=>{P.dao={u:o.u,n:o.n,s:o.s,d:''};dirty=true;sendEv(o.sid,'daook');sys(`【道侶】你與 ${o.n} 結為道侶！`);sfx('up')},'答應','婉拒');break;
  case'daook':if(!P.dao&&o.u){P.dao={u:o.u,n:o.n,s:o.s,d:''};dirty=true;sys(`【道侶】${o.n} 答應了！你們結為道侶。`);sfx('up')}break;
  case'daoend':if(P.dao&&P.dao.u===o.u){P.dao=null;dirty=true;sys(`【道侶】${o.n} 與你解除了道侶關係。`)}break}}
function openPm(key){const o=peers.get(key);if(!o||!P)return;const b=$('pmBody');b.textContent='';$('pmH').textContent=`【${SECTS[o.s].n}】${o.n}`;$('pmH').style.color=o.q>=100?'#ff5a6a':SECTS[o.s].c;
  $('pmI').textContent=`${realmName(o.lv)} · 戰力 ${o.pw}${o.f?' · '+FACS[o.f]:''}${o.gd?' · 宗門「'+o.gd+'」':''}${o.q>=100?' · 紅名':''}`;
  const B=(t,fn,dis)=>{const x=EL('button','gbtn',t);x.disabled=!!dis;x.onclick=()=>{$('pm').classList.remove('on');fn()};b.append(x)};
  const why=pkWhy(o);B(why?`攻擊（${why}）`:'攻擊',()=>{tgtP=key;tgtId=null;target=null;sys(`【PK】你對 ${o.n} 出手！`)},why);
  B('邀請組隊',()=>{if(!myPt)myPt=SID;sendMe(true);sendEv(o.sid,'pt',{p:myPt});sys(`【組隊】已邀請 ${o.n}。`)},o.pt&&o.pt===myPt);
  B('加為好友',()=>{sendEv(o.sid,'fr');sys(`【好友】已向 ${o.n} 送出邀請。`)},!o.u||P.fr.some(f=>f.u===o.u));
  B('結為道侶',()=>{sendEv(o.sid,'dao');sys(`【道侶】已向 ${o.n} 表明心意。`)},!o.u||P.dao||P.r<4||o.lv<4);
  B('取消',()=>{});$('pm').classList.add('on')}

/* PK：殺氣、紅名、掉裝備 */
const peerSafe=o=>o.reg==='city'||(o.reg!=='tower'&&o.reg!=='war'&&Math.hypot(o.x,o.y)<5.5);
function warNow(){const d=new Date(),h=d.getHours(),m=d.getMinutes();if(d.getDay()===6&&h===20)return 3;if(h===20&&m<30)return 2;return 1}
function pkWhy(o){if(!P)return'—';if(o.reg!==curReg)return'不在同一區';if(P.r<4)return'練氣期受保護';if(o.lv<4)return'對方受新手保護';if(safeAt(me.x,me.y)||peerSafe(o))return'安全區';if(myPt&&o.pt===myPt)return'隊友';
  if((warNow()>1||curReg==='war')&&P.fac&&o.f&&o.f===facN(P.fac))return'陣營戰期間不可攻擊同陣營';return''}
const pvpT=()=>{const o=tgtP&&peers.get(tgtP);if(!o||pkWhy(o)||o.h<=0){tgtP=null;return null}return o};
function pvpHit(o,raw,col){hitAcc+=raw;hitTo=o.sid;fts.push({x:o.rx,y:o.ry,txt:String(Math.round(raw*.5)),c:col||'#fff',tier:col?1:0,big:col?1:0,ox:rnd(-18,18),t0:performance.now()});o.hitT=performance.now();sfx('hit',0,.6)}
function pvpSkill(i,o,st){const s=curSK().a[i];skCd[i]=s[3];skillText(s[0],me.s);playCast(me,me.s,i,o.rx,o.ry,Math.floor(P.r/4));castNet(i,o.rx,o.ry);pvpHit(o,st.atk*s[1]*(1+.06*(P.sk[i]-1)),SECTS[me.s].a)}
function pvpTick(dt,st){if(P.sq>0)P.sq=Math.max(0,P.sq-dt/30);
  hitT-=dt;if(hitAcc>0&&hitT<=0&&room){hitT=.25;room.presence({k:{i:++hitSeq,t:hitTo,d:Math.round(hitAcc)}}).catch(()=>{});hitAcc=0}
  socT-=dt;if(socT<=0){socT=.5;socHud()}
  const o=pvpT();if(!o||trib)return;const d=Math.hypot(o.rx-me.x,o.ry-me.y);if(d>1.5)return;me.d=o.rx-o.ry>me.x-me.y?1:-1;
  if(pendSk!==null&&skCd[pendSk]<=0){pvpSkill(pendSk,o,st);pendSk=null}
  else if(auto)for(let i=0;i<4;i++){const ty=SK[me.s].a[i][4];if(skCd[i]>0)continue;if(ty==='heal'){if(HP<st.hp*.7){useSkill(i,me);break}continue}if(ty==='shield'){if(shieldT<=0){useSkill(i,me);break}continue}pvpSkill(i,o,st);break}
  if(atkCd<=0){atkCd=.9/(1+st.spd/100);const cr=Math.random()*100<st.crit;pvpHit(o,st.atk*(cr?1.8:1),cr?'#ffd36b':null);ult=Math.min(100,ult+7);playCast(me,me.s,-1,o.rx,o.ry,0);castNet(-1,o.rx,o.ry)}}
function pvpRecv(o,key,d){if(!P||pkWhy(o)||Math.hypot(o.x-me.x,o.y-me.y)>8)return;const st=stats();d=Math.min(+d||0,st.hp*1.6)*.5;lastHitBy={key,sid:o.sid,n:o.n,t:performance.now()};
  if(performance.now()-pkWarn>8000){pkWarn=performance.now();sys(`【PK】${o.n} 向你出手！`);ft(me.x,me.y-.6,'遭到攻擊','#ff5a6a',1)}
  if(auto&&!tgtP){tgtP=key;tgtId=null}hurt(d)}
function pvpDeath(pk,red){let it=null;if(P.bag.length&&Math.random()<(red?.5:.1))it=P.bag.splice(Math.floor(Math.random()*P.bag.length),1)[0];
  else if(red&&Math.random()<.2){const ks=Object.keys(P.eq).filter(k=>P.eq[k]);if(ks.length){const k=ks[Math.floor(Math.random()*ks.length)];it=P.eq[k];delete P.eq[k]}}
  if(red)P.sq=Math.max(0,P.sq-60);
  if(room)room.presence({z:{i:++dieSeq,by:pk.sid,red:red?1:0,w:curReg==='war'?1:0,it:it?{sl:it.sl,ri:it.ri,lv:it.lv,af:it.af?it.af.k:''}:null}}).catch(()=>{});
  sys(`【PK】你被 ${pk.n} 擊敗${it?`，掉落了${itName(it)}`:''}，回到仙城。`);lastHitBy=null;tgtP=null}
function pvpKill(o,z){if(!P)return;const enemy=P.fac&&o.f&&o.f!==facN(P.fac),just=z.red||(enemy&&(warNow()>1||z.w));
  if(!just){P.sq=Math.min(999,(P.sq||0)+100);sys(`【PK】你擊敗了 ${o.n}，殺氣 +100${P.sq>=100?'（紅名：被擊敗時掉寶機率大增）':''}。`)}else sys(`【PK】你擊敗了 ${o.n}${z.red?'（懲惡，不增加殺氣）':''}。`);
  if(enemy)warAdd(10);
  if(z.it&&P.bag.length<60){const it=mkItem(z.it.sl,z.it.ri,z.it.lv,z.it.af);P.bag.push(it);sys(`【PK】獲得對方掉落的${itName(it)}！`);sfx('loot')}
  P.pkN=(P.pkN||0)+1;tgtP=null;dirty=true;updRank();sfx('kill')}
$('tgtX').addEventListener('click',()=>{tgtP=null;socHud()});
function charX(p,sx,sy,top){if(p.h<100){const w=40;cx.fillStyle='rgba(10,8,30,.8)';cx.fillRect(sx-w/2,top-24,w,4);cx.fillStyle='#ff6b81';cx.fillRect(sx-w/2,top-24,w*p.h/100,4)}
  if(tgtP&&peers.get(tgtP)===p){cx.strokeStyle='rgba(255,90,106,.95)';cx.lineWidth=2;cx.beginPath();cx.ellipse(sx,sy,22,9,0,0,7);cx.stroke()}
  const tag=(myPt&&p.pt===myPt?'隊':'')+(P&&P.dao&&p.u===P.dao.u?'侶':'');if(p.gd||tag||p.f){cx.font='500 11px "PingFang TC","Microsoft JhengHei","Noto Sans TC",sans-serif';const t2=`${p.f?FACS[p.f]+' ':''}${p.gd?'〈'+p.gd+'〉':''}${tag?' '+tag:''}`;cx.lineWidth=3;cx.strokeStyle='rgba(10,8,30,.9)';cx.strokeText(t2,sx,top-28-(p.h<100?4:0)+8);cx.fillStyle=p.f===2?'#d9a0ff':'#bfe9ff';cx.fillText(t2,sx,top-28-(p.h<100?4:0)+8)}}
function drawPhantom(sx,sy,t){if(!P||!(P.fx>0))return;const k=(performance.now()-phantomT)/2400;if(k<0||k>1)return;const a=Math.sin(k*Math.PI)*.5,sc=2.6+P.fx*.02;glow(sx,sy-130,170,`rgba(242,207,116,${a*.4})`);cx.save();cx.globalAlpha=a;cx.translate(sx,sy-8);cx.scale(sc,sc);drawHero(cx,me,0,0,t,1);cx.restore()}

/* 組隊、道侶、加成 */
const party=()=>myPt?[...peers.values()].filter(o=>o.pt===myPt):[];
const ptNear=()=>party().filter(o=>o.reg===curReg).length;
const daoPeer=()=>P.dao?[...peers.values()].find(o=>o.u===P.dao.u):null;
const daoNear=()=>{const o=daoPeer();return!!(o&&o.reg===curReg&&Math.hypot(o.x-me.x,o.y-me.y)<5)};
function socRate(){let k=1;if(P.nb&&Date.now()-P.nb<6e5)k*=2;k*=1+Math.min(.3,ptNear()*.1);if(daoNear())k*=1.5;k*=1+.02*P.ys;if(warLead&&P.fac&&warLead===facN(P.fac))k*=1.05;return k}
function exStats(){const jq=P.jq.reduce((a,b)=>a+b,0),g=Math.min(10,P.gd&&P.gd.lv||0);return{a:(1+.015*P.fx)*(1+.004*jq)*(1+.01*P.b2)*(1+.01*g),h:(1+.015*P.fx)*(1+.006*jq)*(1+.01*P.b1)*(1+.01*g),d:1+.008*jq,c:.6*P.ys}}
function socHud(){const h=$('ptHud');h.textContent='';const ms=party();if(myPt){h.append(EL('b',null,`隊伍 ${ms.length+1} 人 · 修為 +${Math.min(30,ptNear()*10)}%`));for(const o of ms){const d=EL('div',null,`${o.n} · ${o.reg===curReg?'氣血 '+o.h+'%':REG[o.reg].n}`);d.style.color=SECTS[o.s].c;h.append(d)}}
  if(P.nb&&Date.now()-P.nb<6e5)h.append(EL('div','nb',`初入仙途：修為 ×2（剩 ${Math.ceil((6e5-(Date.now()-P.nb))/6e4)} 分）`));
  if(daoNear())h.append(EL('div','nb','道侶相伴：修為 +50%'));
  h.style.display=h.childNodes.length?'block':'none';
  const o=pvpT(),t=$('tgtHud');t.style.display=o?'flex':'none';if(o){$('tgtN').textContent=`${o.n} · ${realmName(o.lv)}`;$('tgtB').style.width=o.h+'%'}}
const JQN=['天沖','靈慧','氣海','力魄','中樞','精魄','英魄','玄關','命門'];
function powX(p,E){for(const[n,lv,v]of[['法相',12,P.fx+' 重'],['陰神',16,P.ys+' 重'],['劫竅',20,P.jq.reduce((a,b)=>a+b,0)+' / 90']]){const ok=P.r>=lv,r=E('div','pw'+(ok?'':' lock'));r.append(E('b',null,n),E('i'),E('span',null,ok?v:`${REALMS[lv/4]}開放`));p.append(r)}}
function powUp(p,E,up,big){p.append(E('h4',null,'法相 · 陰神 · 劫竅'));
  if(P.r<12)p.append(E('div','sm','法相：元嬰期開放。攻擊與氣血大幅提升，施放大招時法相顯現。'));else{const cap=10*(big-2);up(`法相 ${P.fx} 重`,`攻擊、氣血 +${(P.fx*1.5).toFixed(1)}% · 大招傷害 +${P.fx*2}% · 上限 ${cap} 重`,Math.round(400*Math.pow(1.25,P.fx)),P.fx<cap,()=>{P.fx++;phantomT=performance.now();sfx('up')},5+P.fx)}
  if(P.r<16)p.append(E('div','sm','陰神：化神期開放。提升暴擊率與掛機修為。'));else{const cap=10*(big-3);up(`陰神 ${P.ys} 重`,`暴擊 +${(P.ys*.6).toFixed(1)}% · 掛機修為 +${P.ys*2}% · 上限 ${cap} 重`,Math.round(600*Math.pow(1.25,P.ys)),P.ys<cap,()=>{P.ys++;sfx('up')},8+P.ys)}
  if(P.r<20)p.append(E('div','sm','劫竅：渡劫期開放。九大劫竅，每竅可淬鍊十次。'));else P.jq.forEach((l,i)=>up(`${JQN[i]}竅 ${l}/10`,`每次：攻擊 +0.4%、氣血 +0.6%、防禦 +0.8% · 需突破丹 1（現有 ${P.pill}）`,Math.round(1000*Math.pow(1.2,l)),l<10&&P.pill>0,()=>{P.pill--;P.jq[i]++;sfx('up')}))}

/* 面板：宗門／組隊／好友／道侶／陣營 ＋ 煉丹／煉器／交易行／排行榜 */
let spG='soc',spT='gd',mkList=null,rkList=null,gdList=null,gdDoc=null,rkTab='pw',mkTab='buy',mkSel=null,mkPrice=100,pmTo=null;
const SPT={soc:[['gd','宗門'],['pt','組隊'],['fr','好友'],['dao','道侶'],['war','陣營']],city:[['dan','煉丹'],['qi','煉器'],['mk','交易行'],['rk','排行榜']]};
function openSp(g,t){if(!P)return;closePanel();closeDaily();$('gp').classList.remove('on');spG=g;spT=t||SPT[g][0][0];$('sp').classList.add('on');spLoad();renderSp()}
function spLoad(){if(spT==='mk')mkLoad();if(spT==='rk'){rkLoad();gdLoad(true)}if(spT==='gd')gdLoad();if(spT==='war')warLoad()}
function renderSp(){if(!$('sp').classList.contains('on'))return;const tb=$('spTabs');tb.textContent='';for(const[k,n]of SPT[spG]){const b=EL('button',k===spT?'on':'',n);b.onclick=()=>{spT=k;pmTo=null;spLoad();renderSp()};tb.append(b)}
  const x=EL('button',null,'✕');x.style.flex='0 0 44px';x.onclick=()=>$('sp').classList.remove('on');tb.append(x);
  const p=$('spBody');p.textContent='';({gd:rGd,pt:rPt,fr:rFr,dao:rDao,war:rWar,dan:rDan,qi:rQi,mk:rMk,rk:rRk})[spT](p)}
const needDb=p=>{if(db&&myId)return false;p.append(EL('div','sm','這個功能需要連線：請登入並由遊戲主人邀請後才能使用。'));return true};
const subTabs=(p,list,cur,fn)=>{const r=EL('div','subt');for(const[k,n]of list){const b=EL('button',k===cur?'on':'',n);b.onclick=()=>fn(k);r.append(b)}p.append(r)};

/* 煉丹 */
const DAN=[{n:'聚氣丹',m:{靈草:3},st:10,ch:90,d:'修為 +2%（每日前 3 顆，之後減半）',f:()=>danXp()},{n:'悟道丹',m:{靈木:3},st:30,ch:85,d:'神通心得 +6',f:()=>{P.xd+=6}},{n:'突破丹',m:{靈草:4,靈木:2},st:80,ch:60,d:'大境界突破必備',f:()=>{P.pill++}},
  {n:'淬體丹',m:{赤銅礦:3,寒鐵礦:2},st:150,ch:70,d:'永久氣血 +1%',cap:'b1',f:()=>{P.b1++}},{n:'洗髓丹',m:{海靈珠:3},st:300,ch:70,d:'永久攻擊 +1%',cap:'b2',f:()=>{P.b2++}}];
function profUp(k,kx,name){P[kx]++;if(P[kx]>=(P[k]+1)*8){P[kx]=0;P[k]++;sys(`【${name}】${name}升至 ${P[k]} 級！`);sfx('up')}}
function rDan(p){const cap=10*(Math.floor(P.r/4)+1);p.append(EL('div','rl',`煉丹術 ${P.al} 級`),EL('div','sm',`成功率 +${P.al*2}% · 熟練度 ${P.alx}/${(P.al+1)*8} · 靈石 ${P.st}`),EL('div','sm','材料：'+matStr()));
  for(const d of DAN){const have=Object.entries(d.m).every(([k,v])=>(P.mats[k]||0)>=v),full=d.cap&&P[d.cap]>=cap,ch=Math.min(100,d.ch+P.al*2);
    row(p,d.n+(d.cap?`（${P[d.cap]}/${cap}）`:''),`${d.d} · ${Object.entries(d.m).map(([k,v])=>k+'×'+v).join('、')} · 成功率 ${ch}%`,full?'已達上限':`${d.st} 靈石`,()=>{for(const[k,v]of Object.entries(d.m)){P.mats[k]-=v;if(!P.mats[k])delete P.mats[k]}P.st-=d.st;
      if(Math.random()*100<ch){d.f();sys(`【煉丹】煉成${d.n}！${d.d}。`);sfx('loot')}else{sys(`【煉丹】爐火失控，${d.n}煉製失敗。`);sfx('hurt')}profUp('al','alx','煉丹術');dirty=true;updRank();renderSp()},!have||P.st<d.st||full)}
  p.append(EL('div','sm','材料來源：擊敗各區妖獸、離線閉關。靈草（靈草原）、靈木（青冥林）、赤銅礦（赤沙漠）、寒鐵礦（寒玉雪山）、海靈珠（無涯海島）。'))}
/* 煉器 */
function rQi(p){const big=Math.floor(P.r/4),c=60*(big+1),tot=matTot();p.append(EL('div','rl',`煉器術 ${P.fo} 級`),EL('div','sm',`熟練度 ${P.fox}/${(P.fo+1)*8} · 靈石 ${P.st} · 材料共 ${tot} 個`),EL('h4',null,`打造裝備（任意材料 ×5 ＋ ${c} 靈石）`));
  const g=EL('div','eq');SLOTS.forEach((n,i)=>{const b=EL('button','slot');b.append(EL('small',null,'打造'),EL('b',null,n));b.disabled=tot<5||P.st<c||P.bag.length>=60;b.onclick=()=>{takeMats(5);P.st-=c;const r=Math.random()-P.fo*.012,ri=r<.02?4:r<.08?3:r<.25?2:r<.6?1:0,it=mkItem(i,ri,P.r);P.bag.push(it);sys(`【煉器】打造出${itName(it)}（${itDesc(it)}）！`);sfx(ri>=3?'up':'loot');profUp('fo','fox','煉器術');dirty=true;renderSp()};g.append(b)});p.append(g);
  p.append(EL('div','sm',`打造的裝備等級為當前境界（${realmName(P.r)}）。煉器術越高，出現寶品、仙品、神品的機率越高。`),EL('h4',null,'洗煉詞條（任意材料 ×3 ＋ 100 靈石）'));let any=false;
  SLOTS.forEach((n,i)=>{const it=P.eq[i];if(!it||it.ri<1)return;any=true;row(p,`${n} · ${RAR[it.ri].n}`,`目前：${it.af?it.af.n+' +'+it.af.v+'%':'無'}`,'洗煉',()=>{takeMats(3);P.st-=100;const a=AFFIX[Math.floor(Math.random()*4)];it.af={k:a.k,n:a.n,v:Math.round(a.v*RAR[it.ri].m*rnd(.8,1.3))};sys(`【煉器】${n}洗煉為「${a.n} +${it.af.v}%」。`);dirty=true;updRank();renderSp()},tot<3||P.st<100,RAR[it.ri].c)});
  if(!any)p.append(EL('div','sm','穿上靈品以上的裝備後，可在這裡重洗詞條。'))}
/* 交易行 */
async function mkLoad(){if(!db||!myId){mkList=[];return}try{const s=await db.collection('market').get();mkList=s.docs.map(d=>d.data()).filter(x=>x&&typeof x.id==='string'&&Number.isFinite(x.price)).sort((a,b)=>(b.ts||0)-(a.ts||0));
    for(const x of mkList.filter(x=>x.su===myId&&x.st===1)){const g=Math.floor(x.price*.95);P.st+=g;dirty=true;sys(`【交易行】你的${RAR[x.ri|0]?.n||''}${SLOTS[x.sl|0]||''}已售出，收入 ${g} 靈石（手續費 5%）。`);db.collection('market').doc(x.id).delete().catch(()=>{})}
    mkList=mkList.filter(x=>x.st!==1)}catch(e){mkList=[]}if(spT==='mk')renderSp()}
function rMk(p){if(needDb(p))return;subTabs(p,[['buy','購買'],['sell','上架'],['mine','我的上架']],mkTab,k=>{mkTab=k;mkSel=null;renderSp()});p.append(EL('div','sm',`靈石 ${P.st} · 成交收 5% 手續費`));
  if(!mkList){p.append(EL('div','sm','讀取中…'));return}
  const view=x=>mkItem(x.sl,x.ri,x.lv,x.af);
  if(mkTab==='buy'){const L=mkList.filter(x=>x.su!==myId);if(!L.length)p.append(EL('div','sm','目前沒有其他人上架的裝備。'));
    for(const x of L.slice(0,60)){const it=view(x);P.iid--;row(p,itName(it),`${itDesc(it)} · 賣家 ${str(x.sn,8)}`,`${x.price} 靈石`,async()=>{if(P.st<x.price||P.bag.length>=60)return;try{const s=await db.collection('market').doc(x.id).get();if(!s.exists||s.data().st!==0){sys('【交易行】這件已被買走。');mkLoad();return}
        await db.collection('market').doc(x.id).set({...s.data(),st:1,bu:myId});P.st-=x.price;P.bag.push(mkItem(x.sl,x.ri,x.lv,x.af));sys(`【交易行】購得${itName(it)}。`);sfx('loot');dirty=true;save();mkLoad()}catch(e){sys('【交易行】購買失敗，請再試一次。')}},P.st<x.price||P.bag.length>=60,RAR[it.ri].c)}}
  else if(mkTab==='sell'){if(!P.bag.length)p.append(EL('div','sm','背包裡沒有可上架的裝備。'));const bg=EL('div','bag');for(const it of P.bag){const c=EL('button','it'+(mkSel===it?' on':''),SLOTS[it.sl]);c.style.borderColor=RAR[it.ri].c;c.style.color=RAR[it.ri].c;c.onclick=()=>{mkSel=it;mkPrice=Math.round(20*(it.ri+1)*(it.lv+1));renderSp()};bg.append(c)}p.append(bg);
    if(mkSel){const d=EL('div','det'),h=EL('b',null,itName(mkSel));h.style.color=RAR[mkSel.ri].c;const inp=EL('input','pin');inp.type='number';inp.min=1;inp.max=9999999;inp.value=mkPrice;inp.oninput=()=>{mkPrice=Math.max(1,Math.min(9999999,inp.value|0))};const b=EL('button','gbtn','上架');
      b.onclick=async()=>{const it=mkSel,id=myId+'_'+Date.now();try{await db.collection('market').doc(id).set({id,su:myId,sn:me.n,sl:it.sl,ri:it.ri,lv:it.lv,af:it.af?it.af.k:'',price:mkPrice,st:0,ts:Date.now()});P.bag=P.bag.filter(x=>x!==it);mkSel=null;dirty=true;save();sys('【交易行】上架成功。');mkLoad()}catch(e){sys('【交易行】上架失敗，請再試一次。')}};
      const r=EL('div','bprow');r.append(inp,b);d.append(h,EL('div','sm',itDesc(mkSel)+' · 售價（靈石）'),r);p.append(d)}}
  else{const L=mkList.filter(x=>x.su===myId);if(!L.length)p.append(EL('div','sm','你沒有上架中的裝備。'));for(const x of L){const it=view(x);P.iid--;row(p,itName(it),`${itDesc(it)} · 售價 ${x.price}`,'下架',async()=>{try{await db.collection('market').doc(x.id).delete();if(P.bag.length<60)P.bag.push(mkItem(x.sl,x.ri,x.lv,x.af));dirty=true;save();mkLoad()}catch(e){}},false,RAR[it.ri].c)}}}
/* 排行榜 */
function rankPush(){if(!db||!myId||!P||!me||Date.now()-rankT<60000)return;rankT=Date.now();db.collection('ranks').doc(myId).set({n:me.n,s:me.s,r:P.r,pw:lastPow|0,tw:P.tw||0,f:facN(P.fac),gd:P.gd?P.gd.n:'',ts:Date.now()}).catch(()=>{})}
async function rkLoad(){if(!db||!myId){rkList=[];return}try{rankT=0;rankPush();const s=await db.collection('ranks').get();rkList=s.docs.map(d=>({u:d.id,...d.data()})).filter(x=>x&&typeof x.n==='string')}catch(e){rkList=[]}if(spT==='rk')renderSp()}
function rRk(p){subTabs(p,[['pw','戰力榜'],['r','境界榜'],['tw','鎮妖塔榜'],['gd','宗門榜']],rkTab,k=>{rkTab=k;renderSp()});if(needDb(p))return;
  if(rkTab==='gd'){if(!gdList){p.append(EL('div','sm','讀取中…'));return}const L=[...gdList].sort((a,b)=>(b.lv*1e6+b.xp)-(a.lv*1e6+a.xp));if(!L.length)p.append(EL('div','sm','還沒有任何宗門。'));L.slice(0,30).forEach((g,i)=>row(p,`第 ${i+1} 名 · ${str(g.n,8)}`,`${g.lv|0} 級 · ${Object.keys(g.mem||{}).length} 人 · 宗主 ${str(g.ldn,8)}`));return}
  if(!rkList){p.append(EL('div','sm','讀取中…'));return}const key=rkTab,L=[...rkList].sort((a,b)=>(+b[key]||0)-(+a[key]||0)).slice(0,50);if(!L.length)p.append(EL('div','sm','榜上還沒有人。'));
  L.forEach((x,i)=>{const s=SECTS[Math.max(0,Math.min(5,x.s|0))],v=key==='pw'?`戰力 ${x.pw|0}`:key==='r'?realmName(Math.max(0,Math.min(27,x.r|0))):`第 ${x.tw|0} 層`;const r=row(p,`${i<3?['🥇','🥈','🥉'][i]:'第 '+(i+1)+' 名'} 【${s.n}】${str(x.n,8)}`,`${v}${x.f?' · '+FACS[x.f]:''}${x.gd?' · 〈'+str(x.gd,8)+'〉':''}`,null,null,0,s.c);if(x.u===myId)r.classList.add('mine')})}
/* 宗門 */
async function gdLoad(listOnly){if(!db||!myId){gdList=[];return}try{if(P.gd&&!listOnly){const s=await db.collection('guilds').doc(P.gd.id).get();if(s.exists&&s.data().mem&&s.data().mem[myId]){gdDoc=JSON.parse(JSON.stringify(s.data()));P.gd.lv=gdDoc.lv|0;P.gd.n=str(gdDoc.n,8)}else{P.gd=null;gdDoc=null;dirty=true;sys('【宗門】你已不在原本的宗門。')}updRank()}
    if(!P.gd||listOnly){const s=await db.collection('guilds').get();gdList=s.docs.map(d=>d.data()).filter(x=>x&&typeof x.id==='string'&&typeof x.n==='string')}}catch(e){gdList=gdList||[]}if(spT==='gd'||spT==='rk')renderSp()}
async function gdMut(fn){try{const ref=db.collection('guilds').doc(P.gd.id),s=await ref.get();if(!s.exists)return;const g=JSON.parse(JSON.stringify(s.data()));g.mem=g.mem||{};if(fn(g)===false)return;while(g.xp>=g.lv*1000&&g.lv<10){g.xp-=g.lv*1000;g.lv++}await ref.set(g);gdDoc=g;P.gd.lv=g.lv;dirty=true;updRank();renderSp()}catch(e){sys('【宗門】操作失敗，請再試一次。')}}
function rGd(p){if(needDb(p))return;
  if(!P.gd){p.append(EL('div','rl','尚未加入宗門'),EL('div','sm','加入宗門可獲得全屬性加成（每級攻擊、氣血 +1%）、宗門頻道與宗門榜排名。'));
    const d=EL('div','det'),inp=EL('input','pin');inp.maxLength=8;inp.placeholder='宗門名稱（最多 8 字）';const b=EL('button','gbtn','創立（500 靈石）');b.disabled=P.st<500;
    b.onclick=async()=>{const n=inp.value.trim().slice(0,8);if(!n||P.st<500)return;const id=myId+'_g';try{await db.collection('guilds').doc(id).set({id,n,ld:myId,ldn:me.n,lv:1,xp:0,nt:'歡迎加入本宗門！',mem:{[myId]:{n:me.n,s:me.s,r:P.r,ct:0}},ts:Date.now()});P.st-=500;P.gd={id,n,lv:1};dirty=true;save();sys(`【宗門】你創立了「${n}」！`);sfx('gong');sendMe(true);gdLoad()}catch(e){sys('【宗門】創立失敗，請再試一次。')}};
    const r=EL('div','bprow');r.append(inp,b);d.append(EL('b',null,'創立宗門'),r);p.append(d,EL('h4',null,'現有宗門'));
    if(!gdList){p.append(EL('div','sm','讀取中…'));return}if(!gdList.length)p.append(EL('div','sm','還沒有任何宗門，來當開山祖師吧。'));
    for(const g of gdList){const cnt=Object.keys(g.mem||{}).length;row(p,str(g.n,8),`${g.lv|0} 級 · ${cnt}/30 人 · 宗主 ${str(g.ldn,8)}`,'加入',async()=>{P.gd={id:g.id,n:str(g.n,8),lv:g.lv|0};await gdMut(x=>{if(Object.keys(x.mem).length>=30){P.gd=null;return false}x.mem[myId]={n:me.n,s:me.s,r:P.r,ct:0}});if(P.gd){sys(`【宗門】你加入了「${P.gd.n}」。`);save();sendMe(true);gdLoad()}},cnt>=30)}return}
  if(!gdDoc){p.append(EL('div','sm','讀取中…'));return}const g=gdDoc,mine=g.mem[myId]||{ct:0},lead=g.ld===myId;
  p.append(EL('div','rl',`${str(g.n,8)} · ${g.lv|0} 級`));const bar=EL('div','bar'),fl=EL('i');fl.style.width=Math.min(100,g.xp/(g.lv*1000)*100)+'%';bar.append(fl);p.append(bar,EL('div','sm',`宗門經驗 ${g.xp|0} / ${g.lv*1000} · 宗門加成：攻擊、氣血 +${Math.min(10,g.lv)}% · 我的貢獻 ${mine.ct|0}`),EL('div','sm','公告：'+str(g.nt,60)));
  row(p,'每日點卯',`宗門經驗 +50、貢獻 +50，獲得 100 靈石`,P.gdS===today()?'已完成':'點卯',()=>{P.gdS=today();P.st+=100;gdMut(x=>{x.xp+=50;if(x.mem[myId])x.mem[myId].ct=(x.mem[myId].ct|0)+50})},P.gdS===today());
  row(p,'捐獻靈石',`每次 200 靈石：宗門經驗 +20、貢獻 +20`,'捐獻',()=>{P.st-=200;gdMut(x=>{x.xp+=20;if(x.mem[myId]){x.mem[myId].ct=(x.mem[myId].ct|0)+20;x.mem[myId].r=P.r}})},P.st<200);
  if(lead){const d=EL('div','bprow'),inp=EL('input','pin');inp.maxLength=60;inp.placeholder='修改宗門公告';const b=EL('button','gbtn','發布');b.onclick=()=>{const t=inp.value.trim().slice(0,60);if(t)gdMut(x=>{x.nt=t})};d.append(inp,b);p.append(d)}
  p.append(EL('h4',null,`成員（${Object.keys(g.mem).length}/30）`));for(const[u,m]of Object.entries(g.mem).sort((a,b)=>(b[1].ct|0)-(a[1].ct|0))){const s=SECTS[Math.max(0,Math.min(5,m.s|0))];row(p,`${u===g.ld?'宗主 ':''}【${s.n}】${str(m.n,8)}`,`${realmName(Math.max(0,Math.min(27,m.r|0)))} · 貢獻 ${m.ct|0}`,null,null,0,s.c)}
  p.append(EL('div','sm','聊天列左邊的頻道按鈕可切換到「宗門」頻道。'));const lv=EL('button','gbtn wide','退出宗門');lv.onclick=()=>ask('退出宗門',lead?'你是宗主，退出後由貢獻最高的成員接任；若沒有其他成員，宗門將解散。':'確定要退出宗門嗎？',async()=>{try{const ref=db.collection('guilds').doc(P.gd.id),s=await ref.get();if(s.exists){const x=JSON.parse(JSON.stringify(s.data()));delete x.mem[myId];const rest=Object.entries(x.mem);if(!rest.length)await ref.delete();else{if(x.ld===myId){rest.sort((a,b)=>(b[1].ct|0)-(a[1].ct|0));x.ld=rest[0][0];x.ldn=rest[0][1].n}await ref.set(x)}}}catch(e){}P.gd=null;gdDoc=null;dirty=true;save();updRank();sendMe(true);gdLoad()},'確定','取消');p.append(lv)}
/* 組隊 */
function rPt(p){p.append(EL('div','rl',myPt?`隊伍 ${party().length+1} 人`:'尚未組隊'),EL('div','sm','同一區的隊友每人讓你的修為 +10%（最多 +30%），隊友之間不會互相傷害。聊天列左邊可切換到「隊伍」頻道。'));
  if(myPt){for(const o of party())row(p,`【${SECTS[o.s].n}】${o.n}`,`${realmName(o.lv)} · ${REG[o.reg].n} · 氣血 ${o.h}%`,null,null,0,SECTS[o.s].c);const b=EL('button','gbtn wide','離開隊伍');b.onclick=()=>{myPt='';sendMe(true);sys('【組隊】你離開了隊伍。');renderSp()};p.append(b)}
  p.append(EL('h4',null,'在線道友'));if(!peers.size)p.append(EL('div','sm','目前沒有其他在線的道友。邀請朋友一起進來，就能組隊、PK、結道侶。'));
  for(const[k,o]of peers)row(p,`【${SECTS[o.s].n}】${o.n}`,`${realmName(o.lv)} · ${REG[o.reg].n}${o.q>=100?' · 紅名':''}`,'互動',()=>{$('sp').classList.remove('on');openPm(k)},false,o.q>=100?'#ff5a6a':SECTS[o.s].c)}
/* 好友與私訊 */
function socStart(){if(!db||!myId)return;try{db.collection('mail').where('to','==',myId).onSnapshot(s=>{for(const d of s.docs){const m=d.data();if(!m||typeof m.t!=='string'||typeof m.id!=='string')continue;const t=m.t.slice(0,60),fn=str(m.fn,8)||'道友';P.pm.push({u:str(m.from,80),n:fn,t,me:0,ts:Date.now()});while(P.pm.length>60)P.pm.shift();addLog(fn,t,'#ffb3d1','m');dirty=true;db.collection('mail').doc(m.id).delete().catch(()=>{})}if(spT==='fr')renderSp()},()=>{})}catch(e){}
  setTimeout(()=>{if(P.gd)gdLoad();warLoad();rankPush()},1500)}
function rFr(p){if(pmTo){const f=pmTo;const back=EL('button','gbtn sm2','‹ 返回');back.onclick=()=>{pmTo=null;renderSp()};p.append(back,EL('h4',null,`與 ${f.n} 的傳音`));const box=EL('div','pmbox');for(const m of P.pm.filter(m=>m.u===f.u)){const l=EL('div',m.me?'pmme':'pmhe',m.t);box.append(l)}if(!box.childNodes.length)box.append(EL('div','sm','還沒有訊息。對方不在線也收得到。'));p.append(box);
    const r=EL('div','bprow'),inp=EL('input','pin');inp.maxLength=60;inp.placeholder='輸入傳音…';const b=EL('button','gbtn','送出');b.onclick=async()=>{const t=inp.value.trim().slice(0,60);if(!t||needDb(EL('div')))return;const id=myId+'_'+Date.now();try{await db.collection('mail').doc(id).set({id,to:f.u,from:myId,fn:me.n,t,ts:Date.now()});P.pm.push({u:f.u,n:f.n,t,me:1,ts:Date.now()});while(P.pm.length>60)P.pm.shift();dirty=true;renderSp()}catch(e){sys('【傳音】送出失敗。')}};r.append(inp,b);p.append(r);requestAnimationFrame(()=>{box.scrollTop=box.scrollHeight});return}
  p.append(EL('div','rl',`好友 ${P.fr.length} / 50`),EL('div','sm','在「組隊」分頁的在線道友名單，或直接點地圖上的玩家，就能加好友。'));if(!P.fr.length)p.append(EL('div','sm','還沒有好友。'));
  for(const f of P.fr){const o=[...peers.values()].find(o=>o.u===f.u),s=SECTS[f.s|0],r=row(p,`【${s.n}】${f.n}`,o?`在線 · ${REG[o.reg].n} · ${realmName(o.lv)}`:'離線','傳音',()=>{pmTo=f;renderSp()},false,s.c);const d=EL('button','gbtn sm2','刪除');d.onclick=()=>ask('刪除好友',`確定刪除好友 ${f.n}？`,()=>{P.fr=P.fr.filter(x=>x!==f);dirty=true;renderSp()},'確定','取消');r.append(d)}}
/* 道侶 */
function rDao(p){if(!P.dao){p.append(EL('div','rl','尚無道侶'),EL('div','sm','築基期以上可結道侶。點地圖上的玩家，或到「組隊」分頁的在線道友名單選「互動 → 結為道侶」，對方答應後即可結成。'),EL('div','sm','道侶同區相伴（距離 5 格內）：修為 +50%。每日可雙修一次：獲得大量修為，道侶在身邊時效果加倍。'));return}
  const d=P.dao,o=daoPeer(),near=daoNear(),s=SECTS[d.s|0];p.append(EL('div','rl',`道侶：${d.n}`),EL('div','sm',o?`在線 · ${REG[o.reg].n}${near?' · 就在身邊（修為 +50%）':''}`:'離線'));
  const g=Math.round(need(P.r)*(near?.08:.04));row(p,'雙修',`每日一次 · 修為 +${g}${near?'（道侶在身邊，效果加倍）':'（道侶在身邊時加倍）'}`,d.d===today()?'今日已雙修':'開始雙修',()=>{d.d=today();addXp(g);sys(`【雙修】你與 ${d.n} 靈力交融，修為 +${g}。`);sfx('up');dirty=true;renderSp()},d.d===today(),s.c);
  const b=EL('button','gbtn wide','解除道侶關係');b.onclick=()=>ask('解除道侶','確定要與道侶分道揚鑣嗎？',()=>{const o2=daoPeer();if(o2)sendEv(o2.sid,'daoend');P.dao=null;dirty=true;sys('【道侶】你們解除了道侶關係。');renderSp()},'確定','取消');p.append(b)}
/* 陣營戰 */
REG.war={n:'陣營戰場',b:'tower',R:13,min:4,lv:[4,5],d:'正反兩派交鋒之地',mx:-99,my:-99,sx:.5,sy:9.5};NPCDEF.war=[];
const WARRW=[[20,{st:200}],[60,{xd:10,st:300}],[150,{pill:1,st:500}],[400,{item:3,st:1000}]];
function warInit(){if(P.war.d!==today())P.war={d:today(),pts:0,got:[]}}
function warAdd(n){warInit();n*=warNow();P.war.pts+=n;ft(me.x,me.y-.8,`戰功 +${n}`,'#ffb15c',1);dirty=true;if(db&&myId&&Date.now()-warPush>15000){warPush=Date.now();db.collection('war').doc(myId).set({d:today(),f:facN(P.fac),pts:P.war.pts,n:me.n}).catch(()=>{})}}
async function warLoad(){if(!db||!myId)return;try{const s=await db.collection('war').get(),t=[0,0,0];for(const d of s.docs){const x=d.data();if(x&&x.d===today()&&(x.f===1||x.f===2))t[x.f]+=Math.max(0,Math.min(1e6,+x.pts||0))}warTally=t;warLead=t[1]>t[2]?1:t[2]>t[1]?2:0}catch(e){}if(spT==='war')renderSp()}
function warEnter(){if(!P.fac||trib)return;$('sp').classList.remove('on');REG.war.lv=[Math.max(0,P.r-1),P.r];teleport('war');sys(`【陣營戰】你踏入戰場。擊敗${P.fac==='正派'?'噬魂仙閣':'仙城執法'}弟子與敵對玩家可得戰功。`)}
function warTick(dt){if(curReg!=='war'||!P)return;if(mobs.filter(m=>m.fs&&m.hp>0).length>=6||Math.random()>dt*1.2)return;const a=Math.random()*7,d=rnd(5,10),x=Math.max(-11,Math.min(11,me.x+Math.cos(a)*d)),y=Math.max(-11,Math.min(11,me.y+Math.sin(a)*d));if(blocked(x,y)||Math.hypot(x-me.x,y-me.y)<3)return;
  const el=Math.random()<.12,lv=Math.max(0,P.r-(el?0:1)),en=P.fac==='正派',m={id:++mobN,x,y,hx:x,hy:y,t:'grass',k:0,el,lv,cd:1,d:1,ag:0,slow:0,burn:0,wt:0,wx:x,wy:y,fs:1,hero:{n:(en?'噬魂':'執法')+(el?'護法':'弟子'),s:Math.floor(Math.random()*6),g:Math.random()<.5?1:0,d:1,m:0,q:en?100:0}};
  m.mhp=Math.round(60*Math.pow(1.35,lv)*(el?4:1.3));m.hp=m.mhp;m.atk=8*Math.pow(1.3,lv)*(el?1.6:1.1);m.def=2*Math.pow(1.28,lv);mobs.push(m)}
function drawSoldier(m,t){const h=m.hero,{sx,sy}=toScreen(m.x,m.y);h.x=m.x;h.y=m.y;h.d=m.d;h.m=m.ag?1:0;if(m.id===tgtId){cx.strokeStyle='rgba(255,107,129,.9)';cx.lineWidth=2;cx.beginPath();cx.ellipse(sx,sy,22,9,0,0,7);cx.stroke()}
  if(m.el)glow(sx,sy-40,46,'rgba(255,90,90,.3)');drawChar(h,t,0);const w=44,y0=sy-134;cx.fillStyle='rgba(10,8,30,.8)';cx.fillRect(sx-w/2,y0,w,4);cx.fillStyle=m.el?'#ff7a55':'#ff6b81';cx.fillRect(sx-w/2,y0,w*Math.max(0,m.hp/m.mhp),4);
  if(performance.now()-(m.hitT||0)<120)glow(sx,sy-40,34,'rgba(255,255,255,.5)')}
function rWar(p){if(!P.fac){p.append(EL('div','rl','尚未選擇陣營'),EL('div','sm','境界達到築基後，主線劇情會讓你選擇加入正派（守護無夜仙城）或反派（噬魂仙閣）。選定後即可參加陣營戰。'));return}
  warInit();const w=warNow();p.append(EL('div','rl',`${P.fac} · 今日戰功 ${P.war.pts}`),EL('div','sm',w===3?'每週大戰進行中：戰功 ×3！':w===2?'每日小戰進行中：戰功 ×2！':'每日小戰 20:00–20:30（戰功 ×2）· 每週大戰 週六 20:00–21:00（戰功 ×3）'));
  if(warTally)p.append(EL('div','sm',`今日戰況：正派 ${warTally[1]} ： 反派 ${warTally[2]}${warLead?` · ${FACS[warLead]}領先（全員修為 +5%）`:''}`));
  const b=EL('button','gbtn wide',curReg==='war'?'你已在戰場中':'進入陣營戰場');b.disabled=curReg==='war';b.onclick=warEnter;p.append(b,EL('div','sm','戰場隨時開放。擊敗敵方弟子 +1、護法 +5、敵對玩家 +10。活動期間同陣營不能互相攻擊。'),EL('h4',null,'每日戰功獎勵'));
  WARRW.forEach(([n,rw],i)=>row(p,`戰功 ${n}`,rwText(rw),P.war.got.includes(i)?'已領取':'領取',()=>{P.war.got.push(i);giveRw(rw);renderSp()},P.war.pts<n||P.war.got.includes(i)))}
$('navSect').addEventListener('click',()=>{const on=$('sp').classList.contains('on')&&spG==='soc';if(on)$('sp').classList.remove('on');else openSp('soc')});
$('navCity').addEventListener('click',()=>{const on=$('sp').classList.contains('on')&&spG==='city';if(on)$('sp').classList.remove('on');else openSp('city')});
