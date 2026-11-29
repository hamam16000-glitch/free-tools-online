(function(){
'use strict';
var page=(location.pathname.split('/').pop()||'').replace('.html','');
function $(id){return document.getElementById(id);}
function esc(s){return String(s).replace(/[&<>"]/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c];});}
function mk(html){var d=document.createElement('section');d.className='fto-plus';d.innerHTML=html;return d;}
function btn(label,fn){var b=document.createElement('button');b.type='button';b.textContent=label;b.addEventListener('click',fn);return b;}
function len(s){return Array.from(s).length;}
var CHIP='display:inline-flex;align-items:center;gap:6px;margin:3px;padding:4px 10px;border:1px solid var(--fto-outline,#cbd5e1);border-radius:999px;background:var(--fto-soft,#f1f5f9);color:inherit;font-size:14px;cursor:pointer';
function say(el,t,bad){el.innerHTML=bad?'<span class="fto-over">'+esc(t)+'</span>':esc(t);}
function copy(text,msg){var s=window.FTOSafety;if(s&&s.copyText){return s.copyText(text).then(function(){say(msg,'Copied.');}).catch(function(){say(msg,'Copy failed. Select the text and copy it manually.',1);});}say(msg,'Copy is not available in this browser.',1);}

/* ---------- Hashtags ---------- */
function initHashtags(){
 var out=$('output'),count=$('count');if(!out||!count)return;
 var wrap=mk('<h2>Edit your list</h2><div id="ftoBtns"></div><div id="ftoChips" aria-live="polite"></div><p class="fto-note">Click a hashtag to remove it. Type your own below to add it.</p><label>Add a hashtag <input type="text" id="ftoAdd" maxlength="60" placeholder="mytag" style="max-width:100%"></label> <span id="ftoAddBtn"></span><p class="fto-note" id="ftoMsg" aria-live="polite"></p>');
 $('success').insertAdjacentElement('afterend',wrap);
 var chips=wrap.querySelector('#ftoChips'),msg=wrap.querySelector('#ftoMsg'),busy=false;
 function tags(){var t=out.textContent.trim();return t?t.split(/\s+/):[];}
 function setTags(a){busy=true;out.textContent=a.join(' ');out.style.display=a.length?'block':'none';count.textContent=a.length+' Hashtags';render(a);setTimeout(function(){busy=false;},0);}
 function render(a){chips.innerHTML='';a.forEach(function(t,i){var b=document.createElement('button');b.type='button';b.style.cssText=CHIP;b.textContent=t+'  \u00D7';b.setAttribute('aria-label','Remove '+t);b.addEventListener('click',function(){var x=tags();x.splice(i,1);setTags(x);});chips.appendChild(b);});}
 new MutationObserver(function(){if(!busy)render(tags());}).observe(out,{childList:true,characterData:true,subtree:true});
 var row=wrap.querySelector('#ftoBtns');
 row.appendChild(btn('Load example',function(){$('topic').value='fitness tips';$('platform').value='instagram';document.querySelector('button[onclick="generateHashtags()"]').click();}));
 row.appendChild(btn('Sort A to Z',function(){setTags(tags().sort(function(a,b){return a.toLowerCase()<b.toLowerCase()?-1:1;}));}));
 row.appendChild(btn('Shuffle',function(){var a=tags();for(var i=a.length-1;i>0;i--){var j=Math.floor(Math.random()*(i+1)),t=a[i];a[i]=a[j];a[j]=t;}setTags(a);}));
 row.appendChild(btn('Copy one per line',function(){var a=tags();if(!a.length){say(msg,'Generate hashtags first.',1);return;}copy(a.join('\n'),msg);}));
 wrap.querySelector('#ftoAddBtn').appendChild(btn('Add',function(){var v=$('ftoAdd').value.trim().replace(/^#+/,'');if(!v||/[^\p{L}\p{N}_]/u.test(v)){say(msg,'Use letters, numbers or underscores only, with no spaces.',1);return;}var a=tags();if(a.some(function(x){return x.toLowerCase()==='#'+v.toLowerCase();})){say(msg,'That hashtag is already in the list.',1);return;}a.push('#'+v);setTags(a);$('ftoAdd').value='';say(msg,'Added #'+v+'.');}));
 render(tags());
}
/* ---------- YouTube tags ---------- */
function initYT(){
 var out=$('output'),tc=$('tagCount'),cc=$('charCount');if(!out||!tc||!cc)return;
 var wrap=mk('<h2>Edit your tags</h2><div id="ftoBtns"></div><div class="fto-meter" id="ftoMeter"><i></i></div><p class="fto-note" id="ftoBudget"></p><div id="ftoChips" aria-live="polite"></div><p class="fto-note">Click a tag to remove it. Add your own below.</p><label>Add a tag <input type="text" id="ftoAdd" maxlength="100" placeholder="my tag" style="max-width:100%"></label> <span id="ftoAddBtn"></span><p class="fto-note" id="ftoMsg" aria-live="polite"></p>');
 $('hashtags').insertAdjacentElement('afterend',wrap);
 var chips=wrap.querySelector('#ftoChips'),msg=wrap.querySelector('#ftoMsg');
 function tags(){var t=out.value.trim();return t?t.split(/\s*,\s*/).filter(Boolean):[];}
 function chars(a){return len(a.join(', '));}
 function show(a){var n=chars(a);tc.textContent=a.length+' Tags';cc.textContent=n+' Characters';var m=$('ftoMeter');m.className='fto-meter'+(n>500?' over':'');m.firstChild.style.width=Math.min(100,n/500*100)+'%';say($('ftoBudget'),n+' of 500 characters used, '+Math.max(0,500-n)+' left.',n>500);
  chips.innerHTML='';a.forEach(function(t,i){var b=document.createElement('button');b.type='button';b.style.cssText=CHIP;b.textContent=t+'  \u00D7';b.setAttribute('aria-label','Remove '+t);b.addEventListener('click',function(){var x=tags();x.splice(i,1);set(x);});chips.appendChild(b);});}
 function set(a){out.value=a.join(', ');show(a);}
 var row=wrap.querySelector('#ftoBtns');
 row.appendChild(btn('Load example',function(){$('title').value='Easy Homemade Pizza Recipe for Beginners';$('keywords').value='pizza, homemade pizza, recipe';document.querySelector('button[onclick="generateTags()"]').click();}));
 row.appendChild(btn('Copy one per line',function(){var a=tags();if(!a.length){say(msg,'Generate tags first.',1);return;}copy(a.join('\n'),msg);}));
 wrap.querySelector('#ftoAddBtn').appendChild(btn('Add',function(){var v=$('ftoAdd').value.trim().replace(/[,<>]/g,'');if(!v){say(msg,'Type a tag first.',1);return;}var a=tags();if(a.some(function(x){return x.toLowerCase()===v.toLowerCase();})){say(msg,'That tag is already in the list.',1);return;}a.push(v);if(chars(a)>500){say(msg,'That would go over the 500-character budget. Remove a tag first.',1);return;}set(a);$('ftoAdd').value='';say(msg,'Added.');}));
 document.querySelector('button[onclick="generateTags()"]').addEventListener('click',function(){setTimeout(function(){show(tags());},30);});
 show(tags());
}
/* ---------- Password generator ---------- */
function initPwGen(){
 var pw=$('password');if(!pw||!$('length'))return;
 var wrap=mk('<h2>More options</h2><label><input type="checkbox" id="ftoLook"> Leave out look-alike characters (0 O o 1 l I |)</label><label>How many passwords <input type="number" id="ftoN" min="1" max="20" value="5"></label><div id="ftoBtns"></div><p class="fto-note" id="ftoEnt" aria-live="polite"></p><textarea id="ftoList" rows="5" readonly style="width:100%;box-sizing:border-box" aria-label="Generated passwords" spellcheck="false"></textarea><p class="fto-note" id="ftoMsg" aria-live="polite"></p><p class="fto-note">The strength figure is for a truly random password with your settings. It is a guide only. Use a different password for every account and store them in a password manager.</p>');
 var host=document.querySelector('.password-box')||pw.parentNode;host.insertAdjacentElement('afterend',wrap);
 var msg=wrap.querySelector('#ftoMsg');
 var defs=[['upper','ABCDEFGHIJKLMNOPQRSTUVWXYZ'],['lower','abcdefghijklmnopqrstuvwxyz'],['numbers','0123456789'],['symbols','!@#$%^&*()_+']];
 function groups(){var look=$('ftoLook').checked;return defs.filter(function(d){return $(d[0]).checked;}).map(function(d){return look?d[1].replace(/[0OolI|1]/g,''):d[1];});}
 function bits(g,n){var pool=g.join('').length;return n*Math.log(pool)/Math.log(2);}
 function label(b){return b<40?'weak':b<60?'fair':b<80?'good':'very strong';}
 wrap.querySelector('#ftoBtns').appendChild(btn('Generate several',function(){
  var s=window.FTOSafety;if(!s||typeof s.password!=='function'){say(msg,'The secure password engine is not available.',1);return;}
  var n=parseInt($('ftoN').value,10),L=parseInt($('length').value,10),g=groups();
  if(!Number.isInteger(n)||n<1||n>20){say(msg,'Choose 1 to 20 passwords.',1);return;}
  if(!Number.isInteger(L)||L<4||L>128){say(msg,'Password length must be between 4 and 128.',1);return;}
  if(!g.length){say(msg,'Select at least one character group.',1);return;}
  if(L<g.length){say(msg,'Length must be at least '+g.length+' for the selected groups.',1);return;}
  var a=[];for(var i=0;i<n;i++)a.push(s.password(L,g));
  $('ftoList').value=a.join('\n');pw.value=a[0];
  var b=bits(g,L);$('ftoEnt').textContent='About '+Math.round(b)+' bits for a random password with these settings ('+label(b)+'). Pool of '+g.join('').length+' characters.';say(msg,'Created '+n+' password'+(n>1?'s':'')+'. The first one is also in the box above.');}));
 wrap.querySelector('#ftoBtns').appendChild(btn('Copy all',function(){var t=$('ftoList').value;if(!t){say(msg,'Generate passwords first.',1);return;}copy(t,msg);}));
 wrap.querySelector('#ftoBtns').appendChild(btn('Clear list',function(){$('ftoList').value='';$('ftoEnt').textContent='';say(msg,'');}));
}
/* ---------- Password checker ---------- */
function initPwCheck(){
 var pw=$('password');if(!pw||!document.querySelector('.check-list'))return;
 var wrap=mk('<h2>Extra observations</h2><div class="fto-stat-grid" id="ftoPwGrid"></div><ul id="ftoPwList" style="padding-left:18px;margin:8px 0"></ul><p class="fto-note">These notes look for common patterns only. They do not check breach lists or estimate cracking time, and a password that passes every note can still be weak or reused.</p>');
 document.querySelector('.check-list').insertAdjacentElement('afterend',wrap);
 var SEQ=['abcdefghijklmnopqrstuvwxyz','0123456789','qwertyuiop','asdfghjkl','zxcvbnm'];
 var WORDS=['password','passw0rd','admin','welcome','letmein','login','iloveyou','qwerty','monkey','dragon','football','master'];
 function upd(){
  var v=pw.value,l=v.toLowerCase(),n=len(v),notes=[];
  var pool=0;if(/[a-z]/.test(v))pool+=26;if(/[A-Z]/.test(v))pool+=26;if(/[0-9]/.test(v))pool+=10;if(/[^A-Za-z0-9]/.test(v))pool+=32;
  var kinds=['a-z','A-Z','0-9','other'].filter(function(k,i){return [/[a-z]/,/[A-Z]/,/[0-9]/,/[^A-Za-z0-9]/][i].test(v);}).length;
  var b=n&&pool?n*Math.log(pool)/Math.log(2):0;
  $('ftoPwGrid').innerHTML=[['Length',n],['Character types',kinds+' of 4'],['Distinct characters',new Set(Array.from(v)).size],['If it were random',n?'about '+Math.round(b)+' bits':'0 bits']].map(function(c){return '<div class="fto-stat"><b>'+esc(c[1])+'</b><span>'+esc(c[0])+'</span></div>';}).join('');
  if(n){
   if(/(.)\1{2,}/.test(v))notes.push('Three or more of the same character in a row.');
   var seq=false;SEQ.forEach(function(s){for(var i=0;i<=s.length-4;i++){var p=s.slice(i,i+4),r=p.split('').reverse().join('');if(l.indexOf(p)>=0||l.indexOf(r)>=0)seq=true;}});if(seq)notes.push('Contains a run like abcd, 1234 or qwer.');
   WORDS.forEach(function(w){if(l.indexOf(w)>=0)notes.push('Contains the common word "'+w+'".');});
   if(/(19|20)\d{2}/.test(v))notes.push('Contains something that looks like a year.');
   if(/^[A-Za-z]+\d{1,4}[^A-Za-z0-9]?$/.test(v))notes.push('Looks like a word followed by a few digits, a very common pattern.');
   if(n<12)notes.push('Under 12 characters. Longer is generally better.');
   if(!notes.length)notes.push('No common patterns found.');
  }
  $('ftoPwList').innerHTML=notes.map(function(x){return '<li>'+esc(x)+'</li>';}).join('');
 }
 pw.addEventListener('input',upd);setInterval(function(){if(pw.dataset.ftoLast!==pw.value){pw.dataset.ftoLast=pw.value;upd();}},400);upd();
}
function boot(){try{
 if(page==='hashtag-generator')initHashtags();else if(page==='youtube-tag-generator')initYT();else if(page==='password-generator')initPwGen();else if(page==='password-strength-checker')initPwCheck();
}catch(e){if(window.console)console.error('Generator extras failed',e);}}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',boot);else boot();
})();
