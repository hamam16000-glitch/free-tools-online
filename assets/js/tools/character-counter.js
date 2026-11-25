function countSentences(text){
const starters = "The|Then|He|She|It|We|They|I|A|An|In|On|At|This|That|These|Those|But|And|So|However|There|You|My|His|Her|Our|Their|Now|After|Before|When|If|What|Who|How|Why|Where|As|Also|Please|Thanks|Thank|Yes|No|Not|Do|Does|Did|Is|Are|Was|Were|Let|Just|Still|Meanwhile|Today|Tomorrow|Yesterday|Next|Later|Once|Since|While|Because|Maybe|Perhaps|Finally|Overall|For|To|Of|By|With|From|Some|Many|Most|All|One|Two|Each|Every".split("|");
const masked = text
.replace(/(?<![\p{L}\p{N}])((?:\p{L}\.){2,})(?=(?:\s+([\p{L}\p{N}]+))?)/gu, (m, abbr, next) => {
const inner = abbr.slice(0, -1).replace(/\./g, "\u0000");
const neverEnd = /^(?:e\.g\.|i\.e\.|a\.k\.a\.|c\.f\.|v\.s\.)$/i.test(abbr);
const time = /^[ap]\.m\.$/i.test(abbr);
const endsHere = !neverEnd && next && (starters.includes(next) || (time && /^\p{Lu}/u.test(next)));
return endsHere ? inner + "." : inner + "\u0000";
})
.replace(/\b(?:Mr|Mrs|Ms|Dr|Prof|Sr|Jr|St|vs)\./gu, m => m.slice(0, -1) + "\u0000")
.replace(/\b(?:Fig|Eq|Vol|No)\.(?=\s*\d)/gu, m => m.slice(0, -1) + "\u0000");
return masked.split(/[.!?\u061f\u2026]+(?=\s|$|["'\u201d\u2019)\]]+(?:\s|$))/u)
.filter(s => /[\p{L}\p{N}]/u.test(s)).length;
}



function countText(){


let text = document.getElementById("text").value;


let characters = Array.from(text).length;


let charactersNoSpaces = Array.from(text.replace(/\s/g,"")).length;


let words = text.trim() === "" ? 0 : text.trim().split(/\s+/).length;


let sentences = countSentences(text);


let paragraphs = text.trim() === "" ? 0 : text.split(/\n+/).filter(p=>p.trim()).length;


let readingTime = Math.ceil(words / 200);



document.getElementById("result").innerHTML =

"Characters: " + characters +
"<br>Characters without spaces: " + charactersNoSpaces +
"<br>Words: " + words +
"<br>Sentences: " + sentences +
"<br>Paragraphs: " + paragraphs +
"<br>Reading Time: " + readingTime + " min";


}



function clearText(){

document.getElementById("text").value="";

countText();

}



async function copyResult(){

    const result = document.getElementById("result").innerText;

    try{
        if(navigator.clipboard && window.isSecureContext){
            await navigator.clipboard.writeText(result);
        }else{
            const temp = document.createElement("textarea");
            temp.value = result;
            temp.style.position = "fixed";
            temp.style.opacity = "0";
            document.body.appendChild(temp);
            temp.select();

            if(!document.execCommand("copy")){
                throw new Error("Copy failed");
            }

            temp.remove();
        }

        const box = document.getElementById("copySuccess");

        if(box){
            box.style.display = "block";

            clearTimeout(window.characterCopyTimer);

            window.characterCopyTimer = setTimeout(() => {
                box.style.display = "none";
            }, 3000);
        }

    }catch(error){
        console.error("Copy error:", error);
    }
}



