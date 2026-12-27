(() => {
 const API = window.CAMPUS_API || 'http://localhost:5000/api';
 const $ = s => document.querySelector(s);
 const token = () => sessionStorage.getItem('campus-admin-token');
 const escapeHTML = v => String(v ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
 function themedConfirm(message, title='Confirm action', confirmText='Continue') {
   if (typeof window.campusConfirm === 'function') return window.campusConfirm(message,{title,confirmText,danger:true});
   return new Promise(resolve=>{
     const overlay=document.createElement('div'); overlay.className='cf-dialog-backdrop';
     overlay.innerHTML='<section class="cf-dialog" role="dialog" aria-modal="true" tabindex="-1"><div class="cf-dialog-mark" aria-hidden="true">!</div><h2 class="cf-dialog-title"></h2><p class="cf-dialog-message"></p><div class="cf-dialog-actions"><button type="button" class="cf-dialog-btn cf-dialog-cancel">Cancel</button><button type="button" class="cf-dialog-btn cf-dialog-confirm is-danger"></button></div></section>';
     overlay.querySelector('.cf-dialog-title').textContent=title;
     overlay.querySelector('.cf-dialog-message').textContent=message;
     overlay.querySelector('.cf-dialog-confirm').textContent=confirmText;
     let done=false; const finish=value=>{if(done)return;done=true;document.removeEventListener('keydown',onKey);overlay.classList.add('is-closing');setTimeout(()=>overlay.remove(),140);resolve(value);};
     const onKey=e=>{if(e.key==='Escape'){e.preventDefault();finish(false);}if(e.key==='Enter'){e.preventDefault();finish(true);}};
     document.addEventListener('keydown',onKey);
     overlay.addEventListener('click',e=>{if(e.target===overlay)finish(false);});
     overlay.querySelector('.cf-dialog-cancel').addEventListener('click',()=>finish(false));
     overlay.querySelector('.cf-dialog-confirm').addEventListener('click',()=>finish(true));
     document.body.appendChild(overlay);requestAnimationFrame(()=>{overlay.classList.add('is-visible');overlay.querySelector('.cf-dialog-cancel').focus();});
   });
 }

 async function request(path, options={}) {
   const headers = {'Content-Type':'application/json', ...(options.headers||{})};
   if (token()) headers.Authorization = `Bearer ${token()}`;
   const r = await fetch(`${API}${path}`, {...options, headers});
   const data = await r.json().catch(()=>({}));
   if (!r.ok) throw new Error(data.message || 'Request failed.');
   return data;
 }
 const form = $('#adminLoginForm');
 form?.addEventListener('submit', async e => {
   e.preventDefault(); const btn=form.querySelector('button'); const msg=$('#adminLoginMessage');
   btn.disabled=true; msg.textContent='Checking credentials…'; msg.className='text-sm text-slate-500';
   try { const data=await request('/admin/login',{method:'POST',body:JSON.stringify({email:form.elements.email.value,password:form.elements.password.value})}); sessionStorage.setItem('campus-admin-token',data.token); sessionStorage.setItem('campus-admin-email',data.email); location.href='/admin'; }
   catch(err){msg.textContent=err.message;msg.className='text-sm text-rose-600';}
   finally {btn.disabled=false;}
 });
 if ($('#adminApp')) {
   if (!token()) { location.replace('/admin/login'); return; }
   const say = (t, bad=false) => { const el=$('#adminMessage'); if(el){el.textContent=t;el.className=`text-sm mb-5 ${bad?'text-rose-600':'text-emerald-600'}`;} };
   const stat = (label,value,detail) => `<article class="panel p-5"><p class="text-sm text-slate-500">${label}</p><p class="text-3xl font-black mt-2">${value}</p><p class="text-xs text-slate-400 mt-1">${detail}</p></article>`;
   async function load(){
     try {
       const [overview,reports,users]=await Promise.all([request('/admin/overview'),request('/admin/reports'),request('/admin/users')]);
       const s=overview.stats; $('#adminStats').innerHTML=[stat('Total users',s.users,'Registered accounts'),stat('All reports',s.reports,'Submitted items'),stat('Lost items',s.lost,'Awaiting recovery'),stat('Found items',s.found,'Reported as found'),stat('Claimed',s.claimed,'Marked as returned')].join('');
       $('#adminReports').innerHTML=reports.reports.length?reports.reports.map(i=>`<tr class="border-t border-slate-100 dark:border-slate-800"><td class="p-4"><b>${escapeHTML(i.title)}</b><div class="text-xs text-slate-500">${escapeHTML(i.category)} · ${escapeHTML(i.location)}</div></td><td class="p-4">${escapeHTML(i.owner?.name)}<div class="text-xs text-slate-500">${escapeHTML(i.owner?.email)}</div></td><td class="p-4"><select class="field min-w-28" data-status="${i.id}"><option ${i.status==='LOST'?'selected':''}>LOST</option><option ${i.status==='FOUND'?'selected':''}>FOUND</option><option ${i.status==='CLAIMED'?'selected':''}>CLAIMED</option></select></td><td class="p-4">${new Date(i.createdAt).toLocaleDateString()}</td><td class="p-4"><button class="text-rose-600 font-bold" data-delete="${i.id}">Delete</button></td></tr>`).join(''):'<tr><td colspan="5" class="p-5 text-slate-500">No reports yet.</td></tr>';
       $('#adminUsers').innerHTML=users.users.length?users.users.map(u=>`<tr class="border-t border-slate-100 dark:border-slate-800"><td class="p-4 font-semibold">${escapeHTML(u.name)}</td><td class="p-4">${escapeHTML(u.email)}</td><td class="p-4">${escapeHTML(u.phone||'—')}</td><td class="p-4">${u._count.items}</td><td class="p-4"><button class="text-rose-600 font-bold hover:underline" data-delete-user="${u.id}">Delete user</button></td></tr>`).join(''):'<tr><td colspan="5" class="p-5 text-slate-500">No users found.</td></tr>';
       say('Dashboard updated.');
     } catch(err){say(err.message,true); if(/session|login|access/i.test(err.message)){sessionStorage.removeItem('campus-admin-token');setTimeout(()=>location.replace('/admin/login'),900);}}
   }
   $('#adminReports')?.addEventListener('change',async e=>{const id=e.target.dataset.status;if(!id)return;try{await request(`/admin/reports/${id}/status`,{method:'PATCH',body:JSON.stringify({status:e.target.value})});say('Report status updated.');}catch(err){say(err.message,true);load();}});
   $('#adminReports')?.addEventListener('click',async e=>{const id=e.target.dataset.delete;if(!id)return;if(!await themedConfirm('This report will be permanently deleted from CampusFind. This action cannot be undone.','Delete report?','Delete report'))return;try{await request(`/admin/reports/${id}`,{method:'DELETE'});say('Report deleted.');load();}catch(err){say(err.message,true);}});
   $('#adminUsers')?.addEventListener('click', async e => {
     const button = e.target.closest('[data-delete-user]');
     if (!button) return;
     const id = button.dataset.deleteUser;
     const email = button.closest('tr')?.children[1]?.textContent?.trim() || 'this user';
     if (!await themedConfirm(`Permanently delete ${email} and all reports submitted by this account? This cannot be undone.`,'Delete user and reports?','Delete user')) return;
     button.disabled = true;
     try {
       const result = await request(`/admin/users/${id}`, { method: 'DELETE' });
       say(result.message || 'User deleted.');
       await load();
     } catch (err) {
       say(err.message, true);
       button.disabled = false;
     }
   });
   const credentialsForm = $('#adminCredentialsForm');
   credentialsForm?.addEventListener('submit', async e => {
     e.preventDefault();
     const form = e.currentTarget;
     const message = $('#adminCredentialsMessage');
     const button = form.querySelector('button[type=submit]');
     button.disabled = true; message.textContent = 'Updating credentials…'; message.className = 'text-sm mt-3 text-slate-500';
     try {
       const payload = Object.fromEntries(new FormData(form).entries());
       const result = await request('/admin/credentials', {method:'PATCH', body:JSON.stringify(payload)});
       message.textContent = result.message; message.className = 'text-sm mt-3 text-emerald-600';
       sessionStorage.removeItem('campus-admin-token'); sessionStorage.removeItem('campus-admin-email');
       setTimeout(() => location.replace('/admin/login'), 1400);
     } catch (err) { message.textContent = err.message; message.className = 'text-sm mt-3 text-rose-600'; }
     finally { button.disabled = false; }
   });
   $('#refreshReports')?.addEventListener('click',load);
   $('#adminLogout')?.addEventListener('click',()=>{sessionStorage.removeItem('campus-admin-token');sessionStorage.removeItem('campus-admin-email');location.href='/admin/login';});
   load();
 }
})();
