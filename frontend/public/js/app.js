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
 // Use inline display as well as the hidden class so responsive utility classes
 // cannot accidentally make the login link reappear on desktop widths.
 if($('#navLogin')) { $('#navLogin').classList.toggle('hidden', logged); $('#navLogin').style.display = logged ? 'none' : ''; }
 if($('#navRegister')) { $('#navRegister').classList.toggle('hidden', logged); $('#navRegister').style.display = logged ? 'none' : ''; }
 if($('#navLogout')) { $('#navLogout').classList.toggle('hidden', !logged); $('#navLogout').style.display = logged ? '' : 'none'; }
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
 e.preventDefault();
 const form=document.getElementById('itemForm');
 if(!form){message($('#formMessage'),'Could not find the report form. Please refresh the page.');return;}
 if(!token()){location.href='/login';return;}
 const data=Object.fromEntries(new FormData(form).entries());
 try{
  await api('/items',{method:'POST',body:JSON.stringify(data)});
  message($('#formMessage'),'Your report was published successfully!',true);
  document.getElementById('itemForm')?.reset();
 }
 catch(err){message($('#formMessage'),err.message);}
});

function itemCard(item, dashboard=false){
 const icon=({Electronics:'<svg viewBox="0 0 24 24"><rect x="5" y="3" width="14" height="18" rx="2"/><path d="M9 7h6M10 17h4"/></svg>','Books & Notes':'<svg viewBox="0 0 24 24"><path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H20v17H6.5A2.5 2.5 0 0 1 4 17.5zM4 6h13M8 7v13"/></svg>',Clothing:'<svg viewBox="0 0 24 24"><path d="m8 4 4 2 4-2 4 4-3 3v9H7v-9L4 8z"/></svg>','Wallet / ID':'<svg viewBox="0 0 24 24"><rect x="3" y="5" width="18" height="14" rx="2"/><path d="M3 9h18m-5 5h2"/></svg>',Keys:'<svg viewBox="0 0 24 24"><circle cx="8" cy="15" r="4"/><path d="m11 12 8-8 2 2-2 2 2 2-3 3-2-2-3 3"/></svg>',Accessories:'<svg viewBox="0 0 24 24"><path d="M5 8h14l1 12H4zM9 8V6a3 3 0 0 1 6 0v2"/></svg>',Other:'<svg viewBox="0 0 24 24"><path d="m12 3 9 5v8l-9 5-9-5V8zM3 8l9 5 9-5m-9 5v8"/></svg>'})[item.category]||'<svg viewBox="0 0 24 24"><path d="m12 3 9 5v8l-9 5-9-5V8zM3 8l9 5 9-5m-9 5v8"/></svg>';
 const email=item.owner?.email||'';
 const phone=item.owner?.phone||'';
 const contactBlock=`<div class="mt-4 pt-3 border-t border-slate-100 dark:border-slate-800 space-y-2">
   <div class="flex items-center justify-between gap-2"><span class="text-[11px] font-extrabold uppercase tracking-wide text-slate-400">Contact owner</span>${email?`<button type="button" class="copy-email text-xs font-bold text-brand-600 hover:underline" data-email="${esc(email)}">Copy email</button>`:''}</div>
   ${email?`<a class="block text-sm font-semibold text-brand-600 hover:underline break-all select-all" href="mailto:${esc(email)}?subject=${encodeURIComponent('CampusFind: '+item.title)}">${esc(email)}</a>`:'<span class="block text-sm text-slate-500">Email not provided</span>'}
   ${phone?`<a class="block text-sm text-slate-600 dark:text-slate-300 hover:text-brand-600" href="tel:${esc(phone)}">Phone: <span class="font-semibold select-all">${esc(phone)}</span></a>`:'<span class="block text-sm text-slate-500">Phone: Not provided</span>'}
 </div>`;
 return `<article class="item-card"><div class="item-image">${item.imageUrl?`<img src="${esc(item.imageUrl)}" alt="${esc(item.title)}" class="w-full h-full object-cover" onerror="this.parentElement.innerHTML='${icon.replace(/'/g,"\\'")}'">`:`<span class="category-icon">${icon}</span>`}</div><div class="item-card-body"><div class="flex items-center justify-between gap-2"><span class="${item.status==='FOUND'?'pill-found':'pill-lost'}">${esc(item.status)}</span><span class="text-xs text-slate-400">${new Date(item.dateLost).toLocaleDateString()}</span></div><h3 class="mt-3">${esc(item.title)}</h3><p class="mt-1">${esc(item.description.slice(0,125))}${item.description.length>125?'…':''}</p><div class="mt-3 text-xs text-slate-500">📍 ${esc(item.location)} · ${esc(item.category)}</div>${contactBlock}${dashboard&&item.ownerId===user()?.id?`<button class="mt-3 text-xs font-bold text-rose-500" onclick="deleteItem(${item.id})">Delete report</button>`:''}<div class="mt-3"><button class="text-xs font-extrabold text-brand-600" onclick="showMatches(${item.id})">Find smart matches</button><div id="matches-${item.id}" class="mt-2 text-xs"></div></div></div></article>`;
}


document.addEventListener('click', async (event)=>{
 const button=event.target.closest('.copy-email'); if(!button) return;
 const email=button.dataset.email;
 try { await navigator.clipboard.writeText(email); button.textContent='Copied!'; }
 catch { const field=document.createElement('textarea'); field.value=email; document.body.appendChild(field); field.select(); document.execCommand('copy'); field.remove(); button.textContent='Copied!'; }
 setTimeout(()=>button.textContent='Copy email',1600);
});

async function loadItems(page=1){
 const grid=$('#itemsGrid');if(!grid)return;
 const params=new URLSearchParams({page,limit:9});
 if($('#searchInput')?.value)params.set('search',$('#searchInput').value);
 if($('#statusFilter')?.value)params.set('status',$('#statusFilter').value);
 if($('#categoryFilter')?.value)params.set('category',$('#categoryFilter').value);
 grid.innerHTML='<p class="muted">Searching…</p>';
 try{const data=await api(`/items?${params}`);grid.innerHTML=data.items.length?data.items.map(i=>itemCard(i)).join(''):'<p class="muted">No reports yet. Be the first to post one.</p>';
 $('#resultCount').textContent=`${data.pagination.total} report(s)`;
 const pages=$('#pagination');pages.innerHTML='';for(let p=1;p<=data.pagination.pages;p++){const b=document.createElement('button');b.textContent=p;b.className=`px-4 py-2 rounded-xl font-bold ${p===page?'bg-brand-600 text-white':'panel'}`;b.onclick=()=>loadItems(p);pages.appendChild(b);}
 }catch(err){grid.innerHTML=`<p class="text-rose-500">${esc(err.message)} Check that the backend is running.</p>`;}
}
$('#searchBtn')?.addEventListener('click',()=>loadItems(1));
$('#statusFilter')?.addEventListener('change',()=>loadItems(1));
$('#categoryFilter')?.addEventListener('change',()=>loadItems(1));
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
