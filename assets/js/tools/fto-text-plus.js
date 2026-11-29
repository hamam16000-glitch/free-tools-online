(function(){
'use strict';
var page=(location.pathname.split('/').pop()||'').replace('.html','');
function $(id){return document.getElementById(id);}
function mk(html,cls){var d=document.createElement('section');d.className='fto-plus'+(cls?' '+cls:'');d.innerHTML=html;return d;}
function esc(s){return String(s).replace(/[&<>"]/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c];});}
function fmtTime(sec){if(sec<1)return '0 sec';var m=Math.floor(sec/60),s=Math.round(sec%60);if(s===60){m++;s=0;}return (m?m+' min ':'')+(s?s+' sec':(m?'':'0 sec'));}
var STOP=new Set('a an and are as at be but by for from had has have he her his i if in into is it its me my no not of on or our she so than that the their them then there these they this to us was we were what when which who will with you your'.split(' '));
function words(t){return (t.match(/[\p{L}\p{N}]+(?:['\u2019][\p{L}\p{N}]+)*/gu)||[]);}
function btn(label,fn){var b=document.createElement('button');b.type='button';b.textContent=label;b.addEventListener('click',fn);return b;}

/* ---------- Word counter and character counter ---------- */
function initCounter(){
 var ta=$('text'),host=$('stats');if(!ta||!host)return;
 var key='fto-draft-'+page;
 var presets=[['X post',280],['SMS (one message)',160],['Search title',60],['Meta description',160],['Instagram caption',2200],['Custom',0]];
 var panel=mk('<h2>More details</h2><div class="fto-stat-grid" id="ftoGrid"></div>'+
 '<h3>Reading and speaking time</h3><p class="fto-note" id="ftoTimes"></p>'+
 '<h3>Most used words</h3><div id="ftoKw"></div>'+
 '<h3>Character limit check</h3><label>Limit for <select id="ftoPreset"></select></label> <label id="ftoCustomWrap" style="display:none">Custom limit <input type="number" id="ftoCustom" min="1" value="500"></label>'+
 '<div class="fto-meter" id="ftoMeter"><i></i></div><p id="ftoLimitText" aria-live="polite"></p>'+
 '<p class="fto-note">Limits are common guidelines and platforms change them. Check the platform before you publish.</p>'+
 '<p class="fto-note" id="ftoSaved"></p>');
 host.appendChild(panel);
 var sel=$('ftoPreset');presets.forEach(function(p,i){var o=document.createElement('option');o.value=i;o.textContent=p[0]+(p[1]?' ('+p[1]+')':'');sel.appendChild(o);});
 function limit(){var p=presets[+sel.value];return p[1]||Math.max(1,parseInt($('ftoCustom').value,10)||500);}
 function update(){
  var t=ta.value,w=words(t),n=w.length;
  var raw=t.trim()===''?0:t.trim().split(/\s+/).length;
  var lower=w.map(function(x){return x.toLowerCase();});
  var uniq=new Set(lower).size;
  var chars=Array.from(t).length;
  var sentEst=(typeof countSentences==='function')?countSentences(t):0;
  var avgSent=sentEst?(raw/sentEst):0;
  var avgWord=n?(w.join('').length/n):0;
  var longest=0;w.forEach(function(x){if(x.length>longest)longest=x.length;});
  var cells=[['Unique words',uniq],['Average sentence',avgSent?avgSent.toFixed(1)+' words':'0'],['Average word',n?avgWord.toFixed(1)+' letters':'0'],['Longest word',longest+' letters'],['Lines',t===''?0:t.split(/\r\n|\n|\r/).length]];
  $('ftoGrid').innerHTML=cells.map(function(c){return '<div class="fto-stat"><b>'+esc(c[1])+'</b><span>'+esc(c[0])+'</span></div>';}).join('');
  $('ftoTimes').textContent='Reading: about '+fmtTime(raw/200*60)+' at 200 words per minute. Speaking: about '+fmtTime(raw/130*60)+' at 130 words per minute. These are planning estimates.';
  var freq={};lower.forEach(function(x){if(x.length>2&&!STOP.has(x)&&!/^\d+$/.test(x))freq[x]=(freq[x]||0)+1;});
  var top=Object.keys(freq).map(function(k){return [k,freq[k]];}).sort(function(a,b){return b[1]-a[1]||(a[0]<b[0]?-1:1);}).slice(0,8);
  $('ftoKw').innerHTML=top.length?'<table class="fto-kw"><tr><th>Word</th><th>Times</th><th>Share of words</th></tr>'+top.map(function(r){return '<tr><td>'+esc(r[0])+'</td><td>'+r[1]+'</td><td>'+(r[1]/n*100).toFixed(1)+'%</td></tr>';}).join('')+'</table><p class="fto-note">Common small words such as "the" and "and" are skipped.</p>':'<p class="fto-note">Type some text to see repeated words.</p>';
  var L=limit(),left=L-chars,m=$('ftoMeter');
  m.className='fto-meter'+(left<0?' over':'');m.firstChild.style.width=Math.min(100,chars/L*100)+'%';
  $('ftoLimitText').innerHTML=left<0?'<span class="fto-over">'+(-left)+' characters over the limit of '+L+'.</span>':chars+' of '+L+' characters used, '+left+' left.';
  try{if(t)localStorage.setItem(key,t);else localStorage.removeItem(key);$('ftoSaved').textContent=t?'Draft saved on this device only. Clear removes it.':'';}catch(e){}
 }
 var orig=window.countText;
 window.countText=function(){orig.apply(this,arguments);update();};
 sel.addEventListener('change',function(){$('ftoCustomWrap').style.display=presets[+sel.value][1]?'none':'inline-flex';update();});
 $('ftoCustom').addEventListener('input',update);
 try{var s=localStorage.getItem(key);if(s&&!ta.value){ta.value=s;}}catch(e){}
 window.countText();
}

/* ---------- Case converter ---------- */
function initCase(){
 var acts=document.querySelector('.tool-actions'),ta=$('text'),res=$('result');if(!acts||!ta||!res)return;
 var SMALL=new Set('a an and as at but by for in nor of on or per the to up via vs'.split(' '));
 function toWords(t){return (t.match(/[\p{L}\p{N}]+/gu)||[]).map(function(x){return x.toLowerCase();});}
 function cap(x){return x.charAt(0).toUpperCase()+x.slice(1);}
 var modes=[
  ['Title Case (small words lowercase)',function(t){var ws=t.toLowerCase().split(/(\s+)/);var idx=ws.map(function(x,i){return /\S/.test(x)?i:-1;}).filter(function(i){return i>=0;});var first=idx[0],last=idx[idx.length-1];return ws.map(function(x,i){if(!/\S/.test(x))return x;var core=x.replace(/^[^\p{L}\p{N}]+|[^\p{L}\p{N}]+$/gu,'');if(i!==first&&i!==last&&SMALL.has(core))return x;return x.replace(/\p{L}/u,function(c){return c.toUpperCase();});}).join('');}],
  ['camelCase',function(t){return toWords(t).map(function(x,i){return i?cap(x):x;}).join('');}],
  ['PascalCase',function(t){return toWords(t).map(cap).join('');}],
  ['snake_case',function(t){return toWords(t).join('_');}],
  ['kebab-case',function(t){return toWords(t).join('-');}],
  ['CONSTANT_CASE',function(t){return toWords(t).join('_').toUpperCase();}],
  ['aLtErNaTiNg',function(t){var i=0;return Array.from(t).map(function(c){if(!/\p{L}/u.test(c))return c;return (i++%2)?c.toUpperCase():c.toLowerCase();}).join('');}],
  ['Swap case',function(t){return Array.from(t).map(function(c){var u=c.toUpperCase(),l=c.toLowerCase();return c===u?l:u;}).join('');}]
 ];
 var wrap=mk('<h2>More case styles</h2><div id="ftoCaseBtns"></div><p class="fto-note">Developer styles (camelCase, snake_case and others) keep letters and digits and drop punctuation. The small-words title style keeps short words such as "of" and "the" lowercase, except at the start and end.</p><p class="fto-note" id="ftoCaseStats" aria-live="polite"></p>');
 acts.insertAdjacentElement('afterend',wrap);
 var box=wrap.querySelector('#ftoCaseBtns');
 function stats(){var t=ta.value,w=t.trim()?t.trim().split(/\s+/).length:0;$('ftoCaseStats').textContent=Array.from(t).length+' characters, '+w+' words in the input.';}
 modes.forEach(function(m){box.appendChild(btn(m[0],function(){res.value=m[1](ta.value);stats();}));});
 ta.addEventListener('input',stats);stats();
}

/* ---------- Lorem generator ---------- */
function initLorem(){
 var acts=document.querySelector('.tool-actions'),res=$('result');if(!acts||!res)return;
 var W='lorem ipsum dolor sit amet consectetur adipiscing elit sed do eiusmod tempor incididunt ut labore et dolore magna aliqua enim ad minim veniam quis nostrud exercitation ullamco laboris nisi aliquip ex ea commodo consequat duis aute irure in reprehenderit voluptate velit esse cillum fugiat nulla pariatur excepteur sint occaecat cupidatat non proident sunt culpa qui officia deserunt mollit anim id est laborum'.split(' ');
 var START='Lorem ipsum dolor sit amet, consectetur adipiscing elit';
 var wrap=mk('<h2>More options</h2><label>Amount <input type="number" id="ftoAmt" min="1" max="100" value="3"></label> <label>Unit <select id="ftoUnit"><option value="p">paragraphs</option><option value="s">sentences</option><option value="w">words</option></select></label><br><label><input type="checkbox" id="ftoStart" checked> Start with "Lorem ipsum dolor sit amet"</label><label><input type="checkbox" id="ftoHtml"> Wrap paragraphs in &lt;p&gt; tags</label><div></div><p class="fto-note">Limits: 100 paragraphs, 200 sentences or 5000 words. Sentences here vary from 6 to 16 words.</p><p class="fto-note" id="ftoLoremInfo" aria-live="polite"></p>');
 acts.insertAdjacentElement('afterend',wrap);
 function rw(){return W[Math.floor(Math.random()*W.length)];}
 function sentence(){var n=6+Math.floor(Math.random()*11),a=[];for(var i=0;i<n;i++)a.push(rw());var s=a.join(' ');return s.charAt(0).toUpperCase()+s.slice(1)+'.';}
 var unit=wrap.querySelector('#ftoUnit'),amt=wrap.querySelector('#ftoAmt');
 var MAX={p:100,s:200,w:5000};
 unit.addEventListener('change',function(){amt.max=MAX[unit.value];});
 wrap.querySelector('div').appendChild(btn('Generate with these options',function(){
  var n=parseInt(amt.value,10),u=unit.value,info=$('ftoLoremInfo');
  if(!Number.isInteger(n)||n<1||n>MAX[u]){info.innerHTML='<span class="fto-over">Choose 1 to '+MAX[u]+'.</span>';return;}
  var start=$('ftoStart').checked,html=$('ftoHtml').checked,out;
  if(u==='w'){var a=[];if(start){a=START.replace(',','').toLowerCase().split(' ');}while(a.length<n)a.push(rw());a=a.slice(0,n);out=a.join(' ');out=out.charAt(0).toUpperCase()+out.slice(1)+'.';}
  else if(u==='s'){var ss=[];for(var i=0;i<n;i++)ss.push(sentence());if(start)ss[0]=START+'.';out=ss.join(' ');}
  else{var ps=[];for(var j=0;j<n;j++){var k=3+Math.floor(Math.random()*4),q=[];for(var m=0;m<k;m++)q.push(sentence());if(j===0&&start)q[0]=START+'.';ps.push(q.join(' '));}
   out=html?ps.map(function(p){return '<p>'+p+'</p>';}).join('\n'):ps.join('\n\n');}
  res.value=out;
  var wc=(out.replace(/<[^>]+>/g,' ').trim().match(/\S+/g)||[]).length;
  info.textContent='Created '+wc+' words and '+Array.from(out).length+' characters.';
 }));
}

/* ---------- Duplicate lines and sorter shared helpers ---------- */
function lines(t){return t===''?[]:t.split(/\r\n|\n|\r/);}
function initDedupe(){
 var acts=document.querySelector('.tool-actions'),ta=$('text'),res=$('result'),info=$('info');if(!acts||!ta||!res||!info)return;
 var wrap=mk('<h2>Options</h2><label><input type="checkbox" id="ftoCase"> Ignore upper and lower case</label><label><input type="checkbox" id="ftoTrim"> Ignore spaces at the start and end</label><label><input type="checkbox" id="ftoEmpty"> Remove empty lines</label><div></div><p class="fto-note">The first copy of each line is kept and the original order stays the same.</p><div id="ftoDupList"></div>');
 acts.insertAdjacentElement('afterend',wrap);
 wrap.querySelector('div').appendChild(btn('Remove duplicates with these options',function(){
  var ic=$('ftoCase').checked,it=$('ftoTrim').checked,ie=$('ftoEmpty').checked;
  var src=lines(ta.value),seen=new Map(),out=[],counts={};
  src.forEach(function(l){
   if(ie&&l.trim()==='')return;
   var k=it?l.trim():l;if(ic)k=k.toLowerCase();
   if(seen.has(k)){counts[k].n++;return;}
   seen.set(k,true);counts[k]={n:1,show:it?l.trim():l};out.push(it?l.trim():l);
  });
  if(typeof invalidateDuplicateOutput==='function')invalidateDuplicateOutput();
  res.value=out.join('\n');
  info.innerHTML='Original Lines: '+src.length+'<br>Unique Lines: '+out.length+'<br>Removed Lines: '+(src.length-out.length);
  var rep=Object.keys(counts).map(function(k){return counts[k];}).filter(function(c){return c.n>1;}).sort(function(a,b){return b.n-a.n;}).slice(0,5);
  $('ftoDupList').innerHTML=rep.length?'<h3>Most repeated lines</h3><table class="fto-kw">'+rep.map(function(c){return '<tr><td>'+esc(c.show===''?'(empty line)':c.show)+'</td><td>'+c.n+' times</td></tr>';}).join('')+'</table>':'<p class="fto-note">No repeated lines found.</p>';
 }));
}
function initSorter(){
 var acts=document.querySelector('.tool-actions'),ta=$('text'),res=$('result'),info=$('info');if(!acts||!ta||!res||!info)return;
 var wrap=mk('<h2>Sort options</h2><label>Order <select id="ftoMode"><option value="az">Text A to Z</option><option value="za">Text Z to A</option><option value="num">Numbers, smallest first</option><option value="numd">Numbers, largest first</option><option value="len">Shortest line first</option><option value="lend">Longest line first</option><option value="rev">Reverse current order</option><option value="rand">Shuffle</option></select></label><br><label><input type="checkbox" id="ftoCase"> Ignore upper and lower case</label><label><input type="checkbox" id="ftoTrim"> Trim spaces</label><label><input type="checkbox" id="ftoEmpty"> Remove empty lines</label><label><input type="checkbox" id="ftoDup"> Remove duplicates</label><div></div><p class="fto-note">Numeric order reads the first number in each line (for example "2 apples" before "10 apples"). Lines without a number go last.</p>');
 acts.insertAdjacentElement('afterend',wrap);
 wrap.querySelector('div').appendChild(btn('Sort with these options',function(){
  var mode=$('ftoMode').value,ic=$('ftoCase').checked,it=$('ftoTrim').checked,ie=$('ftoEmpty').checked,id=$('ftoDup').checked;
  var src=lines(ta.value),a=src.map(function(l){return it?l.trim():l;});
  if(ie)a=a.filter(function(l){return l.trim()!=='';});
  if(id){var s=new Set();a=a.filter(function(l){var k=ic?l.toLowerCase():l;if(s.has(k))return false;s.add(k);return true;});}
  function key(l){return ic?l.toLowerCase():l;}
  function num(l){var m=l.match(/-?\d+(?:[.,]\d+)?/);return m?parseFloat(m[0].replace(',','.')):null;}
  if(mode==='az')a.sort(function(x,y){return key(x).localeCompare(key(y));});
  else if(mode==='za')a.sort(function(x,y){return key(y).localeCompare(key(x));});
  else if(mode==='num'||mode==='numd'){var d=mode==='num'?1:-1;a.sort(function(x,y){var p=num(x),q=num(y);if(p===null&&q===null)return key(x).localeCompare(key(y));if(p===null)return 1;if(q===null)return -1;return d*(p-q)||key(x).localeCompare(key(y));});}
  else if(mode==='len')a.sort(function(x,y){return Array.from(x).length-Array.from(y).length||key(x).localeCompare(key(y));});
  else if(mode==='lend')a.sort(function(x,y){return Array.from(y).length-Array.from(x).length||key(x).localeCompare(key(y));});
  else if(mode==='rev')a.reverse();
  else if(mode==='rand'){for(var i=a.length-1;i>0;i--){var j=Math.floor(Math.random()*(i+1)),t=a[i];a[i]=a[j];a[j]=t;}}
  if(typeof invalidateSortedResult==='function')invalidateSortedResult();
  res.value=a.join('\n');
  info.innerHTML='Lines: '+src.length+'<br>Lines in result: '+a.length+(src.length!==a.length?'<br>Removed: '+(src.length-a.length):'');
 }));
}
function boot(){
 try{
  if(page==='word-counter'||page==='character-counter')initCounter();
  else if(page==='case-converter')initCase();
  else if(page==='lorem-ipsum-generator')initLorem();
  else if(page==='remove-duplicate-lines')initDedupe();
  else if(page==='text-sorter')initSorter();
 }catch(e){if(window.console)console.error('Text tool extras failed',e);}
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',boot);else boot();
})();
