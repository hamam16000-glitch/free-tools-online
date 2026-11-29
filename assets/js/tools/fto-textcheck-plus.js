(function(){
'use strict';
var page=(location.pathname.split('/').pop()||'').replace('.html','');
function $(id){return document.getElementById(id);}
function esc(s){return String(s).replace(/[&<>"]/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c];});}
function mk(html){var d=document.createElement('section');d.className='fto-plus';d.innerHTML=html;return d;}
function btn(label,fn){var b=document.createElement('button');b.type='button';b.textContent=label;b.addEventListener('click',fn);return b;}
var EXAMPLE='In today\'s fast-paced world, it is important to note that writing matters. Moreover, a lot of people utilize templates in order to save time. Furthermore, this is very important. Moreover, the results are very good. In conclusion, writing matters, and writing matters to everyone.';
var STOCK=['in today\'s fast-paced world','it is important to note','it is worth noting','in conclusion','moreover','furthermore','additionally','delve into','in the realm of','plays a crucial role','a testament to','navigate the','ever-evolving','in summary','overall,'];
function words(t){return String(t).normalize('NFKC').match(/[\p{L}\p{M}\p{N}]+(?:['\u2019][\p{L}\p{M}\p{N}]+)*/gu)||[];}
function sentences(t){return String(t).normalize('NFKC').split(/[.!?\u061F\u3002\uFF01\uFF1F]+/u).map(function(s){return words(s).length;}).filter(function(n){return n>0;});}
function stock(t){var l=String(t).toLowerCase().replace(/\u2019/g,"'"),r=[];STOCK.forEach(function(p){var i=0,c=0;while((i=l.indexOf(p,i))>-1){c++;i+=p.length;}if(c)r.push([p,c]);});return r;}
function phrases(t){var w=words(t).map(function(x){return x.toLowerCase();}),m={};for(var n=3;n<=4;n++){for(var i=0;i+n<=w.length;i++){var k=w.slice(i,i+n).join(' ');m[k]=(m[k]||0)+1;}}
 var a=Object.keys(m).filter(function(k){return m[k]>1;}).sort(function(x,y){return m[y]-m[x]||y.length-x.length;});
 var out=[];a.forEach(function(k){if(out.length>=5)return;if(out.some(function(o){return o[0].indexOf(k)>-1;}))return;out.push([k,m[k]]);});return out;}
function stats(t){var s=sentences(t);if(!s.length)return null;var mean=s.reduce(function(a,b){return a+b;},0)/s.length;var sd=Math.sqrt(s.reduce(function(a,b){return a+(b-mean)*(b-mean);},0)/s.length);return {n:s.length,mean:mean,sd:sd,min:Math.min.apply(null,s),max:Math.max.apply(null,s)};}
function list(a){return a.length?'<ul>'+a.map(function(x){return '<li>'+esc(x[0])+' ('+x[1]+')</li>';}).join('')+'</ul>':'<p>None found.</p>';}
function report(t){
 if(!words(t).length)return '<p class="fto-over">Enter some text first.</p>';
 var s=stats(t),sd=s.sd;
 var vari=s.n<3?'Too few sentences to judge variety.':(sd<4?'Sentence lengths are very even.':(sd<8?'Sentence lengths vary a little.':'Sentence lengths vary a lot.'));
 return '<div class="fto-stat-grid"><div><strong>'+s.n+'</strong><span>Sentences</span></div><div><strong>'+s.mean.toFixed(1)+'</strong><span>Avg words per sentence</span></div><div><strong>'+s.min+' to '+s.max+'</strong><span>Shortest to longest</span></div><div><strong>'+sd.toFixed(1)+'</strong><span>Length spread</span></div></div><p>'+vari+'</p><h3>Stock phrases</h3>'+list(stock(t))+'<h3>Repeated phrases (3 to 4 words)</h3>'+list(phrases(t));}
function initDetector(){
 var inp=$('inputText'),res=$('result');if(!inp||!res)return;
 var w=mk('<h2>Pattern details</h2><div id="ftoBtns"></div><div id="ftoRep" aria-live="polite"></div><p class="fto-note">These are writing patterns only. They cannot show who or what wrote a text, and humans use stock phrases too. Do not use them to accuse anyone.</p>');
 var host=res.parentNode;host.parentNode.insertBefore(w,host.nextSibling);
 var row=w.querySelector('#ftoBtns'),rep=w.querySelector('#ftoRep');
 row.appendChild(btn('Load example',function(){inp.value=EXAMPLE;inp.dispatchEvent(new Event('input',{bubbles:true}));rep.innerHTML=report(inp.value);}));
 row.appendChild(btn('Show pattern details',function(){rep.innerHTML=report(inp.value);}));
 row.appendChild(btn('Clear details',function(){rep.innerHTML='';}));
}
function initHumanizer(){
 var inp=$('inputText'),out=$('output');if(!inp||!out)return;
 var w=mk('<h2>Review the edit</h2><div id="ftoBtns"></div><div id="ftoRep" aria-live="polite"></div><p class="fto-note">The tool swaps a fixed list of wordy phrases and fixes spacing. It does not rewrite meaning and does not hide text from any checker.</p>');
 var anchor=$('success');anchor.parentNode.insertBefore(w,anchor.nextSibling);
 var row=w.querySelector('#ftoBtns'),rep=w.querySelector('#ftoRep'),keep='';
 row.appendChild(btn('Load example',function(){inp.value=EXAMPLE;inp.dispatchEvent(new Event('input',{bubbles:true}));}));
 row.appendChild(btn('Check the output',function(){var t=out.value;if(!t.trim()){rep.innerHTML='<p class="fto-over">Run the tool first.</p>';return;}var a=words(inp.value).length,b=words(t).length;rep.innerHTML='<p>Words: '+a+' before, '+b+' after ('+(b-a)+').</p><h3>Stock phrases still in the output</h3>'+list(stock(t))+'<h3>Sentence lengths</h3>'+(function(){var s=stats(t);return s?'<p>'+s.n+' sentences, average '+s.mean.toFixed(1)+' words, spread '+s.sd.toFixed(1)+'.</p>':'';})();}));
 row.appendChild(btn('Use output as input',function(){if(!out.value.trim()){rep.innerHTML='<p class="fto-over">Nothing to move yet.</p>';return;}keep=inp.value;inp.value=out.value;inp.dispatchEvent(new Event('input',{bubbles:true}));rep.innerHTML='<p>Output moved to the input box. Use the undo button to bring back the earlier text.</p>';}));
 row.appendChild(btn('Undo move',function(){if(!keep){rep.innerHTML='<p>Nothing to undo.</p>';return;}inp.value=keep;keep='';inp.dispatchEvent(new Event('input',{bubbles:true}));rep.innerHTML='<p>Earlier text is back in the input box.</p>';}));
}
function init(){if(page==='ai-detector')initDetector();else if(page==='ai-text-humanizer')initHumanizer();}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init);else init();
})();
