(function(){
'use strict';
var page=(location.pathname.split('/').pop()||'').replace('.html','');
var CFG={
 'json-formatter':{id:'jsonInput',ext:'json',mime:'application/json',name:'data',sample:'{"name":"Sample","active":true,"tags":["a","b"],"owner":{"id":7,"email":null},"score":9.5}'},
 'xml-formatter':{id:'xmlInput',ext:'xml',mime:'application/xml',name:'data',sample:'<library><book id="1"><title>First</title></book><book id="2"><title>Second</title></book></library>'},
 'html-formatter':{id:'htmlInput',ext:'html',mime:'text/html',name:'page',sample:'<div class="box"><h1>Title</h1><p>Some <b>bold</b> text.</p></div><section><ul><li>One</li><li>Two</li></ul></section>'},
 'css-formatter':{id:'cssInput',ext:'css',mime:'text/css',name:'styles',sample:'body {\n  margin: 0;\n  font: 16px/1.5 Arial;\n}\n\n.card {\n  padding: 12px;\n  border: 1px solid #ddd;\n}\n\n.card:hover {\n  background: #f6f6f6;\n}\n\n@media (max-width: 600px) {\n  .card { padding: 8px; }\n}'},
 'base64-encoder-decoder':{id:'inputText',ext:'txt',mime:'text/plain',name:'text',sample:'Hello, world! Cafe\u0301 \u2713'},
 'url-encoder-decoder':{id:'urlInput',ext:'txt',mime:'text/plain',name:'text',sample:'name=Ana & Bob&q=100% free'}
};
function $(id){return document.getElementById(id);}
function esc(s){return String(s).replace(/[&<>"]/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c];});}
function mk(html){var d=document.createElement('section');d.className='fto-plus';d.innerHTML=html;return d;}
function bytes(s){return new TextEncoder().encode(s).length;}
function fmt(n){return n.toLocaleString('en-US');}
function btn(label,fn){var b=document.createElement('button');b.type='button';b.textContent=label;b.addEventListener('click',fn);return b;}

function common(cfg){
 var ta=$(cfg.id),acts=document.querySelector('.tool-actions');if(!ta||!acts)return null;
 var key='fto-draft-'+page;
 var wrap=mk('<h2>Extras</h2><div id="ftoDevBtns"></div><p class="fto-note" id="ftoDevStats" aria-live="polite"></p><p class="fto-note" id="ftoDevSize" aria-live="polite"></p><label><input type="checkbox" id="ftoDevSave" checked> Save a draft on this device</label><p class="fto-note" id="ftoDevSaved"></p><div id="ftoDevOut" aria-live="polite"></div>');
 acts.insertAdjacentElement('afterend',wrap);
 var row=wrap.querySelector('#ftoDevBtns');
 function stats(){var t=ta.value;$('ftoDevStats').textContent=fmt(Array.from(t).length)+' characters, '+fmt(bytes(t))+' bytes, '+fmt(t===''?0:t.split(/\r\n|\n|\r/).length)+' lines.';
  try{var on=$('ftoDevSave').checked;localStorage.setItem(key+'-pref',on?'1':'0');if(t&&on)localStorage.setItem(key,t);else localStorage.removeItem(key);$('ftoDevSaved').textContent=(t&&on)?'Draft saved on this device only. Clear removes it. Untick the box above if the text is private.':'';}catch(e){}}
 var before=0;
 acts.addEventListener('click',function(){before=bytes(ta.value);setTimeout(function(){var a=bytes(ta.value);if(a!==before&&before>0){var d=(a-before)/before*100;$('ftoDevSize').textContent='Size changed from '+fmt(before)+' to '+fmt(a)+' bytes ('+(d>0?'+':'')+d.toFixed(1)+'%).';}stats();},60);},true);
 ta.addEventListener('input',function(){$('ftoDevSize').textContent='';stats();});
 row.appendChild(btn('Load example',function(){ta.value=cfg.sample;ta.dispatchEvent(new Event('input',{bubbles:true}));}));
 row.appendChild(btn('Download file',function(){
  var t=ta.value;if(!t.trim()){$('ftoDevOut').innerHTML='<p class="fto-note">Nothing to download yet.</p>';return;}
  var u=URL.createObjectURL(new Blob([t],{type:cfg.mime+';charset=utf-8'}));var a=document.createElement('a');a.href=u;a.download=cfg.name+'.'+cfg.ext;document.body.appendChild(a);a.click();a.remove();setTimeout(function(){URL.revokeObjectURL(u);},1000);}));
 var lab=document.createElement('label');lab.innerHTML='Open a file <input type="file" id="ftoDevFile">';row.appendChild(lab);
 lab.querySelector('input').addEventListener('change',function(e){var f=e.target.files[0];if(!f)return;
  if(f.size>2*1024*1024){$('ftoDevOut').innerHTML='<p class="fto-over">File is over 2 MB. Open a smaller file.</p>';return;}
  var r=new FileReader();r.onload=function(){ta.value=String(r.result);ta.dispatchEvent(new Event('input',{bubbles:true}));};r.readAsText(f);e.target.value='';});
 $('ftoDevSave').addEventListener('change',stats);
 try{if(localStorage.getItem(key+'-pref')==='0')$('ftoDevSave').checked=false;var s=localStorage.getItem(key);if(s&&!ta.value&&$('ftoDevSave').checked)ta.value=s;}catch(e){}
 stats();
 return {ta:ta,row:row,out:wrap.querySelector('#ftoDevOut'),stats:stats};
}

/* JSON */
function jsonHint(src,pos,msg){
 var ch=pos!=null?src.charAt(pos):'';var prev=pos!=null?src.slice(0,pos).replace(/\s+$/,'').slice(-1):'';
 if(/end of JSON|end of data/i.test(msg)||(pos!=null&&pos>=src.replace(/\s+$/,'').length))return 'The text ends too early. A closing } or ] or quote is probably missing.';
 if((ch==='}'||ch===']')&&prev===',')return 'There is a comma right before the closing bracket. Remove the trailing comma.';
 if(ch==="'"||prev==="'")return 'JSON needs double quotes (") around text and keys, not single quotes.';
 if(ch==='/'||/\/\/|\/\*/.test(src.slice(Math.max(0,pos-1),pos+2)))return 'JSON does not allow comments. Remove the comment.';
 if(/Expected double-quoted property name/i.test(msg)||/property name/i.test(msg))return 'A key is not in double quotes, or there is an extra comma before it.';
 if(/NaN|undefined|Infinity/.test(src.slice(pos,pos+10)))return 'NaN, undefined and Infinity are not valid in JSON. Use null or a number.';
 if(/Expected .*comma|after array element|after property value/i.test(msg))return 'A comma is probably missing between two items.';
 if(/Unexpected token/i.test(msg))return 'This character is not allowed at this spot. Check for a missing comma, quote or bracket just before it.';
 return '';
}
function jsonDetails(ta,out){
 var src=ta.value;if(!src.trim()){out.innerHTML='<p class="fto-note">Paste JSON first.</p>';return;}
 var v;try{v=JSON.parse(src);}catch(e){
  var m=/position (\d+)/.exec(e.message),pos=m?+m[1]:null,line=1,col=1;
  if(pos!=null){var up=src.slice(0,pos).split(/\r\n|\n|\r/);line=up.length;col=up[up.length-1].length+1;}
  var lines=src.split(/\r\n|\n|\r/),shown=pos!=null?lines[line-1]||'':'';
  var snippet=shown.length>80?shown.slice(Math.max(0,col-40),col+40):shown;
  var h=jsonHint(src,pos,e.message);
  out.innerHTML='<h3>Problem found</h3><p class="fto-over">'+(pos!=null?'Line '+line+', column '+col+'.':'Invalid JSON.')+'</p>'+(snippet?'<pre style="overflow:auto;margin:6px 0;padding:8px;background:var(--fto-soft,#f1f5f9);border-radius:8px;font-size:13px">'+esc(snippet)+'</pre>':'')+(h?'<p class="fto-note">'+esc(h)+'</p>':'')+'<p class="fto-note">Browser message: '+esc(e.message)+'</p>';
  if(pos!=null){try{ta.focus();ta.setSelectionRange(pos,Math.min(src.length,pos+1));}catch(x){}}
  return;}
 var nodes=0,depth=0,keys=0;(function w(x,d){nodes++;if(d>depth)depth=d;if(Array.isArray(x))x.forEach(function(y){w(y,d+1);});else if(x&&typeof x==='object'){Object.keys(x).forEach(function(k){keys++;w(x[k],d+1);});}})(v,1);
 var type=Array.isArray(v)?'array of '+v.length+' items':(v&&typeof v==='object'?'object with '+Object.keys(v).length+' keys':typeof v);
 out.innerHTML='<h3>Valid JSON</h3><div class="fto-stat-grid"><div class="fto-stat"><b>'+esc(type)+'</b><span>Top level</span></div><div class="fto-stat"><b>'+fmt(nodes)+'</b><span>Values in total</span></div><div class="fto-stat"><b>'+fmt(keys)+'</b><span>Keys in total</span></div><div class="fto-stat"><b>'+depth+'</b><span>Deepest level</span></div></div><h3>Tree view</h3><div id="ftoTree"></div><p class="fto-note">The tree uses ordinary numbers, so a very large integer can look rounded here. The text above keeps the exact digits.</p>';
 var count=0,LIM=1500,tree=$('ftoTree');
 function node(k,x,d){
  if(count++>LIM)return null;
  var isA=Array.isArray(x),isO=x&&typeof x==='object'&&!isA;
  if(isA||isO){var det=document.createElement('details');if(d<2)det.open=true;var sm=document.createElement('summary');var n=isA?x.length:Object.keys(x).length;sm.textContent=(k!==null?k+': ':'')+(isA?'array ['+n+']':'object {'+n+'}');det.appendChild(sm);
   var box=document.createElement('div');box.style.marginLeft='14px';var ks=isA?x.map(function(_,i){return i;}):Object.keys(x);
   for(var i=0;i<ks.length;i++){var c=node(String(ks[i]),x[ks[i]],d+1);if(!c){var more=document.createElement('div');more.className='fto-note';more.textContent='More items not shown.';box.appendChild(more);break;}box.appendChild(c);}
   det.appendChild(box);return det;}
  var l=document.createElement('div');l.style.marginLeft='14px';l.style.wordBreak='break-word';l.textContent=(k!==null?k+': ':'')+(typeof x==='string'?'"'+x+'"':String(x));return l;}
 var t=node(null,v,0);if(t)tree.appendChild(t);
}
/* XML */
function xmlDetails(ta,out){
 var src=ta.value;if(!src.trim()){out.innerHTML='<p class="fto-note">Paste XML first.</p>';return;}
 var d=new DOMParser().parseFromString(src,'application/xml'),err=d.getElementsByTagName('parsererror');
 if(err.length){var t=(err[0].textContent||'').replace(/\s+/g,' ').trim().split(/Below is a rendering/i)[0].replace(/^This page contains the following errors:\s*/i,'').trim().slice(0,220);var m=/line (?:number )?(\d+)/i.exec(t),c=/column (?:number )?(\d+)/i.exec(t);
  out.innerHTML='<h3>Problem found</h3><p class="fto-over">'+(m?'Line '+m[1]+(c?', column '+c[1]:'')+'.':'The XML is not well-formed.')+'</p><p class="fto-note">Browser message: '+esc(t)+'</p><p class="fto-note">Common causes: a tag that is never closed, tags closed in the wrong order, an unescaped &amp; or &lt; inside text, or more than one root element.</p>';return;}
 var els=d.getElementsByTagName('*'),attrs=0,depth=0,names={};
 for(var i=0;i<els.length;i++){attrs+=els[i].attributes.length;var dd=0,n=els[i];while(n.parentNode&&n.parentNode.nodeType===1){dd++;n=n.parentNode;}if(dd+1>depth)depth=dd+1;names[els[i].nodeName]=(names[els[i].nodeName]||0)+1;}
 var top=Object.keys(names).map(function(k){return [k,names[k]];}).sort(function(a,b){return b[1]-a[1]||(a[0]<b[0]?-1:1);}).slice(0,6);
 out.innerHTML='<h3>Well-formed XML</h3><div class="fto-stat-grid"><div class="fto-stat"><b>'+esc(d.documentElement.nodeName)+'</b><span>Root element</span></div><div class="fto-stat"><b>'+fmt(els.length)+'</b><span>Elements</span></div><div class="fto-stat"><b>'+fmt(attrs)+'</b><span>Attributes</span></div><div class="fto-stat"><b>'+depth+'</b><span>Deepest level</span></div></div><h3>Most used elements</h3><table class="fto-kw">'+top.map(function(r){return '<tr><td>'+esc(r[0])+'</td><td>'+r[1]+'</td></tr>';}).join('')+'</table>';
}
/* CSS */
function cssDetails(ta,out){
 var s=ta.value.replace(/\/\*[\s\S]*?\*\//g,'');if(!s.trim()){out.innerHTML='<p class="fto-note">Paste CSS first.</p>';return;}
 var o=(s.match(/\{/g)||[]).length,c=(s.match(/\}/g)||[]).length,decl=(s.match(/:[^;{}]+(?:;|(?=\}))/g)||[]).length,media=(s.match(/@media/g)||[]).length,colors={};
 (s.match(/#[0-9a-fA-F]{3,8}\b/g)||[]).forEach(function(x){x=x.toLowerCase();colors[x]=(colors[x]||0)+1;});
 var cl=Object.keys(colors).slice(0,8);
 out.innerHTML='<h3>CSS summary</h3>'+(o!==c?'<p class="fto-over">Braces do not match: '+o+' opening and '+c+' closing.</p>':'')+'<div class="fto-stat-grid"><div class="fto-stat"><b>'+o+'</b><span>Blocks</span></div><div class="fto-stat"><b>'+decl+'</b><span>Declarations (estimate)</span></div><div class="fto-stat"><b>'+media+'</b><span>@media rules</span></div><div class="fto-stat"><b>'+Object.keys(colors).length+'</b><span>Hex colours</span></div></div>'+(cl.length?'<p class="fto-note">Colours: '+cl.map(function(x){return '<span style="display:inline-block;padding:1px 6px;margin:2px;border-radius:6px;border:1px solid #888;background:'+esc(x)+';color:'+'#000'+'">'+esc(x)+'</span>';}).join('')+'</p>':'');
}
/* HTML */
function htmlDetails(ta,out){
 var s=ta.value;if(!s.trim()){out.innerHTML='<p class="fto-note">Paste HTML first.</p>';return;}
 var t={};(s.match(/<([a-zA-Z][a-zA-Z0-9-]*)/g)||[]).forEach(function(x){x=x.slice(1).toLowerCase();t[x]=(t[x]||0)+1;});
 var tot=0,top=Object.keys(t).map(function(k){tot+=t[k];return [k,t[k]];}).sort(function(a,b){return b[1]-a[1]||(a[0]<b[0]?-1:1);}).slice(0,8);
 var imgNoAlt=(s.match(/<img\b(?![^>]*\balt=)[^>]*>/gi)||[]).length;
 out.innerHTML='<h3>HTML summary</h3><div class="fto-stat-grid"><div class="fto-stat"><b>'+tot+'</b><span>Tags opened</span></div><div class="fto-stat"><b>'+(t.a||0)+'</b><span>Links</span></div><div class="fto-stat"><b>'+(t.img||0)+'</b><span>Images</span></div><div class="fto-stat"><b>'+imgNoAlt+'</b><span>Images without alt</span></div></div><table class="fto-kw">'+top.map(function(r){return '<tr><td>&lt;'+esc(r[0])+'&gt;</td><td>'+r[1]+'</td></tr>';}).join('')+'</table><p class="fto-note">Counts are simple text matches, not a full HTML check.</p>';
}
/* Base64 */
function b64Details(ta,out){
 var s=ta.value.trim();if(!s){out.innerHTML='<p class="fto-note">Enter text first.</p>';return;}
 var looks=/^[A-Za-z0-9+\/]+={0,2}$/.test(s.replace(/\s+/g,''))&&s.replace(/\s+/g,'').length%4===0,urlsafe=/^[A-Za-z0-9_-]+={0,2}$/.test(s)&&/[-_]/.test(s);
 var enc=btoa(String.fromCharCode.apply(null,Array.from(new TextEncoder().encode(s))));
 out.innerHTML='<h3>Quick check</h3><p class="fto-note">'+(looks?'This looks like standard Base64 (valid characters and length). It can be decoded.':urlsafe?'This looks like URL-safe Base64 (it uses - and _). This tool decodes standard Base64, so replace - with + and _ with / first.':'This does not look like standard Base64, so you probably want Encode.')+'</p><p class="fto-note">Encoding this text would give '+fmt(enc.length)+' characters ('+(bytes(s)?((enc.length/bytes(s)-1)*100).toFixed(0):0)+'% larger than the '+fmt(bytes(s))+' bytes of text).</p>';
}
/* URL */
function urlDetails(ta,out){
 var s=ta.value.trim();if(!s){out.innerHTML='<p class="fto-note">Enter a URL first.</p>';return;}
 var u;try{u=new URL(s);}catch(e){out.innerHTML='<p class="fto-note">This is not a full URL (it needs something like https://example.com). Use Encode or Decode for plain text.</p>';return;}
 var rows=[['Protocol',u.protocol],['Host',u.host],['Path',u.pathname],['Fragment',u.hash]].filter(function(r){return r[1];});
 var q=[];u.searchParams.forEach(function(v,k){q.push([k,v]);});
 out.innerHTML='<h3>URL parts</h3><table class="fto-kw">'+rows.map(function(r){return '<tr><th>'+esc(r[0])+'</th><td style="word-break:break-all">'+esc(r[1])+'</td></tr>';}).join('')+'</table>'+(q.length?'<h3>Query values (decoded)</h3><table class="fto-kw">'+q.map(function(r){return '<tr><th>'+esc(r[0])+'</th><td style="word-break:break-all">'+esc(r[1])+'</td></tr>';}).join('')+'</table>':'<p class="fto-note">No query values.</p>');
}
var DET={'json-formatter':['Check with details',jsonDetails],'xml-formatter':['Check with details',xmlDetails],'css-formatter':['Summarise CSS',cssDetails],'html-formatter':['Summarise HTML',htmlDetails],'base64-encoder-decoder':['Check input',b64Details],'url-encoder-decoder':['Break down a full URL',urlDetails]};

/* UUID */
function initUuid(){
 var out=$('uuidOutput'),acts=document.querySelector('.tool-actions');if(!out||!acts)return;
 var wrap=mk('<h2>Options</h2><label>How many <input type="number" id="ftoN" min="1" max="100" value="10"></label><label><input type="checkbox" id="ftoUp"> Uppercase</label><label><input type="checkbox" id="ftoNoDash"> Remove hyphens</label><label><input type="checkbox" id="ftoBrace"> Wrap in braces</label><div id="ftoUBtns"></div><h3>Check a UUID</h3><input type="text" id="ftoChk" placeholder="Paste a UUID" style="width:100%;box-sizing:border-box;padding:8px;font-size:15px"><p class="fto-note" id="ftoChkRes" aria-live="polite"></p><p class="fto-note" id="ftoUInfo" aria-live="polite"></p>');
 acts.insertAdjacentElement('afterend',wrap);
 function one(){var b=new Uint8Array(16);crypto.getRandomValues(b);b[6]=(b[6]&15)|64;b[8]=(b[8]&63)|128;var h=Array.from(b,function(x){return ('0'+x.toString(16)).slice(-2);}).join('');return h.slice(0,8)+'-'+h.slice(8,12)+'-'+h.slice(12,16)+'-'+h.slice(16,20)+'-'+h.slice(20);}
 var row=wrap.querySelector('#ftoUBtns');
 row.appendChild(btn('Generate with these options',function(){
  var n=parseInt($('ftoN').value,10),info=$('ftoUInfo');
  if(!Number.isInteger(n)||n<1||n>100){info.innerHTML='<span class="fto-over">Choose 1 to 100.</span>';return;}
  if(!window.crypto||!crypto.getRandomValues){info.innerHTML='<span class="fto-over">Secure random numbers are not available in this browser.</span>';return;}
  var a=[];for(var i=0;i<n;i++){var u=one();if($('ftoUp').checked)u=u.toUpperCase();if($('ftoNoDash').checked)u=u.replace(/-/g,'');if($('ftoBrace').checked)u='{'+u+'}';a.push(u);}
  out.value=a.join('\n');info.textContent='Created '+n+' UUID'+(n>1?'s':'')+'.';}));
 row.appendChild(btn('Download as text file',function(){if(!out.value.trim()){$('ftoUInfo').textContent='Generate UUIDs first.';return;}var u=URL.createObjectURL(new Blob([out.value],{type:'text/plain;charset=utf-8'}));var a=document.createElement('a');a.href=u;a.download='uuids.txt';document.body.appendChild(a);a.click();a.remove();setTimeout(function(){URL.revokeObjectURL(u);},1000);}));
 $('ftoChk').addEventListener('input',function(){var v=this.value.trim().replace(/^\{|\}$/g,'');var r=$('ftoChkRes');if(!v){r.textContent='';return;}
  var m=/^([0-9a-f]{8})-?([0-9a-f]{4})-?([0-9a-f]{4})-?([0-9a-f]{4})-?([0-9a-f]{12})$/i.exec(v);
  if(!m){r.textContent='Not a valid UUID. A UUID has 32 hexadecimal characters, usually written as 8-4-4-4-12.';return;}
  var ver=parseInt(m[3].charAt(0),16),vr=parseInt(m[4].charAt(0),16);r.textContent='Valid UUID format. Version '+ver+(vr>=8&&vr<=11?', standard variant.':', unusual variant.');});
}
function boot(){
 try{
  if(page==='uuid-generator'){initUuid();return;}
  var cfg=CFG[page];if(!cfg)return;var c=common(cfg);if(!c)return;
  var d=DET[page];if(d)c.row.appendChild(btn(d[0],function(){d[1](c.ta,c.out);}));
 }catch(e){if(window.console)console.error('Developer tool extras failed',e);}
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',boot);else boot();
})();
