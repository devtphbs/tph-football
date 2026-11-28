const $=(s,d=document)=>d.querySelector(s), $$=(s,d=document)=>[...d.querySelectorAll(s)];
const SAVE='tph-football-save-v1', ACCOUNT='tph-football-account-v1';

const aiTeams=[
 {name:'Formula FC',city:'Manchester',stadium:'Formula Arena',colour:'#a60000',secondary:'#ffffff',rating:72,shield:'F'},
 {name:'Warsaw Sharks',city:'Warsaw',stadium:'Vistula Park',colour:'#2468a8',secondary:'#ffffff',rating:70,shield:'W'},
 {name:'Stockholm City',city:'Stockholm',stadium:'Nordic Stadium',colour:'#17007c',secondary:'#e8dfff',rating:71,shield:'S'},
 {name:'London United',city:'London',stadium:'The Crown Ground',colour:'#2757b8',secondary:'#f4f4f4',rating:69,shield:'LU'},
 {name:'Öresund Athletic',city:'Öresund',stadium:'Bridge Arena',colour:'#07863e',secondary:'#f4d44d',rating:68,shield:'OA'},
 {name:'Paris Eleven',city:'Paris',stadium:'Eleven Parc',colour:'#fa7d00',secondary:'#1d1d35',rating:70,shield:'P'},
 {name:'Malmö Wolves',city:'Malmö',stadium:'Wolf Park',colour:'#5882ff',secondary:'#10131d',rating:67,shield:'MW'},
 {name:'Barcelona United',city:'Barcelona',stadium:'Montjuïc Ground',colour:'#b92844',secondary:'#f4cd45',rating:68,shield:'BU'},
 {name:'Helsinki Northern',city:'Helsinki',stadium:'Aurora Stadium',colour:'#355c91',secondary:'#ffffff',rating:66,shield:'HN'}
];

const squadSeed=[
 ['V. Ek','GK',68,.45],['T. Strand','RB',67,.38],['P. Ny','CB',69,.52],['A. Holm','CB',70,.60],['N. Falk','LB',66,.34],['K. Salo','CM',69,.50],['O. Lind','CM',68,.45],['M. Dahl','AM',67,.42],['L. Noor','ST',66,.38],['J. Berg','ST',70,.65],['E. Rami','RW',65,.30],['S. Vig','LW',64,.28],['F. Kroon','DM',65,.30],['I. Vale','CB',63,.22],['D. Miro','RB',62,.20],['A. Lyng','CM',64,.24],['T. Arvid','GK',61,.16],['H. Vale','ST',63,.25]
].map(p=>({name:p[0],pos:p[1],rating:p[2],value:p[3]}));
const transferSeed=[
 {name:'A. Svensson',pos:'ST',club:'Helsinki Northern',rating:72,value:1.2},{name:'L. Richter',pos:'CB',club:'Warsaw Sharks',rating:71,value:1},{name:'M. Costa',pos:'RW',club:'London United',rating:70,value:.9},{name:'E. Nyman',pos:'GK',club:'Öresund Athletic',rating:69,value:.75},{name:'T. Järv',pos:'CM',club:'Paris Eleven',rating:68,value:.6},{name:'R. Okafor',pos:'LB',club:'Formula FC',rating:67,value:.45}
];
const staffSeed=[
 {name:'Thomas Lind',role:'Head coach',rating:74},{name:'Sara Mäki',role:'Assistant coach',rating:70},{name:'Daniel Ortiz',role:'Goalkeeping coach',rating:68},{name:'Elin Berg',role:'Physiotherapist',rating:72},{name:'Markus Hall',role:'Scout',rating:69}
];

let state;
function freshState(){return{club:null,manager:null,budget:5,squad:squadSeed.map(p=>({...p})),targets:transferSeed.map(p=>({...p})),startingXI:['V. Ek','T. Strand','P. Ny','A. Holm','N. Falk','K. Salo','O. Lind','M. Dahl','E. Rami','S. Vig','J. Berg'],matchday:1,results:{},currentAccount:null,staff:staffSeed.map(s=>({...s}))}}
try{state=JSON.parse(localStorage.getItem(SAVE)||'null')||freshState()}catch(e){state=freshState()}
function save(){localStorage.setItem(SAVE,JSON.stringify(state))}

function logoSVG(team){
 const c=team.colour||'#6d3fc0',s=team.secondary||'#ffffff',text=(team.shield||team.initials||'?').toString().slice(0,3);
 const svg=`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><path d="M50 4 88 18v26c0 26-15 42-38 52C27 86 12 70 12 44V18z" fill="${c}" stroke="${s}" stroke-width="5"/><circle cx="50" cy="47" r="24" fill="none" stroke="${s}" stroke-width="3"/><text x="50" y="54" text-anchor="middle" fill="${s}" font-family="Arial" font-weight="900" font-size="${text.length>2?19:24}">${text}</text></svg>`;
 return 'data:image/svg+xml;charset=UTF-8,'+encodeURIComponent(svg);
}
function clubLogo(team,size='club-logo'){if(team.logo)return `<img class="${size}" src="${team.logo}" alt="${team.name} logo">`;return `<img class="${size}" src="${logoSVG(team)}" alt="${team.name} logo">`}
function initials(name){return name.split(/\s+/).map(s=>s[0]).join('').slice(0,3).toUpperCase()}
function money(n){return n>=1?`€${n.toFixed(n<10?1:0)}M`:`€${Math.round(n*1000)}k`}

async function hashPassword(password,salt){
 const enc=new TextEncoder(),base=await crypto.subtle.importKey('raw',enc.encode(password),'PBKDF2',false,['deriveBits']);
 const bits=await crypto.subtle.deriveBits({name:'PBKDF2',salt:enc.encode(salt),iterations:120000,hash:'SHA-256'},base,256);
 return Array.from(new Uint8Array(bits)).map(b=>b.toString(16).padStart(2,'0')).join('');
}
function randomSalt(){return Array.from(crypto.getRandomValues(new Uint8Array(16))).map(b=>b.toString(16).padStart(2,'0')).join('')}

let authMode='login';
function setAuthMode(mode){authMode=mode;$$('.auth-tabs button').forEach(b=>b.classList.toggle('active',b.dataset.auth===mode));$('.auth-card').classList.toggle('signup',mode==='signup');$('#authSubmit').textContent=mode==='login'?'Log in':'Create account';$('#authPassword').autocomplete=mode==='login'?'current-password':'new-password'}

function initAuth(){
 $$('.auth-tabs button').forEach(b=>b.onclick=()=>setAuthMode(b.dataset.auth));
 $('#authForm').onsubmit=async e=>{
  e.preventDefault();const email=$('#authEmail').value.trim().toLowerCase(),password=$('#authPassword').value,name=$('#managerName').value.trim();$('#authError').textContent='';
  if(!email||password.length<8)return $('#authError').textContent='Email and a password of at least 8 characters are required.';
  let account=JSON.parse(localStorage.getItem(ACCOUNT)||'null');
  if(authMode==='signup'){
   if(!name)return $('#authError').textContent='Enter your manager name.';
   if(account&&account.email===email)return $('#authError').textContent='This email already has an account on this device.';
   const salt=randomSalt(),hash=await hashPassword(password,salt);account={name,email,salt,hash};
   localStorage.setItem(ACCOUNT,JSON.stringify(account));
  }else{
   if(!account||account.email!==email)return $('#authError').textContent='No matching account was found on this device.';
   const hash=await hashPassword(password,account.salt);if(hash!==account.hash)return $('#authError').textContent='Incorrect password.';
  }
  state.currentAccount=account;save();
  if($('#rememberMe').checked)localStorage.setItem(ACCOUNT+'-remember','1');else sessionStorage.setItem(ACCOUNT+'-session','1');
  $('#authScreen').classList.add('hidden');if(!state.club)setTimeout(()=>openClubDialog(false),180);showToast(`Welcome, ${account.name}`);
 };
 const remembered=localStorage.getItem(ACCOUNT+'-remember')||sessionStorage.getItem(ACCOUNT+'-session');
 const account=JSON.parse(localStorage.getItem(ACCOUNT)||'null');
 if(remembered&&account&&state.currentAccount===null){state.currentAccount=account;$('#authScreen').classList.add('hidden');save();}
 setAuthMode('login');
}

function teamList(){
 const teams=[];
 if(state.club){teams.push({...state.club,rating:averageRating(),human:true,shield:state.club.initials})}else teams.push({name:'Create your club',city:'Unassigned',stadium:'League Ground',colour:'#6d3fc0',secondary:'#fff',rating:68,human:false,open:true,shield:'TPH'});
 aiTeams.forEach(t=>teams.push({...t,human:false,shield:t.shield,logo:null}));
 return teams.slice(0,10);
}
function averageRating(){const xi=state.squad.filter(p=>state.startingXI.includes(p.name));return xi.length?Math.round(xi.reduce((a,p)=>a+p.rating,0)/xi.length):68}

function roundRobin(){
 const teams=teamList(),circular=[...teams],rounds=[];
 for(let r=0;r<18;r++){const week=[];for(let i=0;i<5;i++){const a=circular[i],b=circular[9-i];week.push(r%2===0?[a,b]:[b,a])}rounds.push(week);circular.splice(1,0,circular.pop())}
 return rounds;
}
function poisson(lambda){let L=Math.exp(-lambda),k=0,p=1;do{k++;p*=Math.random()}while(p>L);return k-1}
function simulateMatch(home,away){const hr=home.human?averageRating():home.rating,ar=away.human?averageRating():away.rating;const hg=Math.max(0,poisson(.95*(1+(hr-68)*.018)*1.08)),ag=Math.max(0,poisson(.95*(1+(ar-68)*.018)));return{hg,ag}}
function matchDate(md){const d=new Date(2026,11,6);d.setDate(d.getDate()+((md-1)*7));return d.toLocaleDateString('en-GB',{day:'numeric',month:'short',year:'numeric'})}
function resultKey(md,h,a){return`${md}-${h}-${a}`}

function leagueTable(){
 const table=teamList().map(t=>({...t,p:0,w:0,d:0,l:0,gf:0,ga:0,pts:0}));
 Object.values(state.results).forEach(r=>{const h=table.find(t=>t.name===r.home),a=table.find(t=>t.name===r.away);if(!h||!a)return;h.p++;a.p++;h.gf+=r.hg;a.gf+=r.ag;h.ga+=r.ag;a.ga+=r.hg;if(r.hg>r.ag){h.w++;a.l++;h.pts+=3}else if(r.hg<r.ag){a.w++;h.l++;a.pts+=3}else{h.d++;a.d++;h.pts++;a.pts++}});
 return table.sort((a,b)=>b.pts-a.pts||(b.gf-b.ga)-(a.gf-a.ga)||b.gf-a.gf||a.name.localeCompare(b.name));
}

function renderTable(target,full=false){
 const table=leagueTable(),clubName=state.club?.name;
 if(full)$(target).innerHTML=`<div class="table-row head"><span>#</span><span>Club</span><span>P</span><span>W</span><span>D</span><span>L</span><span>GD</span><span>Pts</span></div>`+table.map((t,i)=>`<div class="table-row ${t.name===clubName?'yours':''}"><span>${i+1}</span><div class="team-cell">${clubLogo(t,'mini-logo')}<span>${t.name}</span></div><span>${t.p}</span><span>${t.w}</span><span>${t.d}</span><span>${t.l}</span><span>${t.gf-t.ga}</span><span class="points">${t.pts}</span></div>`).join('');
 else $(target).innerHTML=`<div class="table-row head"><span>#</span><span>Club</span><span>P</span><span>GD</span><span>Pts</span></div>`+table.map((t,i)=>`<div class="table-row ${t.name===clubName?'yours':''}"><span>${i+1}</span><div class="team-cell">${clubLogo(t,'mini-logo')}<span>${t.name}</span></div><span>${t.p}</span><span>${t.gf-t.ga}</span><span class="points">${t.pts}</span></div>`).join('');
}

function renderDashboard(){
 const rounds=roundRobin(),week=rounds[state.matchday-1]||rounds[0],clubName=state.club?.name;let match=week.find(p=>p[0].name===clubName||p[1].name===clubName)||week[0];
 const home=match[0],away=match[1],table=leagueTable(),pos=table.findIndex(t=>t.name===clubName)+1;
 $('#dashboardGrid').innerHTML=`<article class="next-match panel"><p class="match-kicker"><span></span>MATCHDAY ${state.matchday} · SUNDAY · 15:00 CET</p><div class="match-teams"><div class="match-team">${clubLogo(home)}<strong>${home.name}</strong></div><span>VS</span><div class="match-team">${clubLogo(away)}<strong>${away.name}</strong></div></div><div class="match-info"><span>${matchDate(state.matchday)}</span><span>${home.stadium||'League Ground'}</span></div></article><article class="panel"><div class="panel-head"><h2>League table</h2><button type="button" data-go="league">Full table</button></div><div id="miniTable"></div></article><article class="panel"><div class="panel-head"><h2>Club overview</h2><button type="button" data-go="club">View club</button></div>${state.club?`<div class="club-overview-grid">${clubLogo(state.club,'club-logo')}<div><h3>${state.club.name}</h3><p>${state.club.city} · ${state.club.stadium}</p><p>Manager ${state.currentAccount?.name||state.club.manager}</p></div></div><div class="overview-stats"><div><strong>${pos||'–'}</strong><span>Position</span></div><div><strong>${money(state.budget)}</strong><span>Budget</span></div><div><strong>${averageRating()}</strong><span>Squad rating</span></div></div>`:`<div class="club-overview-grid"><div class="club-logo logo-fallback" style="background:#6d3fc0">TPH</div><div><h3>No club yet</h3><p>Create your club to join the league</p></div></div>`}</article><article class="panel"><div class="panel-head"><h2>Club news</h2></div><div class="news-row">Season begins 6 December<span>18 matchdays · Every Sunday at 15:00 CET</span></div><div class="news-row">Starting budget released<span>€5.0M available for transfers</span></div></article>`;
 renderTable('#miniTable',false);bindNavigation();
}

function renderClub(){
 if(!state.club){$('#clubPage').innerHTML=`<div class="page-grid"><article class="panel info-card"><h2>Create your club</h2><p>Choose your identity, stadium and colours.</p><button class="primary" id="createClubPage" type="button">Create club</button></article></div>`;$('#createClubPage').onclick=()=>openClubDialog(false);return}
 $('#clubPage').innerHTML=`<div class="page-grid"><article class="panel info-card"><div class="club-overview-grid">${clubLogo(state.club,'club-logo')}<div><h2>${state.club.name}</h2><p>${state.club.city}</p><p>Home: ${state.club.stadium}</p></div></div><div class="detail-grid"><div class="detail-box"><span>Manager</span><strong>${state.currentAccount?.name||state.club.manager}</strong></div><div class="detail-box"><span>Budget</span><strong>${money(state.budget)}</strong></div><div class="detail-box"><span>Squad rating</span><strong>${averageRating()}</strong></div><div class="detail-box"><span>Players</span><strong>${state.squad.length}</strong></div></div><button class="primary" id="editClubPage" type="button">Edit club</button></article><aside class="panel info-card"><h3>Club objectives</h3><p>Finish in the top 5</p><div class="progress"><span style="width:20%"></span></div></aside></div>`;$('#editClubPage').onclick=()=>openClubDialog(true);
}
function renderManager(){const account=state.currentAccount;$('#managerPage').innerHTML=`<div class="page-grid"><article class="panel info-card"><h2>${account?.name||'Manager'}</h2><div class="detail-grid"><div class="detail-box"><span>Email</span><strong>${account?.email||'Not signed in'}</strong></div><div class="detail-box"><span>Manager reputation</span><strong>Rising</strong></div><div class="detail-box"><span>Club</span><strong>${state.club?.name||'Unassigned'}</strong></div><div class="detail-box"><span>Matches coached</span><strong>${Object.keys(state.results).length}</strong></div></div></article><aside class="panel info-card"><h3>Manager objective</h3><p>Build a competitive starting XI.</p></aside></div>`}
function renderStadium(){const c=state.club;$('#stadiumPage').innerHTML=`<div class="page-grid"><article class="panel info-card"><h2>${c?.stadium||'League Ground'}</h2><p>${c?.city||'Choose a city'} · Capacity 18,500</p><div class="progress"><span style="width:62%"></span></div><p>Pitch quality: Good</p></article><aside class="panel info-card"><h3>Facilities</h3><div class="detail-grid"><div class="detail-box"><span>Seats</span><strong>18,500</strong></div><div class="detail-box"><span>Training</span><strong>Good</strong></div></div></aside></div>`}

function renderStaff(){$('#staffPage').innerHTML=`<article class="panel"><div class="panel-head"><h2>Staff team</h2><span>${state.staff.length} staff</span></div><div class="staff-row row-head"><span></span><span>Name</span><span>Role</span><span>Rating</span></div>`+state.staff.map(s=>`<div class="staff-row"><span class="avatar">${initials(s.name)}</span><strong>${s.name}</strong><span>${s.role}</span><span class="rating">${s.rating}</span></div>`).join('')+'</article>'}
function renderFinances(){$('#financesPage').innerHTML=`<div class="page-grid"><article class="panel info-card"><h2>Club finances</h2><div class="detail-grid"><div class="detail-box"><span>Transfer budget</span><strong>${money(state.budget)}</strong></div><div class="detail-box"><span>Weekly wages</span><strong>€128k</strong></div><div class="detail-box"><span>Commercial income</span><strong>€2.4M</strong></div><div class="detail-box"><span>Status</span><strong>Healthy</strong></div></div></article><aside class="panel info-card"><h3>Next salary</h3><p>Due in 7 days</p><strong>€128k</strong></aside></div>`}

function renderSquad(){
 const positions=['GK','RB','CB','LB','DM','CM','AM','RW','LW','ST'];
 $('#seniorsPage').innerHTML=`<div class="page-grid"><article class="panel"><div class="panel-head"><h2>Starting XI</h2><span>${averageRating()} average</span></div><div id="selectedPitch" class="pitch"></div></article><aside class="panel"><div class="panel-head"><h2>Selection</h2></div><div id="squadList"></div></aside></div>`;
 const slots=[['GK','J. Berg'],['RB','T. Strand'],['CB','P. Ny'],['CB','A. Holm'],['LB','N. Falk'],['CM','K. Salo'],['CM','O. Lind'],['AM','M. Dahl'],['RW','E. Rami'],['LW','S. Vig'],['ST','J. Berg']];
 const selected=state.squad.filter(p=>state.startingXI.includes(p.name));
 const coords=[[50,88],[78,72],[61,72],[39,72],[22,72],[63,52],[37,52],[50,38],[78,25],[22,25],[50,12]];
 $('#selectedPitch').innerHTML='<div class="pitch-line"></div>'+selected.slice(0,11).map((p,i)=>`<div class="pitch-player" style="left:${coords[i]?.[0]}%;top:${coords[i]?.[1]}%"><span class="pitch-shirt">${p.pos}</span><strong>${p.name}</strong></div>`).join('');
 $('#squadList').innerHTML=state.squad.map(p=>`<div class="squad-row"><span class="avatar">${initials(p.name)}</span><strong>${p.name}</strong><span>${p.pos}</span><span class="rating">${p.rating}</span><button class="xi-button ${state.startingXI.includes(p.name)?'on':''}" data-player="${p.name}" type="button">${state.startingXI.includes(p.name)?'XI':'+'}</button></div>`).join('');
 $$('#selectedPitch').forEach(()=>{});$$('#squadList .xi-button').forEach(b=>b.onclick=()=>toggleXI(b.dataset.player));
 $('#playersPage').innerHTML=`<article class="panel"><div class="panel-head"><h2>Squad players</h2><span>${state.squad.length} players</span></div><div class="squad-row row-head"><span></span><span>Player</span><span>Position</span><span>Age</span><span>Rating</span><span>Value</span></div>`+state.squad.map((p,i)=>`<div class="squad-row"><span class="avatar">${initials(p.name)}</span><strong>${p.name}</strong><span>${p.pos}</span><span>${21+i%8}</span><span class="rating">${p.rating}</span><span>${money(p.value)}</span></div>`).join('')+'</article>';
}
function toggleXI(name){const count=state.startingXI.length;if(state.startingXI.includes(name)){if(count<=11)return showToast('Keep a full starting XI');state.startingXI=state.startingXI.filter(n=>n!==name)}else{if(count>=11)return showToast('Remove a player before adding another');state.startingXI.push(name)}save();renderSquad();renderDashboard();showToast('Starting XI updated')}

function renderTransfers(){
 $('#transfersPage').innerHTML=`<article class="panel"><div class="panel-head"><h2>Transfer market</h2><span>${money(state.budget)} budget</span></div><div class="market-row row-head"><span></span><span>Player</span><span>Position</span><span>Club</span><span>Rating</span><span>Action</span></div>`+state.targets.map((p,i)=>`<div class="market-row"><span class="avatar">${initials(p.name)}</span><strong>${p.name}</strong><span>${p.pos}</span><span>${p.club}</span><span class="rating">${p.rating}</span><button class="xi-button" data-target="${i}" type="button">Bid ${money(p.value)}</button></div>`).join('')+'</article>';
 $$('[data-target]').forEach(b=>b.onclick=()=>makeBid(+b.dataset.target));
}
function makeBid(i){if(!state.club)return showToast('Create your club first');const p=state.targets[i];if(!p)return;if(state.budget<p.value)return showToast('Insufficient transfer budget');const chance=.35+(p.rating-averageRating())*.025;if(Math.random()<chance){state.budget=+(state.budget-p.value).toFixed(3);state.squad.push({...p,value:p.value});state.targets.splice(i,1);save();renderTransfers();renderFinances();renderSquad();showToast(`${p.name} signed for ${money(p.value)}`)}else showToast(`${p.club} rejected the bid`)}

function renderFixtures(){
 const rounds=roundRobin(),clubName=state.club?.name;let html='';rounds.forEach((week,wi)=>{const md=wi+1;html+=`<div class="fixture-day"><span>MATCHDAY ${md}</span><span>${matchDate(md)} · 15:00 CET</span></div>`;week.forEach(([h,a])=>{const key=resultKey(md,h.name,a.name),r=state.results[key];html+=`<div class="fixture-row ${h.name===clubName||a.name===clubName?'user-fixture':''}"><div class="fixture-team">${clubLogo(h,'mini-logo')}<strong>${h.name}</strong></div><span class="fixture-score">${r?`${r.hg}–${r.ag}`:'VS'}</span><div class="fixture-team away"><strong>${a.name}</strong>${clubLogo(a,'mini-logo')}</div><span class="fixture-time">${r?'FT':'15:00'}</span></div>`})});$('#fixturesPage').innerHTML=`<article class="panel"><div class="panel-head"><h2>Season fixtures</h2><button id="playNextMatch" class="primary" type="button">${state.matchday>18?'Season complete':`Play matchday ${state.matchday}`}</button></div>${html}</article>`;$('#playNextMatch').onclick=playMatchday;
}

function playMatchday(){
 if(state.matchday>18)return showToast('The season is complete');
 const week=roundRobin()[state.matchday-1],clubName=state.club?.name,match=week.find(p=>p[0].name===clubName||p[1].name===clubName)||week[0];
 openMatch(match[0],match[1],()=>{
  week.forEach(([h,a])=>{const key=resultKey(state.matchday,h.name,a.name);if(!state.results[key]){const r=simulateMatch(h,a);state.results[key]={md:state.matchday,home:h.name,away:a.name,...r}}});state.matchday++;save();renderAll();showToast('Matchday complete');
 });
}

function openMatch(home,away,onComplete){
 const dialog=$('#matchDialog'),hr=home.human?averageRating():home.rating,ar=away.human?averageRating():away.rating;let minute=0,halfEvents=[],halftime=false;
 $('#matchHome').innerHTML=`<div class="match-team">${clubLogo(home)}<strong>${home.name}</strong></div>`;$('#matchAway').innerHTML=`<div class="match-team">${clubLogo(away)}<strong>${away.name}</strong></div>`;
 let hg=0,ag=0;$('#matchScore').textContent='0 – 0';$('#matchEvents').innerHTML='';$('#matchMinute').textContent="0'";$('#matchPhase').textContent='KICK OFF';$('#timelineProgress').style.width='0';dialog.showModal();
 const timer=setInterval(()=>{
  minute++;
  if(minute===45){halftime=true;$('#matchPhase').textContent='HALF-TIME · 15 MINUTES';$('#matchMinute').textContent="45'";clearInterval(timer);setTimeout(()=>{halftime=false;$('#matchPhase').textContent='SECOND HALF';resume()},850)}
  else if(minute>=90){minute=90;clearInterval(timer);$('#matchMinute').textContent="90'";$('#matchPhase').textContent='FULL-TIME';setTimeout(()=>{dialog.close();onComplete()},900)}
  else if(!halftime){$('#matchMinute').textContent=`${minute}'`;$('#timelineProgress').style.width=`${minute/90*100}%`;const chance=.038+(hr-ar)*.0008;if(Math.random()<chance){if(Math.random()<.52){hg++;$('#matchScore').textContent=`${hg} – ${ag}`;addEvent(minute,`${home.name} score`)}else{ag++;$('#matchScore').textContent=`${hg} – ${ag}`;addEvent(minute,`${away.name} score`)}}}
 },65);
 function resume(){const resumeTimer=setInterval(()=>{minute++;if(minute>=90){minute=90;clearInterval(resumeTimer);$('#matchMinute').textContent="90'";$('#matchPhase').textContent='FULL-TIME';$('#timelineProgress').style.width='100%';setTimeout(()=>{dialog.close();onComplete()},900);return}$('#matchMinute').textContent=`${minute}'`;$('#timelineProgress').style.width=`${minute/90*100}%`;if(Math.random()<.035){if(Math.random()<.52){hg++;$('#matchScore').textContent=`${hg} – ${ag}`;addEvent(minute,`${home.name} score`)}else{ag++;$('#matchScore').textContent=`${hg} – ${ag}`;addEvent(minute,`${away.name} score`)}}},65)}
 function addEvent(m,text){$('#matchEvents').insertAdjacentHTML('afterbegin',`<div class="match-event"><span>${m}'</span><strong>${text}</strong></div>`)}
}

function renderLeague(){renderTable('#leaguePage',true);if(!$('#leaguePage').classList.contains('full-table'))$('#leaguePage').classList.add('full-table');}
function renderCup(){$('#cupPage').innerHTML=`<article class="panel info-card"><h2>National Cup</h2><p>The cup draw will be announced after Matchday 4.</p><div class="detail-grid"><div class="detail-box"><span>Status</span><strong>Not started</strong></div><div class="detail-box"><span>Prize</span><strong>€1.5M</strong></div></div></article>`}
function renderChallenges(){const played=Object.keys(state.results).length;$('#challengesPage').innerHTML=`<div class="page-grid"><article class="panel info-card"><h2>Challenges</h2><div class="detail-grid"><div class="detail-box"><span>Win a match</span><strong>${played?'In progress':'0 / 1'}</strong></div><div class="detail-box"><span>Make a signing</span><strong>${state.squad.length>18?'Complete':'0 / 1'}</strong></div><div class="detail-box"><span>Reach 75 rating</span><strong>${averageRating()>=75?'Complete':'0 / 75'}</strong></div></div></article></div>`}

function renderAll(){renderDashboard();renderClub();renderManager();renderStadium();renderStaff();renderFinances();renderTransfers();renderSquad();renderFixtures();renderLeague();renderCup();renderChallenges();bindNavigation();updateSidebarClub()}
function updateSidebarClub(){const c=state.club;$('#sidebarClub').innerHTML=c?`${clubLogo(c,'mini-logo')}<div><strong>${c.name}</strong><br><small>${money(state.budget)}</small></div>`:`<div class="club-logo logo-fallback" style="width:35px;height:35px;font-size:8px;background:#6d3fc0">TPH</div><div><strong>No club</strong></div>`}

function openClubDialog(edit=false){if(edit&&state.club){$('#clubName').value=state.club.name;$('#clubCity').value=state.club.city;$('#clubStadium').value=state.club.stadium;$('#clubColour').value=state.club.colour;$('#clubSecondary').value=state.club.secondary;$('#logoPreview').innerHTML=state.club.logo?`<img src="${state.club.logo}" alt="Logo preview">`:'No logo selected'}else{$('#clubName').value='';$('#clubCity').value='';$('#clubStadium').value='';$('#logoPreview').textContent='No logo selected'}$('#clubDialog').showModal()}
function bindNavigation(){$$('[data-go]').forEach(b=>{b.onclick=()=>navigate(b.dataset.go)})}
function navigate(view){$$('.view').forEach(v=>v.classList.remove('active'));$$('#mainNav button').forEach(b=>b.classList.remove('active'));$('#'+view)?.classList.add('active');$(`#mainNav [data-view="${view}"]`)?.classList.add('active');const title=$(`#mainNav [data-view="${view}"]`)?.textContent||'Tph Football';$('#pageTitle').textContent=title;$('#sidebar').classList.remove('open')}
function showToast(text){const t=$('#toast');t.textContent=text;t.classList.add('show');clearTimeout(showToast.timer);showToast.timer=setTimeout(()=>t.classList.remove('show'),3000)}

$('#mainNav').addEventListener('click',e=>{const b=e.target.closest('[data-view]');if(b)navigate(b.dataset.view)});$('#mobileMenu').onclick=()=>$('#sidebar').classList.toggle('open');$('#closeClubDialog').onclick=()=>$('#clubDialog').close();$('#closeMatch').onclick=()=>$('#matchDialog').close();$('#clubLogo').onchange=e=>{const file=e.target.files[0];if(!file)return;if(file.size>2*1024*1024)return showToast('Logo must be under 2 MB');const reader=new FileReader();reader.onload=()=>{$('#logoPreview').innerHTML=`<img src="${reader.result}" alt="Logo preview">`;$('#logoPreview').dataset.logo=reader.result};reader.readAsDataURL(file)};
$('#clubForm').onsubmit=e=>{e.preventDefault();const existing=state.club,logo=$('#logoPreview').dataset.logo||existing?.logo||null;state.club={name:$('#clubName').value.trim(),city:$('#clubCity').value.trim(),stadium:$('#clubStadium').value.trim(),manager:state.currentAccount?.name||existing?.manager||'Manager',initials:initials($('#clubName').value.trim()),colour:$('#clubColour').value,secondary:$('#clubSecondary').value,logo};save();$('#clubDialog').close();renderAll();showToast('Club created successfully')};
$('#accountButton').onclick=()=>{if(confirm('Log out of Tph Football?')){$('#authScreen').classList.remove('hidden');state.currentAccount=null;save()}};

initAuth();renderAll();
