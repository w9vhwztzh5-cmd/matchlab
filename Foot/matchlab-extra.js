/* MatchLab 10.2.1 — Couverture mondiale : toutes les compétitions ESPN + complément SofaScore.
   Fichier à placer à côté d'index.html et à charger avec : <script src="matchlab-extra.js"></script> */
(function(){'use strict';
if(window.__MLX)return;window.__MLX=true;
const _fetch=window.fetch.bind(window);
const SITE='https://site.api.espn.com/apis/site/v2/sports/soccer/';
const STAND='https://site.api.espn.com/apis/v2/sports/soccer/';
const CORE='https://sports.core.api.espn.com/v2/sports/soccer/leagues?limit=1000';
const SS='https://api.sofascore.com/api/v1/';
const LS=k=>{try{return JSON.parse(localStorage.getItem(k))}catch(e){return null}};
const LSS=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}};
const cfg=Object.assign({espnAll:true,sofa:true,proOnly:true,skipOff:true},LS('mlx-cfg')||{});
const saveCfg=()=>LSS('mlx-cfg',cfg);
const CAT=new Set(('all esp.copa_del_rey esp.1 esp.2 eng.1 eng.2 eng.fa eng.league_cup ita.1 ita.2 ita.coppa_italia ger.1 ger.2 ger.dfb_pokal fra.1 fra.2 fra.coupe_de_france bel.1 por.1 ned.1 sco.1 tur.1 gre.1 aut.1 den.1 nor.1 swe.1 rus.1 usa.1 usa.usl.1 usa.open mex.1 mex.2 arg.1 arg.copa bra.1 bra.2 bra.copa_do_brazil col.1 chi.1 per.1 uru.1 ecu.1 par.1 rsa.1 nga.1 gha.1 ksa.1 ksa.kings.cup jpn.1 chn.1 ind.1 tha.1 mys.1 idn.1 aus.1 sgp.1 uefa.champions uefa.europa uefa.europa.conf conmebol.libertadores conmebol.sudamericana concacaf.champions concacaf.leagues.cup afc.champions afc.cup caf.champions caf.confed fifa.cwc fifa.intercontinental_cup fifa.world fifa.worldq fifa.worldq.uefa fifa.worldq.caf fifa.worldq.afc fifa.worldq.concacaf fifa.worldq.conmebol fifa.friendly uefa.nations uefa.euro uefa.euroq conmebol.america concacaf.gold concacaf.nations.league caf.nations caf.nations_qual afc.asian.cup fifa.olympics fifa.world.u20 uefa.euro_u21 fifa.wwc fifa.friendly.w uefa.wchampions uefa.weuro usa.nwsl eng.w.1 esp.w.1 fra.w.1 aus.w.1 concacaf.w.gold arg.2 bol.1 ven.1 crc.1 hon.1 gua.1 slv.1 bra.camp.paulista bra.camp.carioca bra.camp.mineiro bra.camp.gaucho conmebol.recopa').split(' '));
const FALLBACK=('aff.championship afc.cupq afc.saff.championship kor.1 kor.2 jpn.2 jpn.3 chn.2 ind.2 tha.2 idn.2 vie.1 vie.2 hkg.1 phi.1 mya.1 khm.1 uae.1 qat.1 kuw.1 bhr.1 omn.1 jor.1 irn.1 irq.1 uzb.1 aus.cup nzl.1 '+
 'eng.3 eng.4 eng.5 eng.trophy eng.charity sco.2 sco.3 sco.4 sco.tennents sco.cis sco.challenge wal.1 nir.1 irl.1 irl.2 esp.super_cup ita.super_cup ger.3 ger.super_cup fra.3 fra.super_cup ned.2 ned.cup ned.supercup por.2 por.taca.portugal por.liga_cup bel.2 bel.cup tur.2 tur.cup gre.cup aut.2 aut.cup sui.1 sui.2 cze.1 svk.1 pol.1 pol.2 hun.1 rou.1 bul.1 srb.1 cro.1 svn.1 cyp.1 isr.1 ukr.1 blr.1 fin.1 isl.1 den.2 nor.2 swe.2 rus.2 rus.cup '+
 'uefa.champions_qual uefa.europa_qual uefa.europa.conf_qual uefa.super_cup club.friendly fifa.worldq.ofc '+
 'can.1 usa.usl.l1 usa.nwsl.cup mex.copa_mx arg.copa_lpf arg.3 bra.3 bra.4 col.2 col.copa chi.2 chi.copa_chi per.2 uru.2 ecu.2 par.2 pan.1 jam.1 nca.1 dom.1 hai.1 tri.1 concacaf.central_american_cup '+
 'rsa.2 egy.1 mar.1 tun.1 alg.1 ken.1 uga.1 zam.1 zim.1 tan.1 civ.1 sen.1 cmr.1 caf.championship').split(' ');
const YOUTH=/u-?\d{2}(?![0-9])/i;
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const jres=(o,s=200)=>new Response(JSON.stringify(o),{status:s,headers:{'Content-Type':'application/json'}});
function withTimeout(p,ms){return Promise.race([p,new Promise((_,rej)=>setTimeout(()=>rej(Error('délai dépassé')),ms))])}
let ssDirectKO=false;
async function getJSON(url,{timeout=12000,sofa=false}={}){const one=async u=>{const r=await withTimeout(_fetch(u,{cache:'no-store',headers:{'Accept':'application/json'}}),timeout);if(!r.ok)throw Error('HTTP '+r.status);return r.json()};
 const viaProxy=()=>{const px=(window.ML8&&window.ML8.cfg&&window.ML8.cfg.proxy)||'https://proxy.cors.dev/{url}';const u=px.includes('{url}')?px.replace('{url}',px.includes('?')?encodeURIComponent(url):url):px+url;return one(u)};
 if(sofa&&ssDirectKO)return viaProxy();
 try{return await one(url)}catch(e){if(sofa)ssDirectKO=true;return viaProxy()}}
async function pool(items,n,fn){let i=0;await Promise.all(Array.from({length:Math.min(n,items.length)},async()=>{while(i<items.length){const x=items[i++];try{await fn(x)}catch(e){}}}))}
/* ---------- saisons ESPN ---------- */
const SEAS=LS('mlx-season')||{},BAD=LS('mlx-bad')||{};let seasDirty=null;
function learn(slug,j){try{if(j&&(j.code>=400||(j.error&&!j.events))){markBad(slug);return}const L=j&&j.leagues&&j.leagues[0];if(!L)return;const s=Date.parse(L.season&&L.season.startDate),e=Date.parse(L.season&&L.season.endDate);SEAS[slug]={s:isFinite(s)?s:null,e:isFinite(e)?e:null,t:Date.now()};clearTimeout(seasDirty);seasDirty=setTimeout(()=>LSS('mlx-season',SEAS),1500)}catch(x){}}
function markBad(slug){if(slug==='all')return;BAD[slug]=Date.now();LSS('mlx-bad',BAD)}
const isBad=s=>BAD[s]&&Date.now()-BAD[s]<7*864e5;
const ymdMs=y=>Date.parse(y.slice(0,4)+'-'+y.slice(4,6)+'-'+y.slice(6,8)+'T12:00:00Z');
function shouldSkip(slug,ymd){if(!cfg.skipOff||slug==='all')return false;const i=SEAS[slug];if(!i||Date.now()-i.t>20*3600e3)return false;const d=ymdMs(ymd);if(i.e&&d>i.e+3*864e5)return true;if(i.s&&d<i.s-3*864e5)return true;return false}
/* ---------- anti-doublons ---------- */
const STOP=new Set(['fc','cf','afc','sc','ac','as','cd','ud','sd','club','de','del','la','le','the','fk','sk','if','bk','sv','real','city','united','utd','sporting','athletic','atletico','deportivo','football','futbol','calcio','san','santa','cs','ca','nk','al']);
function toks(s){return String(s||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z0-9 ]/g,' ').split(/\s+/).filter(t=>t&&!STOP.has(t))}
function teamEq(a,b){const A=toks(a),B=toks(b);if(!A.length||!B.length)return false;if(A.join(' ')===B.join(' '))return true;return A.some(x=>x.length>=4&&B.some(y=>y.length>=4&&(x===y||x.startsWith(y)||y.startsWith(x))))}
const SEEN=[];
function seenAdd(j){try{for(const e of (j&&j.events)||[]){const co=(e.competitions&&e.competitions[0]&&e.competitions[0].competitors)||[];const h=co.find(x=>x.homeAway==='home')||co[0],a=co.find(x=>x.homeAway==='away')||co[1];if(h&&a)SEEN.push({h:(h.team&&(h.team.displayName||h.team.name))||'',a:(a.team&&(a.team.displayName||a.team.name))||'',t:Date.parse(e.date)})}if(SEEN.length>6000)SEEN.splice(0,SEEN.length-6000)}catch(x){}}
function isDup(h,a,t){return SEEN.some(s=>Math.abs(s.t-t)<=3*3600e3&&((teamEq(s.h,h)&&teamEq(s.a,a))||(teamEq(s.h,a)&&teamEq(s.a,h))))}
/* ---------- suivi des requêtes ESPN ---------- */
let pend=0,lastActivity=Date.now();
function track(slug,p){pend++;lastActivity=Date.now();return p.then(r=>{if(r.ok){r.clone().json().then(j=>{learn(slug,j);seenAdd(j)}).catch(()=>{}).finally(()=>{pend--;lastActivity=Date.now()})}else{if(r.status===400||r.status===404)markBad(slug);pend--;lastActivity=Date.now()}return r},e=>{pend--;lastActivity=Date.now();throw e})}
/* ---------- annuaire ESPN ---------- */
let llP=null;function leagueList(){if(!llP)llP=leagueList0().finally(()=>setTimeout(()=>{llP=null},60000));return llP}
async function leagueList0(){const c=LS('mlx-leagues');if(c&&Date.now()-c.t<7*864e5&&c.list&&c.list.length>30)return c.list;let list=[];
 try{const j=await getJSON(CORE,{timeout:12000});for(const it of j.items||[]){const m=String(it.$ref||'').match(/\/leagues\/([^/?]+)/);if(m)list.push(decodeURIComponent(m[1]))}}catch(e){}
 if(list.length>30){list=[...new Set([...list,...FALLBACK])];LSS('mlx-leagues',{t:Date.now(),list});return list}
 return FALLBACK.slice()}
const exCache=new Map();
async function extraESPN(ymd){const all=await leagueList();const list=all.filter(s=>!CAT.has(s)&&!YOUTH.test(s)&&!isBad(s)&&!shouldSkip(s,ymd));const out=[];
 await pool(list,8,async s=>{const k=s+'|'+ymd;let c=exCache.get(k);if(!c||Date.now()-c.t>90000){const r=await withTimeout(_fetch(SITE+encodeURIComponent(s)+'/scoreboard?dates='+ymd,{cache:'no-store'}),9000);if(!r.ok){if(r.status===400||r.status===404)markBad(s);return}const j=await r.json();learn(s,j);c={t:Date.now(),j};exCache.set(k,c)}
  const L=(c.j.leagues&&c.j.leagues[0])||{};for(const e of c.j.events||[])out.push(Object.assign({},e,{league:{slug:s,name:L.name||L.abbreviation||s,abbreviation:L.abbreviation||''}}))});
 seenAdd({events:out});return out}
/* ---------- SofaScore ---------- */
const META=new Map();const KNOWN=LS('mlx-ss-known')||{};const ODDS=new Map();
function remember(id){const m=META.get(String(id));if(!m)return;KNOWN[id]=m;const ks=Object.keys(KNOWN);if(ks.length>300)ks.sort((a,b)=>KNOWN[a].ts-KNOWN[b].ts).slice(0,ks.length-300).forEach(k=>delete KNOWN[k]);LSS('mlx-ss-known',KNOWN)}
const JUNK=/\bu-?(1[3-9]|2[0-3])\b|under[ -]?(1[3-9]|2[0-3])|youth|junior|juvenil|primavera|sub-?(1[3-9]|2[0-3])\b|amateur|reserve league|esoccer|e-?football|e-?sports|cyber|simulated|virtual|futsal|beach|indoor|kings league|baller league|7v7|5v5/i;
function keepSS(e){const st=e.status&&e.status.type;if(st==='canceled')return false;if(!cfg.proOnly)return true;const T=e.tournament||{},txt=[T.name,T.uniqueTournament&&T.uniqueTournament.name,T.category&&T.category.name].join(' ');if(JUNK.test(txt))return false;if((e.homeTeam&&e.homeTeam.gender)==='F'||/women|femin|frauen|damen|w-league|wsl\b/i.test(txt))return false;if(/\b(u-?\d{2}|youth)\b/i.test((e.homeTeam&&e.homeTeam.name)||''))return false;return true}
function frac(v){if(v==null)return null;const m=String(v).match(/^\s*(\d+)\s*\/\s*(\d+)\s*$/);if(m)return 1+Number(m[1])/Number(m[2]);const n=Number(v);return n>1?n:null}
function oddsFrom(mk){const all=[];(function walk(o,d){if(!o||typeof o!=='object'||d>4)return;if(Array.isArray(o.choices))all.push(o);for(const k in o)if(o[k]&&typeof o[k]==='object')walk(o[k],d+1)})(mk,0);
 for(const m of all){const g=n=>{const c=m.choices.find(c=>String(c.name).toUpperCase()===n);return c?frac(c.fractionalValue!=null?c.fractionalValue:(c.decimalValue!=null?c.decimalValue:c.value)):null};const h=g('1'),d=g('X'),a=g('2');if(h&&d&&a)return {h,d,a}}return null}
const espnOdds=o=>o?[{provider:{name:'SofaScore'},homeTeamOdds:{moneyLine:o.h},awayTeamOdds:{moneyLine:o.a},drawOdds:{moneyLine:o.d}}]:undefined;
function ssMinute(e){const d=String((e.status&&e.status.description)||'').toLowerCase(),cps=e.time&&e.time.currentPeriodStartTimestamp;if(/half ?time|pause/.test(d))return 45;const base=/2nd|second/.test(d)?45:/extra|overtime|prolong/.test(d)?90:0;if(!cps)return null;const m=base+Math.floor((Date.now()/1000-cps)/60)+1;return Math.max(1,Math.min(base+(base>=90?30:50),m))}
function ssToESPN(e){const T=e.tournament||{},U=T.uniqueTournament||{},ut=String(U.id||T.id||0),cat=(T.category&&T.category.name)||'';
 const name=(U.name||T.name||'Compétition')+(cat&&!/world|international|europe|asia|africa|america/i.test(cat)&&!(U.name||'').toLowerCase().includes(cat.toLowerCase())?' · '+cat:'');
 const st=e.status&&e.status.type,state=st==='inprogress'?'in':st==='finished'?'post':'pre',min=state==='in'?ssMinute(e):null,desc=String((e.status&&e.status.description)||'');
 META.set(String(e.id),{ut,ts:e.startTimestamp,season:e.season&&e.season.id,h:e.homeTeam&&e.homeTeam.id,a:e.awayTeam&&e.awayTeam.id});
 const sc=x=>state==='pre'?undefined:String(x&&x.current!=null?x.current:(x&&x.display!=null?x.display:0));
 const short=state==='in'?(/half ?time/i.test(desc)?'MT':(min!=null?min+"'":'En cours')):state==='post'?'Terminé':(st==='postponed'?'Reporté':(st==='interrupted'||st==='suspended')?'Interrompu':'');
 return {id:'ss'+e.id,uid:'ss:'+e.id,date:new Date(e.startTimestamp*1000).toISOString(),league:{slug:'sofa.'+ut,name,abbreviation:''},
  status:{displayClock:min!=null?min+"'":'',type:{state,completed:state==='post',shortDetail:short,detail:short}},
  competitions:[{neutralSite:false,competitors:[{homeAway:'home',team:{id:String(e.homeTeam&&e.homeTeam.id),displayName:(e.homeTeam&&e.homeTeam.name)||'Domicile'},score:sc(e.homeScore)},{homeAway:'away',team:{id:String(e.awayTeam&&e.awayTeam.id),displayName:(e.awayTeam&&e.awayTeam.name)||'Extérieur'},score:sc(e.awayScore)}],odds:espnOdds(ODDS.get(String(e.id)))}]}}
const ssDay=new Map(),ssEv=new Map();
const dash=y=>y.slice(0,4)+'-'+y.slice(4,6)+'-'+y.slice(6,8);
function ymdAdd(y,n){const d=new Date(ymdMs(y));d.setUTCDate(d.getUTCDate()+n);return d.toISOString().slice(0,10).replace(/-/g,'')}
async function ssSched(y){const c=ssDay.get(y);if(c&&Date.now()-c.t<4*60e3)return c.v;const j=await getJSON(SS+'sport/football/scheduled-events/'+dash(y),{timeout:20000,sofa:true});const v=j.events||[];ssDay.set(y,{t:Date.now(),v});return v}
async function ssDayOdds(y){try{const j=await getJSON(SS+'sport/football/odds/1/'+dash(y),{timeout:12000,sofa:true});const o=j.odds||{};for(const k in o){const r=oddsFrom(o[k]);if(r)ODDS.set(String(k),r)}}catch(e){}}
async function sofaDay(y){const [ev]=await Promise.all([ssSched(y),ssDayOdds(y)]);return ev.filter(keepSS).map(ssToESPN)}
async function ssEvent(id){const c=ssEv.get(id);if(c&&Date.now()-c.t<15000)return c.v;const j=await getJSON(SS+'event/'+id,{sofa:true});const v=j.event;if(v){ssEv.set(id,{t:Date.now(),v});ssToESPN(v)}return v}
const localDay=ts=>{const d=new Date(ts*1000);return Math.round(Date.UTC(d.getFullYear(),d.getMonth(),d.getDate())/864e5)};
async function ssScoreboard(ut,y){const day=Math.round(Date.UTC(+y.slice(0,4),+y.slice(4,6)-1,+y.slice(6,8))/864e5),ids=new Set();
 for(const [id,m] of Object.entries(KNOWN))if(String(m.ut)===ut&&Math.abs(localDay(m.ts)-day)<=1)ids.add(id);
 if(!ids.size)for(const [id,m] of META)if(String(m.ut)===ut&&Math.abs(localDay(m.ts)-day)<=1)ids.add(id);
 let evs=[];if(ids.size&&ids.size<=12){const r=await Promise.allSettled([...ids].map(ssEvent));evs=r.filter(x=>x.status==='fulfilled'&&x.value).map(x=>x.value)}
 else{const r=await Promise.allSettled([ssSched(y),ssSched(ymdAdd(y,-1))]);const seen=new Set();evs=r.flatMap(x=>x.status==='fulfilled'?x.value:[]).filter(e=>String((e.tournament&&e.tournament.uniqueTournament&&e.tournament.uniqueTournament.id)||(e.tournament&&e.tournament.id))===ut&&!seen.has(e.id)&&seen.add(e.id))}
 return {events:evs.filter(e=>(e.status&&e.status.type)!=='canceled').map(ssToESPN)}}
function setSelOdds(id,r){ODDS.set(String(id),r);const s=window.__ML_SEL;if(s&&s.id==='ss'+id&&!s.odds){s.odds={provider:'SofaScore',home:r.h,draw:r.d,away:r.a};return true}return false}
function reEstimate(fid){const s=window.__ML_SEL;if(s&&s.id===fid){const inp=document.querySelector('#xOdds');if(inp)setTimeout(()=>inp.dispatchEvent(new Event('input',{bubbles:true})),200)}}
async function ssSummary(id){let e=null;try{e=await ssEvent(id)}catch(x){}const m=META.get(String(id))||KNOWN[id]||{};const hid=String((e&&e.homeTeam&&e.homeTeam.id)||m.h||''),aid=String((e&&e.awayTeam&&e.awayTeam.id)||m.a||'');remember(id);
 const [st,lu]=await Promise.allSettled([getJSON(SS+'event/'+id+'/statistics',{sofa:true}),getJSON(SS+'event/'+id+'/lineups',{sofa:true})]);
 const out={boxscore:{teams:[]},rosters:[],header:{}};
 if(st.status==='fulfilled'){const per=st.value.statistics||[],P=per.find(p=>p.period==='ALL')||per[0],items=((P&&P.groups)||[]).flatMap(g=>g.statisticsItems||[]);const side=k=>items.map(it=>({name:it.name,value:it[k+'Value']!=null?it[k+'Value']:it[k]}));
  if(items.length)out.boxscore.teams=[{homeAway:'home',team:{id:hid},statistics:side('home')},{homeAway:'away',team:{id:aid},statistics:side('away')}]}
 if(lu.status==='fulfilled'){const L=lu.value,conf=!!L.confirmed;for(const [k,tid] of [['home',hid],['away',aid]]){const T=L[k];if(!T)continue;
  out.rosters.push({homeAway:k,team:{id:tid,displayName:''},formation:conf?(T.formation||''):'',roster:(T.players||[]).map((p,i)=>({athlete:{shortName:(p.player&&(p.player.shortName||p.player.name))||'?',displayName:(p.player&&p.player.name)||''},jersey:String(p.shirtNumber!=null?p.shirtNumber:(p.jerseyNumber!=null?p.jerseyNumber:((p.player&&p.player.jerseyNumber)||''))),position:{abbreviation:p.position||(p.player&&p.player.position)||''},formationPlace:p.substitute?0:i+1,starter:conf&&!p.substitute,subbedIn:false,subbedOut:false}))})}}
 return out}
async function ssStandings(ut){let sid=null;for(const m of META.values())if(String(m.ut)===ut&&m.season){sid=m.season;break}if(!sid)for(const m of Object.values(KNOWN))if(String(m.ut)===ut&&m.season){sid=m.season;break}if(!sid)return {};
 const j=await getJSON(SS+'unique-tournament/'+ut+'/season/'+sid+'/standings/total',{sofa:true});const rows=(j.standings||[]).flatMap(s=>s.rows||[]);
 return {children:[{standings:{entries:rows.map(r=>({team:{id:String(r.team&&r.team.id)},stats:[{name:'gamesPlayed',value:r.matches},{name:'pointsFor',value:r.scoresFor},{name:'pointsAgainst',value:r.scoresAgainst}]}))}}]}}
async function ssSchedule(tid){const j=await getJSON(SS+'team/'+tid+'/events/last/0',{sofa:true});
 return {events:(j.events||[]).filter(e=>e.status&&e.status.type==='finished').map(e=>({date:new Date(e.startTimestamp*1000).toISOString(),competitions:[{status:{type:{completed:true}},competitors:[{team:{id:String(e.homeTeam.id)},score:e.homeScore&&e.homeScore.current},{team:{id:String(e.awayTeam.id)},score:e.awayScore&&e.awayScore.current}]}]}))}}
async function sofaRoute(slug,kind,team,url){const ut=slug.slice(5);try{
 if(kind==='scoreboard'){const y=(url.match(/dates=(\d{8})/)||[])[1]||new Date().toISOString().slice(0,10).replace(/-/g,'');return jres(await ssScoreboard(ut,y))}
 if(kind==='summary'){const id=((url.match(/event=ss(\d+)/)||[])[1]);if(!id)return jres({},404);return jres(await ssSummary(id))}
 if(kind==='standings')return jres(await ssStandings(ut));
 if(team)return jres(await ssSchedule(decodeURIComponent(team)));
 }catch(e){return jres({error:String(e.message||e)},502)}return jres({},404)}
/* ---------- requête « all » enrichie ---------- */
const stat={espn:{},sofa:{},sofaErr:null,busy:0};
async function allRoute(input,init,y){let base={events:[],leagues:[]};
 try{const r=await track('all',_fetch(input,init));if(r.ok)base=await r.clone().json()}catch(e){}
 stat.busy++;renderStat();let ex=[],so=[];
 await Promise.all([cfg.espnAll?extraESPN(y).then(a=>{ex=a}).catch(()=>{}):null,cfg.sofa?sofaDay(y).then(a=>{so=a;stat.sofaErr=null}).catch(e=>{stat.sofaErr=e.message||'inaccessible'}):null]);
 const t0=Date.now();while(Date.now()-t0<20000){if(pend<=0&&Date.now()-lastActivity>600)break;await sleep(200)}
 const keep=so.filter(e=>{const co=e.competitions[0].competitors;return !isDup(co[0].team.displayName,co[1].team.displayName,Date.parse(e.date))});
 stat.espn[y]=ex.length;stat.sofa[y]=keep.length;stat.busy--;renderStat();
 base.events=[...(base.events||[]),...ex,...keep];return jres(base)}
/* ---------- interception de fetch ---------- */
window.fetch=function(input,init){let url='';try{url=typeof input==='string'?input:(input&&input.url)||''}catch(e){}
 try{const isSite=url.startsWith(SITE),isStand=url.startsWith(STAND);if(isSite||isStand){const rest=url.slice(isSite?SITE.length:STAND.length);const m=rest.match(/^([^/?]+)\/(scoreboard|summary|standings|teams\/([^/?]+)\/schedule)/);
  if(m){const slug=decodeURIComponent(m[1]),kind=m[2].startsWith('teams')?'schedule':m[2];
   if(slug.startsWith('sofa.'))return sofaRoute(slug,kind,m[3],url);
   if(kind==='scoreboard'){const y=(url.match(/dates=(\d{8})/)||[])[1];if(y&&slug==='all')return allRoute(input,init,y);if(y&&(isBad(slug)||shouldSkip(slug,y)))return Promise.resolve(jres({events:[],leagues:[]}));return track(slug,_fetch(input,init))}}}}catch(e){}
 return _fetch(input,init)};
/* ---------- 10.2.1 : modèle SofaScore + le prono ne reste jamais bloqué ---------- */
const SSM=new Map();let selWatch='';
async function ssModel(f){const id=String(f.id).slice(2);if(SSM.has(f.id))return;SSM.set(f.id,null);
 try{const e=await ssEvent(id);if(!e)return;const hid=e.homeTeam.id,aid=e.awayTeam.id,ut=String((e.tournament&&e.tournament.uniqueTournament&&e.tournament.uniqueTournament.id)||(e.tournament&&e.tournament.id));
  const sel=window.__ML_SEL,wantOdds=sel&&sel.id===f.id&&!sel.odds;
  const [h,a,st,od]=await Promise.allSettled([getJSON(SS+'team/'+hid+'/events/last/0',{sofa:true}),getJSON(SS+'team/'+aid+'/events/last/0',{sofa:true}),ssStandings(ut),wantOdds?getJSON(SS+'event/'+id+'/odds/1/featured',{sofa:true}):Promise.resolve(null)]);
  const form=(r,tid)=>{if(r.status!=='fulfilled')return null;const g=(r.value.events||[]).filter(x=>x.status&&x.status.type==='finished'&&x.homeScore&&x.awayScore).sort((x,y)=>y.startTimestamp-x.startTimestamp).slice(0,10).map(x=>x.homeTeam.id===tid?[x.homeScore.current,x.awayScore.current]:[x.awayScore.current,x.homeScore.current]).filter(x=>isFinite(x[0])&&isFinite(x[1]));if(g.length<3)return null;let W=0,F=0,A=0;g.forEach((x,i)=>{const w=Math.pow(.88,i);W+=w;F+=w*x[0];A+=w*x[1]});return {n:g.length,gf:F/W,ga:A/W}};
  const fh=form(h,hid),fa=form(a,aid);const ent=st.status==='fulfilled'?((((st.value.children||[])[0]||{}).standings||{}).entries||[]):[];const tab={};let G=0,Fo=0;
  for(const x of ent){const m={};x.stats.forEach(s=>m[s.name]=Number(s.value));if(m.gamesPlayed>0){tab[x.team.id]={gp:m.gamesPlayed,gf:m.pointsFor,ga:m.pointsAgainst};G+=m.gamesPlayed;Fo+=m.pointsFor}}
  const mu=G>=10&&Fo/G>.6&&Fo/G<2.5?Fo/G:1.35,K=4;const rate=(tid,fm,k)=>{const p=[],w=[];const s=tab[String(tid)];if(s){p.push((s[k]+K*mu)/(s.gp+K));w.push(.55)}if(fm){p.push((fm[k]*fm.n+K*mu)/(fm.n+K));w.push(.45)}if(!p.length)return null;const W=w.reduce((x,y)=>x+y,0);return p.reduce((x,v,i)=>x+v*w[i],0)/W};
  const aH=rate(hid,fh,'gf'),dH=rate(hid,fh,'ga'),aA=rate(aid,fa,'gf'),dA=rate(aid,fa,'ga');
  if(![aH,dH,aA,dA].some(x=>x==null))SSM.set(f.id,{a:mu*(aH/mu)*(dA/mu)*1.12,b:mu*(aA/mu)*(dH/mu)*.9});
  if(od.status==='fulfilled'&&od.value){const r=oddsFrom(od.value);if(r)setSelOdds(id,r)}
 }catch(x){}
 reEstimate(f.id)}
setInterval(()=>{const f=window.__ML_SEL;if(f&&f.id&&f.id!==selWatch){selWatch=f.id;if(String(f.id).startsWith('ss'))ssModel(f)}},400);
function patchML8(){const M=window.ML8;if(!M)return false;if(M.__mlx)return true;M.__mlx=true;const orig=M.ensemble,origH=M.ensembleHTML;
 M.ensemble=function(o){o=o||{};const f=o.f;if(f&&String(f.id).startsWith('ss')){const m=SSM.get(f.id);if(m&&!(o.fm&&o.fm.ok))o=Object.assign({},o,{fm:{ok:true,a:m.a,b:m.b}})}
  let E=null;try{E=orig.call(this,o)}catch(x){E=null}if(E)return E;
  const a=f&&f.neutral?1.25:1.40,b=f&&f.neutral?1.25:1.10,p=M.probs(a,b);
  return {a,b,label:'base générique (aucune cote ni statistique trouvée)',sources:[{id:'base',label:'Base générique',a,b,w:0,indep:false,p}],ind:null,wInd:0,cons:'—',spread:null,signal:null,nIndep:0,bt:null,generic:true}};
 M.ensembleHTML=function(E,ext){const h=origH.call(this,E,ext);return E&&E.generic?'<div class="note warn">⚠️ <b>Aucune cote ni statistique trouvée pour ce match.</b> Les chiffres affichés sont une base générique (confiance faible). Colle les cotes 1 N 2 de ton bookmaker dans le champ du match pour obtenir un vrai prono.</div>'+h:h};return true}
if(!patchML8()){const t=setInterval(()=>{if(patchML8())clearInterval(t)},200);setTimeout(()=>clearInterval(t),15000)}
/* ---------- interface ---------- */
function renderStat(){const el=document.getElementById('mlxStat');if(!el)return;if(stat.busy){el.textContent='🌍 Recherche dans toutes les compétitions du monde…';return}
 const e=Object.values(stat.espn).reduce((a,b)=>a+b,0),s=Object.values(stat.sofa).reduce((a,b)=>a+b,0);
 el.textContent=(cfg.espnAll||cfg.sofa)?`🌍 Couverture élargie : +${e} match(s) d’autres compétitions ESPN${cfg.sofa?(stat.sofaErr?' · SofaScore inaccessible ('+stat.sofaErr+')':` · +${s} via SofaScore`):''}`:''}
function ui(){const list=document.getElementById('xList');if(list&&!document.getElementById('mlxStat')){const p=document.createElement('p');p.id='mlxStat';p.className='tiny';p.style.margin='8px 2px 0';list.parentNode.insertBefore(p,list)}
 document.querySelectorAll('.pill.secondary').forEach(x=>{if(/v10/.test(x.textContent))x.textContent='v10.2.1 · Tous les championnats'});
 const foot=document.querySelector('.foot');if(foot)foot.textContent=foot.textContent.replace(/MatchLab 10\.\d+/,'MatchLab 10.2.1');
 const set=document.getElementById('tab-settings');if(set&&!document.getElementById('mlxCard')){const c=document.createElement('div');c.className='card';c.id='mlxCard';
  c.innerHTML='<h3>🌍 Couverture des matchs</h3><div class="setgrid"><label class="checkrow"><input type="checkbox" id="mlx_espnAll"> Toutes les compétitions ESPN (≈ 220)</label><label class="checkrow"><input type="checkbox" id="mlx_sofa"> Complément SofaScore (championnats du monde entier)</label><label class="checkrow"><input type="checkbox" id="mlx_proOnly"> Football pro uniquement (sans jeunes, amateurs, e-foot)</label><label class="checkrow"><input type="checkbox" id="mlx_skipOff"> Ignorer les ligues hors saison (plus rapide)</label></div><div class="actions" style="margin-top:10px"><button class="button" type="button" id="mlxReset">🔄 Réinitialiser l’annuaire des ligues</button></div><p class="tiny" id="mlxInfo">Les matchs SofaScore apparaissent avec le nom du pays (ex. « Thai League 2 · Thailand »). Tape le pays ou la ligue dans la recherche Express.</p>';
  const first=set.querySelector('.card');if(first&&first.nextSibling)set.insertBefore(c,first.nextSibling);else set.appendChild(c);
  ['espnAll','sofa','proOnly','skipOff'].forEach(k=>{const x=document.getElementById('mlx_'+k);x.checked=!!cfg[k];x.addEventListener('change',()=>{cfg[k]=x.checked;saveCfg();ssDay.clear();exCache.clear();const b=document.getElementById('xLoad');if(b)b.click()})});
  document.getElementById('mlxReset').addEventListener('click',()=>{['mlx-leagues','mlx-season','mlx-bad'].forEach(k=>{try{localStorage.removeItem(k)}catch(e){}});for(const k in SEAS)delete SEAS[k];for(const k in BAD)delete BAD[k];exCache.clear();ssDay.clear();document.getElementById('mlxInfo').textContent='✅ Annuaire réinitialisé : il sera reconstruit au prochain chargement.';const b=document.getElementById('xLoad');if(b)b.click()})}
 renderStat()}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',ui);else ui();
window.MLX={SSM,cfg,stat,leagueList,extraESPN,sofaDay,isDup,teamEq,ssToESPN,shouldSkip};
})();
