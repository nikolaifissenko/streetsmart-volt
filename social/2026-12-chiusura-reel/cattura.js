// Riprende il navigatore vero (?navsim=1) a rallentatore. Uso, server locale 8123 nella root del repo: node cattura.js <cartella>
const {chromium}=require('playwright'),fs=require('fs');(async()=>{
const out=process.argv[2];fs.mkdirSync(out,{recursive:true});
const b=await chromium.launch();
const c=await b.newContext({viewport:{width:390,height:664},deviceScaleFactor:2,isMobile:true,hasTouch:true,locale:'it-IT',timezoneId:'Europe/Rome',geolocation:{latitude:41.8893,longitude:12.4735},permissions:['geolocation'],ignoreHTTPSErrors:true,serviceWorkers:'block'});
await c.route(/workers\.dev|cloudflareinsights|formspree/,r=>r.abort()); // non sporca le statistiche
await c.addInitScript(()=>{localStorage.ssWelcome='1';localStorage.ssNavSafety='1';localStorage.ssProfileNo='1';localStorage.ssRouteMode2='safe'});
const p=await c.newPage();
await p.goto('http://localhost:8123/?navsim=1&navspeed=5');await p.waitForTimeout(7000);
await p.evaluate(()=>toggleRouteMode(true));await p.waitForTimeout(3500);
await p.evaluate(()=>routeToFeature({properties:{nome:'Colosseo'},geometry:{type:'Point',coordinates:[12.4924,41.8902]}},[41.8902,12.4924]));
await p.waitForTimeout(5000);await p.evaluate(()=>navStart());await p.waitForTimeout(7000);
const t0=Date.now(),log=[];
for(let i=0;Date.now()-t0<27000;i++){const f=String(i).padStart(3,'0')+'.jpg',t=Date.now()-t0;await p.screenshot({path:out+'/'+f,type:'jpeg',quality:92});log.push([f,t]);}
fs.writeFileSync(out+'/log.json',JSON.stringify(log));console.log(log.length,'shot');await b.close()})()
