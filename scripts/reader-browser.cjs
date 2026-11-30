'use strict';
const fs=require('node:fs');
const path=require('node:path');
const {spawn,spawnSync}=require('node:child_process');
const root=path.join(process.env.LOCALAPPDATA,'YouTubeReader');
const exe=path.join(root,'cft-158.0.8127.88','chrome-win64','chrome.exe');
const profile=path.join(root,'ReaderProfile');
const ext=path.resolve(__dirname,'../extension');
const endpoint='http://127.0.0.1:9237';
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
function listener(){
  const q=spawnSync('powershell.exe',['-NoProfile','-Command',"$l=@(Get-NetTCPConnection -LocalPort 9237 -State Listen -ErrorAction SilentlyContinue); if($l.Count -gt 0){$l | ForEach-Object {$p=Get-CimInstance Win32_Process -Filter ('ProcessId='+$_.OwningProcess); [pscustomobject]@{address=$_.LocalAddress;pid=$_.OwningProcess;exe=$p.ExecutablePath;cmd=$p.CommandLine}} | ConvertTo-Json -Compress}"],{encoding:'utf8',windowsHide:true,timeout:10000});
  if(q.error||q.status!==0)throw Error('Listener inspection failed: '+(q.stderr||q.error));
  if(!q.stdout.trim())return null;
  const data=JSON.parse(q.stdout);const a=Array.isArray(data)?data:[data];
  if(a.some(x=>x.address!=='127.0.0.1'||String(x.exe).toLowerCase()!==exe.toLowerCase()||!String(x.cmd).toLowerCase().includes(profile.toLowerCase())||!String(x.cmd).includes('--remote-debugging-port=9237'))||new Set(a.map(x=>x.pid)).size!==1)throw Error('Port 9237 has an unexpected owner or binding; refusing');
  return a[0];
}
async function version(){const r=await fetch(endpoint+'/json/version',{signal:AbortSignal.timeout(2500)});if(!r.ok)throw Error('CDP HTTP '+r.status);return r.json();}
async function main(){
  const action=process.argv[2]||'start';if(!['start','stop','status'].includes(action))throw Error('Use start, stop, status');
  let owner=listener();
  if(action==='status'){console.log(owner?'READY_OWNED '+owner.pid:'STOPPED');return;}
  if(action==='stop'){
    if(!owner){console.log('STOPPED_ALREADY');return;}
    const v=await version();
    const u=new URL(v.webSocketDebuggerUrl);
    if(u.hostname!=='127.0.0.1'||u.port!=='9237')throw Error('Unexpected browser websocket');
    const ws=new WebSocket(u);
    await new Promise((resolve,reject)=>{const timer=setTimeout(()=>{ws.close();reject(Error('CDP close timed out'));},5000);ws.addEventListener('open',()=>ws.send(JSON.stringify({id:1,method:'Browser.close'})));ws.addEventListener('close',()=>{clearTimeout(timer);resolve();});ws.addEventListener('error',()=>{clearTimeout(timer);reject(Error('CDP close failed'));});});
    for(let i=0;i<15;i++){if(!listener()){console.log('STOPPED_OWNED');return;}await sleep(300);}
    throw Error('Port still listening');
  }
  if(owner){const v=await version();console.log('READY_OWNED '+owner.pid+' '+v.Browser);return;}
  if(!fs.existsSync(exe)||!fs.existsSync(path.join(ext,'manifest.json')))throw Error('Missing local verified browser or extension');
  const child=spawn(exe,['--headless=new','--remote-debugging-address=127.0.0.1','--remote-debugging-port=9237','--user-data-dir='+profile,'--load-extension='+ext,'--no-first-run','--no-default-browser-check','--mute-audio','about:blank'],{detached:true,stdio:'ignore',windowsHide:true});
  child.on('error',e=>{console.error(e.message);process.exitCode=1;});child.unref();
  for(let i=0;i<20;i++){await sleep(500);owner=listener();if(owner){const v=await version();console.log('READY_OWNED '+owner.pid+' '+v.Browser);return;}}
  throw Error('CDP startup failed');
}
main().catch(e=>{console.error(e.message);process.exitCode=1;});
