(function(){
'use strict';
var page=(location.pathname.split('/').pop()||'').replace('.html','');
function $(id){return document.getElementById(id);}
function mk(html){var d=document.createElement('section');d.className='fto-plus';d.innerHTML=html;return d;}
function after(ref,node){ref.parentNode.insertBefore(node,ref.nextSibling);}
function fmt(n){return window.FTOSafety&&FTOSafety.formatSize?FTOSafety.formatSize(n):n+' B';}
var SCAN='<li>If the PDF is a scan or a photo of a page, it has no real text. The tool can only read text that is stored in the file.</li>';
var TIPS={
 'merge-pdf':{a:['info','downloadSuccess'],t:'Merging tips',h:'<li>Files are joined in the order of the list. Check the order before you merge.</li><li>Merging does not shrink files. The result is about the size of all files added together.</li><li>Password-protected PDFs cannot be merged. Remove the password first.</li>'},
 'split-pdf':{a:['planBox','info'],t:'Splitting tips',h:'<li>The original file is never changed. You get new files.</li><li>Page numbers start at 1 for the first page.</li>'},
 'rotate-pdf':{a:['planBox','info'],t:'Rotating tips',h:'<li>The rotation is saved inside the new PDF. The original file stays as it was.</li><li>To fix only a few pages, use the custom range option.</li><li>Rotate right turns 90 degrees clockwise. Use 180 for upside down pages.</li>'},
 'pdf-pages':{a:['planBox','info'],t:'Extract or delete tips',h:'<li>Extract keeps only the pages you pick. Delete removes them and keeps the rest.</li><li>Keep the original file until you have checked the new one.</li>'},
 'pdf-compressor':{a:['info','downloadSuccess'],t:'Compression tips',h:'<li>Files full of photos shrink the most. Plain text PDFs are already small.</li><li>Stronger compression lowers image quality. Check the result before you send it.</li><li>If the file does not get smaller, the tool tells you. Your original is never changed.</li>'},
 'pdf-to-jpg':{a:['planBox','info'],t:'Image tips',h:'<li>Higher resolution gives sharper images and bigger files.</li><li>Use PNG for pages with sharp text and JPG for photos.</li><li>Large PDFs take time. Pick a page range if you need only a few pages.</li>'},
 'pdf-to-text':{a:['status','extractBtn'],t:'Text extraction tips',h:SCAN+'<li>Columns, tables and headers can come out in a different order. Read the result before you use it.</li>'},
 'pdf-to-word':{a:['output','downloadSuccess'],t:'Conversion tips',h:SCAN+'<li>The Word file holds the text. Layout, fonts and images may differ from the PDF.</li>'},
 'pdf-to-excel':{a:['status','downloadSuccess'],t:'Conversion tips',h:SCAN+'<li>Tables work best when the PDF has clear rows and columns. Check the sheet and fix cells by hand if needed.</li>'},
 'images-to-pdf':{a:['planBox','info'],t:'Image to PDF tips',h:'<li>Images go into the PDF in the order of the list.</li><li>Fit entire image shows the whole picture. Fill page covers the page and crops the edges.</li><li>Use the Image Compressor first if the PDF will be too big to send.</li>'}
};
function initTips(){
 var c=TIPS[page];if(!c)return;var ref=null;for(var i=0;i<c.a.length&&!ref;i++)ref=$(c.a[i]);if(!ref)return;
 after(ref,mk('<h2>'+c.t+'</h2><ul>'+c.h+'</ul>'));
}
var READ={'pdf-compressor':['pdfFile','downloadSuccess'],'pdf-to-word':['pdfInput','downloadSuccess'],'pdf-to-excel':['pdfFile','downloadSuccess']};
function initRead(){
 var c=READ[page];if(!c)return;var inp=$(c[0]),ref=$(c[1]);if(!inp||!ref)return;
 var w=mk('<h2>Your file</h2><p id="ftoRead" aria-live="polite">Choose a PDF to see its size and page count.</p>');after(ref,w);var out=w.querySelector('#ftoRead');
 inp.addEventListener('change',async function(){
  var f=inp.files&&inp.files[0];if(!f){out.textContent='Choose a PDF to see its size and page count.';return;}
  out.textContent=f.name+': '+fmt(f.size)+'. Reading...';
  try{
   if(!window.pdfjsLib)throw Error('x');
   var data=new Uint8Array(await f.arrayBuffer());
   var pdf=await pdfjsLib.getDocument(FTOSafety.pdfOptions?FTOSafety.pdfOptions({data:data}):{data:data}).promise;
   var n=pdf.numPages;out.textContent=f.name+': '+fmt(f.size)+', '+n+' page'+(n===1?'':'s')+'.';try{pdf.destroy();}catch(e){}
  }catch(e){
   var m=String(e&&e.name||'')==='PasswordException'||/password/i.test(String(e&&e.message||''));
   out.textContent=f.name+': '+fmt(f.size)+'. '+(m?'This PDF is password protected. Remove the password first.':'The page count could not be read. The file may be damaged.');
  }
 });
}
function init(){initTips();initRead();}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init);else init();
})();
