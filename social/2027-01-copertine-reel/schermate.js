// Schermate vere del navigatore nella via della foto. Server locale 8123 nella root: node schermate.js <luogo> <cartella>
const {chromium}=require('playwright'),fs=require('fs');
const L={ // partenza, arrivo [lat,lon], ora sul telefono
 venezia:[[41.8966,12.4846],[41.8957,12.4768],'15:05','Largo Argentina','fast'],
 lungotevere:[[41.8893,12.4735],[41.8902,12.4924],'16:10','Colosseo','safe'],
 labicana:[[41.8897,12.4995],[41.8906,12.4938],'08:20','Colosseo','fast'],
 merulana:[[41.8882,12.5046],[41.8968,12.4990],'08:20','Santa Maria Maggiore','fast']};
(async()=>{const [,,k,out]=process.argv,[a,z,ora,nome,modo]=L[k];fs.mkdirSync(out,{recursive:true});
const b=await chromium.launch();
const c=await b.newContext({viewport:{width:390,height:844},deviceScaleFactor:3,isMobile:true,hasTouch:true,locale:'it-IT',timezoneId:'Europe/Rome',geolocation:{latitude:a[0],longitude:a[1]},permissions:['geolocation'],ignoreHTTPSErrors:true,serviceWorkers:'block'});
await c.route(/workers\.dev|cloudflareinsights|formspree/,r=>r.abort());
await c.addInitScript(([o,modo])=>{localStorage.ssWelcome='1';localStorage.ssNavSafety='1';localStorage.ssProfileNo='1';localStorage.ssRouteMode2=modo;
 const R=Date,[h,m]=o.split(':'),t=new R();t.setHours(h,m,0,0);const d=t-R.now();
 window.Date=class extends R{constructor(...x){x.length?super(...x):super(R.now()+d)}static now(){return R.now()+d}}},[ora,modo]);
const p=await c.newPage();p.on('pageerror',e=>console.log('ERR',e.message));
await p.goto('http://localhost:8123/?navsim=1&navspeed=9');await p.waitForTimeout(6000);
await p.evaluate(()=>toggleRouteMode(true));await p.waitForTimeout(3500);
await p.evaluate(([z,n])=>routeToFeature({properties:{nome:n},geometry:{type:'Point',coordinates:[z[1],z[0]]}},z),[z,nome]);
await p.waitForTimeout(4500);await p.evaluate(()=>navStart());
for(let i=0;i<9;i++){await p.waitForTimeout(k==='lungotevere'&&!i?14000:2300);const f=k+'-'+String(i).padStart(2,'0');await p.screenshot({path:`${out}/${f}.png`});
console.log(f,await p.evaluate(()=>[NAV.on,NAV.nm&&NAV.nm[NAV.idx],NAV.pos&&NAV.pos.map(x=>+x.toFixed(4))].join(' | ')));}
await b.close()})()
