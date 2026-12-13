// Optional test. Use an existing Playwright installation and an installed browser.
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright');
const assert=require('node:assert/strict');
const {pathToFileURL}=require('node:url');
const path=require('node:path');
const fs=require('node:fs');
const {createHash}=require('node:crypto');
const root=path.resolve(__dirname,'..');
const html=pathToFileURL(path.join(root,'studio.html')).href;
const digest=x=>createHash('sha256').update(x).digest('hex');
const out=process.env.SCREENSHOT_DIR;
if(out)fs.mkdirSync(out,{recursive:true});

async function run(mode){
  const mobile=mode==='mobile',fallback=mode==='static';
  const browser=await chromium.launch({
    ...(process.env.CHROMIUM_PATH?{executablePath:process.env.CHROMIUM_PATH}:{}),
    headless:true,args:['--disable-background-networking','--disable-extensions','--no-first-run',
      ...(fallback?['--disable-webgl']:[])]
  });
  try{
    const viewport=mobile?{width:390,height:844}:{width:1440,height:900};
    const context=await browser.newContext({viewport,locale:'zh-CN',offline:true,acceptDownloads:true});
    const page=await context.newPage(),errors=[],requests=[];
    page.on('pageerror',e=>errors.push(e.message.slice(0,200)));
    page.on('request',r=>{if(/^https?:/.test(r.url()))requests.push(r.url().slice(0,160))});
    const state=name=>page.locator('body[data-state="'+name+'"]').waitFor();
    const click=id=>page.locator('#'+id).click();
    const text=id=>page.locator('#'+id).textContent();
    const shot=async name=>{
      if(!out)return;
      await page.waitForTimeout(400);
      await page.screenshot({path:path.join(out,mode+'-'+name+'.png')});
    };
    const download=async id=>{
      const [dl]=await Promise.all([page.waitForEvent('download'),click(id)]);
      return fs.readFileSync(await dl.path());
    };
    await page.goto(html);await state('ready');
    assert.equal(await text('title'),'通勤广场');
    assert.equal(await page.locator('#flat').isVisible(),fallback);
    await shot('start');
    await click('preview');await state('draft');
    assert.match(await text('affected'),/132/);
    assert(await page.locator('#saveBtn').isDisabled());
    await click('compare');assert.match(await text('params'),/3\.32/);
    await click('compare');assert.match(await text('params'),/4\.5/);
    await shot('preview');
    await click('apply');await state('ready');assert.match(await text('params'),/陶土红/);
    await click('undo');await state('ready');assert.match(await text('params'),/3\.32/);
    await click('redo');await state('ready');assert.match(await text('params'),/4\.5/);
    await page.fill('#input','外墙改成暖白，雨棚出挑2米');
    await click('preview');await state('ready');assert.match(await text('error'),/南入口/);
    assert.match(await text('params'),/陶土红/);
    await click('gridTab');await click('preview');await state('draft');await shot('grid');
    await click('apply');await state('ready');
    assert.match(await text('metrics'),/22\.8/);
    if(!fallback){
      await page.locator('[data-view=plan]').click();await page.locator('#floor').selectOption('F2');
      await shot('floor');await page.locator('#floor').selectOption('');
      await page.locator('[data-view=iso]').click();
    }
    if(mode==='desktop'){
      await click('assist');assert.match(await page.inputValue('#prompt'),/当前已应用状态/);
      await page.fill('#reply','{"question":"需要几米？"}');await click('accept');
      assert.match(await text('bridgeMessage'),/需要几米/);
      await page.fill('#reply','{"version":1,"template":"grid","action":"edit","set":{"floors":18}}');
      await click('accept');assert.match(await text('bridgeMessage'),/层数/);
      await click('sample');await shot('assistant');await click('accept');await state('draft');
      await click('cancel');await state('ready');
      const saved=await download('saveBtn');
      assert.equal(JSON.parse(saved).params.floors,5);
      await click('exportBtn');const glb=await download('glb');
      await click('exportBtn');const source=await download('dsl');
      await click('exportBtn');const op=JSON.parse(await download('action'));
      const {initial,plan}=await import('#parameters');
      const {compile}=await import('#sculta');
      const {loadSculta}=await import('../vendor/sculta/lib/index.mjs');
      const data=name=>JSON.parse(fs.readFileSync(path.join(root,'case/seed',name+'.json'),'utf8'));
      const seed={...data('catalog'),parts:data('parts')};
      const current=plan(initial(),op).after;
      const expected=compile(current,seed,await loadSculta());
      assert.deepEqual(current,JSON.parse(saved));
      assert.equal(digest(glb),digest(expected.glb));assert.equal(source.toString('utf8'),expected.source);
      await page.fill('#input','再增加两层');await page.locator('#input').press('Control+Enter');
      await state('draft');await click('apply');assert.match(await text('metrics'),/31\.2/);
      const open=buffer=>page.locator('#file').setInputFiles({name:'project.json',mimeType:'application/json',buffer});
      await open(saved);await state('ready');assert.match(await text('metrics'),/22\.8/);
      await open(Buffer.from('{}'));await state('ready');
      assert.ok(await text('error'));assert.match(await text('metrics'),/22\.8/);
    }
    assert.deepEqual(errors,[]);assert.deepEqual(requests,[]);
    console.log(mode,'验证通过。外部页面请求数为 0。');
  }finally{await browser.close()}
}
(async()=>{for(const mode of ['desktop','mobile','static'])await run(mode)})()
  .catch(error=>{console.error(error);process.exitCode=1});
