const config=window.N10_SUPABASE_CONFIG||{};
const demoMode=!config.url||config.url.includes('http://')&&false;
let supabase=null,session=null;
const aiTeams=[
 {name:'Formula FC',initials:'FFC',colour:'#a60000',pts:0,players:72},
 {name:'Warsaw Sharks',initials:'WAR',colour:'#ffffff',pts:0,players:70},
 {name:'Stockholm City',initials:'SCI',colour:'#17007c',pts:0,players:71},
 {name:'London United',initials:'LUN',colour:'#000dff',pts:0,players:69},
 {name:'Öregrund Gräsö',initials:'ÖGR',colour:'#089900',pts:0,players:68},
 {name:'Paris Eleven',initials:'PEL',colour:'#fa7d00',pts:0,players:70},
 {name:'Malmö Wolves',initials:'MWO',colour:'#5882ff',pts:0,players:67},
 {name:'Barcelona United',initials:'BUN',colour:'#fbff02',pts:0,players:68},
 {name:'Helsinki Northern',initials:'HEL',colour:'#ff55d4',pts:0,players:66}
];
let userClub=null,humanClubs=[],budget=5;

async function initSupabase(){
 if(!config.url||!config.anonKey){document.querySelector('#setupBanner').classList.add('show');loadLocalClub();return}
 try{
  const mod=await import('https://esm.sh/@supabase/supabase-js@2');
  supabase=mod.createClient(config.url,config.anonKey);
  const {data}=await supabase.auth.getSession();session=data.session;
  supabase.auth.onAuthStateChange((_e,next)=>{session=next;refreshAuthUI();loadClub()});
  supabase.channel('n10-live-clubs').on('postgres_changes',{event:'*',schema:'public',table:'n10_clubs'},()=>loadClub()).subscribe();
  await loadClub();
 }catch(e){document.querySelector('#setupBanner').classList.add('show');loadLocalClub()}
}

function loadLocalClub(){
 userClub=JSON.parse(localStorage.getItem('n10-user-club')||'null');
 humanClubs=userClub?[userClub]:[];
 budget=Number(localStorage.getItem('n10-budget')||5);
 refreshAuthUI();renderAll();
}
async function loadClub(){
 const {data:all}=await supabase.from('n10_clubs').select('*');
 humanClubs=all||[];
 userClub=session?humanClubs.find(c=>c.user_id===session.user.id)||null:null;
 budget=userClub?.budget||5;
 refreshAuthUI();renderAll();
}
function refreshAuthUI(){
 document.querySelector('#headerAccount').textContent=session?(userClub?.manager_name||session.user.email):'Log in';
 document.querySelector('#logoutButton').style.display=session?'block':'none';
}

const players=[['V. Ek','GK',68],['T. Strand','RB',67],['P. Ny','CB',69],['A. Holm','CB',70],['N. Falk','LB',66],['K. Salo','CM',69],['O. Lind','CM',68],['M. Dahl','AM',67],['L. Noor','ST',66],['J. Berg','ST',70],['E. Rami','RW',65],['S. Vig','LW',64],['F. Kroon','DM',65],['I. Vale','CB',63],['D. Miro','RB',62],['A. Lyng','CM',64],['T. Arvid','GK',61],['H. Vale','ST',63]];
const targets=[['A. Svensson','ST','Luleå Northern',72,'€1.2M'],['L. Richter','CB','Västerås City',71,'€1.0M'],['M. Costa','RW','Kalmar United',70,'€900k'],['E. Nyman','GK','Öresund Athletic',69,'€750k'],['T. Järv','CM','Gothenburg Eleven',68,'€600k'],['R. Okafor','LB','North Harbor',67,'€450k']];

function clubTeams(){
 const teams=aiTeams.map(t=>({...t,league_type:'AI'}));
 const clubs=[...humanClubs];
 if(userClub&&!clubs.some(c=>c.user_id===userClub.user_id)) clubs.push(userClub);
 clubs.forEach(club=>{
  const index=teams.findIndex(t=>t.name===club.replaced_team);
  if(index>=0) teams[index]={name:club.club_name,initials:club.initials,colour:club.colour,players:68,league_type:'Human',pts:0};
 });
 if(!userClub&&clubs.length===0) teams.push({name:'Open team slot',initials:'10',colour:'#777181',players:68,league_type:'Open',pts:0});
 return teams;
}

function renderTables(){
 const clubs=clubTeams();
 const yours=userClub?.club_name;
 const rows=clubs.map((t,i)=>`<div class="table-row ${t.name===yours?'yours':''}"><span>${i+1}</span><div class="team-cell"><span class="mini-crest" style="background:${t.colour}">${t.initials}</span>${t.name}</div><span>0</span><span>0</span><span class="points">0</span></div>`).join('');
 const mini=`<div class="table-row head"><span>#</span><span>Club</span><span>P</span><span>GD</span><span>Pts</span></div>`+rows;
 document.querySelector('#miniTable').innerHTML=mini;
 document.querySelector('#fullTable').innerHTML=`<div class="table-row head"><span>#</span><span>Club</span><span>P</span><span>W</span><span>D</span><span>L</span><span>GD</span><span>Pts</span></div>`+clubs.map((t,i)=>`<div class="table-row ${t.name===yours?'yours':''}"><span>${i+1}</span><div class="team-cell"><span class="mini-crest" style="background:${t.colour}">${t.initials}</span>${t.name}</div><span>0</span><span>0</span><span>0</span><span>0</span><span>0</span><span class="points">0</span></div>`).join('');
}

function renderDashboard(){
 const clubs=clubTeams();
 const home=userClub||{club_name:'North Harbor',initials:'NH',colour:'#3d5278',manager_name:'AI Manager'};
 const away=clubs.find(t=>t.name!==home.club_name&&t.name!==home.name)||clubs[1];
 document.querySelector('#heroHome').innerHTML=`<div class="match-team"><span class="crest" style="background:${home.colour}">${home.initials||home.club_name?.slice(0,3)}</span><strong>${home.club_name||home.name}</strong></div>`;
 document.querySelector('#heroAway').innerHTML=`<div class="match-team"><span class="crest" style="background:${away.colour}">${away.initials}</span><strong>${away.name}</strong></div>`;
 document.querySelector('#clubSummary').innerHTML=userClub?`<div class="club-summary-body"><span class="crest" style="background:${userClub.colour}">${userClub.initials}</span><div><strong>${userClub.club_name}</strong><span>Manager: ${userClub.manager_name}</span><span>Average squad rating: 68</span></div></div><div class="stats"><div><strong>10th</strong><small>Place</small></div><div><strong>€${budget.toFixed(1)}M</strong><small>Budget</small></div><div><strong>18</strong><small>Players</small></div></div>`:`<div class="club-summary-body"><span class="crest" style="background:#392d73">N10</span><div><strong>No club created</strong><span>Log in and create a club to join Matchday 1</span></div></div>`;
 document.querySelector('#leagueNews').innerHTML=`<div class="news-row">The league begins Sunday 6 December<span>Matchday 1 · 15:00 CET</span></div><div class="news-row">Every club begins with €5.0M<span>Transfer window open</span></div>`;
}

function renderSquad(){
 document.querySelector('#playerTable').innerHTML=`<div class="player-row head"><span></span><span>Player</span><span>Position</span><span>Age</span><span>Rating</span><span>Value</span></div>`+players.map((p,i)=>`<div class="player-row"><span class="player-avatar">${p[0].split(' ').map(v=>v[0]).join('')}</span><strong>${p[0]}</strong><span>${p[1]}</span><span>${21+i%8}</span><span class="rating">${p[2]}</span><span>€${(180-i*4).toFixed(0)}k</span></div>`).join('');
 document.querySelector('#squadBudget').textContent=`€${budget.toFixed(1)}M`;
}
function renderFixtures(){
 const clubs=clubTeams();
 const pairings=[['North Harbor','Malmö Sharks'],['Stockholm Dynamos','Kalmar United'],['Öresund Athletic','Gothenburg Eleven'],['Norrland Wolves','Västerås City'],['Luleå Northern','North Harbor']];
 if(userClub)pairings[0]=[userClub.club_name,'North Harbor'];
 const rows=pairings.map((p,i)=>{const h=clubs.find(t=>t.name===p[0])||{initials:'AI',colour:'#392d73'};const a=clubs.find(t=>t.name===p[1])||{initials:'AI',colour:'#392d73'};return `<div class="fixture-row"><span>6 DEC 2026</span><div class="fixture-team"><span class="mini-crest" style="background:${h.colour}">${h.initials}</span><strong>${p[0]}</strong></div><span class="fixture-score">VS</span><div class="fixture-team away"><strong>${p[1]}</strong><span class="mini-crest" style="background:${a.colour}">${a.initials}</span></div><span class="fixture-time">15:00 CET</span></div>`}).join('');
 document.querySelector('#fixtureList').innerHTML=rows;
}
function renderMarket(){
 document.querySelector('#transferBudget').textContent=`€${budget.toFixed(1)}M`;
 document.querySelector('#marketTable').innerHTML=`<div class="market-row head"><span></span><span>Player</span><span>Position</span><span>Club</span><span>Rating</span><span>Action</span></div>`+targets.map((p,i)=>`<div class="market-row"><span class="player-avatar">${p[0].split(' ').map(v=>v[0]).join('')}</span><strong>${p[0]}</strong><span>${p[1]}</span><span>${p[2]}</span><span class="rating">${p[3]}</span><button data-index="${i}">Bid ${p[4]}</button></div>`).join('');
 document.querySelectorAll('.market-row button').forEach(b=>b.onclick=()=>bid(Number(b.dataset.index)));
}
function bid(i){
 if(!userClub){showToast('Create your club before making transfers');openCreateClub();return}
 const p=targets[i],value=parseFloat(p[4].replace('€','').replace('M','').replace('k',''))*(p[4].includes('k')?.001:1);
 if(budget<value){showToast('Insufficient transfer budget');return}
 if(Math.random()<.55){budget=+(budget-value).toFixed(3);localStorage.setItem('n10-budget',budget);targets.splice(i,1);if(supabase&&session)supabase.from('n10_clubs').update({budget}).eq('user_id',session.user.id);renderAll();showToast(`${p[0]} joined your club`)}else showToast(`${p[2]} rejected your offer`);
}

function renderClub(){
 const el=document.querySelector('#clubDetails');
 if(!userClub){el.innerHTML=`<div class="club-details"><div class="club-details-grid"><span class="crest" style="background:#392d73">N10</span><div><h3>No club yet</h3><p>Create a club to replace an AI team and join Matchday 1.</p><button class="primary" id="createClubButton" style="width:180px">Create club</button></div></div></div>`;document.querySelector('#createClubButton').onclick=openCreateClub;return}
 el.innerHTML=`<div class="club-details"><div class="club-details-grid"><span class="crest" style="background:${userClub.colour}">${userClub.initials}</span><div><h3>${userClub.club_name}</h3><p>Manager: ${userClub.manager_name}</p><p>Replaced: North Harbor · Squad rating: 68 · Budget: €${budget.toFixed(1)}M</p></div></div></div>`;
}

function renderAll(){renderTables();renderDashboard();renderSquad();renderFixtures();renderMarket();renderClub()}

function navigate(view){document.querySelectorAll('.view').forEach(v=>v.classList.remove('active'));document.querySelectorAll('#nav button').forEach(b=>b.classList.remove('active'));document.querySelector('#'+view).classList.add('active');document.querySelector(`[data-view="${view}"]`)?.classList.add('active');document.querySelector('#pageTitle').textContent=view==='dashboard'?'Dashboard':view[0].toUpperCase()+view.slice(1)}
document.querySelectorAll('#nav button').forEach(b=>b.onclick=()=>navigate(b.dataset.view));
document.querySelectorAll('[data-go]').forEach(b=>b.onclick=()=>navigate(b.dataset.go));

let authMode='login';
const authDialog=document.querySelector('#authDialog'),clubDialog=document.querySelector('#createClubDialog');
document.querySelector('#headerAccount').onclick=()=>{if(!session)authDialog.showModal();else if(!userClub)openCreateClub()};
document.querySelector('#closeAuth').onclick=()=>authDialog.close();document.querySelector('#closeClub').onclick=()=>clubDialog.close();
document.querySelector('#authMode').onclick=()=>{authMode=authMode==='login'?'signup':'login';document.querySelector('#authDialog h2').textContent=authMode==='login'?'Log in':'Create account';document.querySelector('#authSubmit').textContent=authMode==='login'?'Log in':'Create account';document.querySelector('#authMode').textContent=authMode==='login'?'Create account':'Already have an account?'};
document.querySelector('#authForm').onsubmit=async e=>{e.preventDefault();const email=document.querySelector('#authEmail').value,password=document.querySelector('#authPassword').value;if(!supabase){showToast('Add Supabase keys to enable accounts');return}const fn=authMode==='login'?supabase.auth.signInWithPassword({email,password}):supabase.auth.signUp({email,password});const {error}=await fn;if(error)showToast(error.message);else{authDialog.close();if(authMode==='signup')showToast('Account created — check your email');else showToast('Logged in')}};
document.querySelector('#logoutButton').onclick=async()=>{if(supabase)await supabase.auth.signOut();session=null;refreshAuthUI();loadClub()};

function openCreateClub(){if(!session&&!supabase){authDialog.showModal();showToast('Create an account to save your club');return}clubDialog.showModal()}
document.querySelectorAll('#colourOptions button').forEach(b=>b.onclick=()=>{document.querySelectorAll('#colourOptions button').forEach(x=>x.classList.remove('selected'));b.classList.add('selected')});
document.querySelector('#clubForm').onsubmit=async e=>{e.preventDefault();const claimed=humanClubs.map(c=>c.replaced_team);const slot=aiTeams.find(t=>!claimed.includes(t.name));const club={club_name:document.querySelector('#clubName').value.trim(),manager_name:document.querySelector('#managerName').value.trim(),initials:document.querySelector('#clubInitials').value.trim().toUpperCase(),colour:document.querySelector('#colourOptions button.selected').dataset.colour,budget:5,replaced_team:slot?.name||'North Harbor'};if(supabase&&session){const {data,error}=await supabase.from('n10_clubs').insert({...club,user_id:session.user.id}).select().maybeSingle();if(error){showToast(error.message);return}userClub=data;humanClubs=[...humanClubs,data]}else{userClub={...club,manager_name:club.manager_name};humanClubs=[...humanClubs,userClub];localStorage.setItem('n10-user-club',JSON.stringify(userClub));session=session||{user:{email:'Local manager'}}}budget=5;clubDialog.close();refreshAuthUI();renderAll();showToast(`Club created — ${club.replaced_team} was replaced`)};

function showToast(text){const t=document.querySelector('#toast');t.textContent=text;t.classList.add('show');clearTimeout(showToast.timer);showToast.timer=setTimeout(()=>t.classList.remove('show'),3000)}

initSupabase();
