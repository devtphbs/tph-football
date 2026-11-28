const teams = [
  {name:'Borealis FC',short:'BP',p:3,w:2,d:1,l:0,gf:6,ga:3,pts:7},
  {name:'North Harbor',short:'NH',p:3,w:2,d:0,l:1,gf:5,ga:3,pts:6},
  {name:'Malmö Sharks',short:'MS',p:3,w:1,d:2,l:0,gf:4,ga:2,pts:5},
  {name:'Stockholm Dynamos',short:'SD',p:3,w:1,d:1,l:1,gf:4,ga:4,pts:4},
  {name:'Kalmar United',short:'KU',p:3,w:1,d:1,l:1,gf:3,ga:4,pts:4},
  {name:'Öresund Athletic',short:'OA',p:3,w:1,d:1,l:1,gf:4,ga:5,pts:4},
  {name:'Gothenburg Eleven',short:'GE',p:3,w:1,d:0,l:2,gf:4,ga:6,pts:3},
  {name:'Norrland Wolves',short:'NW',p:3,w:0,d:2,l:1,gf:2,ga:3,pts:2},
  {name:'Västerås City',short:'VC',p:3,w:0,d:2,l:1,gf:3,ga:5,pts:2},
  {name:'Luleå Northern',short:'LN',p:3,w:0,d:1,l:2,gf:2,ga:5,pts:1}
];

const players = [
  ['V. Ek','GK',84,620],['T. Strand','RB',78,420],['P. Ny','CB',80,510],['A. Holm','CB',82,680],['N. Falk','LB',79,450],['K. Salo','CM',81,590],['O. Lind','CM',83,730],['M. Dahl','AM',80,610],['L. Noor','ST',79,480],['J. Berg','ST',84,870],['E. Rami','RW',77,390],['S. Vig','LW',76,360],['F. Kroon','DM',75,300],['I. Vale','CB',74,280],['D. Miro','RB',73,250],['A. Lyng','CM',72,230],['T. Arvid','GK',71,180],['H. Vale','ST',70,160]
];

const targets = [
  ['A. Svensson','ST','Luleå Northern',84,'€4.2M'],['L. Richter','CB','Västerås City',82,'€3.8M'],['M. Costa','RW','Kalmar United',81,'€3.1M'],['E. Nyman','GK','Öresund Athletic',80,'€2.6M'],['T. Järv','CM','Gothenburg Eleven',79,'€2.3M'],['R. Okafor','LB','North Harbor',78,'€1.9M']
];

let budget = Number(localStorage.getItem('n10-budget') || 18.7);

function renderTables(){
  const sorted=[...teams].sort((a,b)=>b.pts-a.pts||b.gf-b.ga-a.gf+a.ga);
  const mk=(compact)=>sorted.map((t,i)=>`<div class="table-row ${t.name==='Borealis FC'?'yours':''}"><span>${i+1}</span><div class="team-cell"><span class="mini-crest">${t.short}</span>${t.name}</div>${compact?`<span>${t.p}</span><span>${t.w}</span><span>${t.d}</span><span class="points">${t.pts}</span>`:`<span>${t.p}</span><span>${t.w}</span><span>${t.d}</span><span>${t.l}</span><span>${t.gf}:${t.ga}</span><span class="points">${t.pts}</span>`}</div>`).join('');
  document.querySelector('#miniTable').innerHTML=`<div class="table-row head"><span>#</span><span>Club</span><span>P</span><span>W</span><span>D</span><span>Pts</span></div>`+mk(true);
  document.querySelector('#fullTable').innerHTML=`<div class="table-row head"><span>#</span><span>Club</span><span>P</span><span>W</span><span>D</span><span>L</span><span>GF:GA</span><span>Pts</span></div>`+mk(false);
}

function renderSquad(){
  document.querySelector('#playerTable').innerHTML=`<div class="player-row head"><span></span><span>Player</span><span>Position</span><span>Age</span><span>Rating</span><span>Value</span></div>`+players.map((p,i)=>`<div class="player-row"><span class="player-avatar">${p[0].split(' ').map(v=>v[0]).join('')}</span><strong>${p[0]}</strong><span>${p[1]}</span><span>${24+(i%9)}</span><span class="rating">${p[2]}</span><span>€${p[3]}k</span></div>`).join('');
}

function renderFixtures(){
  const fixtures=[
    ['SUN 29 NOV','Borealis FC','VS','North Harbor','15:00'],['SUN 29 NOV','Malmö Sharks','VS','Öresund Athletic','15:00'],['SUN 29 NOV','Kalmar United','VS','Stockholm Dynamos','15:00'],['SUN 06 DEC','Gothenburg Eleven','VS','Borealis FC','15:00'],['SUN 13 DEC','Borealis FC','VS','Norrland Wolves','15:00'],['SUN 20 DEC','Västerås City','VS','Borealis FC','15:00']
  ];
  document.querySelector('#fixtureList').innerHTML=fixtures.map(f=>`<div class="fixture-row"><span class="fixture-date">${f[0]}</span><div class="fixture-team"><span class="mini-crest">${f[1].split(' ').map(v=>v[0]).join('').slice(0,2)}</span><strong>${f[1]}</strong></div><span class="fixture-score">${f[2]}</span><div class="fixture-team away"><strong>${f[3]}</strong><span class="mini-crest">${f[3].split(' ').map(v=>v[0]).join('').slice(0,2)}</span></div><span class="fixture-time">${f[4]} CET</span></div>`).join('');
}

function renderMarket(){
  document.querySelector('#marketTable').innerHTML=`<div class="market-row head"><span></span><span>Player</span><span>Position</span><span>Club</span><span>Rating</span><span>Value</span></div>`+targets.map((p,i)=>`<div class="market-row"><span class="player-avatar">${p[0].split(' ').map(v=>v[0]).join('')}</span><strong>${p[0]}</strong><span>${p[1]}</span><span>${p[2]}</span><span class="rating">${p[3]}</span><button data-index="${i}" class="bid-button">Bid ${p[4]}</button></div>`).join('');
  document.querySelectorAll('.bid-button').forEach(btn=>btn.addEventListener('click',()=>makeBid(Number(btn.dataset.index))));
}

function makeBid(index){
  const p=targets[index];
  const value=parseFloat(p[4].replace('€','').replace('M',''));
  if(budget<value){showToast('Insufficient transfer budget');return}
  const chance=.55+(p[3]-78)*.04;
  if(Math.random()<chance){
    budget=Number((budget-value).toFixed(1));
    localStorage.setItem('n10-budget',budget);
    updateBudget();
    targets.splice(index,1);
    renderMarket();
    showToast(`${p[0]} accepted your bid — welcome to Borealis FC`);
  }else showToast(`${p[2]} rejected the offer for ${p[0]}`)
}

function updateBudget(){
  const text=`€${budget.toFixed(1)}M`;
  document.querySelector('#budget').textContent=text;
  document.querySelector('#budgetSide').textContent=text;
}

function renderFeed(){
  document.querySelector('#transferFeed').innerHTML=`<div class="feed-row"><span class="feed-avatar">MS</span><div><strong>Malmö Sharks signed R. Lee</strong><p><span>Completed · 2h ago</span></p></div></div><div class="feed-row"><span class="feed-avatar">LH</span><div><strong>N. Berg linked with Luleå</strong><p><span>Rumour · 4h ago</span></p></div></div><div class="feed-row"><span class="feed-avatar">BP</span><div><strong>J. Berg fitness update</strong><p><span>Match ready · 6h ago</span></p></div></div>`;
}

function showToast(message){
  const toast=document.querySelector('#toast');toast.textContent=message;toast.classList.add('show');clearTimeout(showToast.timer);showToast.timer=setTimeout(()=>toast.classList.remove('show'),3200);
}

function getNextSunday(){
  const now=new Date();
  const next=new Date(now);
  const days=(7-now.getDay())%7||7;
  next.setDate(now.getDate()+days);next.setHours(15,0,0,0);
  return next;
}
function updateCountdown(){
  const diff=Math.max(0,getNextSunday()-new Date());
  const d=Math.floor(diff/864e5),h=Math.floor(diff%864e5/36e5),m=Math.floor(diff%36e5/6e4);
  document.querySelector('#countdown').textContent=d?`${d}D ${h.toString().padStart(2,'0')}:${m.toString().padStart(2,'0')}`:`${h.toString().padStart(2,'0')}:${m.toString().padStart(2,'0')}:00`;
}

function navigate(page){
  document.querySelectorAll('.page').forEach(el=>el.classList.remove('active'));document.querySelectorAll('.nav-item').forEach(el=>el.classList.remove('active'));
  document.querySelector('#'+page).classList.add('active');document.querySelector(`[data-page="${page}"]`)?.classList.add('active');
  const names={dashboard:'Manager Dashboard',squad:'Squad Management',fixtures:'Fixtures',transfers:'Transfer Centre',league:'League Table'};
  document.querySelector('#pageTitle').textContent=names[page];document.querySelector('.sidebar').classList.remove('open');
}

document.querySelectorAll('.nav-item').forEach(btn=>btn.addEventListener('click',()=>navigate(btn.dataset.page)));
document.querySelectorAll('[data-go]').forEach(btn=>btn.addEventListener('click',()=>navigate(btn.dataset.go)));
document.querySelector('.mobile-menu').addEventListener('click',()=>document.querySelector('.sidebar').classList.toggle('open'));
document.querySelector('#autoPick').addEventListener('click',()=>showToast('Starting XI optimized — average rating 81'));
document.querySelectorAll('.filter').forEach(btn=>btn.addEventListener('click',()=>{document.querySelectorAll('.filter').forEach(b=>b.classList.remove('active'));btn.classList.add('active')}));

renderTables();renderSquad();renderFixtures();renderMarket();renderFeed();updateBudget();updateCountdown();setInterval(updateCountdown,1000);
