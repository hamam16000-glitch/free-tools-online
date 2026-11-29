(function(){
'use strict';
var page=(location.pathname.split('/').pop()||'').replace('.html','');
function $(id){return document.getElementById(id);}
function mk(html){var d=document.createElement('section');d.className='fto-plus';d.innerHTML=html;return d;}
function btn(label,fn){var b=document.createElement('button');b.type='button';b.textContent=label;b.addEventListener('click',fn);return b;}
function after(ref,node){ref.parentNode.insertBefore(node,ref.nextSibling);}
var HINT={
 jpg:'JPG: best for photos. Small files. No transparency, so transparent areas get the background colour you pick.',
 png:'PNG: best for logos, screenshots and sharp text. Keeps transparency. Files are larger.',
 webp:'WebP: small files with good quality and transparency. Most current browsers and apps open it, but some older programs do not.'};
function initConverter(){
 var a=$('planBox');if(!a)return;
 var w=mk('<h2>Which format should I pick?</h2><p id="ftoHint" aria-live="polite"></p><ul><li>Photo for email or a website: JPG or WebP.</li><li>Logo, icon or screenshot: PNG.</li><li>Need it smaller: WebP, then lower the quality a little.</li><li>Converting to JPG and the picture had transparent parts: pick a background colour first.</li></ul>');
 after(a,w);var h=w.querySelector('#ftoHint');
 function upd(){var v=(document.querySelector('input[name="outputFormat"]:checked')||{}).value;h.textContent=HINT[v]||'';}
 document.querySelectorAll('input[name="outputFormat"]').forEach(function(r){r.addEventListener('change',upd);});upd();
}
function initCropper(){
 var a=$('planBox');if(!a)return;
 after(a,mk('<h2>Which ratio for which use?</h2><ul><li>1:1 square: profile photos, Instagram posts, app icons.</li><li>4:3: standard photos, slides.</li><li>3:2: camera photos, prints.</li><li>16:9: YouTube thumbnails, video covers, wide banners.</li><li>9:16: Stories, Reels, TikTok, phone wallpapers.</li></ul><p class="fto-note">Crop first, then use the Image Resizer if a site asks for exact pixel sizes.</p>'));
}
function initRotate(){
 var n=$('angleNumber');if(!n)return;
 var w=mk('<h2>Fine tune the angle</h2><div id="ftoBtns"></div><p class="fto-note">Use the small steps to straighten a tilted photo. The angle goes from -180 to 180 degrees.</p>');
 var host=$('info');after(host,w);var row=w.querySelector('#ftoBtns');
 function set(v){v=Math.max(-180,Math.min(180,v));n.value=v;n.dispatchEvent(new Event('input',{bubbles:true}));}
 [['-5 deg',-5],['-1 deg',-1],['+1 deg',1],['+5 deg',5]].forEach(function(x){row.appendChild(btn(x[0],function(){set((Number(n.value)||0)+x[1]);}));});
 row.appendChild(btn('Angle to 0',function(){set(0);}));
}
function initFavicon(){
 var a=$('faviconStatus');if(!a)return;
 after(a,mk('<h2>After you download</h2><ol><li>Upload the favicon files to the root folder of your site, next to your home page.</li><li>Paste the code from the box above into the head part of every page.</li><li>Open your site in a new tab and look at the tab icon. Browsers keep old icons for a while, so a hard refresh may be needed.</li><li>Use a simple, bold picture. Small details disappear at 16 by 16 pixels.</li></ol>'));
}
function init(){if(page==='image-converter')initConverter();else if(page==='image-cropper')initCropper();else if(page==='image-rotate-flip')initRotate();else if(page==='favicon-generator')initFavicon();}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init);else init();
})();
