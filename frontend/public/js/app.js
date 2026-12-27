const API = window.API_BASE_URL || 'http://localhost:5000/api';
const $ = (s) => document.querySelector(s);
const token = () => localStorage.getItem('campus-token');
const user = () => { try { return JSON.parse(localStorage.getItem('campus-user') || 'null'); } catch { return null; } };
const esc = (s='') => String(s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
async function api(path, options={}) {
  const headers = { 'Content-Type':'application/json', ...(options.headers || {}) };
  if (token()) headers.Authorization = `Bearer ${token()}`;
  const response = await fetch(`${API}${path}`, { ...options, headers });
  const data = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(data.message || 'Request failed.');
  return data;
}
function message(el, text, good=false){if(el){el.textContent=text;el.className=`text-sm ${good?'text-emerald-600':'text-rose-500'}`;}}
function updateNav(){
 const logged=!!token();
 if($('#navLogin')) $('#navLogin').classList.toggle('hidden',logged);
 if($('#navRegister')) $('#navRegister').classList.toggle('hidden',logged);
 if($('#navLogout')) $('#navLogout').classList.toggle('hidden',!logged);
}
$('#themeToggle')?.addEventListener('click',()=>{
 const dark=document.documentElement.classList.toggle('dark');
 localStorage.setItem('campus-theme',dark?'dark':'light');
 $('#themeToggle').textContent=dark?'☀':'☾';
});
if($('#themeToggle')) $('#themeToggle').textContent=document.documentElement.classList.contains('dark')?'☀':'☾';
$('#navLogout')?.addEventListener('click',()=>{localStorage.removeItem('campus-token');localStorage.removeItem('campus-user');location.href='/';});
updateNav();

$('#authForm')?.addEventListener('submit',async e=>{
 e.preventDefault();const form=e.currentTarget;const data=Object.fromEntries(new FormData(form).entries());const mode=form.dataset.mode;
 try{const result=await api(`/auth/${mode}`,{method:'POST',body:JSON.stringify(data)});
 localStorage.setItem('campus-token',result.token);localStorage.setItem('campus-user',JSON.stringify(result.user));location.href='/dashboard';
 }catch(err){message($('#formMessage'),err.message);}
});

$('#itemForm')?.addEventListener('submit',async e=>{
 e.preventDefault();if(!token()){location.href='/login';return;}
 const data=Object.fromEntries(new FormData(e.currentTarget).entries());
 try{await api('/items',{method:'POST',body:JSON.stringify(data)});message($('#formMessage'),'Your report was published successfully!',true);e.currentTarget.reset();}
 catch(err){message($('#formMessage'),err.message);}
});

function itemCard(item, dashboard=false){
 const icon=({Electronics:'🎧','Books & Notes':'📚',Clothing:'🧥','Wallet / ID':'💳',Keys:'🔑',Accessories:'🎒',Other:'📦'})[item.category]||'📦';
 const contact=item.contactInfo||item.owner?.phone||item.owner?.email||'No contact details shared';
 const canMail=item.owner?.email?`<a class="contact-link" href="mailto:${esc(item.owner.email)}?subject=${encodeURIComponent('CampusFind: '+item.title)}">Contact owner ↗</a>`:`<span class="text-xs text-slate-500">Contact: ${esc(contact)}</span>`;
 return `<article class="item-card"><div class="item-image">${item.imageUrl?`<img src="${esc(item.imageUrl)}" alt="${esc(item.title)}" class="w-full h-full object-cover" onerror="this.parentElement.textContent='${icon}'">`:icon}</div><div class="item-card-body"><div class="flex items-center justify-between gap-2"><span class="${item.status==='FOUND'?'pill-found':'pill-lost'}">${item.status}</span><span class="text-xs text-slate-400">${new Date(item.dateLost).toLocaleDateString()}</span></div><h3 class="mt-3">${esc(item.title)}</h3><p class="mt-1">${esc(item.description.slice(0,125))}${item.description.length>125?'…':''}</p><div class="mt-3 text-xs text-slate-500">📍 ${esc(item.location)} · ${esc(item.category)}</div><div class="mt-4 pt-3 border-t border-slate-100 dark:border-slate-800 flex justify-between items-center gap-2">${canMail}${dashboard&&item.ownerId===user()?.id?`<button class="text-xs font-bold text-rose-500" onclick="deleteItem(${item.id})">Delete</button>`:''}</div><div class="mt-3"><button class="text-xs font-extrabold text-brand-600" onclick="showMatches(${item.id})">🤖 Find smart matches</button><div id="matches-${item.id}" class="mt-2 text-xs"></div></div></div></article>`;
}
async function loadItems(page=1){
 const grid=$('#itemsGrid');if(!grid)return;
 const params=new URLSearchParams({page,limit:9});
 if($('#searchInput')?.value)params.set('search',$('#searchInput').value);
 if($('#statusFilter')?.value)params.set('status',$('#statusFilter').value);
 grid.innerHTML='<p class="muted">Searching…</p>';
 try{const data=await api(`/items?${params}`);grid.innerHTML=data.items.length?data.items.map(i=>itemCard(i)).join(''):'<p class="muted">No reports yet. Be the first to post one.</p>';
 $('#resultCount').textContent=`${data.pagination.total} report(s)`;
 const pages=$('#pagination');pages.innerHTML='';for(let p=1;p<=data.pagination.pages;p++){const b=document.createElement('button');b.textContent=p;b.className=`px-4 py-2 rounded-xl font-bold ${p===page?'bg-brand-600 text-white':'panel'}`;b.onclick=()=>loadItems(p);pages.appendChild(b);}
 }catch(err){grid.innerHTML=`<p class="text-rose-500">${esc(err.message)} Check that the backend is running.</p>`;}
}
$('#searchBtn')?.addEventListener('click',()=>loadItems(1));
$('#searchInput')?.addEventListener('keydown',e=>{if(e.key==='Enter')loadItems(1)});
if($('#itemsGrid'))loadItems();

async function showMatches(id){
 const box=$(`#matches-${id}`);box.textContent='Checking possible matches…';
 try{const data=await api(`/items/${id}/matches`);box.innerHTML=data.matches.length?data.matches.map(m=>`<div class="mt-2 p-2 rounded-lg bg-indigo-50 dark:bg-indigo-950/60"><b>${esc(m.title)}</b> · ${m.matchScore}% match<br><span class="text-slate-500">${esc(m.location)}</span></div>`).join(''):`<span class="text-slate-500">No close matches found yet.</span>`;box.title=data.note;}
 catch(err){box.textContent=err.message;}
}
window.showMatches=showMatches;

async function loadDashboard(){
 const grid=$('#dashboardItems');if(!grid)return;
 if(!token()){grid.innerHTML='<div class="panel p-6">Please <a class="text-brand-600 font-bold" href="/login">log in</a> to see your reports.</div>';return;}
 try{const data=await api('/items/user/mine');grid.innerHTML=data.items.length?data.items.map(i=>itemCard(i,true)).join(''):'<p class="muted">You have not posted any items yet. <a class="text-brand-600 font-bold" href="/submit">Create your first report.</a></p>';}
 catch(err){grid.innerHTML=`<p class="text-rose-500">${esc(err.message)}</p>`;}
}
window.deleteItem=async(id)=>{if(!confirm('Delete this report?'))return;try{await api(`/items/${id}`,{method:'DELETE'});loadDashboard();}catch(err){alert(err.message);}};
loadDashboard();
