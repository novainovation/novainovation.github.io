import { launchBrowser, ready, measure } from './browser-utils.mjs';
import { mkdir, writeFile } from 'node:fs/promises';
const browser=await launchBrowser();
try {
  const page=await browser.newPage({viewport:{width:1440,height:900}});
  page.on('pageerror',e=>console.error('PAGE ERROR:',e.message));
  page.on('console',m=>{if(m.type()==='error') console.error('CONSOLE:',m.text());});
  await ready(page,'http://localhost:5173/');
  await mkdir('evidence/screenshots',{recursive:true});
  await page.screenshot({path:'evidence/screenshots/local-smoke.png'});
  const measurement=await measure(page);
  await writeFile('evidence/local-smoke.json',JSON.stringify(measurement,null,2));
  console.log(JSON.stringify(measurement,null,2));
} finally {await browser.close();}
