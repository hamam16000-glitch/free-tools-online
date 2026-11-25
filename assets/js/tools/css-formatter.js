


function markCSSComments(s){
var out='',i=0,q='',depth=0;
while(i<s.length){var c=s[i];
if(q){out+=c;if(c==='\\'){out+=s[i+1]||'';i+=2;continue;}if(c===q)q='';i++;continue;}
if(c==='"'||c==="'"){q=c;out+=c;i++;continue;}
if(c==='(')depth++;else if(c===')')depth=Math.max(0,depth-1);
if(c==='/'&&s[i+1]==='*'&&depth===0){var end=s.indexOf('*/',i+2);end=end<0?s.length:end+2;out+='\u0002'+s.slice(i,end)+'\u0002';i=end;continue;}
out+=c;i++;}
return out;}

function formatCSSBlocks(text){
var out='',depth=0,line='',inC=false,inline=false,pad=function(n){return '    '.repeat(n);};
function flush(){var s=line.trim();if(s){out+=pad(depth)+s+'\n';}line='';}
text=text.replace(/\s+/g,' ').trim();
for(var i=0;i<text.length;i++){var ch=text[i];
if(ch==='{'){line=line.trim()+' {';flush();depth++;}
else if(ch==='}'){flush();depth=Math.max(0,depth-1);out+=pad(depth)+'}\n';}
else if(ch===';'){line+=';';flush();}
else if(ch==='\u0002'){if(!inC){inC=true;inline=line.trim()!=='';if(!inline)flush();else if(!/\s$/.test(line))line+=' ';}else{inC=false;if(!inline)flush();inline=false;}}
else{line+=ch;}}
flush();return out;}

function formatCSS(){
const input=document.getElementById('cssInput').value;document.getElementById('cssInput').value=window.FTOSafety.protectedCSS(markCSSComments(input),formatCSSBlocks);document.getElementById('status').textContent='CSS formatted; quoted strings and URLs are preserved.';
}



function minifyCSS(){
const input=document.getElementById('cssInput').value;document.getElementById('cssInput').value=window.FTOSafety.protectedCSS(input,text=>text.replace(/\/\*[\s\S]*?\*\//g,'').replace(/\s+/g,' ').replace(/\s*([{};,])\s*/g,'$1').trim());document.getElementById('status').textContent='CSS minified; quoted strings and URLs are preserved.';
}

async function copyCSS() {
    const input = document.getElementById('cssInput');
    const status = document.getElementById('status');
    const text = input.value;

    if (!text.trim()) {
        status.textContent = 'Enter CSS before copying.';
        return;
    }

    try {
        const safety = window.FTOSafety;

        if (!safety ||
            typeof safety.copyText !== 'function') {
            throw new Error(
                'Clipboard service unavailable.'
            );
        }

        await safety.copyText(text);

        status.textContent = 'CSS copied successfully.';

    } catch (error) {
        status.textContent =
            'Copy failed: ' +
            (error.message || 'Clipboard unavailable.');
    }
}

function clearCSS(){

document.getElementById("cssInput").value="";

document.getElementById("status").innerHTML="";

}


