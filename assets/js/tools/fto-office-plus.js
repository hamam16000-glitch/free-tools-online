(function(){
'use strict';
var page=(location.pathname.split('/').pop()||'').replace('.html','');
function $(id){return document.getElementById(id);}
function esc(s){return String(s).replace(/[&<>"]/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c];});}
function mk(html){var d=document.createElement('section');d.className='fto-plus';d.innerHTML=html;return d;}
function after(ref,node){ref.parentNode.insertBefore(node,ref.nextSibling);}
function fmt(n){return window.FTOSafety&&FTOSafety.formatSize?FTOSafety.formatSize(n):n+' B';}
function initWord(){
 var inp=$('wordFile'),ref=$('status');if(!inp||!ref)return;
 var w=mk('<h2>Your file</h2><p id="ftoRead" aria-live="polite">Choose a .docx file to check it.</p><h2>Good to know</h2><ul><li>Only .docx files work. For an old .doc file, open it in Word and use Save As to make a .docx first.</li><li>The PDF holds your text only. Images, tables and the original layout are not copied.</li><li>Open the PDF and read it once before you send it.</li></ul>');
 after(ref,w);var out=w.querySelector('#ftoRead');
 inp.addEventListener('change',function(){var f=inp.files&&inp.files[0];if(!f){out.textContent='Choose a .docx file to check it.';return;}
  out.textContent=f.name+': '+fmt(f.size)+'.'+(/\.docx$/i.test(f.name)?'':' This is not a .docx file, so the tool will not accept it.');});
}
function initExcel(){
 var inp=$('excelFile'),ref=$('info');if(!inp||!ref)return;
 var w=mk('<h2>Your file</h2><p id="ftoRead" aria-live="polite">Choose a spreadsheet to check it.</p><h2>Good to know</h2><ul><li>Wide tables fit better on a landscape page or with a smaller font size.</li><li>If the workbook has several sheets, pick the sheet you want before converting.</li><li>Check the PDF for cut-off columns before you send it.</li></ul>');
 after(ref,w);var out=w.querySelector('#ftoRead');
 inp.addEventListener('change',function(){var f=inp.files&&inp.files[0];if(!f){out.textContent='Choose a spreadsheet to check it.';return;}out.textContent=f.name+': '+fmt(f.size)+'.';},true);
}
function initCsv(){
 var inp=$('csvFile'),ref=$('status');if(!inp||!ref)return;
 var w=mk('<h2>Preview your CSV</h2><p id="ftoRead" aria-live="polite">Choose a CSV file to see its size and the first rows.</p><h2>Good to know</h2><ul><li>Save the CSV as UTF-8 so accents and other letters stay correct.</li><li>Check dates and long numbers in the result. Excel may show them differently from the CSV.</li><li>Each line of the CSV becomes a row.</li></ul>');
 after(ref,w);var out=w.querySelector('#ftoRead');
 inp.addEventListener('change',function(){
  var f=inp.files&&inp.files[0];if(!f){out.textContent='Choose a CSV file to see its size and the first rows.';return;}
  if(f.size>5*1024*1024){out.textContent=f.name+': '+fmt(f.size)+'. Too large for a preview, but you can still convert it.';return;}
  var r=new FileReader();r.onerror=function(){out.textContent=f.name+': '+fmt(f.size)+'. The preview could not be read.';};
  r.onload=function(){try{
   var txt=String(r.result).replace(/^\uFEFF/,'');var lines=txt.split(/\r?\n/).filter(function(l){return l.trim()!=='';});
   var first=lines.slice(0,3).map(function(l){return l.length>80?l.slice(0,80)+'...':l;});
   var d=[',',';','\t','|'],best=',',bc=-1;d.forEach(function(x){var c=(lines[0]||'').split(x).length;if(c>bc){bc=c;best=x;}});
   var name={',':'comma',';':'semicolon','\t':'tab','|':'pipe'}[best];
   out.innerHTML=esc(f.name)+': '+esc(fmt(f.size))+', '+lines.length+' non-empty lines, about '+bc+' columns ('+name+' separated).<br>First lines:<br><code>'+first.map(esc).join('<br>')+'</code>';
  }catch(e){out.textContent=f.name+': '+fmt(f.size)+'.';}};
  r.readAsText(f);});
}
function init(){if(page==='word-to-pdf')initWord();else if(page==='excel-to-pdf')initExcel();else if(page==='csv-to-excel')initCsv();}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init);else init();
})();
