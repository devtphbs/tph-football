const $=(s,d=document)=>d.querySelector(s), $$=(s,d=document)=>[...d.querySelectorAll(s)];
const SAVE='n10-game-v2';
const aiTeams=[
 {name:'Formula FC',initials:'FFC',colour:'#a60000',rating:72},
 {name:'Warsaw Sharks',initials:'WAR',colour:'#ffffff',rating:70},
 {name:'Stockholm City',initials:'SCI',colour:'#17007c',rating:71},
 {name:'London United',initials:'LUN',colour:'#000dff',rating:69},
 {name:'Öregrund Gräsö',initials:'ÖGR',colour:'#089900',rating:68},
 {name:'Paris Eleven',initials:'PEL',colour:'#fa7d00',rating:70},
 {name:'Malmö Wolves',initials:'MWO',colour:'#5882ff',rating:67},
 {name:'Barcelona United',initials:'BUN',colour:'#fbff02',rating:68},
 {name:'Helsinki Northern',initials:'HEL',colour:'#ff55d4',rating:66}
];
const players=[
 {name:'V. Ek',pos:'GK',rating:68,value:.45},{name:'T. Strand',pos:'RB',rating:67,value:.38},{name:'P. Ny',pos:'CB',rating:69,value:.52},{name:'A. Holm',pos:'CB',rating:70,value:.60},{name:'N. Falk',pos:'LB',rating:66,value:.34},{name:'K. Salo',pos:'CM',rating:69,value:.50},{name:'O. Lind',pos:'CM',rating:68,value:.45},{name:'M. Dahl',pos:'AM',rating:67,value:.42},{name:'L. Noor',pos:'ST',rating:66,value:.38},{name:'J. Berg',pos:'ST',rating:70,value:.65},{name:'E. Rami',pos:'RW',rating:65,value:.30},{name:'S. Vig',pos:'LW',rating:64,value:.28},{name:'F. Kroon',pos:'DM',rating:65,value:.30},{name:'I. Vale',pos:'CB',rating:63,value:.22},{name:'D. Miro',pos:'RB',rating:62,value:.20},{name:'A. Lyng',pos:'CM',rating:64,value:.24},{name:'T. Arvid',pos:'GK',rating:61,value:.16},{name:'H. Vale',pos:'ST',rating:63,value:.25}
];
const targets=[
 {name:'A. Svensson',pos:'ST',club:'Luleå Northern',rating:72,value:1.2},{name:'L. Richter',pos:'CB',club:'Västerås City',rating:71,value:1},{name:'M. Costa',pos:'RW',club:'Kalmar United',rating:70,value:.9},{name:'E. Nyman',pos:'GK',club:'Öresund Athletic',rating:69,value:.75},{name:'T. Järv',pos:'CM',club:'Gothenburg Eleven',rating:68,value:.6},{name:'R. Okafor',pos:'LB',club:'North Harbor',rating:67,value:.45}
];

const defaultXI=['V. Ek','T. Strand','P. Ny','A. Holm','N. Falk','K. Salo','O. Lind','M. Dahl','E. Rami','S. Vig','J. Berg'];
let state;
function freshState(){
 return {club:null,budget:5,squad:players.map(p=>({...p})),startingXI:[...defaultXI],targets:targets.map(p=>({...p})),matchday:1,results:{},league:[]}
}
try{state=JSON.parse(localStorage.getItem(SAVE)||'null')||freshState()}catch(e){state=freshState()}

function save(){localStorage.setItem(SAVE,JSON.stringify(state))}
function initials(name){return name.split(/\s+/).map(s=>s[0]).join('').slice(0,3).toUpperCase()}
function poisson(lambda){let L=Math.exp(-lambda),k=0,p=1;do{k++;p*=Math.random()}while(p>L);return k-1}
function money(n){return n>=1?`€${n.toFixed(n<10?1:0)}M`:`€${Math.round(n*1000)}k`}

function teamList(){
 const teams=[{name:state.club?.name||'Borealis FC',initials:state.club?.initials||'BF',colour:state.club?.colour||'#392d73',rating:averageRating(),human:true}];
 aiTeams.forEach(t=>teams.push({...t,human:false}));
 if(!state.club) teams[0]={name:'Create your club',initials:'N10',colour:'#392d73',rating:68,human:false,open:true};
 return teams.slice(0,10);
}
function averageRating(){const xi=state.squad.filter(p=>state.startingXI.includes(p.name));return xi.length?Math.round(xi.reduce((a,p)=>a+p.rating,0)/xi.length):68}

function fixturePairs(){
 const teams=teamList();
 const circular=[...teams];
 const pairs=[];
 for(let round=0;round<9;round++){
  const week=[];
  for(let i=0;i<5;i++){
   const a=circular[i],b=circular[9-i];
   if(round%2===0)week.push([a,b]);else week.push([b,a]);
  }
  pairs.push(week);
  circular.splice(1,0,circular.pop());
 }
 return pairs;
}

function leagueTable(){
 const teams=teamList();
 const table=teams.map(t=>({...t,p:0,w:0,d:0,l:0,gf:0,ga:0,pts:0}));
 Object.values(state.results).forEach(r=>{
  const h=table.find(t=>t.name===r.home),a=table.find(t=>t.name===r.away);
  if(!h||!a)return;
  h.p++;a.p++;h.gf+=r.hg;a.gf+=r.ag;h.ga+=r.ag;a.ga+=r.hg;
  if(r.hg>r.ag){h.w++;a.l++;h.pts+=3}else if(r.hg<r.ag){a.w++;h.l++;a.pts+=3}else{h.d++;a.d++;h.pts++;a.pts++}
 });
 return table.sort((a,b)=>b.pts-a.pts||(b.gf-b.ga)-(a.gf-a.ga)||b.gf-a.gf||a.name.localeCompare(b.name));
}

function matchDate(md){const d=new Date(2026,11,6);d.setDate(d.getDate()+((md-1)*7));return d.toLocaleDateString('en-GB',{day:'numeric',month:'short',year:'numeric'})}

function renderTables(){
 const table=leagueTable(),clubName=state.club?.name;
 const mini=table.map((t,i)=>`<div class="table-row ${t.name===clubName?'yours':''}"><span>${i+1}</span><div class="team-cell"><span class="mini-crest" style="background:${t.colour}">${t.initials}</span>${t.name}</div><span>${t.p}</span><span>${t.gf-t.ga}</span><span class="points">${t.pts}</span></div>`).join('');
 $('#miniTable').innerHTML=`<div class="table-row head"><span>#</span><span>Club</span><span>P</span><span>GD</span><span>Pts</span></div>${mini}`;
 $('#fullTable').innerHTML=`<div class="table-row head"><span>#</span><span>Club</span><span>P</span><span>W</span><span>D</span><span>L</span><span>GD</span><span>Pts</span></div>`+table.map((t,i)=>`<div class="table-row ${t.name===clubName?'yours':''}"><span>${i+1}</span><div class="team-cell"><span class="mini-crest" style="background:${t.colour}">${t.initials}</span>${t.name}</div><span>${t.p}</span><span>${t.w}</span><span>${t.d}</span><span>${t.l}</span><span>${t.gf-t.ga}</span><span class="points">${t.pts}</span></div>`).join('');
}

function renderDashboard(){
 const pairs=fixturePairs()[state.matchday-1]||[],clubName=state.club?.name;
 let match=pairs.find(p=>p[0].name===clubName||p[1].name===clubName);
 if(!match)match=pairs[0];
 const home=match[0],away=match[1];
 $('#heroHome').innerHTML=`<div class="match-team"><span class="crest" style="background:${home.colour}">${home.initials}</span><strong>${home.name}</strong></div>`;
 $('#heroAway').innerHTML=`<div class="match-team"><span class="crest" style="background:${away.colour}">${away.initials}</span><strong>${away.name}</strong></div>`;
 $('#nextVenue').textContent=state.club?`${state.club.name} Ground`:'League Ground';
 $('.match-info').innerHTML=`<span>${matchDate(state.matchday)}</span><span>15:00 CET</span><span id="nextVenue">${state.club?`${state.club.name} Ground`:'League Ground'}</span>`;
 $('.next-match>p').text="";
 $('.next-match>p').textContent=`MATCHDAY ${state.matchday} · SUNDAY`;
 const table=leagueTable(),pos=table.findIndex(t=>t.name===clubName)+1;
 $('#clubSummary').innerHTML=state.club?`<div class="club-summary-body"><span class="crest" style="background:${state.club.colour}">${state.club.initials}</span><div><strong>${state.club.name}</strong><span>Manager: ${state.club.manager}</span><span>Average starting XI: ${averageRating()}</span></div></div><div class="stats"><div><strong>${pos||'-'}<sup>${pos===1?'st':pos===2?'nd':pos===3?'rd':'th'}</sup></strong><small>Place</small></div><div><strong>${money(state.budget)}</strong><small>Budget</small></div><div><strong>${state.squad.length}</strong><small>Players</small></div></div>`:`<div class="club-summary-body"><span class="crest" style="background:#392d73">N10</span><div><strong>No club created</strong><span>Create a club to join the league</span></div></div>`;
 $('#leagueNews').innerHTML=`<div class="news-row">Season starts 6 December 2026<span>Matchday 1 · 15:00 CET</span></div><div class="news-row">Every club has €5.0M<span>Transfer market open</span></div>`;
}

function renderSquad(){
 $('#playerTable').innerHTML=`<div class="player-row head"><span></span><span>Player</span><span>Position</span><span>Age</span><span>Rating</span><span>XI</span></div>`+state.squad.map((p,i)=>{const selected=state.startingXI.includes(p.name);return `<div class="player-row ${selected?'selected':''}"><span class="player-avatar">${initials(p.name)}</span><strong>${p.name}</strong><span>${p.pos}</span><span>${21+i%8}</span><span class="rating">${p.rating}</span><button class="xi-button" data-player="${p.name}">${selected?'Starting':'Sub'}</button></div>`}).join('');
 $('#squadBudget').textContent=money(state.budget);
 $$('.xi-button').forEach(b=>b.onclick=()=>toggleXI(b.dataset.player));
}
function toggleXI(name){
 if(state.startingXI.includes(name)){
  if(state.startingXI.length<=1)return showToast('Keep at least one player in the starting XI');
  state.startingXI=state.startingXI.filter(n=>n!==name);
 }else{
  if(state.startingXI.length>=11)return showToast('Remove a player before adding another');
  state.startingXI.push(name);
 }
 save();renderSquad();renderDashboard();showToast('Starting XI updated');
}

function simulateMatch(home,away){
 const hRating=home.human?averageRating():home.rating,aRating=away.human?averageRating():away.rating;
 const hStrength=1+(hRating-68)*.018,aStrength=1+(aRating-68)*.018;
 const hg=Math.max(0,poisson(.95*hStrength*1.08)),ag=Math.max(0,poisson(.95*aStrength));
 return {hg,ag}
}
function resultKey(md,home,away){return `${md}-${home}-${away}`}
function playMatchday(){
 if(state.matchday>9)return showToast('The season is complete');
 const pairs=fixturePairs()[state.matchday-1];
 pairs.forEach(([h,a])=>{
  const key=resultKey(state.matchday,h.name,a.name);
  if(!state.results[key]){
   const {hg,ag}=simulateMatch(h,a);state.results[key]={md:state.matchday,home:h.name,away:a.name,hg,ag};
  }
 });
 state.matchday++;
 save();renderAll();showToast('Matchday simulated — the league table is updated');
}

function renderFixtures(){
 const pairs=fixturePairs(),clubName=state.club?.name;
 let html='';
 pairs.forEach((week,wi)=>{
  const md=wi+1;
  html+=`<div class="fixture-day"><span>MATCHDAY ${md}</span><span>${matchDate(md)}</span></div>`;
  week.forEach(([h,a])=>{
   const key=resultKey(md,h.name,a.name),r=state.results[key];
   const isUser=h.name===clubName||a.name===clubName;
   html+=`<div class="fixture-row ${isUser?'user-fixture':''}"><div class="fixture-team"><span class="mini-crest" style="background:${h.colour}">${h.initials}</span><strong>${h.name}</strong></div><span class="fixture-score">${r?`${r.hg}–${r.ag}`:'VS'}</span><div class="fixture-team away"><strong>${a.name}</strong><span class="mini-crest" style="background:${a.colour}">${a.initials}</span></div><span class="fixture-time">15:00 CET</span></div>`;
  });
 });
 $('#fixtureList').innerHTML=html+`<button class="primary matchday-button" id="playMatchday">${state.matchday>9?'Season complete':`Simulate matchday ${state.matchday}`}</button>`;
 $('#playMatchday').onclick=playMatchday;
}

function renderMarket(){
 $('#transferBudget').textContent=money(state.budget);
 $('#marketTable').innerHTML=`<div class="market-row head"><span></span><span>Player</span><span>Position</span><span>Club</span><span>Rating</span><span>Action</span></div>`+state.targets.map((p,i)=>`<div class="market-row"><span class="player-avatar">${initials(p.name)}</span><strong>${p.name}</strong><span>${p.pos}</span><span>${p.club}</span><span class="rating">${p.rating}</span><button data-index="${i}">Bid ${money(p.value)}</button></div>`).join('');
 $$('.market-row button').forEach(b=>b.onclick=()=>bid(Number(b.dataset.index)));
}
function bid(i){
 if(!state.club)return showToast('Create your club before signing players');
 const p=state.targets[i];
 if(state.budget<p.value)return showToast('Insufficient transfer budget');
 const chance=.35+(p.rating-averageRating())*.025;
 if(Math.random()<chance){
  state.budget=+(state.budget-p.value).toFixed(3);state.squad.push({...p,value:p.value});state.targets.splice(i,1);save();renderAll();showToast(`${p.name} signed for ${money(p.value)}`);
 }else showToast(`${p.club} rejected the transfer bid`)
}

function renderClub(){
 if(!state.club){$('#clubDetails').innerHTML=`<div class="club-details"><div class="club-details-grid"><span class="crest" style="background:#392d73">N10</span><div><h3>Create your club</h3><p>Choose a name, manager and identity. You will replace Borealis FC and receive €5.0M.</p><button class="primary" id="createClubButton">Create club</button></div></div></div>`;$('#createClubButton').onclick=()=>$('#createClubDialog').showModal();return}
 $('#clubDetails').innerHTML=`<div class="club-details"><div class="club-details-grid"><span class="crest" style="background:${state.club.colour}">${state.club.initials}</span><div><h3>${state.club.name}</h3><p>Manager: ${state.club.manager}</p><p>Starting squad rating: ${averageRating()} · Budget: ${money(state.budget)}</p><button class="secondary-button" id="editClubButton">Edit club</button></div></div></div>`;
 $('#editClubButton').onclick=()=>openClubDialog(true);
}

function openClubDialog(edit=false){
 if(edit){$('#clubName').value=state.club.name;$('#managerName').value=state.club.manager;$('#clubInitials').value=state.club.initials}
 $('#createClubDialog').showModal();
}

let authMode='login';
const welcome=$('#welcomeScreen');
function setAuthMode(mode){
 authMode=mode;
 $$('.welcome-tabs button').forEach(b=>b.classList.toggle('active',b.dataset.auth===mode));
 $('.welcome-card').classList.toggle('signup',mode==='signup');
 $('#welcomeTitle').textContent=mode==='login'?'Welcome back':'Create manager account';
 $('.welcome-submit').textContent=mode==='login'?'Log in':'Create account';
 $('#welcomePassword').autocomplete=mode==='login'?'current-password':'new-password';
}
$$('.welcome-tabs button').forEach(b=>b.onclick=()=>setAuthMode(b.dataset.auth));
$('#welcomeForm').onsubmit=e=>{
 e.preventDefault();
 const email=$('#welcomeEmail').value.trim().toLowerCase(),password=$('#welcomePassword').value,name=$('#signupName').value.trim();
 const existing=JSON.parse(localStorage.getItem('n10-account')||'null');
 if(authMode==='login'&&existing){
  if(existing.email!==email||existing.password!==password)return showToast('Incorrect email or password');
 }else{
  if(!email||password.length<4||(authMode==='signup'&&!name))return showToast('Complete every account field');
  localStorage.setItem('n10-account',JSON.stringify({name:name||email.split('@')[0],email,password}));
 }
 if(!existing&&authMode==='login'){
  if(!email||password.length<4)return showToast('Enter an email and password');
  localStorage.setItem('n10-account',JSON.stringify({name:email.split('@')[0],email,password}));
 }
 welcome.classList.add('hidden');
 if(!state.club)setTimeout(()=>openClubDialog(false),150);
 else showToast('Welcome back');
};
setAuthMode(localStorage.getItem('n10-account')?'login':'signup');

function renderAll(){renderTables();renderDashboard();renderSquad();renderFixtures();renderMarket();renderClub();renderHeader()}
function renderHeader(){
 const header=$('#headerAccount');
 if(header){header.textContent=state.club?state.club.name:'Create club';header.onclick=()=>state.club?navigate('club'):openClubDialog(false)}
}
function navigate(view){$$('.view').forEach(v=>v.classList.remove('active'));$$('#nav button').forEach(b=>b.classList.remove('active'));$('#'+view).classList.add('active');$(`[data-view="${view}"]`)?.classList.add('active');$('#pageTitle').textContent=view==='dashboard'?'Dashboard':view[0].toUpperCase()+view.slice(1);$('.sidebar').classList.remove('open')}
function showToast(text){const t=$('#toast');t.textContent=text;t.classList.add('show');clearTimeout(showToast.timer);showToast.timer=setTimeout(()=>t.classList.remove('show'),3000)}

$$('#nav button').forEach(b=>b.onclick=()=>navigate(b.dataset.view));$$('[data-go]').forEach(b=>b.onclick=()=>navigate(b.dataset.go));
$('#closeClub').onclick=()=>$('#createClubDialog').close();
$$('#colourOptions button').forEach(b=>b.onclick=()=>{$$('#colourOptions button').forEach(x=>x.classList.remove('selected'));b.classList.add('selected')});
$('#clubForm').onsubmit=e=>{e.preventDefault();const club={name:$('#clubName').value.trim(),manager:$('#managerName').value.trim(),initials:$('#clubInitials').value.trim().toUpperCase(),colour:$('#colourOptions button.selected').dataset.colour};if(!state.club){state.budget=5;state.club={...club}}else state.club={...state.club,...club};save();$('#createClubDialog').close();renderAll();showToast('Club details saved')};

$('.setup-banner')?.remove();$('#logoutButton')?.remove();renderAll();
$('#mobileMenu')?.addEventListener('click',()=>$('.sidebar').classList.toggle('open'));
window.addEventListener('error',event=>{const t=$('#toast');if(t){t.textContent=`Page error: ${event.message}`;t.classList.add('show')}});
