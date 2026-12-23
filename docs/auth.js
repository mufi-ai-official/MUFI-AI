/* Mufi AI account navigation: shows the signed-in user's photo/name instead of Login, adds Logout, links to profile.html. Loaded via app.js and directly by login/profile pages. Firebase web config is public client config, not a secret. */
(function(){if(window.__mufiAuthNav)return;window.__mufiAuthNav=true;
var CONFIG={apiKey:'AIzaSyDgb5Gp-C5XQGNFInpbuerLeWi-dc1SsA8',authDomain:'mufi-ai-549cd.firebaseapp.com',projectId:'mufi-ai-549cd',storageBucket:'mufi-ai-549cd.firebasestorage.app',messagingSenderId:'617655915098',appId:'1:617655915098:web:8849fe462374c47c0fbe63'};
var st=document.createElement('style');st.textContent='.mufi-user-chip{display:inline-flex!important;align-items:center;gap:8px}.mufi-user-chip img,.mufi-user-initial{width:30px;height:30px;border-radius:50%;object-fit:cover;flex:0 0 auto}.mufi-user-initial{display:inline-flex;align-items:center;justify-content:center;background:linear-gradient(135deg,#22d3ee,#818cf8);color:#04121f;font-weight:800;font-size:14px}.mufi-logout{background:none;border:0;color:inherit;font:inherit;cursor:pointer;padding:0;margin-left:14px}.mufi-logout:hover{color:#22d3ee}';document.head.appendChild(st);
function esc(s){return String(s||'').replace(/[&<>"']/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]})}
function links(){return Array.prototype.slice.call(document.querySelectorAll('header a,nav a,.site-header a')).filter(function(a){var h=a.getAttribute('href')||'';return /(^|\/)login(\.html)?$/.test(h)||a.dataset.mufiUserChip==='1'})}
function render(user,profile){links().forEach(function(a){var next=a.nextElementSibling;
if(!user){a.dataset.mufiUserChip='';a.classList.remove('mufi-user-chip');a.textContent='Login';a.setAttribute('href',a.dataset.mufiLoginHref||'login.html');if(next&&next.classList.contains('mufi-logout'))next.remove();return}
if(!a.dataset.mufiLoginHref)a.dataset.mufiLoginHref=a.getAttribute('href')||'login.html';
var name=(profile&&(profile.name||profile.fullName||profile.username))||user.displayName||(user.email?user.email.split('@')[0]:'My profile');
var photo=(profile&&(profile.photoURL||profile.photoUrl))||user.photoURL||'';
a.dataset.mufiUserChip='1';a.classList.add('mufi-user-chip');a.title='Your Mufi profile';
a.setAttribute('href',a.dataset.mufiLoginHref.replace(/login(\.html)?$/,'profile.html'));
a.innerHTML=(photo?'<img src="'+esc(photo)+'" alt="" referrerpolicy="no-referrer">':'<span class="mufi-user-initial" aria-hidden="true">'+esc(name.trim().charAt(0).toUpperCase()||'M')+'</span>')+'<span>'+esc(name)+'</span>';
if(!(next&&next.classList.contains('mufi-logout'))){var b=document.createElement('button');b.type='button';b.className='mufi-logout';b.textContent='Logout';b.onclick=function(){window.mufiLogout()};a.after(b)}})}
window.mufiLogout=function(){try{localStorage.removeItem('mufiProfileCache')}catch(e){}var done=function(){location.href='index.html'};if(window.firebase&&firebase.auth)firebase.auth().signOut().then(done).catch(done);else done()};
try{var c=JSON.parse(localStorage.getItem('mufiProfileCache')||'null');if(c&&c.uid){var apply=function(){render({uid:c.uid,displayName:c.name,email:c.email,photoURL:c.photo},c)};if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',apply);else apply()}}catch(e){}
function load(src){return new Promise(function(res,rej){var s=document.createElement('script');s.src=src;s.onload=res;s.onerror=rej;document.head.appendChild(s)})}
function start(){if(!firebase.apps.length)firebase.initializeApp(CONFIG);firebase.auth().onAuthStateChanged(function(user){
if(!user){try{localStorage.removeItem('mufiProfileCache')}catch(e){}render(null);return}
render(user,null);
var save=function(p){render(user,p);try{localStorage.setItem('mufiProfileCache',JSON.stringify({uid:user.uid,name:(p&&(p.name||p.fullName))||user.displayName||'',username:(p&&p.username)||'',email:user.email||'',photo:(p&&p.photoURL)||user.photoURL||''}))}catch(e){}};
if(firebase.firestore)firebase.firestore().collection('users').doc(user.uid).get().then(function(d){save(d.exists?d.data():null)}).catch(function(){save(null)});else save(null)})}
var base='https://www.gstatic.com/firebasejs/10.14.1/';
(window.firebase?Promise.resolve():load(base+'firebase-app-compat.js')).then(function(){var m=[];if(!firebase.auth)m.push(load(base+'firebase-auth-compat.js'));if(!firebase.firestore)m.push(load(base+'firebase-firestore-compat.js'));return Promise.all(m)}).then(start).catch(function(){/* keep Login link if Firebase unreachable */});
})();
