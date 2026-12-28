const API = window.API_BASE_URL || 'http://localhost:5000/api';
const $ = (s) => document.querySelector(s);
const token = () => localStorage.getItem('campus-token');
const user = () => { try { return JSON.parse(localStorage.getItem('campus-user') || 'null'); } catch { return null; } };
const esc = (s='') => String(s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));


// Theme-aware confirmation and message dialogs (replaces browser-native confirm/alert).
function campusDialog({title='CampusFind', text='', confirmText='OK', cancelText='Cancel', danger=false, showCancel=false}={}) {
 return new Promise(resolve=>{
  const previous=document.activeElement;
  const overlay=document.createElement('div');
  overlay.className='cf-dialog-backdrop';
  overlay.innerHTML=`<section class="cf-dialog" role="dialog" aria-modal="true" aria-labelledby="cf-dialog-title" aria-describedby="cf-dialog-message" tabindex="-1">
    <div class="cf-dialog-mark" aria-hidden="true">${danger?'!':'✓'}</div>
    <h2 id="cf-dialog-title" class="cf-dialog-title"></h2>
    <p id="cf-dialog-message" class="cf-dialog-message"></p>
    <div class="cf-dialog-actions">
      ${showCancel?'<button type="button" class="cf-dialog-btn cf-dialog-cancel"></button>':''}
      <button type="button" class="cf-dialog-btn cf-dialog-confirm"></button>
    </div>
  </section>`;
  const dialog=overlay.querySelector('.cf-dialog');
  overlay.querySelector('#cf-dialog-title').textContent=title;
  overlay.querySelector('#cf-dialog-message').textContent=text;
  const ok=overlay.querySelector('.cf-dialog-confirm'); ok.textContent=confirmText;
  ok.classList.toggle('is-danger',danger);
  const cancel=overlay.querySelector('.cf-dialog-cancel');
  if(cancel) cancel.textContent=cancelText;
  let settled=false;
  const finish=value=>{if(settled)return;settled=true;document.removeEventListener('keydown',onKey);overlay.classList.add('is-closing');setTimeout(()=>overlay.remove(),140);if(previous&&previous.focus)previous.focus();resolve(value);};
  const onKey=e=>{if(e.key==='Escape'&&showCancel){e.preventDefault();finish(false);}else if(e.key==='Enter'&&document.activeElement===dialog){e.preventDefault();finish(true);}};
  document.addEventListener('keydown',onKey);
  overlay.addEventListener('click',e=>{if(e.target===overlay&&showCancel)finish(false);});
  ok.addEventListener('click',()=>finish(true));
  cancel?.addEventListener('click',()=>finish(false));
  document.body.appendChild(overlay);
  requestAnimationFrame(()=>{overlay.classList.add('is-visible');(cancel||ok).focus();});
 });
}
window.campusConfirm=(text, options={})=>campusDialog({title:options.title||'Are you sure?',text,confirmText:options.confirmText||'Continue',cancelText:'Cancel',danger:options.danger??true,showCancel:true});
window.campusAlert=(text, options={})=>campusDialog({title:options.title||'Notice',text,confirmText:'Got it',danger:false,showCancel:false});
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
 const setVisible=(selector,visible)=>{const el=$(selector);if(el){el.classList.toggle('hidden',!visible);el.style.display=visible?'':'none';}};
 setVisible('#navLogin',!logged);setVisible('#navRegister',!logged);setVisible('#navLogout',logged);
 const isAdmin=user()?.role==='ADMIN';
 ['#navAdmin','#mobileAdmin'].forEach(selector=>setVisible(selector,isAdmin));
 document.querySelectorAll('.auth-nav-link').forEach(link=>{link.dataset.authRequired='true';});
}
function updateThemeButton(){
 const button=$('#themeToggle');if(!button)return;
 const dark=document.documentElement.classList.contains('dark');
 button.setAttribute('aria-label',dark?'Switch to light theme':'Switch to dark theme');
 button.setAttribute('title',dark?'Switch to light theme':'Switch to dark theme');
 button.classList.toggle('is-dark',dark);
}
$('#themeToggle')?.addEventListener('click',()=>{
 const dark=document.documentElement.classList.toggle('dark');
 localStorage.setItem('campus-theme',dark?'dark':'light');updateThemeButton();
});
updateThemeButton();
$('#mobileNavToggle')?.addEventListener('click',()=>{
 const button=$('#mobileNavToggle'),menu=$('#mobileNav');const open=button.getAttribute('aria-expanded')!=='true';
 button.setAttribute('aria-expanded',String(open));button.setAttribute('aria-label',open?'Close navigation menu':'Open navigation menu');menu.hidden=!open;
});
$('#mobileNav')?.addEventListener('click',e=>{if(e.target.closest('a')){$('#mobileNav').hidden=true;$('#mobileNavToggle')?.setAttribute('aria-expanded','false');}});
$('#navLogout')?.addEventListener('click',()=>{localStorage.removeItem('campus-token');localStorage.removeItem('campus-user');location.href='/';});
updateNav();


// Guard protected navigation links and direct page access using the existing
// client-side token model. API authorization remains enforced by the backend.
function loginFor(path){const next=encodeURIComponent(path||'/dashboard');location.href=`/login?next=${next}`;}
document.addEventListener('click',event=>{
 const link=event.target.closest('a[href="/submit"],a[href="/dashboard"]');
 if(link&&!token()){event.preventDefault();loginFor(link.getAttribute('href'));}
});
if(['/submit','/dashboard'].includes(location.pathname)&&!token())loginFor(location.pathname+location.search+location.hash);

$('#authForm')?.addEventListener('submit',async e=>{
 e.preventDefault();const form=e.currentTarget;const data=Object.fromEntries(new FormData(form).entries());const mode=form.dataset.mode;
 try{const result=await api(`/auth/${mode}`,{method:'POST',body:JSON.stringify(data)});
 localStorage.setItem('campus-token',result.token);localStorage.setItem('campus-user',JSON.stringify(result.user));const requested=new URLSearchParams(location.search).get('next');const safeNext=requested&&requested.startsWith('/')&&!requested.startsWith('//')?requested:'/dashboard';location.href=safeNext;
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
 const isPublisher = dashboard && Number(item.ownerId) === Number(user()?.id);
 const statusClass = item.status === 'FOUND' ? 'pill-found' : item.status === 'CLAIMED' ? 'pill-claimed' : 'pill-lost';
 const claimAction = isPublisher && item.status !== 'CLAIMED'
   ? `<button class="btn-claim mt-3" type="button" onclick="markItemClaimed(${item.id})">✓ Mark as claimed</button>`
   : item.status === 'CLAIMED' ? '<p class="claimed-note mt-3">✓ Returned to its owner</p>' : '';
 return `<article id="item-${item.id}" class="item-card"><div class="item-image">${item.imageUrl?`<img src="${esc(item.imageUrl)}" alt="${esc(item.title)}" class="w-full h-full object-cover" onerror="this.parentElement.textContent='Image unavailable'">`:`<span class="category-icon">${icon}</span>`}</div><div class="item-card-body"><div class="flex items-center justify-between gap-2"><span class="${statusClass}">${esc(item.status)}</span><span class="text-xs text-slate-400">${new Date(item.dateLost).toLocaleDateString()}</span></div><h3 class="mt-3">${esc(item.title)}</h3><p class="mt-1">${esc(item.description.slice(0,125))}${item.description.length>125?'…':''}</p><div class="mt-3 text-xs text-slate-500">📍 ${esc(item.location)} · ${esc(item.category)}</div>${contactBlock}${claimAction}${isPublisher?`<button class="mt-3 ml-3 text-xs font-bold text-rose-500" onclick="deleteItem(${item.id})">Delete report</button>`:''}<div class="match-tools mt-4"><button class="match-toggle" type="button" aria-expanded="false" aria-controls="matches-${item.id}" onclick="showMatches(${item.id}, this)"><span class="match-toggle-icon" aria-hidden="true">✦</span><span><b>Find smart matches</b><small>Compare this report with other campus reports</small></span></button><div id="matches-${item.id}" class="match-results" hidden></div></div></div></article>`;
}


document.addEventListener('click', async (event)=>{
 const button=event.target.closest('.copy-email'); if(!button) return;
 const email=button.dataset.email;
 try { await navigator.clipboard.writeText(email); button.textContent='Copied!'; }
 catch { const field=document.createElement('textarea'); field.value=email; document.body.appendChild(field); field.select(); document.execCommand('copy'); field.remove(); button.textContent='Copied!'; }
 setTimeout(()=>button.textContent='Copy email',1600);
});

async function loadItems(page=1, requestedFocusId=null){
 const grid=$('#itemsGrid');if(!grid)return;
 const focusMatch=location.hash.match(/^#item-(\d+)$/);
 const focusId=requestedFocusId || (focusMatch?focusMatch[1]:null);
 const paramsForPage=(requestedPage)=>{
  const params=new URLSearchParams({page:requestedPage,limit:9});
  if(!focusId){
   if($('#searchInput')?.value)params.set('search',$('#searchInput').value);
   if($('#statusFilter')?.value)params.set('status',$('#statusFilter').value);
   if($('#categoryFilter')?.value)params.set('category',$('#categoryFilter').value);
  }
  return params;
 };
 grid.innerHTML=focusId?'<p class="muted">Finding the selected report…</p>':'<p class="muted">Searching…</p>';
 try{
  let data=await api(`/items?${paramsForPage(page)}`);
  // A smart match may be on a later browse page. Search the remaining pages
  // instead of only rendering page 1 and silently missing the target anchor.
  if(focusId && !data.items.some(item=>String(item.id)===focusId)){
   const lastPage=Number(data.pagination?.pages)||1;
   let found=false;
   for(let candidate=2;candidate<=lastPage;candidate++){
    const next=await api(`/items?${paramsForPage(candidate)}`);
    if(next.items.some(item=>String(item.id)===focusId)){data=next;page=candidate;found=true;break;}
   }
   if(!found){
    grid.innerHTML='<div class="panel p-6"><b>Report not found</b><p class="muted mt-2">This report may have been removed or is no longer available.</p></div>';
    $('#resultCount').textContent='';$('#pagination').innerHTML='';return;
   }
  }
  grid.innerHTML=data.items.length?data.items.map(i=>itemCard(i)).join(''):'<p class="muted">No reports yet. Be the first to post one.</p>';
  $('#resultCount').textContent=`${data.pagination.total} report(s)`;
  const pages=$('#pagination');pages.innerHTML='';for(let p=1;p<=data.pagination.pages;p++){const b=document.createElement('button');b.textContent=p;b.className=`px-4 py-2 rounded-xl font-bold ${p===page?'bg-brand-600 text-white':'panel'}`;b.onclick=()=>{history.replaceState(null,'',location.pathname);loadItems(p);};pages.appendChild(b);}
  if(focusId){
   // Wait for layout/images to settle, then focus and strongly mark the exact card.
   const focusTarget=()=>{
    const target=document.getElementById(`item-${focusId}`);
    if(!target)return false;
    target.setAttribute('tabindex','-1');
    target.classList.add('report-highlight','report-selected');
    target.focus({preventScroll:true});
    target.scrollIntoView({behavior:'smooth',block:'center'});
    target.setAttribute('aria-label',`${target.querySelector('h3')?.textContent||'Selected report'} — selected report`);
    window.setTimeout(()=>target.classList.remove('report-highlight'),3200);
    window.setTimeout(()=>target.classList.remove('report-selected'),9000);
    return true;
   };
   // Render first, then focus on the next frames so the card exists and has layout.
   requestAnimationFrame(()=>requestAnimationFrame(()=>{
    if(!focusTarget())setTimeout(()=>{if(!focusTarget())setTimeout(focusTarget,500);},180);
   }));
  }
 }catch(err){grid.innerHTML=`<p class="text-rose-500">${esc(err.message)} Check that the backend is running.</p>`;}
}
// Handle View report even when the user is already on /browse. A normal hash link
// changes the URL but does not rerun the page's item loader, which caused the
// report to appear selected only after a manual refresh.
document.addEventListener('click', event=>{
 const link=event.target.closest('a.match-contact[href*="#item-"]');
 if(!link)return;
 const match=link.href.match(/#item-(\d+)/);
 if(!match)return;
 const reportId=match[1];
 const destination=new URL(link.href,window.location.href);
 if(destination.pathname===window.location.pathname && $('#itemsGrid')){
  event.preventDefault();
  history.pushState(null,'',`${destination.pathname}#item-${reportId}`);
  loadItems(1,reportId);
 }
});
window.addEventListener('popstate',()=>{if($('#itemsGrid'))loadItems(1);});

$('#searchBtn')?.addEventListener('click',()=>loadItems(1));
$('#statusFilter')?.addEventListener('change',()=>loadItems(1));
$('#categoryFilter')?.addEventListener('change',()=>loadItems(1));
$('#searchInput')?.addEventListener('keydown',e=>{if(e.key==='Enter')loadItems(1)});
if($('#itemsGrid'))loadItems();

async function showMatches(id, button){
 const box=$(`#matches-${id}`);
 if(!box)return;
 if(box.dataset.loaded==='true'){
  const opening=box.hidden;box.hidden=!opening;
  if(button)button.setAttribute('aria-expanded',String(opening));
  return;
 }
 if(!token()){
  box.hidden=false;box.innerHTML='<div class="match-empty"><b>Sign in to see smart matches</b><span>CampusFind compares reports to suggest possible lost-and-found pairs.</span><a class="match-login" href="/login">Log in to continue</a></div>';
  if(button)button.setAttribute('aria-expanded','true');return;
 }
 box.hidden=false;box.innerHTML='<div class="match-loading"><span class="match-spinner"></span><span><b>Analysing reports…</b><small>Comparing category, keywords and campus location</small></span></div>';
 if(button){button.setAttribute('aria-expanded','true');button.classList.add('is-open');}
 try{
  const data=await api(`/items/${id}/matches`);
  const matches=Array.isArray(data.matches)?[...data.matches]:[];
  matches.sort((a,b)=>Number(b.matchScore||0)-Number(a.matchScore||0));
  const note=data.note||'Suggestions are based on similarities in report details. Please verify each item before arranging a handover.';
  if(!matches.length){
   box.innerHTML=`<div class="match-empty"><span class="match-empty-icon">⌕</span><b>No close matches yet</b><span>We couldn't find a strong match right now. New reports may create a match later.</span><small>${esc(note)}</small></div>`;
  }else{
   const rows=matches.map((m,index)=>{
    const score=Math.max(0,Math.min(100,Number(m.matchScore)||0));
    const level=score>=75?'Strong possibility':score>=45?'Worth checking':'Low similarity';
    const levelClass=score>=75?'match-strong':score>=45?'match-medium':'match-low';
    const date=m.dateLost?new Date(m.dateLost).toLocaleDateString():'';
    const details=[m.category?`Category: ${esc(m.category)}`:'',m.location?`Location: ${esc(m.location)}`:'',date?`Date: ${esc(date)}`:''].filter(Boolean);
    const thumb=m.imageUrl?`<img class="match-thumb" src="${esc(m.imageUrl)}" alt="" loading="lazy" onerror="this.style.display='none'">`:'<span class="match-thumb match-thumb-empty" aria-hidden="true">✦</span>';
    const reportLink=m.id?`<a class="match-contact" href="/browse#item-${encodeURIComponent(m.id)}">View report</a>`:'';
    return `<article class="match-card"><div class="match-card-top">${thumb}<div class="match-card-heading"><span class="match-rank">${index===0?'TOP SUGGESTION':`SUGGESTION ${index+1}`}</span><b>${esc(m.title||'Untitled report')}</b><span class="match-location">${esc(m.location||'Location not specified')}</span></div><div class="match-score"><strong>${score}%</strong><span>match</span></div></div><div class="match-meter" role="progressbar" aria-label="Match similarity" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${score}"><span style="width:${score}%"></span></div><div class="match-card-meta"><span class="${levelClass}">${level}</span>${details.map(d=>`<span class="match-detail-chip">${d}</span>`).join('')}</div>${m.description?`<p class="match-description">${esc(String(m.description).slice(0,180))}${String(m.description).length>180?'…':''}</p>`:''}<div class="match-card-bottom"><span class="match-caution">Similarity is a clue, not proof of identity.</span>${reportLink}</div></article>`;
   }).join('');
   box.innerHTML=`<div class="match-results-head"><div><b>${matches.length} possible ${matches.length===1?'match':'matches'}</b><span>Ranked by similarity score</span></div><span class="match-ai-badge">✦ SMART MATCH</span></div><div class="match-list">${rows}</div><p class="match-footnote">${esc(note)}</p>`;
  }
  box.dataset.loaded='true';
 }catch(err){
  box.innerHTML=`<div class="match-error"><b>We couldn't load matches</b><span>${esc(err.message||'Please try again.')}</span><button type="button" onclick="retryMatches(${id}, this)">Try again</button></div>`;
 }
}
window.showMatches=showMatches;
window.retryMatches=(id,button)=>{const box=button?.closest('.match-results')||$(`#matches-${id}`);if(box){delete box.dataset.loaded;showMatches(id,button?.closest('.item-card')?.querySelector('.match-toggle'));}};

async function loadDashboard(){
 const grid=$('#dashboardItems');if(!grid)return;
 if(!token()){grid.innerHTML='<div class="panel p-6">Please <a class="text-brand-600 font-bold" href="/login">log in</a> to see your reports.</div>';return;}
 try{const data=await api('/items/user/mine');grid.innerHTML=data.items.length?data.items.map(i=>itemCard(i,true)).join(''):'<p class="muted">You have not posted any items yet. <a class="text-brand-600 font-bold" href="/submit">Create your first report.</a></p>';}
 catch(err){grid.innerHTML=`<p class="text-rose-500">${esc(err.message)}</p>`;}
}
window.deleteItem=async(id)=>{if(!await campusConfirm('This report will be permanently deleted. This action cannot be undone.',{title:'Delete report?',confirmText:'Delete report',danger:true}))return;try{await api(`/items/${id}`,{method:'DELETE'});await loadDashboard();}catch(err){await campusAlert(err.message,{title:'Could not delete report'});}};
window.markItemClaimed=async(id)=>{if(!await campusConfirm('Confirm that this item has been returned to its owner? Its status will change to CLAIMED.',{title:'Mark item as claimed?',confirmText:'Yes, mark claimed',danger:false}))return;try{await api(`/items/${id}`,{method:'PATCH',body:JSON.stringify({status:'CLAIMED'})});await loadDashboard();}catch(err){await campusAlert(err.message,{title:'Could not update report'});}};
loadDashboard();

async function loadAdmin(){
 const notice=$('#adminNotice'); if(!notice)return;
 if(!token()){notice.textContent='Please log in with an administrator account to access this page.';return;}
 if(user()?.role!=='ADMIN'){notice.textContent='Access denied. This account does not have administrator privileges.';return;}
 try{
  const data=await api('/admin/overview'); $('#adminContent').classList.remove('hidden'); notice.classList.add('hidden');
  const stats=[['Registered users',data.stats.users],['All reports',data.stats.total],['Lost items',data.stats.lost],['Found items',data.stats.found],['Claimed items',data.stats.claimed]];
  $('#adminStats').innerHTML=stats.map(([label,value])=>`<div class="panel p-5"><p class="muted text-xs font-bold">${label}</p><p class="text-3xl font-black mt-2">${value}</p></div>`).join('');
  $('#adminRows').innerHTML=data.items.length?data.items.map(item=>`<tr class="border-b border-slate-100 dark:border-slate-800"><td class="py-4 pr-4"><p class="font-bold">${esc(item.title)}</p><p class="muted text-xs">${esc(item.category)} · ${esc(item.location)}</p></td><td class="py-4 pr-4"><p>${esc(item.owner?.name||'Unknown')}</p><p class="muted text-xs">${esc(item.owner?.email||'')}</p></td><td class="py-4 pr-4"><select class="panel rounded-lg px-2 py-2 admin-status" data-id="${item.id}">${['LOST','FOUND','CLAIMED'].map(s=>`<option ${item.status===s?'selected':''}>${s}</option>`).join('')}</select></td><td class="py-4"><button class="text-rose-500 font-bold admin-delete" data-id="${item.id}">Remove</button></td></tr>`).join(''):'<tr><td colspan="4" class="py-8 muted">No reports have been submitted.</td></tr>';
 }catch(err){notice.textContent=err.message;}
}
document.addEventListener('change',async e=>{if(!e.target.matches('.admin-status'))return;try{await api(`/admin/items/${e.target.dataset.id}/status`,{method:'PATCH',body:JSON.stringify({status:e.target.value})});}catch(err){await campusAlert(err.message,{title:'Could not update status'});loadAdmin();}});
document.addEventListener('click',async e=>{const b=e.target.closest('.admin-delete');if(!b)return;if(!await campusConfirm('This report will be permanently removed from CampusFind.',{title:'Remove report?',confirmText:'Remove report',danger:true}))return;try{await api(`/admin/items/${b.dataset.id}`,{method:'DELETE'});await loadAdmin();}catch(err){await campusAlert(err.message,{title:'Could not remove report'});}});
$('#adminRefresh')?.addEventListener('click',loadAdmin); loadAdmin();
