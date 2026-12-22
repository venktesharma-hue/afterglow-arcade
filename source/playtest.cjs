const {chromium}=require('playwright-core'),path=require('path'),{pathToFileURL}=require('url');
(async()=>{
 const b=await chromium.launch({executablePath:'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',headless:true,args:['--enable-unsafe-swiftshader','--disable-background-timer-throttling']});
 try{
 let p=await b.newPage({viewport:{width:1280,height:760}});
 p.setDefaultTimeout(10000);
 p.on('console',m=>console.log(m.type(),m.text().slice(0,300)));p.on('pageerror',e=>console.error(e.stack));
 await p.goto(pathToFileURL(path.resolve('../Afterglow.html')).href);await p.waitForTimeout(850);
 const shot=async s=>{await p.screenshot({path:s+'.jpg',quality:85,timeout:30000});console.log(s)};
 await shot('home');
 const open=async k=>{await p.locator('.card').nth(k).click();await p.waitForTimeout(550);};
 const back=async()=>{await p.click('#back');await p.waitForTimeout(160);};
 await open(1);await p.click('#garden button:nth-child(2)');await shot('garden');await back();
 await open(2);await shot('ghost');
 const cmd=async s=>{await p.fill('input',s);await p.press('input','Enter');};
 await cmd('hint');let m=(await p.innerText('#log')).match(/F (\d)  A (\d)/);await cmd('freq '+m[1]);await cmd('amp '+m[2]);await cmd('lock');await shot('tiles');
 for(let [i,target] of [[1,'13'],[2,'13'],[3,'23'],[7,'02'],[11,'01'],[12,'13']]){
 for(let k=0;k<4;k++){
 let d=await p.locator('#circuit path').nth(i-1).getAttribute('d');if([...target].every(j=>d.includes(['V0','H60','V60','H0'][+j])))break;await cmd('turn '+i);
 }}
 await cmd('link');await cmd('hint');let seq=(await p.locator('#log div').last().textContent()).trim().split(/\s+/);for(let d of seq)await cmd('tap '+d);let code=(await p.innerText('#log')).match(/DESTINATION\s+\/\s+(\w+)/);await cmd('send '+code[1]+'-09');console.log(await p.innerText('#step'));await back();
 await open(3);await shot('break');await p.mouse.click(695,462);await p.waitForTimeout(1650);await shot('hit');console.log(await p.innerText('#stats'));await p.keyboard.press('2');await p.mouse.click(802,470);await p.waitForTimeout(1200);console.log(await p.innerText('#stats'));await back();
 await open(0);await p.waitForTimeout(2100);await shot('drive');await p.keyboard.down('w');await p.waitForTimeout(2400);await p.keyboard.up('w');await shot('racing');console.log(await p.innerText('#speed'));await p.keyboard.press('t');await p.waitForTimeout(400);await shot('trial');
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})

