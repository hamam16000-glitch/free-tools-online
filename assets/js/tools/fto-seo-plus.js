(function(){
'use strict';
var page=(location.pathname.split('/').pop()||'').replace('.html','');
function $(id){return document.getElementById(id);}
function esc(s){return String(s).replace(/[&<>"]/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c];});}
function mk(html){var d=document.createElement('section');d.className='fto-plus';d.innerHTML=html;return d;}
function btn(label,fn){var b=document.createElement('button');b.type='button';b.textContent=label;b.addEventListener('click',fn);return b;}
function len(s){return Array.from(s).length;}
function saver(ids,key,box){
 var lab=document.createElement('label');lab.innerHTML='<input type="checkbox" id="ftoSeoSave" checked> Save my entries on this device';box.appendChild(lab);
 var cb=lab.querySelector('input');
 function save(){try{localStorage.setItem(key+'-pref',cb.checked?'1':'0');if(cb.checked){var o={};ids.forEach(function(i){o[i]=$(i).value;});if(Object.keys(o).some(function(k){return o[k]&&o[k]!==$(k).defaultValue;}))localStorage.setItem(key,JSON.stringify(o));}else localStorage.removeItem(key);}catch(e){}}
 ids.forEach(function(i){$(i).addEventListener('input',save);$(i).addEventListener('change',save);});cb.addEventListener('change',save);
 try{if(localStorage.getItem(key+'-pref')==='0')cb.checked=false;var s=localStorage.getItem(key);if(s&&cb.checked){var o=JSON.parse(s);ids.forEach(function(i){if(o[i]!=null)$(i).value=o[i];});}}catch(e){}
 document.addEventListener('click',function(e){if(e.target&&e.target.textContent.trim()==='Clear'){setTimeout(function(){try{localStorage.removeItem(key);}catch(x){}},50);}},true);
}
/* ---------- Meta tags ---------- */
function initMeta(){
 var box=document.querySelector('.meta-box');if(!box||!$('title'))return;
 var ids=['title','description','keywords','author','url','ogImage','twitterImage','language','themeColor','robots'];
 var ex={title:'Free Online Word Counter | Example Tools',description:'Count words, characters and reading time in your browser. Free, fast and nothing is uploaded.',keywords:'word counter, character count',author:'Example Tools',url:'https://example.com/word-counter',ogImage:'https://example.com/images/word-counter.jpg',twitterImage:'https://example.com/images/word-counter.jpg',language:'en',themeColor:'#2563eb'};
 var wrap=mk('<h2>Live check</h2><div id="ftoMetaBtns"></div><div id="ftoMetaMeters"></div><h3>Checklist</h3><ul id="ftoMetaList" style="list-style:none;padding:0;margin:0"></ul><h3>Social share card</h3><div id="ftoCard" style="border:1px solid var(--fto-outline,#e5e7eb);border-radius:10px;overflow:hidden;max-width:420px"></div><p class="fto-note">Illustrative card. Platforms may show it differently. The keywords tag is ignored by Google, so it will not help your ranking.</p>');
 $('seoScore').insertAdjacentElement('afterend',wrap);
 var row=wrap.querySelector('#ftoMetaBtns');
 row.appendChild(btn('Load example',function(){ids.forEach(function(i){if(ex[i]!=null)$(i).value=ex[i];$(i).dispatchEvent(new Event('input',{bubbles:true}));});}));
 saver(ids,'fto-draft-meta-tags',row);
 function meter(label,n,max){var over=n>max;return '<p class="fto-note" style="margin:8px 0 2px!important">'+label+': '+n+' of about '+max+' characters'+(over?' <span class="fto-over">(may be cut off in results)</span>':'')+'</p><div class="fto-meter'+(over?' over':'')+'"><i style="width:'+Math.min(100,n/max*100)+'%"></i></div>';}
 function upd(){
  var t=$('title').value.trim(),d=$('description').value.trim(),u=$('url').value.trim(),og=$('ogImage').value.trim();
  $('ftoMetaMeters').innerHTML=meter('Title',len(t),60)+meter('Description',len(d),160);
  var items=[];
  function it(ok,msg){items.push('<li style="margin:4px 0">'+(ok?'<b style="color:#15803d">OK</b> ':'<b style="color:#b45309">Check</b> ')+esc(msg)+'</li>');}
  it(t.length>0,t?'Title is set.':'Add a page title.');
  if(t)it(len(t)>=15&&len(t)<=60,len(t)<15?'Title is very short. Say what the page is about.':len(t)>60?'Title is long and may be shortened in search results.':'Title length looks fine.');
  it(d.length>0,d?'Description is set.':'Add a description that summarises the page.');
  if(d)it(len(d)>=70&&len(d)<=160,len(d)<70?'Description is short. One or two clear sentences work well.':len(d)>160?'Description is long and may be shortened.':'Description length looks fine.');
  var okU=/^https:\/\/[^\s/]+/i.test(u);it(okU,u?(okU?'Canonical URL uses https.':'Canonical URL should be a full https:// address.'):'Add a canonical URL if the page can be reached from several addresses.');
  it(/^https?:\/\//i.test(og),og?'Share image address is set.':'No share image yet. Links shared on social sites will look plain.');
  it($('robots').value.indexOf('noindex')<0,$('robots').value.indexOf('noindex')>=0?'Robots is set to noindex, so search engines are asked NOT to list this page.':'Robots allows indexing.');
  $('ftoMetaList').innerHTML=items.join('');
  var c=$('ftoCard');c.innerHTML='';
  if(/^https?:\/\//i.test(og)){var im=document.createElement('img');im.alt='';im.src=og;im.style.cssText='width:100%;display:block;max-height:200px;object-fit:cover';im.onerror=function(){im.remove();};c.appendChild(im);}
  var b=document.createElement('div');b.style.padding='10px';var host='';try{host=new URL(u).host;}catch(e){}
  b.innerHTML='<div class="fto-note" style="margin:0!important">'+esc(host||'your-site.com')+'</div><b>'+esc(t||'Page title')+'</b><div class="fto-note" style="margin:2px 0 0!important">'+esc(d||'Page description')+'</div>';c.appendChild(b);
 }
 ids.forEach(function(i){$(i).addEventListener('input',upd);$(i).addEventListener('change',upd);});upd();
}
/* ---------- Robots.txt ---------- */
function parseRobots(txt,agent){
 var groups=[],cur=null;
 txt.split(/\r?\n/).forEach(function(l){l=l.replace(/#.*$/,'').trim();if(!l)return;var m=/^([A-Za-z-]+)\s*:\s*(.*)$/.exec(l);if(!m)return;var k=m[1].toLowerCase(),v=m[2].trim();
  if(k==='user-agent'){if(!cur||cur.rules.length){cur={agents:[],rules:[]};groups.push(cur);}cur.agents.push(v.toLowerCase());}
  else if((k==='allow'||k==='disallow')&&cur){cur.rules.push({allow:k==='allow',path:v});}});
 var a=agent.toLowerCase(),g=groups.filter(function(x){return x.agents.indexOf(a)>=0;});if(!g.length)g=groups.filter(function(x){return x.agents.indexOf('*')>=0;});
 var rules=[];g.forEach(function(x){rules=rules.concat(x.rules);});return rules;
}
function rx(p){var e=p.replace(/[.+?^${}()|[\]\\]/g,'\\$&').replace(/\*/g,'.*');return new RegExp('^'+e);}
function testRobots(rules,path){
 var best=null;rules.forEach(function(r){if(r.path==='')return;if(rx(r.path).test(path)){var l=r.path.length;if(!best||l>best.l||(l===best.l&&r.allow&&!best.r.allow))best={l:l,r:r};}});
 return best?{allowed:best.r.allow,rule:(best.r.allow?'Allow: ':'Disallow: ')+best.r.path}:{allowed:true,rule:null};
}
function initRobots(){
 var out=$('output'),gen=document.querySelector('button[onclick="generateRobots()"]');if(!out||!gen)return;
 var wrap=mk('<h2>Presets and extra rules</h2><div id="ftoRB"></div><label style="display:block!important">Extra Disallow paths (one per line)</label><textarea id="ftoDis" rows="3" placeholder="/admin/\n/private/" style="width:100%;box-sizing:border-box"></textarea><label style="display:block!important">Extra Allow paths (one per line)</label><textarea id="ftoAllow" rows="2" placeholder="/admin/help/" style="width:100%;box-sizing:border-box"></textarea><div id="ftoRB2"></div><p class="fto-note" id="ftoRBmsg" aria-live="polite"></p><h3>Test a path</h3><label style="display:block!important">Path to test <input type="text" id="ftoTestPath" placeholder="/admin/login" style="width:100%;box-sizing:border-box;padding:8px"></label><p class="fto-note" id="ftoTestRes" aria-live="polite"></p><p class="fto-note">The test uses the rules in the box above for the user agent you entered. When rules overlap, the longest matching rule wins, and Allow wins a tie. * and $ work as wildcards.</p>');
 var anchor=$('status');anchor.insertAdjacentElement('afterend',wrap);
 var r1=wrap.querySelector('#ftoRB'),r2=wrap.querySelector('#ftoRB2');
 function setBase(rule,path){$('rule').value=rule;$('path').value=path;gen.click();}
 r1.appendChild(btn('Allow everything',function(){setBase('Allow','/');}));
 r1.appendChild(btn('Block everything',function(){setBase('Disallow','/');}));
 r2.appendChild(btn('Build file with extra rules',function(){
  var msg=$('ftoRBmsg');gen.click();var base=out.value;if(!base){msg.innerHTML='<span class="fto-over">Fix the base rule first.</span>';return;}
  function list(id){return $(id).value.split(/\r?\n/).map(function(x){return x.trim();}).filter(Boolean);}
  var d=list('ftoDis'),a=list('ftoAllow'),badp=d.concat(a).filter(function(p){return p.charAt(0)!=='/'||p.indexOf('//')===0||/\s/.test(p);});
  if(badp.length){msg.innerHTML='<span class="fto-over">Each path must start with one slash and have no spaces: '+esc(badp[0])+'</span>';return;}
  var lines=base.replace(/\s+$/,'').split('\n'),ins=[];a.forEach(function(p){ins.push('Allow: '+p);});d.forEach(function(p){ins.push('Disallow: '+p);});
  var at=lines.findIndex(function(l){return /^\s*$/.test(l);});if(at<0)at=lines.length;
  lines.splice.apply(lines,[at,0].concat(ins));out.value=lines.join('\n')+'\n';msg.textContent='Built with '+ins.length+' extra rule'+(ins.length===1?'':'s')+'.';doTest();}));
 function doTest(){var p=$('ftoTestPath').value.trim(),r=$('ftoTestRes');if(!p){r.textContent='';return;}if(p.charAt(0)!=='/'){r.innerHTML='<span class="fto-over">Start the path with /.</span>';return;}
  if(!out.value.trim()){r.textContent='Generate the file first.';return;}
  var res=testRobots(parseRobots(out.value,$('agent').value.trim()),p);r.innerHTML=res.allowed?'<b>Allowed.</b> '+(res.rule?'Matched '+esc(res.rule):'No rule blocks this path.'):'<b class="fto-over">Blocked.</b> Matched '+esc(res.rule);}
 $('ftoTestPath').addEventListener('input',doTest);
}
/* ---------- Sitemap ---------- */
function initSitemap(){
 var ta=$('pages'),gen=document.querySelector('button[onclick="generateSitemap()"]');if(!ta||!gen)return;
 var wrap=mk('<h2>Check my list</h2><div id="ftoSM"></div><div id="ftoSMout" aria-live="polite"></div>');
 $('pageCount').insertAdjacentElement('beforebegin',wrap);
 var row=wrap.querySelector('#ftoSM');
 row.appendChild(btn('Load example',function(){$('siteUrl').value='https://example.com';ta.value='/\n/about\n/contact\n/blog/first-post\n/about#team\nhttps://example.com/pricing?ref=nav\nhttps://other-site.com/page';ta.dispatchEvent(new Event('input',{bubbles:true}));}));
 row.appendChild(btn('Check URLs',function(){
  var out=$('ftoSMout'),site=$('siteUrl').value.trim(),base;
  try{base=new URL(site);if(!/^https?:$/.test(base.protocol))throw 0;}catch(e){out.innerHTML='<p class="fto-over">Enter your website address first, for example https://example.com</p>';return;}
  var ls=ta.value.split(/\r?\n/).map(function(x){return x.trim();}).filter(Boolean);if(!ls.length){out.innerHTML='<p class="fto-note">Add some page paths first.</p>';return;}
  var seen={},rows=[],ok=0,dup=0,warn=0;
  ls.forEach(function(l){var u,flags=[];try{u=new URL(l,base.origin+'/');}catch(e){rows.push([l,'',['Not a valid address']]);warn++;return;}
   if(u.host!==base.host)flags.push('Different host from your website address');
   if(u.hash){flags.push('Fragment removed');u.hash='';}
   if(u.search)flags.push('Has a query string, list it only if it is the main address of the page');
   if(u.protocol!==base.protocol)flags.push('Different protocol (http or https)');
   var k=u.href;if(seen[k]){dup++;flags.push('Duplicate, listed once');}else{seen[k]=1;if(!flags.some(function(f){return /Different|Not a/.test(f);}))ok++;}
   rows.push([l,u.href,flags]);});
  var w=rows.filter(function(r){return r[2].length;}).length;
  out.innerHTML='<div class="fto-stat-grid"><div class="fto-stat"><b>'+ls.length+'</b><span>Lines entered</span></div><div class="fto-stat"><b>'+Object.keys(seen).length+'</b><span>Unique URLs</span></div><div class="fto-stat"><b>'+dup+'</b><span>Duplicates</span></div><div class="fto-stat"><b>'+w+'</b><span>Lines with notes</span></div></div><table class="fto-kw" style="margin-top:8px"><tr><th>You typed</th><th>Becomes</th></tr>'+rows.slice(0,40).map(function(r){return '<tr><td style="word-break:break-all">'+esc(r[0])+'</td><td style="word-break:break-all">'+esc(r[1]||'-')+(r[2].length?'<br><span class="fto-note">'+esc(r[2].join('. '))+'.</span>':'')+'</td></tr>';}).join('')+'</table>'+(rows.length>40?'<p class="fto-note">Showing the first 40 lines.</p>':'')+'<p class="fto-note">A sitemap file can hold up to 50,000 URLs and 50 MB uncompressed. Only list public pages you want in search results.</p>';
 }));
 saver(['siteUrl','pages','frequency'],'fto-draft-sitemap',row);
}
function boot(){try{if(page==='meta-tag-generator')initMeta();else if(page==='robots-txt-generator')initRobots();else if(page==='sitemap-generator')initSitemap();}catch(e){if(window.console)console.error('SEO tool extras failed',e);}}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',boot);else boot();
})();
