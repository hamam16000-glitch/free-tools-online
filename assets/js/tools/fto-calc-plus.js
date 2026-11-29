(function(){
'use strict';
var page=(location.pathname.split('/').pop()||'').replace('.html','');
function $(id){return document.getElementById(id);}
function esc(s){return String(s).replace(/[&<>"]/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c];});}
function mk(html){var d=document.createElement('section');d.className='fto-plus';d.innerHTML=html;return d;}
function btn(label,fn){var b=document.createElement('button');b.type='button';b.textContent=label;b.addEventListener('click',fn);return b;}
function fire(el){['input','change'].forEach(function(t){el.dispatchEvent(new Event(t,{bubbles:true}));});}
function saver(ids,key,box,defaultOn,after){
 var lab=document.createElement('label');lab.innerHTML='<input type="checkbox" id="ftoSave"'+(defaultOn?' checked':'')+'> Save these details on this device';box.appendChild(lab);
 var cb=lab.querySelector('input');
 function save(){try{localStorage.setItem(key+'-pref',cb.checked?'1':'0');if(cb.checked){var o={};ids.forEach(function(i){o[i]=$(i).value;});localStorage.setItem(key,JSON.stringify(o));}else localStorage.removeItem(key);}catch(e){}}
 ids.forEach(function(i){$(i).addEventListener('input',save);$(i).addEventListener('change',save);});cb.addEventListener('change',save);
 try{var p=localStorage.getItem(key+'-pref');if(p==='1')cb.checked=true;if(p==='0')cb.checked=false;var s=localStorage.getItem(key);if(s&&cb.checked){var o=JSON.parse(s);ids.forEach(function(i){if(o[i]!=null&&!$(i).value)$(i).value=o[i];});if(after)after();}}catch(e){}
 var note=document.createElement('p');note.className='fto-note';note.textContent='Saved only in this browser. Untick the box to remove it.';box.appendChild(note);
}
/* ---------- Unit converter: more categories ---------- */
var UNITS={
 'Area':{base:'square metre',u:[['Square metre (m\u00B2)',1],['Square kilometre (km\u00B2)',1e6],['Hectare',1e4],['Square centimetre (cm\u00B2)',1e-4],['Square foot (ft\u00B2)',0.09290304],['Square inch (in\u00B2)',0.00064516],['Square yard (yd\u00B2)',0.83612736],['Acre',4046.8564224],['Square mile (mi\u00B2)',2589988.110336]]},
 'Volume':{base:'litre',u:[['Litre',1],['Millilitre',0.001],['Cubic metre (m\u00B3)',1000],['US gallon',3.785411784],['US quart',0.946352946],['US pint',0.473176473],['US cup',0.2365882365],['US fluid ounce',0.0295735295625],['US tablespoon',0.01478676478125],['US teaspoon',0.00492892159375]]},
 'Speed':{base:'metre per second',u:[['Metre per second (m/s)',1],['Kilometre per hour (km/h)',1/3.6],['Mile per hour (mph)',0.44704],['Knot',1852/3600],['Foot per second (ft/s)',0.3048]]},
 'Time':{base:'second',u:[['Second',1],['Minute',60],['Hour',3600],['Day',86400],['Week',604800],['Year (365 days)',31536000]]},
 'Data size':{base:'byte',u:[['Byte',1],['Kilobyte (KB, 1000 bytes)',1e3],['Megabyte (MB)',1e6],['Gigabyte (GB)',1e9],['Terabyte (TB)',1e12],['Kibibyte (KiB, 1024 bytes)',1024],['Mebibyte (MiB)',1048576],['Gibibyte (GiB)',1073741824]]}
};
function fmtNum(x){if(!isFinite(x))return '-';if(x===0)return '0';var a=Math.abs(x);if(a>=1e12||a<1e-6)return x.toExponential(6);return Number(x.toPrecision(10)).toLocaleString('en-US',{maximumFractionDigits:10});}
function initUnits(){
 var host=document.querySelector('.tool-box');if(!host)return;
 var wrap=mk('<h2>More converters</h2><label>Category <select id="ftoCat"></select></label><label>Value <input type="text" inputmode="decimal" id="ftoVal" value="1"></label><label>From <select id="ftoFrom"></select></label><label>To <select id="ftoTo"></select></label><div id="ftoUBtns"></div><p id="ftoRes" aria-live="polite" style="font-size:18px!important;font-weight:600"></p><h3>All units</h3><div id="ftoAll"></div><p class="fto-note">Factors are exact or standard values. US customary volumes are used. A year here is 365 days. Decimal units (KB = 1000 bytes) and binary units (KiB = 1024 bytes) are listed separately.</p>');
 host.insertAdjacentElement('afterend',wrap);
 var cat=$('ftoCat');Object.keys(UNITS).forEach(function(k){var o=document.createElement('option');o.textContent=k;cat.appendChild(o);});
 function fillUnits(){var u=UNITS[cat.value].u;[$('ftoFrom'),$('ftoTo')].forEach(function(s,si){s.innerHTML='';u.forEach(function(x,i){var o=document.createElement('option');o.value=i;o.textContent=x[0];s.appendChild(o);});s.value=si?Math.min(1,u.length-1):0;});calc();}
 function calc(){
  var raw=$('ftoVal').value.trim().replace(/,/g,''),v=Number(raw),u=UNITS[cat.value].u,res=$('ftoRes');
  if(raw===''||!isFinite(v)){res.innerHTML='<span class="fto-over">Enter a number.</span>';$('ftoAll').innerHTML='';return;}
  var f=u[+$('ftoFrom').value],t=u[+$('ftoTo').value],base=v*f[1];
  res.textContent=fmtNum(v)+' '+f[0].replace(/ \(.*/,'').toLowerCase()+' = '+fmtNum(base/t[1])+' '+t[0].replace(/ \(.*/,'').toLowerCase();
  $('ftoAll').innerHTML='<table class="fto-kw">'+u.map(function(x){return '<tr><td>'+esc(x[0])+'</td><td style="text-align:right">'+esc(fmtNum(base/x[1]))+'</td></tr>';}).join('')+'</table>';
 }
 cat.addEventListener('change',fillUnits);['ftoVal','ftoFrom','ftoTo'].forEach(function(i){$(i).addEventListener('input',calc);$(i).addEventListener('change',calc);});
 $('ftoUBtns').appendChild(btn('Swap units',function(){var a=$('ftoFrom').value;$('ftoFrom').value=$('ftoTo').value;$('ftoTo').value=a;calc();}));
 fillUnits();
}
/* ---------- Age: more facts ---------- */
function initAge(){
 var d=$('birthDay'),m=$('birthMonth'),y=$('birthYear'),res=$('result');if(!d||!m||!y||!res)return;
 var wrap=mk('<h2>More facts</h2><div id="ftoAB"></div><div id="ftoAOut" aria-live="polite"></div><h3>Age on another date</h3><label>Date <input type="text" id="ftoOn" placeholder="YYYY-MM-DD" maxlength="10"></label><div id="ftoAB2"></div><div id="ftoAOut2" aria-live="polite"></div>');
 res.insertAdjacentElement('afterend',wrap);
 function birth(){var D=+d.value,M=+m.value,Y=+y.value;if(!D||!M||!Y)return null;var dt=new Date(Date.UTC(Y,M-1,D));if(dt.getUTCDate()!==D)return null;return {D:D,M:M,Y:Y,t:dt};}
 function utc(dt){return Date.UTC(dt.getFullYear(),dt.getMonth(),dt.getDate());}
 function fmt(n){return n.toLocaleString('en-US');}
 var DAYS=['Sunday','Monday','Tuesday','Wednesday','Thursday','Friday','Saturday'],MON=['January','February','March','April','May','June','July','August','September','October','November','December'];
 function years(b,on){var yrs=on.getUTCFullYear()-b.Y;var bd=b.M===2&&b.D===29&&!((on.getUTCFullYear()%4===0&&on.getUTCFullYear()%100!==0)||on.getUTCFullYear()%400===0)?28:b.D;if(on.getUTCMonth()+1<b.M||(on.getUTCMonth()+1===b.M&&on.getUTCDate()<bd))yrs--;return yrs;}
 wrap.querySelector('#ftoAB').appendChild(btn('Show more facts',function(){
  var b=birth(),o=$('ftoAOut');if(!b){o.innerHTML='<p class="fto-over">Select a complete, valid birth date first.</p>';return;}
  var now=new Date(),today=new Date(Date.UTC(now.getFullYear(),now.getMonth(),now.getDate()));
  if(b.t>today){o.innerHTML='<p class="fto-over">The birth date is in the future.</p>';return;}
  var days=Math.round((today-b.t)/86400000),yrs=years(b,today);
  var ny=today.getUTCFullYear(),leap=function(Y){return (Y%4===0&&Y%100!==0)||Y%400===0;};
  function bdayIn(Y){var D=(b.M===2&&b.D===29&&!leap(Y))?28:b.D;return new Date(Date.UTC(Y,b.M-1,D));}
  var nb=bdayIn(ny);if(nb<=today&&!(nb.getTime()===today.getTime()))nb=bdayIn(ny+1);
  var left=Math.round((nb-today)/86400000);
  o.innerHTML='<div class="fto-stat-grid"><div class="fto-stat"><b>'+fmt(days)+'</b><span>Days lived</span></div><div class="fto-stat"><b>'+fmt(Math.floor(days/7))+'</b><span>Full weeks</span></div><div class="fto-stat"><b>'+DAYS[b.t.getUTCDay()]+'</b><span>Day you were born</span></div><div class="fto-stat"><b>'+(left===0?'Today!':fmt(left)+' days')+'</b><span>Until next birthday ('+MON[nb.getUTCMonth()]+' '+nb.getUTCDate()+', turning '+(nb.getUTCFullYear()-b.Y)+')</span></div></div><p class="fto-note">Based on your device\u2019s date. Days are counted between calendar dates.</p>';
 }));
 wrap.querySelector('#ftoAB2').appendChild(btn('Calculate age on that date',function(){
  var b=birth(),o=$('ftoAOut2'),v=$('ftoOn').value.trim(),mm=/^(\d{4})-(\d{2})-(\d{2})$/.exec(v);
  if(!b){o.innerHTML='<p class="fto-over">Select a complete, valid birth date first.</p>';return;}
  if(!mm){o.innerHTML='<p class="fto-over">Type the date as YYYY-MM-DD, for example 2030-06-15.</p>';return;}
  var on=new Date(Date.UTC(+mm[1],+mm[2]-1,+mm[3]));if(on.getUTCDate()!==+mm[3]||on.getUTCMonth()!==+mm[2]-1){o.innerHTML='<p class="fto-over">That is not a real date.</p>';return;}
  if(on<b.t){o.innerHTML='<p class="fto-over">That date is before the birth date.</p>';return;}
  o.innerHTML='<p>On '+esc(v)+' the age is <b>'+years(b,on)+' completed years</b> ('+fmt(Math.round((on-b.t)/86400000))+' days after birth).</p>';
 }));
}
/* ---------- QR: contrast check ---------- */
function initQR(){
 var c1=$('qrColor'),c2=$('bgColor');if(!c1||!c2)return;
 var wrap=mk('<h2>Scan check</h2><p id="ftoQC" aria-live="polite"></p><ul style="padding-left:18px;margin:6px 0"><li>Dark code on a light background scans best.</li><li>Keep a blank margin around the code when you print it.</li><li>Print at least 2 cm (about 0.8 in) wide, larger for a long link.</li><li>Test with two different phones before printing many copies.</li></ul>');
 var anchor=c2.nextElementSibling;c2.insertAdjacentElement('afterend',wrap);
 function lum(h){var r=parseInt(h.slice(1,3),16)/255,g=parseInt(h.slice(3,5),16)/255,b=parseInt(h.slice(5,7),16)/255;function f(c){return c<=0.03928?c/12.92:Math.pow((c+0.055)/1.055,2.4);}return 0.2126*f(r)+0.7152*f(g)+0.0722*f(b);}
 function upd(){var a=lum(c1.value),b=lum(c2.value),hi=Math.max(a,b),lo=Math.min(a,b),r=(hi+0.05)/(lo+0.05),e=$('ftoQC');
  var msg='Colour contrast is '+r.toFixed(1)+' to 1. ';
  if(a>b)e.innerHTML='<span class="fto-over">'+msg+'The code is lighter than its background. Many scanners cannot read inverted codes. Use a dark code on a light background.</span>';
  else if(r<4)e.innerHTML='<span class="fto-over">'+msg+'Too low. Make the code darker or the background lighter.</span>';
  else e.textContent=msg+'Good for scanning.';}
 [c1,c2].forEach(function(c){c.addEventListener('input',upd);c.addEventListener('change',upd);});upd();
}
/* ---------- Invoice ---------- */
function initInvoice(){
 var bn=$('businessName');if(!bn||!$('dueDate'))return;
 var wrap=mk('<h2>Shortcuts</h2><div id="ftoIB"></div><p class="fto-note" id="ftoIMsg" aria-live="polite"></p>');
 var anchor=$('invoiceNumber').closest('.section')||$('invoiceNumber').parentNode;anchor.insertAdjacentElement('afterend',wrap);
 var row=wrap.querySelector('#ftoIB');
 function iso(d){return d.getFullYear()+'-'+('0'+(d.getMonth()+1)).slice(-2)+'-'+('0'+d.getDate()).slice(-2);}
 function setDate(el,d){el.value=iso(d);fire(el);}
 row.appendChild(btn('Invoice date: today',function(){setDate($('invoiceDate'),new Date());$('ftoIMsg').textContent='Invoice date set to today.';}));
 [7,14,30].forEach(function(n){row.appendChild(btn('Due in '+n+' days',function(){var base=/^\d{4}-\d{2}-\d{2}$/.test($('invoiceDate').value)?new Date($('invoiceDate').value+'T00:00:00'):new Date();if(!$('invoiceDate').value)setDate($('invoiceDate'),base);var d=new Date(base);d.setDate(d.getDate()+n);setDate($('dueDate'),d);$('ftoIMsg').textContent='Due date set to '+$('dueDate').value+'.';}));});
 row.appendChild(btn('Next invoice number',function(){var v=$('invoiceNumber').value,m=/^(.*?)(\d+)(\D*)$/.exec(v);if(!m){$('ftoIMsg').textContent='No number found to increase.';return;}var n=String(+m[2]+1);while(n.length<m[2].length)n='0'+n;$('invoiceNumber').value=m[1]+n+m[3];fire($('invoiceNumber'));$('ftoIMsg').textContent='Invoice number is now '+$('invoiceNumber').value+'.';}));
 saver(['businessName','businessDetails','currency','tax'],'fto-draft-invoice',wrap,true,function(){fire($('businessName'));});
}
/* ---------- Resume ---------- */
function initResume(){
 var s=$('summary');if(!s||!$('fullName'))return;
 var wrap=mk('<h2>Writing help</h2><div id="ftoRB"></div><p class="fto-note" id="ftoSum" aria-live="polite"></p><p class="fto-note">A short summary of two to four sentences is usually enough. Use numbers where you can (for example, "managed a team of 6").</p>');
 s.insertAdjacentElement('afterend',wrap);
 var ex={fullName:'Sam Taylor',jobTitle:'Customer Support Lead',email:'sam@example.com',phone:'+1 555 010 2030',location:'Austin, USA',website:'linkedin.com/in/samtaylor',summary:'Support lead with 6 years of experience running a team of 8. Cut average reply time by 35% and trained 20 new agents.',skills:'Customer service, Team leadership, Zendesk, Reporting'};
 var ids=['template','fullName','jobTitle','email','phone','location','website','summary','skills'];
 function upd(){var t=s.value.trim(),w=t?t.split(/\s+/).length:0;$('ftoSum').textContent=w+' words in your summary. '+(w===0?'':w<25?'Add a little more detail.':w>90?'Consider shortening it.':'Good length.');}
 s.addEventListener('input',upd);upd();
 var row=wrap.querySelector('#ftoRB');
 row.appendChild(btn('Load example',function(){Object.keys(ex).forEach(function(k){if($(k)){$(k).value=ex[k];fire($(k));}});upd();}));
 saver(ids,'fto-draft-resume',wrap,false,function(){fire(s);fire($('fullName'));});
}
function boot(){try{
 if(page==='unit-converter')initUnits();else if(page==='age-calculator')initAge();else if(page==='qr-generator')initQR();else if(page==='invoice-generator')initInvoice();else if(page==='resume-builder')initResume();
}catch(e){if(window.console)console.error('Calculator extras failed',e);}}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',boot);else boot();
})();
