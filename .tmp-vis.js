const puppeteer=require('puppeteer-core');
const CHROME='/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const OUT='/private/tmp/claude-501/-Users-devasyesachdeva12-Downloads-vale-and-mercer-source/68cd2e19-21f6-445d-b253-7bc6e98732a6/scratchpad/shots';
(async()=>{
  const b=await puppeteer.launch({executablePath:CHROME,headless:'new',args:['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--ignore-gpu-blocklist']});
  const p=await b.newPage(); const errs=[]; p.on('pageerror',e=>errs.push(e.message));
  // skip intro: set sessionStorage before load via a prior visit
  await p.goto('http://localhost:3000/graph',{waitUntil:'domcontentloaded'}); await p.evaluate(()=>sessionStorage.setItem('vm-graph-intro','1'));
  await p.goto('http://localhost:3000/graph',{waitUntil:'networkidle0',timeout:90000});
  await new Promise(r=>setTimeout(r,5000));
  await p.screenshot({path:`${OUT}/vis-fixed.png`});
  console.log('errors:',errs.length?errs.slice(0,4):'none');
  await b.close();
})();
