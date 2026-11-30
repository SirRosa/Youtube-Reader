param([ValidateSet('Start','Stop')] [string]$Action='Start')
$ErrorActionPreference='Stop'
$root=Join-Path $env:LOCALAPPDATA 'YouTubeReader'
$profile=Join-Path $root 'ReaderProfile'
$exe=Join-Path $root 'cft-158.0.8127.88\chrome-win64\chrome.exe'
$ext=Join-Path $PSScriptRoot '..\extension'
$port=9237
function Listener { @(Get-NetTCPConnection -LocalPort $port -State Listen -ErrorAction SilentlyContinue) }
function Owned($listeners) {
  $ids=@($listeners | Select-Object -ExpandProperty OwningProcess -Unique)
  if($ids.Count -ne 1){throw 'Ambiguous port owner'}
  $p=Get-CimInstance Win32_Process -Filter ('ProcessId='+$ids[0])
  if($p.ExecutablePath -ne $exe -or $p.CommandLine -notlike ('*'+$profile+'*') -or $p.CommandLine -notlike '*--remote-debugging-port=9237*'){throw 'Port belongs to another process; refusing to interfere'}
  return $p
}
$l=Listener
if($Action -eq 'Stop'){
  if(!$l){Write-Output 'STOPPED_ALREADY';exit 0}
  $p=Owned $l
  Stop-Process -Id $p.ProcessId -ErrorAction Stop
  for($i=0;$i -lt 15;$i++){if(!(Listener)){Write-Output 'STOPPED_OWNED';exit 0};Start-Sleep -Milliseconds 300}
  throw 'Port still listening'
}
if($l){$p=Owned $l;Write-Output ('READY_OWNED '+$p.ProcessId);exit 0}
if(!(Test-Path $exe) -or !(Test-Path (Join-Path $ext 'manifest.json'))){throw 'Missing verified Chrome for Testing or extension'}
$q=[char]34
$a=@('--headless=new','--remote-debugging-address=127.0.0.1','--remote-debugging-port=9237',('--user-data-dir='+$q+$profile+$q),('--load-extension='+$q+((Resolve-Path $ext).Path)+$q),'--no-first-run','--no-default-browser-check','--mute-audio','about:blank')
Start-Process -FilePath $exe -ArgumentList $a | Out-Null
for($i=0;$i -lt 20;$i++){
  Start-Sleep -Milliseconds 500
  $l=Listener
  if($l){$p=Owned $l;try{$v=Invoke-RestMethod 'http://127.0.0.1:9237/json/version' -TimeoutSec 1;Write-Output ('READY_OWNED '+$p.ProcessId+' '+$v.Browser);exit 0}catch{}}
}
throw 'Reader CDP startup failed'
