const assert = require('node:assert/strict');
const { chromium } = require('playwright');
const { createServer } = require('node:http');
const { readFile } = require('node:fs/promises');
const { mkdir } = require('node:fs/promises');
const path = require('node:path');
const baseDir = path.resolve(__dirname, '../..');
const mime = { '.js':'application/javascript', '.css':'text/css', '.html':'text/html', '.svg':'image/svg+xml' };
const server = createServer(async (req,res) => {
 try { const url=new URL(req.url,'http://127.0.0.1'); const file=path.resolve(baseDir,'.'+decodeURIComponent(url.pathname)+(url.pathname.endsWith('/')?'index.html':'')); if(!file.startsWith(baseDir+path.sep)){res.writeHead(403).end();return;}const body=await readFile(file);res.writeHead(200,{'content-type':mime[path.extname(file)]||'application/octet-stream'}).end(body); } catch {res.writeHead(404).end();}
});
(async()=>{
 let browser;
 try {
  await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve)); const origin=`http://127.0.0.1:${server.address().port}`, base=origin+'/academy/';
  browser=await chromium.launch({headless:true,...(process.env.CHROMIUM_PATH?{executablePath:process.env.CHROMIUM_PATH,args:['--no-sandbox']}:{})});
  for(const viewport of [{width:390,height:844},{width:1440,height:1000}])for(const colorScheme of ['light','dark']){
   const context=await browser.newContext({viewport,colorScheme,serviceWorkers:'block'});const page=await context.newPage();const errors=[];page.on('pageerror',e=>errors.push(e.message));await page.route('**/*',r=>new URL(r.request().url()).origin===origin?r.continue():r.abort());
   const checkWidth=async()=>assert(await page.evaluate(()=>document.documentElement.scrollWidth<=document.documentElement.clientWidth+1),'horizontal overflow '+JSON.stringify(viewport));
   const screenshot=async name=>{if(process.env.ATLAS_SCREENSHOTS){await mkdir(process.env.ATLAS_SCREENSHOTS,{recursive:true});await page.screenshot({path:path.join(process.env.ATLAS_SCREENSHOTS,`${name}-${viewport.width}-${colorScheme}.png`),fullPage:true});}};
   await page.goto(base);await page.locator('.course-card').first().waitFor();assert.equal(await page.locator('.course-card').count(),11);assert.equal(await page.locator('.atlas-status-guided').count(),3);await checkWidth();await screenshot('home');
   const subjectNav=page.getByRole('navigation',{name:'Разделы атласа'});assert.equal(await subjectNav.getByRole('link').count(),11);await subjectNav.getByRole('link').first().click();await page.locator('.lesson-row').first().waitFor();assert.equal(await subjectNav.locator('[aria-current=page]').count(),1);await checkWidth();
   await page.goto(base+'#/course/linux/junior');await page.locator('.lesson-row').first().waitFor();const first=await page.locator('.lesson-row').first().getAttribute('href'),second=await page.locator('.lesson-row').nth(1).getAttribute('href');assert.equal(await page.locator('[data-route-resume]').getAttribute('href'),first);await checkWidth();await screenshot('course');
   await page.locator('[data-route-resume]').click();await page.locator('.reader h1').waitFor();await page.locator('[data-complete]').click();await page.goto(base+'#/course/linux/junior');await page.locator('[data-route-resume]').waitFor();assert.equal(await page.locator('[data-route-resume]').getAttribute('href'),second);assert.match(await page.locator('[data-route-resume]').innerText(),/Продолжить/);await page.reload();await page.locator('[data-route-resume]').waitFor();assert.equal(await page.locator('[data-route-resume]').getAttribute('href'),second);
   await page.goto(base+'#/');await page.locator('.atlas-continue-row').waitFor();assert.equal(await page.locator('.atlas-continue-row [data-route-resume]').getAttribute('href'),second);
   await page.goto(base+'#/course/linux/middle');await page.locator('[data-route-resume]').waitFor();assert.equal(await page.locator('[data-route-resume]').getAttribute('href'),await page.locator('.lesson-row').first().getAttribute('href'));
   await page.goto(base+'#/course/linux/god');await page.locator('.level-notice').waitFor();assert.match(await page.locator('.level-notice').innerText(),/в разработке/);await checkWidth();
   assert.deepEqual(errors,[]);await context.close();console.log(`PASS ${viewport.width} ${colorScheme}`);
  }
 }finally{if(browser)await browser.close();server.close();}
})().catch(err=>{console.error(err);process.exitCode=1;});
