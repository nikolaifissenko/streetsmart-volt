// Fotogrammi del video (30 fps, 3 s). Uso: node monta.js <cartella di cattura.js> <cartella fotogrammi> [navigatore | sito | navigatore-sito] (titolo senza Waze, finale col solo sito)
const {chromium}=require('playwright'),fs=require('fs');(async()=>{
const [,,src,out,v]=process.argv,N=90,A=7000,B=24300;fs.mkdirSync(out,{recursive:true});
const log=JSON.parse(fs.readFileSync(src+'/log.json')),b=await chromium.launch();
await Promise.all([0,1,2].map(async w=>{
const p=await b.newPage({viewport:{width:1080,height:1920},ignoreHTTPSErrors:true});
await p.route('**/ripresa/*',r=>r.fulfill({path:src+'/'+r.request().url().split('/').pop()}));
await p.goto('http://localhost:8123/social/2026-12-chiusura-reel/video.html'+(v?'?v='+v:''));await p.evaluate(()=>document.fonts.ready);
for(let i=w;i<N;i+=3){const q=A+(B-A)*i/(N-1),f=log.reduce((a,x)=>Math.abs(x[1]-q)<Math.abs(a[1]-q)?x:a)[0];
await p.evaluate(([t,s])=>scena(t,s),[i/30,'ripresa/'+f]);await p.screenshot({path:`${out}/${String(i).padStart(3,'0')}.png`});}}));
await b.close()})()
