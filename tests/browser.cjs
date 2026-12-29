const assert=require("node:assert/strict");
const fs=require("node:fs");
const path=require("node:path");
const http=require("node:http");
const {chromium}=require("playwright");
const root=path.resolve(__dirname,"../site");
const prefix="/fieldset-proof-loom/";
const files=fs.readdirSync(root,{recursive:true});
const known=new Set(files.filter(f=>fs.statSync(path.join(root,f)).isFile()));
const mime={".html":"text/html",".mjs":"text/javascript",".css":"text/css",
  ".svg":"image/svg+xml",".xml":"application/xml",".txt":"text/plain"};
const server=http.createServer((req,res)=>{
  const u=new URL(req.url,"http://localhost");
  let file=u.pathname===prefix?"index.html":
    u.pathname.startsWith(prefix)?u.pathname.slice(prefix.length):"";
  const ok=known.has(file);
  if(!ok) file="404.html";
  res.writeHead(ok?200:404,{"Content-Type":mime[path.extname(file)]||"text/plain"});
  res.end(fs.readFileSync(path.join(root,file)));
});
async function fit(page,width,motion) {
  const f=await page.evaluate(()=>{
    const offenders=[...document.querySelectorAll("body *")].filter(e=>{
      const r=e.getBoundingClientRect();
      return r.width>0&&r.height>0&&r.right>innerWidth+.5;
    }).slice(0,10).map(e=>({tag:e.tagName,id:e.id,
      right:Math.round(e.getBoundingClientRect().right)}));
    return {ok:document.documentElement.scrollWidth<=innerWidth,
      viewport:innerWidth,scroll:document.documentElement.scrollWidth,offenders};
  });
  assert.equal(f.ok,true,"Viewport "+width+" "+motion+" "+JSON.stringify(f));
}
async function journey(browser,url,width,motion) {
  const ctx=await browser.newContext({
    viewport:{width,height:850},hasTouch:width<=390,reducedMotion:motion
  });
  const page=await ctx.newPage(),errors=[];
  page.on("pageerror",e=>errors.push(e.message));
  for(const route of ["","work.html","method.html","studio.html","privacy.html"]) {
    assert.equal((await page.goto(url+route)).status(),200);
    assert.equal(await page.locator("main h1").count(),1);
    await fit(page,width,motion);
    for(const img of await page.locator("main img").all()){
      await img.waitFor({state:"visible"});
      assert.ok(await img.evaluate(x=>x.complete&&x.naturalWidth>0));
    }
  }
  assert.equal((await page.goto(url+"bench.html")).status(),200);
  const l=id=>page.locator("#"+id);
  const text=async(id,x)=>assert.equal(await l(id).textContent(),String(x));
  const requests=[];
  page.on("request",r=>requests.push({method:r.method(),url:r.url()}));
  const initial=[["stamp","yes"],["ink","ink"],["stock","paper"],["code","A"]];
  const held=[["lock","yes"],["stamp","yes"]];
  async function receipt(id,entries){
    const rows=await l(id+"-entries").locator("li").allTextContents();
    assert.deepEqual(rows,entries.length?entries.map(e=>e.join(" = ")):
      ["No successful named controls"]);
    await text(id+"-count",entries.length);
    if(id==="draft")assert.deepEqual(await l("proof-form").evaluate(e=>
      Array.from(new FormData(e).entries())),entries);
  }
  async function native(locked,valid){
    const attrs=await l("group").evaluate(e=>({
      disabled:e.disabled,
      legend:e.querySelector("legend input").matches(":disabled"),
      controls:[...e.querySelectorAll("input:not(legend input),select")].map(x=>({
        disabled:x.matches(":disabled"),property:x.disabled,
        willValidate:x.willValidate
      })),
      valid:e.form.checkValidity()
    }));
    assert.equal(attrs.disabled,locked);assert.equal(attrs.legend,false);
    assert.equal(attrs.controls.length,6);
    for(const el of attrs.controls){
      assert.equal(el.disabled,locked);assert.equal(el.property,false);
      assert.equal(el.willValidate,!locked);
    }
    assert.equal(attrs.valid,valid);
    await text("legend-state","Enabled");
    await text("comparison","Native and model agree");
  }
  await native(false,true);await receipt("draft",initial);await receipt("applied",initial);
  await l("code").fill("a");await native(false,false);
  assert.equal(await l("code").evaluate(e=>e.validity.patternMismatch),true);
  assert.equal(await l("apply").isDisabled(),true);
  await l("lock").focus();await page.keyboard.press("Space");
  await native(true,true);await receipt("draft",held);await receipt("applied",initial);
  assert.equal(await l("apply").isDisabled(),false);
  if(width<=390)await l("apply").tap();else await l("apply").click();
  await receipt("applied",held);
  await l("stamp").focus();await page.keyboard.press("Space");
  await receipt("draft",[["lock","yes"]]);await receipt("applied",held);
  await l("restore").click();await receipt("draft",held);
  assert.equal(await l("code").inputValue(),"a");
  await l("reset").click();
  await page.waitForFunction(()=>document.getElementById("native-state").textContent==="Fieldset enabled"&&document.getElementById("group").disabled===false);
  await native(false,true);
  await receipt("draft",initial);await receipt("applied",held);
  assert.equal(await l("code").inputValue(),"A");
  await l("oxide").check();await l("stock").selectOption("linen");
  await l("code").fill("TEST");await l("foil").check();
  const updated=[["stamp","yes"],["ink","oxide"],["stock","linen"],
    ["code","TEST"],["foil","yes"]];
  await receipt("draft",updated);await l("apply").click();await receipt("applied",updated);
  await l("reset").click();
  await page.waitForFunction(()=>document.getElementById("code").value==="A"&&document.getElementById("draft-count").textContent==="4"&&document.getElementById("draft-entries").textContent.includes("ink = ink"));
  await receipt("draft",initial);await receipt("applied",updated);
  await fit(page,width,motion);
  assert.equal((await page.goto(url+"work.html")).status(),200);
  await page.locator('a[href="bench.html?study=held"]').click();
  await native(true,true);await receipt("draft",held);await receipt("applied",held);
  assert.ok(requests.every(r=>r.method==="GET"&&r.url.startsWith(url)));
  await fit(page,width,motion);
  assert.equal((await page.goto(url+"missing")).status(),404);
  assert.equal(await page.locator("main h1").count(),1);
  await fit(page,width,motion);assert.deepEqual(errors,[]);
  await ctx.close();
}
(async()=>{
  await new Promise(resolve=>server.listen(0,"127.0.0.1",resolve));
  const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH,
    headless:true,args:["--no-sandbox"]});
  try{
    const url="http://127.0.0.1:"+server.address().port+prefix;
    for(const width of [320,390,768,1280])
      for(const motion of ["reduce","no-preference"])await journey(browser,url,width,motion);
    console.log("Eight hosted fieldset and FormData journeys passed.");
  }finally{await browser.close();server.close();}
})().catch(e=>{console.error(e);server.close();process.exitCode=1;});
