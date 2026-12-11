import {mkdir,writeFile} from 'node:fs/promises';
import {launchBrowser,ready,scrollToScene,settleCamera} from './nova-browser-utils.mjs';

const output=process.env.ROUTE_REVIEW_DIR||'evidence/garage-collection/routes-first-pass';
await mkdir(output,{recursive:true});
const browser=await launchBrowser(),errors=[],records=[];let complete=false;
try{
  const context=await browser.newContext({viewport:{width:1366,height:768},hasTouch:false,deviceScaleFactor:1});
  await context.addInitScript(()=>{Object.defineProperty(navigator,'maxTouchPoints',{get:()=>0});Object.defineProperty(navigator,'hardwareConcurrency',{get:()=>8});});
  const page=await context.newPage();page.setDefaultTimeout(180000);
  page.on('pageerror',e=>{errors.push(e.stack);console.error(e.stack);});page.on('console',m=>{if(m.type()==='error'){errors.push(m.text());console.error(m.text());}});
  const capture=async name=>{await page.screenshot({path:`${output}/${name}.png`});records.push({name,perf:await page.evaluate(()=>window.__novaPerf())});console.log(`Captured ${name}`);};
  await ready(page,'http://127.0.0.1:5192/');console.log('Entered / preparing fleet');
  await page.waitForFunction(()=>window.__novaGarage().preload.complete);console.log(JSON.stringify(await page.evaluate(()=>window.__novaGarage().preload)));
  await scrollToScene(page,.26);await page.locator('#garage-model').click();await capture('picker');await page.keyboard.press('Escape');
  for(const id of ['ferrari-laferrari','lamborghini-aventador','apollo-project-evo','bmw-m4-widebody']){
    await page.locator('#garage-model').click();await page.locator(`[data-vehicle-option="${id}"]`).click();
    await page.waitForFunction(id=>window.__novaGarage().selected===id&&!window.__novaGarage().transitioning,id);await settleCamera(page);await capture(`${id}-outside`);
    await scrollToScene(page,0);await page.keyboard.press('h');await settleCamera(page);await capture(`${id}-driver`);await page.keyboard.press('Escape');
    for(const view of ['passenger','seats']){await page.locator(`[data-cabin-view="${view}"]`).click();await settleCamera(page);await page.keyboard.press('h');await settleCamera(page);await capture(`${id}-${view}`);await page.keyboard.press('Escape');}
    await page.locator('[data-cabin-view="driver"]').click();await scrollToScene(page,.26);
  }
  complete=true;
}catch(error){errors.push(error.stack);console.error(error.stack);process.exitCode=1;}
finally{await browser.close();await writeFile(`${output}/review.json`,JSON.stringify({complete,errors,records},null,2));}
