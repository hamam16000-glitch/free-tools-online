(function(){
'use strict';
var page=(location.pathname.split('/').pop()||'').replace('.html','');
function $(id){return document.getElementById(id);}
function esc(s){return String(s).replace(/[&<>"]/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c];});}
function mk(html){var d=document.createElement('section');d.className='fto-plus';d.innerHTML=html;return d;}
function btn(label,fn){var b=document.createElement('button');b.type='button';b.textContent=label;b.addEventListener('click',fn);return b;}
function fmt(n){return window.FTOSafety&&FTOSafety.formatSize?FTOSafety.formatSize(n):n+' B';}
function say(el,t,bad){el.innerHTML=bad?'<span class="fto-over">'+esc(t)+'</span>':esc(t);}
function after(ref,node){ref.parentNode.insertBefore(node,ref.nextSibling);}

function initCompressor(){
 var up=$('upload');if(!up||!$('info'))return;
 var w=mk('<h2>Aim for a file size</h2><p>Enter the largest size you can accept. The tool tries different quality levels and keeps the best one that fits.</p><label>Target size in KB <input type="number" id="ftoKB" min="5" max="20000" value="200" style="max-width:100%"></label> <span id="ftoBtns"></span><p class="fto-note" id="ftoMsg" aria-live="polite"></p><p class="fto-note">PNG has no quality setting, so this works for JPEG and WebP. Pick one of those formats above first. If the image is still too big at the lowest quality, shrink its size with the Image Resizer.</p>');
 after($('info'),w);
 var msg=w.querySelector('#ftoMsg'),busy=false,url=null;
 w.querySelector('#ftoBtns').appendChild(btn('Compress to target',async function(){
  if(busy)return;var f=up.files&&up.files[0];if(!f){say(msg,'Choose an image first.',1);return;}
  var type=$('format').value;if(type!=='image/jpeg'&&type!=='image/webp'){say(msg,'Choose JPEG or WebP above. PNG cannot be tuned by quality.',1);return;}
  var kb=Number($('ftoKB').value);if(!(kb>=5)){say(msg,'Enter a target of at least 5 KB.',1);return;}
  busy=true;say(msg,'Working...');
  try{
   var img=await FTOSafety.loadImage(f);FTOSafety.checkImage(img.width,img.height);
   var c=document.createElement('canvas');c.width=img.width;c.height=img.height;var x=c.getContext('2d');if(type==='image/jpeg'){x.fillStyle='#fff';x.fillRect(0,0,c.width,c.height);}x.drawImage(img,0,0);
   var lo=0.05,hi=0.95,best=null,limit=kb*1024;
   var low=await FTOSafety.imageBlob(c,type,lo);
   if(low.size>limit){say(msg,'Even at the lowest quality the file is '+fmt(low.size)+'. Make the image smaller first.',1);busy=false;return;}
   best=low;
   for(var i=0;i<7;i++){var mid=(lo+hi)/2,b=await FTOSafety.imageBlob(c,type,mid);if(b.size<=limit){best=b;lo=mid;}else hi=mid;}
   var ext=type==='image/jpeg'?'jpg':'webp';
   say(msg,'Done: '+fmt(best.size)+' (original '+fmt(f.size)+'). Quality about '+Math.round(lo*100)+'%.');
   var a=w.querySelector('#ftoDl');if(a)a.remove();var d=btn('Download this version',function(){FTOSafety.downloadBlob(best,'compressed-'+kb+'kb.'+ext);});d.id='ftoDl';w.appendChild(d);
  }catch(e){say(msg,e.message||'Could not compress this image.',1);}
  busy=false;}));
}

function initResizer(){
 var up=$('upload'),W=$('width'),H=$('height');if(!up||!W||!H)return;
 var w=mk('<h2>Scale by percent</h2><div id="ftoBtns"></div><p class="fto-note" id="ftoMsg" aria-live="polite">Choose an image, then pick a percent of its original size.</p>');
 after($('info'),w);var row=w.querySelector('#ftoBtns'),msg=w.querySelector('#ftoMsg');
 [25,50,75,150,200].forEach(function(p){row.appendChild(btn(p+'%',function(){
  var img=typeof currentImage!=='undefined'?currentImage:null;if(!img){say(msg,'Choose an image first.',1);return;}
  var nw=Math.max(1,Math.round(img.width*p/100)),nh=Math.max(1,Math.round(img.height*p/100));
  W.value=nw;H.value=nh;W.dispatchEvent(new Event('input',{bubbles:true}));H.dispatchEvent(new Event('input',{bubbles:true}));
  W.value=nw;H.value=nh;
  say(msg,p+'% of the original: '+nw+' x '+nh+' pixels.'+(p>100?' Enlarging makes the image softer, it cannot add detail.':''));}));});
}

function initOcr(){
 var s=$('status');if(!s)return;
 after(s,mk('<h2>Tips for better results</h2><ul><li>Use a sharp, straight photo. Blurry or tilted text is read badly.</li><li>Good light and strong contrast between text and background help most.</li><li>Pick the language that matches the text before you start.</li><li>Always read the result. Handwriting and small fonts often need fixing by hand.</li></ul>'));
}
function init(){if(page==='image-compressor')initCompressor();else if(page==='image-resizer')initResizer();else if(page==='image-to-text')initOcr();}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init);else init();
})();
