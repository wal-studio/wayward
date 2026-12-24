$ErrorActionPreference = 'Stop'
$ProgressPreference = 'SilentlyContinue'
try { Add-Type -Namespace CH -Name Con -MemberDefinition '[DllImport("kernel32.dll")] public static extern System.IntPtr GetStdHandle(int h); [DllImport("kernel32.dll")] public static extern bool GetConsoleMode(System.IntPtr h, out uint m); [DllImport("kernel32.dll")] public static extern bool SetConsoleMode(System.IntPtr h, uint m);'; $hIn = [CH.Con]::GetStdHandle(-10); $cm = [uint32]0; if ([CH.Con]::GetConsoleMode($hIn, [ref]$cm)) { [void][CH.Con]::SetConsoleMode($hIn, [uint32](([uint64]$cm -bor 128) -band 4294967231)) } } catch {}
$Root = Split-Path -Parent $PSScriptRoot
$ImgDir = Join-Path $Root 'images'
$CfgPath = Join-Path $PSScriptRoot 'easygen-config.json'
$SaveDir = Join-Path $Root 'save'
$LsDir = Join-Path $SaveDir 'ls'
$SlotDir = Join-Path $SaveDir 'saves'
$PoseDir = Join-Path $Root 'poses'
foreach ($d in @($ImgDir, $SaveDir, $LsDir, $SlotDir)) { if (-not (Test-Path $d)) { New-Item -ItemType Directory -Path $d | Out-Null } }
$cfg = Get-Content $CfgPath -Raw -Encoding UTF8 | ConvertFrom-Json
$Port = [int]$cfg.port
$jobs = @{}

function Find-Comfy {
  $cands = @()
  if ($cfg.comfyUrl -and $cfg.comfyUrl -ne 'auto') { $cands += $cfg.comfyUrl }
  $cands += 'http://127.0.0.1:8188', 'http://127.0.0.1:8000'
  foreach ($u in $cands) {
    try { Invoke-RestMethod -Uri ($u.TrimEnd('/') + '/system_stats') -TimeoutSec 3 | Out-Null; return $u.TrimEnd('/') } catch {}
  }
  return $null
}
$script:Comfy = Find-Comfy
$script:Models = $null
function Combo($x) {
  if ($null -eq $x) { return @() }
  $first = $x[0]
  if ($first -is [System.Array]) { return $first }
  if ($x.Count -gt 1 -and $x[1].options) { return $x[1].options }
  return @()
}
function Get-Models {
  if (-not $script:Comfy) { $script:Comfy = Find-Comfy }
  if (-not $script:Comfy) { return $null }
  try {
    $ck = Invoke-RestMethod -Uri ($script:Comfy + '/object_info/CheckpointLoaderSimple') -TimeoutSec 20
    $lo = Invoke-RestMethod -Uri ($script:Comfy + '/object_info/LoraLoader') -TimeoutSec 20
    $script:Models = @{ checkpoints = @(Combo $ck.CheckpointLoaderSimple.input.required.ckpt_name); loras = @(Combo $lo.LoraLoader.input.required.lora_name) }
    try { $ks = Invoke-RestMethod -Uri ($script:Comfy + '/object_info/KSampler') -TimeoutSec 20; $script:Models.samplers = @(Combo $ks.KSampler.input.required.sampler_name); $script:Models.schedulers = @(Combo $ks.KSampler.input.required.scheduler) } catch { }
    try { $un = Invoke-RestMethod -Uri ($script:Comfy + '/object_info/UNETLoader') -TimeoutSec 20; $script:Models.unets = @(Combo $un.UNETLoader.input.required.unet_name) } catch { $script:Models.unets = @() }
    try { $cl = Invoke-RestMethod -Uri ($script:Comfy + '/object_info/CLIPLoader') -TimeoutSec 20; $script:Models.clips = @(Combo $cl.CLIPLoader.input.required.clip_name); $script:Models.clipTypes = @(Combo $cl.CLIPLoader.input.required.type) } catch { $script:Models.clips = @(); $script:Models.clipTypes = @() }
    try { $va = Invoke-RestMethod -Uri ($script:Comfy + '/object_info/VAELoader') -TimeoutSec 20; $script:Models.vaes = @(Combo $va.VAELoader.input.required.vae_name | Where-Object { $_ -ne 'pixel_space' }) } catch { $script:Models.vaes = @() }
    $script:GgufUnet = $false; $script:GgufClip = $false
    try { $ug = Invoke-RestMethod -Uri ($script:Comfy + '/object_info/UnetLoaderGGUF') -TimeoutSec 20; if ($ug.UnetLoaderGGUF) { $script:GgufUnet = $true; $script:Models.unets = @($script:Models.unets) + @(Combo $ug.UnetLoaderGGUF.input.required.unet_name | Where-Object { $_ -like '*.gguf' }) } } catch { }
    try { $cg = Invoke-RestMethod -Uri ($script:Comfy + '/object_info/CLIPLoaderGGUF') -TimeoutSec 20; if ($cg.CLIPLoaderGGUF) { $script:GgufClip = $true; $script:Models.clips = @($script:Models.clips) + @(Combo $cg.CLIPLoaderGGUF.input.required.clip_name | Where-Object { $_ -like '*.gguf' }) } } catch { }
  } catch { $script:Models = $null }
  return $script:Models
}
function Get-Ckpt {
  $m = Get-Models
  if ($cfg.checkpoint -and (-not $m -or $m.checkpoints -contains $cfg.checkpoint)) { return $cfg.checkpoint }
  if ($m -and $m.checkpoints.Count -gt 0) { return $m.checkpoints[0] }
  return $cfg.checkpoint
}
function Safe([string]$s) { return ($s.ToLower() -replace '[^a-z0-9_-]', '_') }
function Hash([string]$s) {
  $sha = [System.Security.Cryptography.SHA1]::Create()
  $b = $sha.ComputeHash([System.Text.Encoding]::UTF8.GetBytes($s))
  return (($b | ForEach-Object { $_.ToString('x2') }) -join '').Substring(0, 16)
}
function Send($ctx, [int]$code, $obj) {
  $json = $obj | ConvertTo-Json -Depth 8 -Compress
  $bytes = [System.Text.Encoding]::UTF8.GetBytes($json)
  $ctx.Response.StatusCode = $code
  $ctx.Response.ContentType = 'application/json; charset=utf-8'
  $ctx.Response.OutputStream.Write($bytes, 0, $bytes.Length)
  $ctx.Response.Close()
}
function SendFile($ctx, [string]$path) {
  if (-not (Test-Path $path -PathType Leaf)) { Send $ctx 404 @{ error = 'not found' }; return }
  $ext = [System.IO.Path]::GetExtension($path).ToLower()
  $types = @{ '.html' = 'text/html; charset=utf-8'; '.png' = 'image/png'; '.webp' = 'image/webp'; '.jpg' = 'image/jpeg'; '.json' = 'application/json'; '.js' = 'text/javascript' }
  $ct = $types[$ext]; if (-not $ct) { $ct = 'application/octet-stream' }
  $bytes = [System.IO.File]::ReadAllBytes($path)
  $ctx.Response.ContentType = $ct
  $ctx.Response.Headers.Add('Cache-Control', 'no-cache')
  $ctx.Response.OutputStream.Write($bytes, 0, $bytes.Length)
  $ctx.Response.Close()
}
function LsFile([string]$key) { $safe = [Convert]::ToBase64String([Text.Encoding]::UTF8.GetBytes($key)).Replace('/', '_').Replace('+', '-').TrimEnd('='); return Join-Path $LsDir ($safe + '.txt') }
function WriteAtomic([string]$path, [string]$text, [bool]$bak) {
  $tmp = $path + '.tmp'
  [IO.File]::WriteAllText($tmp, $text, [Text.UTF8Encoding]::new($false))
  if ($bak -and (Test-Path $path)) { Copy-Item $path ($path + '.bak') -Force }
  Move-Item $tmp $path -Force
}
function ReadBody($ctx) { $r = New-Object System.IO.StreamReader($ctx.Request.InputStream, [Text.Encoding]::UTF8); return $r.ReadToEnd() }
function LoadLs {
  $map = @{}
  foreach ($f in (Get-ChildItem $LsDir -Filter *.txt -ErrorAction SilentlyContinue)) {
    try {
      $b64 = $f.BaseName.Replace('_', '/').Replace('-', '+'); while ($b64.Length % 4) { $b64 += '=' }
      $key = [Text.Encoding]::UTF8.GetString([Convert]::FromBase64String($b64))
      $map[$key] = [IO.File]::ReadAllText($f.FullName, [Text.Encoding]::UTF8)
    } catch {}
  }
  return $map
}
$script:BootJs = @'
<script>window.__CH_DISK__=__DISK__;(function(){
var t=window.__CH_DISK__||{},r=Storage.prototype,n={get:r.getItem,set:r.setItem,rm:r.removeItem,key:r.key,clear:r.clear},i=null;
try{i=window.localStorage}catch(e){}
var tm={};
function push(k,c){var has=Object.prototype.hasOwnProperty.call(t,k);
 return fetch('/api/disk-ls/'+encodeURIComponent(k),{method:has?'PUT':'DELETE',body:has?t[k]:undefined,keepalive:has?t[k].length<60000:true})
  .then(function(x){if(!x.ok)throw new Error(x.status)})
  .catch(function(){c=c||0;if(c<3){setTimeout(function(){push(k,c+1)},1000*(c+1));return}
   try{window.dispatchEvent(new CustomEvent('ch-disk-error',{detail:k}))}catch(e){}});}
function sched(k){clearTimeout(tm[k]);tm[k]=setTimeout(function(){delete tm[k];push(k)},300)}
var MK='chdist.migrated';
if(i&&!Object.prototype.hasOwnProperty.call(t,MK)){for(var p=0;p<i.length;p++){var k=n.key.call(i,p);
 if(k!==null&&k.indexOf('chdist.')===0&&!Object.prototype.hasOwnProperty.call(t,k)){t[k]=n.get.call(i,k)||'';sched(k)}}t[MK]='1';sched(MK)}
function mine(s){return i!==null&&s===i}
r.getItem=function(k){return mine(this)?(Object.prototype.hasOwnProperty.call(t,k)?t[k]:null):n.get.call(this,k)};
r.setItem=function(k,v){if(!mine(this))return n.set.call(this,k,v);t[k]=String(v);sched(k)};
r.removeItem=function(k){if(!mine(this))return n.rm.call(this,k);delete t[k];sched(k)};
r.key=function(p){return mine(this)?(Object.keys(t)[p]||null):n.key.call(this,p)};
r.clear=function(){if(!mine(this))return n.clear.call(this);Object.keys(t).forEach(function(k){delete t[k];sched(k)})};
var d=Object.getOwnPropertyDescriptor(r,'length');
if(d&&d.get){var g=d.get;Object.defineProperty(r,'length',{get:function(){return mine(this)?Object.keys(t).length:g.call(this)},configurable:true})}
window.addEventListener('beforeunload',function(){for(var k in tm){clearTimeout(tm[k]);delete tm[k];push(k)}});
window.__CH_DISK_ON__=true;})()</script>
'@
function SendGame($ctx) {
  $path = Join-Path $Root 'channel.html'
  if (-not (Test-Path $path)) { Send $ctx 404 @{ error = 'channel.html not found' }; return }
  $html = [IO.File]::ReadAllText($path, [Text.Encoding]::UTF8)
  $disk = ($script:LS | ConvertTo-Json -Depth 3 -Compress)
  if (-not $disk -or $disk -eq 'null') { $disk = '{}' }
  if ($script:LS.Count -eq 0) { $disk = '{}' }
  $boot = $script:BootJs.Replace('__DISK__', $disk.Replace('<', '\u003c'))
  $html = $html.Replace('</head>', $boot + '</head>')
  $bytes = [Text.Encoding]::UTF8.GetBytes($html)
  $ctx.Response.ContentType = 'text/html; charset=utf-8'
  $ctx.Response.Headers.Add('Cache-Control', 'no-store')
  $ctx.Response.OutputStream.Write($bytes, 0, $bytes.Length)
  $ctx.Response.Close()
}
$script:CN = $null; $script:CNat = [datetime]::MinValue; $script:PoseUp = @{}
function Get-CN {
  if ($script:CN) { return $script:CN }
  if (((Get-Date) - $script:CNat).TotalSeconds -lt 30) { return $null }
  $script:CNat = Get-Date
  $list = @()
  try { $j = Invoke-RestMethod -Uri ($script:Comfy + '/object_info/ControlNetLoader') -TimeoutSec 10; $list = @(Combo $j.ControlNetLoader.input.required.control_net_name) } catch { }
  $pick = $null
  if ($cfg.controlnet) { $pick = $list | Where-Object { $_ -eq [string]$cfg.controlnet } | Select-Object -First 1 }
  if (-not $pick) { $pick = $list | Where-Object { $_ -match 'openpose' } | Select-Object -First 1 }
  if ($pick) { $script:CN = [string]$pick; Write-Host ('[pose] ControlNet: ' + $script:CN) } else { Write-Host '[pose] no openpose ControlNet model found - poses are skipped' }
  return $script:CN
}
function Upload-Pose([string]$name) {
  if ($name -notmatch '^[A-Za-z0-9_-]{1,60}\.png$') { return $null }
  $f = Join-Path $PoseDir $name
  if (-not (Test-Path $f -PathType Leaf)) { Write-Host ('[pose] missing ' + $f); return $null }
  $key = $name + '|' + (Get-Item $f).LastWriteTimeUtc.Ticks
  if ($script:PoseUp[$key]) { return $script:PoseUp[$key] }
  $bnd = [guid]::NewGuid().ToString('N'); $enc = [System.Text.Encoding]::UTF8
  $head = $enc.GetBytes("--$bnd`r`nContent-Disposition: form-data; name=`"image`"; filename=`"channel_pose_$name`"`r`nContent-Type: image/png`r`n`r`n")
  $tail = $enc.GetBytes("`r`n--$bnd`r`nContent-Disposition: form-data; name=`"overwrite`"`r`n`r`ntrue`r`n--$bnd--`r`n")
  $data = [System.IO.File]::ReadAllBytes($f)
  $ms = New-Object System.IO.MemoryStream; $ms.Write($head, 0, $head.Length); $ms.Write($data, 0, $data.Length); $ms.Write($tail, 0, $tail.Length)
  $r = Invoke-RestMethod -Uri ($script:Comfy + '/upload/image') -Method Post -ContentType "multipart/form-data; boundary=$bnd" -Body $ms.ToArray() -TimeoutSec 30
  $n = [string]$r.name; if ($r.subfolder) { $n = [string]$r.subfolder + '/' + $n }
  $script:PoseUp[$key] = $n
  return $n
}
function Build-Workflow($b, [string]$ckpt) {
  $seed = Get-Random -Minimum 1 -Maximum 2147483647
  $wf = [ordered]@{}
  $wf['ckpt'] = @{ class_type = 'CheckpointLoaderSimple'; inputs = @{ ckpt_name = $ckpt } }
  $gw = [int]$cfg.width; $gh = [int]$cfg.height
  if ($b.width -and $b.height) { $gw = [int]$b.width; $gh = [int]$b.height }
  $wf['lat'] = @{ class_type = 'EmptyLatentImage'; inputs = @{ width = $gw; height = $gh; batch_size = 1 } }
  $model = @('ckpt', 0); $clip = @('ckpt', 1)
  $n = 0
  foreach ($l in @($b.charLoras)) {
    if (-not $l -or -not $l.name) { continue }
    $id = 'lora' + $n; $n++
    $wf[$id] = @{ class_type = 'LoraLoader'; inputs = @{ model = $model; clip = $clip; lora_name = [string]$l.name; strength_model = [double]$l.strength; strength_clip = [double]$l.strength } }
    $model = @($id, 0); $clip = @($id, 1)
  }
  if ([int]$cfg.clipSkip -gt 1) { $wf['skip'] = @{ class_type = 'CLIPSetLastLayer'; inputs = @{ clip = $clip; stop_at_clip_layer = -[int]$cfg.clipSkip } }; $clip = @('skip', 0) }
  $wf['pos'] = @{ class_type = 'CLIPTextEncode'; inputs = @{ text = [string]$b.prompt; clip = $clip } }
  $wf['neg'] = @{ class_type = 'CLIPTextEncode'; inputs = @{ text = [string]$b.negativePrompt; clip = $clip } }
  $posK = @('pos', 0); $negK = @('neg', 0)
  if ($b.pose -and $b.pose.name) {
    $cn = Get-CN; $img = $null
    if ($cn) { try { $img = Upload-Pose ([string]$b.pose.name) } catch { Write-Host ('[pose] upload failed: ' + $_.Exception.Message) } }
    if ($cn -and $img) {
      $st = 0.6; if ($b.pose.strength) { $st = [double]$b.pose.strength }
      $en = 0.8; if ($b.pose.end) { $en = [double]$b.pose.end }
      $wf['cnl'] = @{ class_type = 'ControlNetLoader'; inputs = @{ control_net_name = $cn } }
      $wf['cni'] = @{ class_type = 'LoadImage'; inputs = @{ image = $img } }
      $wf['cna'] = @{ class_type = 'ControlNetApplyAdvanced'; inputs = @{ positive = @('pos', 0); negative = @('neg', 0); control_net = @('cnl', 0); image = @('cni', 0); strength = $st; start_percent = 0.0; end_percent = $en; vae = @('ckpt', 2) } }
      $posK = @('cna', 0); $negK = @('cna', 1)
      Write-Host ('[pose] ' + $b.pose.name + ' x' + $st)
    }
  }
  $kN = [int]$cfg.steps; $kC = [double]$cfg.cfg; $kS = [string]$cfg.sampler; $kD = [string]$cfg.scheduler
  if ($b.ks -and $b.ks.sampler) { $kN = [int]$b.ks.steps; $kC = [double]$b.ks.cfg; $kS = [string]$b.ks.sampler; $kD = [string]$b.ks.scheduler }
  $wf['ks'] = @{ class_type = 'KSampler'; inputs = @{ seed = $seed; steps = $kN; cfg = $kC; sampler_name = $kS; scheduler = $kD; denoise = 1.0; model = $model; positive = $posK; negative = $negK; latent_image = @('lat', 0) } }
  $last = 'ks'
  if ($b.hires2 -and [double]$b.hires2 -gt 1) {
    $hs = [double]$b.hires2; if ($hs -gt 2) { $hs = 2.0 }
    $hN = [int][Math]::Max(6, [Math]::Round($kN * 0.56)); $hD = 0.4; if ($b.hiresDenoise) { $hD = [double]$b.hiresDenoise }
    $wf['dec0'] = @{ class_type = 'VAEDecode'; inputs = @{ samples = @('ks', 0); vae = @('ckpt', 2) } }
    $wf['sc'] = @{ class_type = 'ImageScaleBy'; inputs = @{ image = @('dec0', 0); upscale_method = 'lanczos'; scale_by = $hs } }
    $wf['enc'] = @{ class_type = 'VAEEncode'; inputs = @{ pixels = @('sc', 0); vae = @('ckpt', 2) } }
    $wf['ks2'] = @{ class_type = 'KSampler'; inputs = @{ seed = ($seed + 1); steps = $hN; cfg = $kC; sampler_name = $kS; scheduler = $kD; denoise = $hD; model = $model; positive = @('pos', 0); negative = @('neg', 0); latent_image = @('enc', 0) } }
    $last = 'ks2'
    Write-Host ('[hires2] x' + $hs + ' steps ' + $hN + ' denoise ' + $hD)
  }
  $last = Add-Final $wf $b $last $seed $model $kC $kS $kD
  Dec-Node $wf $last
  $img = Add-HeadFix $wf $b $seed $model $kN $kC $kS $kD $gw $gh
  $wf['save'] = @{ class_type = 'SaveImage'; inputs = @{ filename_prefix = 'channel/easygen'; images = $img } }
  return $wf
}
$script:Hooks = $null
function Add-HeadFix($wf, $b, $seed, $model, $kN, $kC, [string]$kS, [string]$kD, [int]$gw, [int]$gh) {
  if (-not $b.headFix) { return @('dec', 0) }
  $h = $b.headFix
  $fw = $gw; $fh = $gh
  if ($b.finalW -and $b.finalH) { $fw = [int]$b.finalW; $fh = [int]$b.finalH }
  elseif ($b.hires2 -and [double]$b.hires2 -gt 1) { $hs = [double]$b.hires2; if ($hs -gt 2) { $hs = 2.0 }; $fw = [int][Math]::Round($gw * $hs); $fh = [int][Math]::Round($gh * $hs) }
  $fw = $fw - ($fw % 8); $fh = $fh - ($fh % 8)
  $cx = [int][Math]::Round($fw * [double]$h.x); $cy = [int][Math]::Round($fh * [double]$h.y)
  $cw = [int][Math]::Round($fw * [double]$h.w); $ch = [int][Math]::Round($fh * [double]$h.h)
  $cw = $cw - ($cw % 8); $ch = $ch - ($ch % 8)
  if ($cx + $cw -gt $fw) { $cx = $fw - $cw }; if ($cy + $ch -gt $fh) { $cy = $fh - $ch }
  if ($cw -lt 64 -or $ch -lt 64) { return @('dec', 0) }
  $tgt = 1024; if ($h.size) { $tgt = [int]$h.size }
  $sc = [Math]::Min(4.0, $tgt / [double][Math]::Max($cw, $ch))
  if ($sc -lt 1.2) { return @('dec', 0) }
  $uw = [int][Math]::Round($cw * $sc); $uh = [int][Math]::Round($ch * $sc); $uw = $uw - ($uw % 8); $uh = $uh - ($uh % 8)
  $dn = 0.42; if ($h.denoise) { $dn = [double]$h.denoise }
  $st = [int][Math]::Max(8, [Math]::Round($kN * 0.6)); if ($h.steps) { $st = [int]$h.steps }
  $wf['hf_crop'] = @{ class_type = 'ImageCrop'; inputs = @{ image = @('dec', 0); width = $cw; height = $ch; x = $cx; y = $cy } }
  $wf['hf_up'] = @{ class_type = 'ImageScale'; inputs = @{ image = @('hf_crop', 0); upscale_method = 'lanczos'; width = $uw; height = $uh; crop = 'disabled' } }
  $wf['hf_enc'] = @{ class_type = 'VAEEncode'; inputs = @{ pixels = @('hf_up', 0); vae = @('ckpt', 2) } }
  $pk = @('pos', 0)
  if ($h.prompt) { $clip = @('ckpt', 1); if ($wf.Contains('skip')) { $clip = @('skip', 0) } elseif ($wf.Contains('lora0')) { $li = 0; while ($wf.Contains('lora' + ($li + 1))) { $li++ }; $clip = @(('lora' + $li), 1) }
    $wf['hf_pos'] = @{ class_type = 'CLIPTextEncode'; inputs = @{ text = [string]$h.prompt; clip = $clip } }; $pk = @('hf_pos', 0) }
  $wf['hf_ks'] = @{ class_type = 'KSampler'; inputs = @{ seed = ($seed + 3); steps = $st; cfg = $kC; sampler_name = $kS; scheduler = $kD; denoise = $dn; model = $model; positive = $pk; negative = @('neg', 0); latent_image = @('hf_enc', 0) } }
  $wf['hf_dec'] = @{ class_type = 'VAEDecode'; inputs = @{ samples = @('hf_ks', 0); vae = @('ckpt', 2) } }
  $wf['hf_dn'] = @{ class_type = 'ImageScale'; inputs = @{ image = @('hf_dec', 0); upscale_method = 'lanczos'; width = $cw; height = $ch; crop = 'disabled' } }
  $fe = [int][Math]::Round([Math]::Min($cw, $ch) * 0.18)
  $wf['hf_m'] = @{ class_type = 'SolidMask'; inputs = @{ value = 1.0; width = $cw; height = $ch } }
  $wf['hf_mf'] = @{ class_type = 'FeatherMask'; inputs = @{ mask = @('hf_m', 0); left = $fe; top = $fe; right = $fe; bottom = $fe } }
  $wf['hf_cmp'] = @{ class_type = 'ImageCompositeMasked'; inputs = @{ destination = @('dec', 0); source = @('hf_dn', 0); x = $cx; y = $cy; resize_source = $false; mask = @('hf_mf', 0) } }
  Write-Host ('[headfix] ' + $cw + 'x' + $ch + ' @' + $cx + ',' + $cy + ' -> ' + $uw + 'x' + $uh + ' steps ' + $st + ' denoise ' + $dn)
  return @('hf_cmp', 0)
}
function Add-Final($wf, $b, [string]$last, $seed, $model, $fC, [string]$fS, [string]$fD) {
  if (-not ($b.finalW -and $b.finalH)) { return $last }
  $fN = 12; if ($b.finalSteps) { $fN = [int]$b.finalSteps }
  $wf['fdec'] = @{ class_type = 'VAEDecode'; inputs = @{ samples = @($last, 0); vae = @('ckpt', 2) } }
  $wf['fup'] = @{ class_type = 'ImageScale'; inputs = @{ image = @('fdec', 0); upscale_method = 'lanczos'; width = [int]$b.finalW; height = [int]$b.finalH; crop = 'disabled' } }
  $wf['fenc'] = @{ class_type = 'VAEEncodeTiled'; inputs = @{ pixels = @('fup', 0); vae = @('ckpt', 2); tile_size = 1024; overlap = 64; temporal_size = 64; temporal_overlap = 8 } }
  $wf['ks3'] = @{ class_type = 'KSampler'; inputs = @{ seed = ($seed + 2); steps = $fN; cfg = $fC; sampler_name = $fS; scheduler = $fD; denoise = 0.3; model = $model; positive = @('pos', 0); negative = @('neg', 0); latent_image = @('fenc', 0) } }
  Write-Host ('[final] ' + $b.finalW + 'x' + $b.finalH + ' steps ' + $fN)
  return 'ks3'
}
function Dec-Node($wf, [string]$last) {
  if ($last -eq 'ks3') { $wf['dec'] = @{ class_type = 'VAEDecodeTiled'; inputs = @{ samples = @('ks3', 0); vae = @('ckpt', 2); tile_size = 1024; overlap = 64; temporal_size = 64; temporal_overlap = 8 } } }
  else { $wf['dec'] = @{ class_type = 'VAEDecode'; inputs = @{ samples = @($last, 0); vae = @('ckpt', 2) } } }
}
function Hooks-Ok {
  if ($null -ne $script:Hooks) { return $script:Hooks }
  try { $j = Invoke-RestMethod -Uri ($script:Comfy + '/object_info/CreateHookLora') -TimeoutSec 10; $script:Hooks = [bool]($j.CreateHookLora) } catch { $script:Hooks = $false }
  if (-not $script:Hooks) { Write-Host '[warn] ComfyUI has no hook LoRA nodes - duo images will skip LoRAs. Update ComfyUI.' }
  return $script:Hooks
}
function Build-DuoWorkflow($b, [string]$ckpt) {
  $seed = Get-Random -Minimum 1 -Maximum 2147483647
  $W = [math]::Max([int]$cfg.height, [int]$cfg.width); $H = [math]::Min([int]$cfg.height, [int]$cfg.width)
  if ($b.width -and $b.height) { $W = [math]::Max([int]$b.width, [int]$b.height); $H = [math]::Min([int]$b.width, [int]$b.height) }
  $half = [int][math]::Floor($W / 2)
  $hooks = Hooks-Ok
  $dS = [string]$cfg.sampler; $dC = [string]$cfg.scheduler; $dN = [int]$cfg.steps; $dScale = 1.5; $dN2 = [math]::Max(12, [int][math]::Round([int]$cfg.steps * 0.7)); $dDen = 0.45
  $dCfg = [double]$cfg.cfg; if ($b.ks -and $b.ks.sampler) { $dCfg = [double]$b.ks.cfg }
  if ($b.duo -and $b.duo.sampler) { $dS = [string]$b.duo.sampler; $dC = [string]$b.duo.scheduler; $dN = [int]$b.duo.steps; if ($b.duo.scale) { $dScale = [double]$b.duo.scale }; if ($b.duo.steps2) { $dN2 = [int]$b.duo.steps2 }; if ($b.duo.denoise) { $dDen = [double]$b.duo.denoise } }
  $wf = [ordered]@{}
  $wf['ckpt'] = @{ class_type = 'CheckpointLoaderSimple'; inputs = @{ ckpt_name = $ckpt } }
  $wf['lat'] = @{ class_type = 'EmptyLatentImage'; inputs = @{ width = $W; height = $H; batch_size = 1 } }
  $wf['m0'] = @{ class_type = 'SolidMask'; inputs = @{ value = 0.0; width = $W; height = $H } }
  $wf['m1'] = @{ class_type = 'SolidMask'; inputs = @{ value = 1.0; width = $half; height = $H } }
  $wf['mH'] = @{ class_type = 'MaskComposite'; inputs = @{ destination = @('m0', 0); source = @('m1', 0); x = 0; y = 0; operation = 'add' } }
  $wf['mA'] = @{ class_type = 'FeatherMask'; inputs = @{ mask = @('mH', 0); left = 0; top = 0; right = [int][math]::Round($W * 0.09); bottom = 0 } }
  $wf['mB'] = @{ class_type = 'InvertMask'; inputs = @{ mask = @('mA', 0) } }
  $wf['mAll'] = @{ class_type = 'SolidMask'; inputs = @{ value = 1.0; width = $W; height = $H } }
  $clip = @('ckpt', 1); $dModel = @('ckpt', 0)
  if ($b.styleLora -and $b.styleLora.name) { $wf['style'] = @{ class_type = 'LoraLoaderModelOnly'; inputs = @{ model = @('ckpt', 0); lora_name = [string]$b.styleLora.name; strength_model = [double]$b.styleLora.strength } }; $dModel = @('style', 0) }
  if ([int]$cfg.clipSkip -gt 1) { $wf['skip'] = @{ class_type = 'CLIPSetLastLayer'; inputs = @{ clip = $clip; stop_at_clip_layer = -[int]$cfg.clipSkip } }; $clip = @('skip', 0) }
  $mk = if ($b.swap) { @('mB', 'mA') } else { @('mA', 'mB') }
  $i = 0
  foreach ($r in @($b.regions)) {
    $cl = $clip
    $prev = $null; $j = 0
    if ($hooks) {
      foreach ($l in @(@($r.lora) + @($r.loras))) {
        if (-not $l -or -not $l.name) { continue }
        $hid = 'hk' + $i + '_' + $j; $j++
        $inp = @{ lora_name = [string]$l.name; strength_model = [double]$l.strength; strength_clip = [double]$l.strength }
        if ($prev) { $inp['prev_hooks'] = @($prev, 0) }
        $wf[$hid] = @{ class_type = 'CreateHookLora'; inputs = $inp }
        $prev = $hid
      }
    }
    if ($prev) {
      $wf['cl' + $i] = @{ class_type = 'SetClipHooks'; inputs = @{ clip = $clip; apply_to_conds = $true; schedule_clip = $false; hooks = @($prev, 0) } }
      $cl = @(('cl' + $i), 0)
    }
    $wf['p' + $i] = @{ class_type = 'CLIPTextEncode'; inputs = @{ text = [string]$r.prompt; clip = $cl } }
    $wf['n' + $i] = @{ class_type = 'CLIPTextEncode'; inputs = @{ text = [string]$r.negativePrompt; clip = $cl } }
    $i++
    if ($i -ge 2) { break }
  }
  $hasBase = [bool]($b.base -and $b.base.prompt)
  if ($hasBase) {
    $wf['pb'] = @{ class_type = 'CLIPTextEncode'; inputs = @{ text = [string]$b.base.prompt; clip = $clip } }
    $wf['nb'] = @{ class_type = 'CLIPTextEncode'; inputs = @{ text = [string]$b.base.negativePrompt; clip = $clip } }
  }
  $pK = if ($hasBase) { 'pAB' } else { 'pos' }; $nK = if ($hasBase) { 'nAB' } else { 'neg' }
  if ($hooks) {
    $wf['pA'] = @{ class_type = 'ConditioningSetProperties'; inputs = @{ cond_NEW = @('p0', 0); strength = 1.0; set_cond_area = 'default'; mask = @($mk[0], 0) } }
    $wf[$pK] = @{ class_type = 'ConditioningSetPropertiesAndCombine'; inputs = @{ cond = @('pA', 0); cond_NEW = @('p1', 0); strength = 1.0; set_cond_area = 'default'; mask = @($mk[1], 0) } }
    $wf['nA'] = @{ class_type = 'ConditioningSetProperties'; inputs = @{ cond_NEW = @('n0', 0); strength = 1.0; set_cond_area = 'default'; mask = @($mk[0], 0) } }
    $wf[$nK] = @{ class_type = 'ConditioningSetPropertiesAndCombine'; inputs = @{ cond = @('nA', 0); cond_NEW = @('n1', 0); strength = 1.0; set_cond_area = 'default'; mask = @($mk[1], 0) } }
    if ($hasBase) {
      $wf['pLate0'] = @{ class_type = 'ConditioningSetPropertiesAndCombine'; inputs = @{ cond = @('pAB', 0); cond_NEW = @('pb', 0); strength = 0.6; set_cond_area = 'default'; mask = @('mAll', 0) } }
      $wf['neg'] = @{ class_type = 'ConditioningSetPropertiesAndCombine'; inputs = @{ cond = @('nAB', 0); cond_NEW = @('nb', 0); strength = 0.6; set_cond_area = 'default'; mask = @('mAll', 0) } }
    }
  } else {
    $wf['pA'] = @{ class_type = 'ConditioningSetMask'; inputs = @{ conditioning = @('p0', 0); mask = @($mk[0], 0); strength = 1.0; set_cond_area = 'default' } }
    $wf['pB'] = @{ class_type = 'ConditioningSetMask'; inputs = @{ conditioning = @('p1', 0); mask = @($mk[1], 0); strength = 1.0; set_cond_area = 'default' } }
    $wf[$pK] = @{ class_type = 'ConditioningCombine'; inputs = @{ conditioning_1 = @('pA', 0); conditioning_2 = @('pB', 0) } }
    $wf['nA'] = @{ class_type = 'ConditioningSetMask'; inputs = @{ conditioning = @('n0', 0); mask = @($mk[0], 0); strength = 1.0; set_cond_area = 'default' } }
    $wf['nB'] = @{ class_type = 'ConditioningSetMask'; inputs = @{ conditioning = @('n1', 0); mask = @($mk[1], 0); strength = 1.0; set_cond_area = 'default' } }
    $wf[$nK] = @{ class_type = 'ConditioningCombine'; inputs = @{ conditioning_1 = @('nA', 0); conditioning_2 = @('nB', 0) } }
    if ($hasBase) {
      $wf['pbm'] = @{ class_type = 'ConditioningSetMask'; inputs = @{ conditioning = @('pb', 0); mask = @('mAll', 0); strength = 0.6; set_cond_area = 'default' } }
      $wf['nbm'] = @{ class_type = 'ConditioningSetMask'; inputs = @{ conditioning = @('nb', 0); mask = @('mAll', 0); strength = 0.6; set_cond_area = 'default' } }
      $wf['pLate0'] = @{ class_type = 'ConditioningCombine'; inputs = @{ conditioning_1 = @('pAB', 0); conditioning_2 = @('pbm', 0) } }
      $wf['neg'] = @{ class_type = 'ConditioningCombine'; inputs = @{ conditioning_1 = @('nAB', 0); conditioning_2 = @('nbm', 0) } }
    }
  }
  if ($hasBase) {
    $wf['pEarly'] = @{ class_type = 'ConditioningSetTimestepRange'; inputs = @{ conditioning = @('pb', 0); start = 0.0; end = 0.3 } }
    $wf['pLate'] = @{ class_type = 'ConditioningSetTimestepRange'; inputs = @{ conditioning = @('pLate0', 0); start = 0.3; end = 1.0 } }
    $wf['pos'] = @{ class_type = 'ConditioningCombine'; inputs = @{ conditioning_1 = @('pEarly', 0); conditioning_2 = @('pLate', 0) } }
  }
  $wf['ks'] = @{ class_type = 'KSampler'; inputs = @{ seed = $seed; steps = $dN; cfg = $dCfg; sampler_name = $dS; scheduler = $dC; denoise = 1.0; model = $dModel; positive = @('pos', 0); negative = @('neg', 0); latent_image = @('lat', 0) } }
  $last = 'ks'
  if ($b.hires) {
    $wf['up'] = @{ class_type = 'LatentUpscaleBy'; inputs = @{ samples = @('ks', 0); upscale_method = 'bislerp'; scale_by = $dScale } }
    $wf['ks2'] = @{ class_type = 'KSampler'; inputs = @{ seed = ($seed + 1); steps = $dN2; cfg = $dCfg; sampler_name = $dS; scheduler = $dC; denoise = $dDen; model = $dModel; positive = @('pos', 0); negative = @('neg', 0); latent_image = @('up', 0) } }
    $last = 'ks2'
  }
  $last = Add-Final $wf $b $last $seed $dModel $dCfg $dS $dC
  Dec-Node $wf $last
  $wf['save'] = @{ class_type = 'SaveImage'; inputs = @{ filename_prefix = 'channel/duo'; images = @('dec', 0) } }
  return $wf
}
function Rel([string]$talent, [string]$file) { return '/images/' + $talent + '/' + $file }

function Nai-Body($b) {
  $n = $b.nai
  $w = 832; $h = 1216
  if ($b.width -and $b.height) { $w = [int]$b.width; $h = [int]$b.height }
  $w = [int]([Math]::Round($w / 64.0) * 64); $h = [int]([Math]::Round($h / 64.0) * 64)
  $model = [string]$n.model; if (-not $model) { $model = 'nai-diffusion-4-5-full' }
  $steps = 23; if ($n.steps) { $steps = [int]$n.steps }
  $scale = 5.0; if ($n.scale) { $scale = [double]$n.scale }
  $sampler = 'k_euler_ancestral'; if ($n.sampler) { $sampler = [string]$n.sampler }
  $pos = [string]$b.prompt; $neg = [string]$b.negativePrompt
  $prm = [ordered]@{ width = $w; height = $h; scale = $scale; sampler = $sampler; steps = $steps; n_samples = 1; seed = (Get-Random -Minimum 1 -Maximum 2147483647); ucPreset = 0; qualityToggle = $true; sm = $false; sm_dyn = $false; dynamic_thresholding = $false; cfg_rescale = 0; noise_schedule = 'karras'; negative_prompt = $neg; legacy = $false; add_original_image = $false; params_version = 3 }
  if ($model -match '^nai-diffusion-(4|5|[6-9])') {
    $prm['v4_prompt'] = @{ caption = @{ base_caption = $pos; char_captions = @() }; use_coords = $false; use_order = $true }
    $prm['v4_negative_prompt'] = @{ caption = @{ base_caption = $neg; char_captions = @() }; legacy_uc = $false }
    $prm['legacy_v3_extend'] = $false
  }
  if ([string]$n.fmt -eq 'webp') { $prm['image_format'] = 'webp' }
  return [ordered]@{ input = $pos; model = $model; action = 'generate'; parameters = $prm }
}
function Start-Nai($ctx, $b, [string]$talent, [string]$file, [string]$path, [string]$dir) {
  $tok = ([string]$b.nai.token).Trim()
  if (-not $tok) { Send $ctx 400 @{ error = 'NovelAI token is empty - put it in the game settings and save' }; return }
  if (-not $script:Http) {
    Add-Type -AssemblyName System.Net.Http
    Add-Type -AssemblyName System.IO.Compression
    try { [Net.ServicePointManager]::SecurityProtocol = [Net.ServicePointManager]::SecurityProtocol -bor [Net.SecurityProtocolType]::Tls12 } catch {}
    $script:Http = New-Object System.Net.Http.HttpClient
    $script:Http.Timeout = [TimeSpan]::FromSeconds(180)
  }
  $json = (Nai-Body $b) | ConvertTo-Json -Depth 10 -Compress
  $msg = New-Object System.Net.Http.HttpRequestMessage([System.Net.Http.HttpMethod]::Post, 'https://image.novelai.net/ai/generate-image')
  $msg.Headers.Authorization = New-Object System.Net.Http.Headers.AuthenticationHeaderValue('Bearer', $tok)
  $msg.Content = New-Object System.Net.Http.StringContent($json, [System.Text.Encoding]::UTF8, 'application/json')
  $id = 'nai_' + [guid]::NewGuid().ToString('N')
  $jobs[$id] = @{ talent = $talent; file = $file; path = $path; dir = $dir; status = 'queued'; nai = $script:Http.SendAsync($msg) }
  Write-Host ("[nai] " + $talent + " " + $file)
  Send $ctx 200 @{ promptId = $id; status = 'queued' }
}
function Nai-Status($ctx, [string]$id, $j) {
  $t = $j.nai
  if (-not $t.IsCompleted) { Send $ctx 202 @{ promptId = $id; status = 'processing' }; return }
  $err = $null
  try {
    if ($t.IsFaulted -or $t.IsCanceled) { $err = 'could not reach NovelAI'; if ($t.Exception) { $err = $err + ': ' + $t.Exception.GetBaseException().Message } }
    else {
      $resp = $t.Result
      $bytes = $resp.Content.ReadAsByteArrayAsync().Result
      $code = [int]$resp.StatusCode
      if ($code -lt 200 -or $code -ge 300) {
        $txt = [System.Text.Encoding]::UTF8.GetString($bytes); if ($txt.Length -gt 200) { $txt = $txt.Substring(0, 200) }
        $err = 'NovelAI ' + $code
        if ($code -eq 401) { $err = $err + ' (token is wrong)' } elseif ($code -eq 402) { $err = $err + ' (subscription or Anlas needed)' } elseif ($code -eq 429) { $err = $err + ' (too many requests - wait a moment)' }
        $err = $err + ' ' + $txt
      } else {
        if (-not (Test-Path $j.dir)) { New-Item -ItemType Directory -Path $j.dir | Out-Null }
        if ($bytes.Length -gt 4 -and $bytes[0] -eq 0x50 -and $bytes[1] -eq 0x4B) {
          $ms = New-Object System.IO.MemoryStream(,$bytes)
          $zip = New-Object System.IO.Compression.ZipArchive($ms)
          $en = $zip.Entries | Select-Object -First 1
          if (-not $en) { $err = 'NovelAI returned no image' }
          else {
            $zs = $en.Open(); $fo = [System.IO.File]::Create($j.path)
            try { $zs.CopyTo($fo) } finally { $fo.Dispose(); $zs.Dispose() }
          }
          $zip.Dispose(); $ms.Dispose()
        } elseif ($bytes.Length -gt 100) { [System.IO.File]::WriteAllBytes($j.path, $bytes) }
        else { $err = 'NovelAI returned no image' }
      }
    }
  } catch { $err = 'NovelAI result error: ' + $_.Exception.Message }
  if ($err) { $j.status = 'failed'; Write-Host ('[nai] failed: ' + $err); Send $ctx 200 @{ promptId = $id; status = 'failed'; error = $err }; return }
  $j.status = 'completed'; $j.nai = $null
  Write-Host ("[done] " + $j.talent + " " + $j.file)
  Send $ctx 200 @{ promptId = $id; status = 'completed'; imageUrl = (Rel $j.talent $j.file) }
}

function Rewire($wf, [string]$node, [int]$slot, $to, $skip) {
  foreach ($k in @($wf.Keys)) {
    if ($skip -contains $k) { continue }
    $inp = $wf[$k].inputs
    if (-not $inp) { continue }
    foreach ($ik in @($inp.Keys)) {
      $v = $inp[$ik]
      if ($v -is [array] -and $v.Count -eq 2 -and ([string]$v[0]) -eq $node -and ([string]$v[1]) -eq ([string]$slot)) { $inp[$ik] = $to }
    }
  }
}
function Apply-Common($wf, $b) {
  $ls = @(@($b.commonLoras) | Where-Object { $_ -and $_.name })
  if ($ls.Count -eq 0 -or -not $wf.Contains('ckpt')) { return }
  $m = @('ckpt', 0); $c = @('ckpt', 1); $ids = @(); $n = 0
  foreach ($l in $ls) {
    $id = 'cmn' + $n; $n++; $ids += $id
    $st = 0.8; if ($l.strength -ne $null) { $st = [double]$l.strength }
    $wf[$id] = @{ class_type = 'LoraLoader'; inputs = @{ model = $m; clip = $c; lora_name = [string]$l.name; strength_model = $st; strength_clip = $st } }
    $m = @($id, 0); $c = @($id, 1)
  }
  Rewire $wf 'ckpt' 0 $m $ids
  Rewire $wf 'ckpt' 1 $c $ids
  Write-Host ('[lora] common x' + $ls.Count)
}
function Apply-Anima($wf, $b) {
  $a = $b.anima
  if (-not ($a -and $a.unet -and $a.clip -and $a.vae)) { return }
  $t = 'stable_diffusion'; if ($a.clipType) { $t = [string]$a.clipType }
  if ([string]$a.unet -like '*.gguf') { $wf['au'] = @{ class_type = 'UnetLoaderGGUF'; inputs = @{ unet_name = [string]$a.unet } } }
  else { $wf['au'] = @{ class_type = 'UNETLoader'; inputs = @{ unet_name = [string]$a.unet; weight_dtype = 'default' } } }
  if ([string]$a.clip -like '*.gguf') { $wf['ac'] = @{ class_type = 'CLIPLoaderGGUF'; inputs = @{ clip_name = [string]$a.clip; type = $t } } }
  else { $wf['ac'] = @{ class_type = 'CLIPLoader'; inputs = @{ clip_name = [string]$a.clip; type = $t } } }
  $wf['av'] = @{ class_type = 'VAELoader'; inputs = @{ vae_name = [string]$a.vae } }
  if ($wf.Contains('skip')) { $src = $wf['skip'].inputs.clip; $wf.Remove('skip'); Rewire $wf 'skip' 0 $src @() }
  Rewire $wf 'ckpt' 0 @('au', 0) @()
  Rewire $wf 'ckpt' 1 @('ac', 0) @()
  Rewire $wf 'ckpt' 2 @('av', 0) @()
  if ($wf.Contains('ckpt')) { $wf.Remove('ckpt') }
  Write-Host ('[anima] ' + [string]$a.unet)
}

function Set-Webp($wf, $b) {
  if ([string]$b.format -ne 'webp') { return }
  $sv = $wf['save']; if (-not $sv) { return }
  $q = 90; if ($b.webpQ) { $q = [int]$b.webpQ }; if ($q -lt 50) { $q = 50 }; if ($q -gt 100) { $q = 100 }
  $wf['save'] = @{ class_type = 'SaveAnimatedWEBP'; inputs = @{ filename_prefix = $sv.inputs.filename_prefix; images = $sv.inputs.images; fps = 6.0; lossless = $false; quality = $q; method = 'default' } }
}
function On-Generate($ctx) {
  $reader = New-Object System.IO.StreamReader($ctx.Request.InputStream, [System.Text.Encoding]::UTF8)
  $b = $reader.ReadToEnd() | ConvertFrom-Json
  $talent = Safe ([string]$b.talentName); if (-not $talent) { $talent = 'unknown' }
  $type = Safe ([string]$b.imageType); if (-not $type) { $type = 'cg' }
  $loraTxt = (@($b.charLoras) | ForEach-Object { if ($_) { "$($_.name):$($_.strength)" } }) -join '|'
  $hash = if ($b.promptHash) { Safe ([string]$b.promptHash) } else { Hash ("$($b.prompt)|$($b.negativePrompt)|$loraTxt|$($cfg.checkpoint)") }
  if ($b.pose -and $b.pose.name) {
    if (-not $script:Comfy) { $script:Comfy = Find-Comfy }
    if (-not ($script:Comfy -and (Get-CN) -and (Test-Path (Join-Path $PoseDir ([string]$b.pose.name))))) { $hash = $hash + '_nocn' }
  }
  $ext = 'png'; if ($b.nai -and [string]$b.nai.fmt -eq 'webp') { $ext = 'webp' }; if (-not $b.nai -and [string]$b.format -eq 'webp') { $ext = 'webp' }
  $file = "${type}_$hash.$ext"
  $dir = Join-Path $ImgDir $talent
  $path = Join-Path $dir $file
  if (Test-Path $path) { Send $ctx 200 @{ promptId = "cached_$hash"; status = 'completed'; cached = $true; imageUrl = (Rel $talent $file) }; return }
  if ($b.nai) { Start-Nai $ctx $b $talent $file $path $dir; return }
  if (-not $script:Comfy) { $script:Comfy = Find-Comfy }
  if (-not $script:Comfy) { Send $ctx 503 @{ error = 'ComfyUI is not running (tried 8188, 8000)' }; return }
  if ($b.anima -and -not ($b.anima.unet -and $b.anima.clip -and $b.anima.vae)) { Send $ctx 400 @{ error = 'Anima: pick model / text encoder / VAE in the game settings' }; return }
  $ck = Get-Ckpt
  if ($b.anima -and (([string]$b.anima.unet -like '*.gguf' -and -not $script:GgufUnet) -or ([string]$b.anima.clip -like '*.gguf' -and -not $script:GgufClip))) { Send $ctx 400 @{ error = 'Anima: .gguf files need the ComfyUI-GGUF custom node (UnetLoaderGGUF / CLIPLoaderGGUF) in ComfyUI' }; return }
  if ($b.checkpoint -and ((-not $script:Models) -or ($script:Models.checkpoints -contains [string]$b.checkpoint))) { $ck = [string]$b.checkpoint }
  $wf = if ($b.regions) { Build-DuoWorkflow $b $ck } else { Build-Workflow $b $ck }
  Apply-Common $wf $b
  if ($b.anima) { Apply-Anima $wf $b }
  Set-Webp $wf $b
  $body = @{ prompt = $wf; client_id = 'channel-easygen' } | ConvertTo-Json -Depth 14 -Compress
  try {
    $r = Invoke-RestMethod -Uri ($script:Comfy + '/prompt') -Method Post -ContentType 'application/json; charset=utf-8' -Body ([System.Text.Encoding]::UTF8.GetBytes($body)) -TimeoutSec 30
  } catch { Send $ctx 502 @{ error = ('ComfyUI refused: ' + $_.Exception.Message) }; return }
  $jobs[$r.prompt_id] = @{ talent = $talent; file = $file; path = $path; dir = $dir; status = 'queued' }
  Write-Host ("[gen] " + $talent + " " + $file)
  Send $ctx 200 @{ promptId = $r.prompt_id; status = 'queued' }
}
function On-Status($ctx, [string]$id) {
  if ($id -like 'cached_*') { Send $ctx 200 @{ promptId = $id; status = 'completed' }; return }
  $j = $jobs[$id]
  if (-not $j) { Send $ctx 404 @{ error = 'unknown promptId' }; return }
  if ($j.status -eq 'completed') { Send $ctx 200 @{ promptId = $id; status = 'completed'; imageUrl = (Rel $j.talent $j.file) }; return }
  if ($j.status -eq 'failed') { Send $ctx 200 @{ promptId = $id; status = 'failed'; error = 'failed' }; return }
  if ($j.nai) { Nai-Status $ctx $id $j; return }
  try {
    $h = Invoke-RestMethod -Uri ($script:Comfy + '/history/' + $id) -TimeoutSec 10
    $it = $h.$id
    if ($it) {
      if ($it.status -and $it.status.status_str -eq 'error') { $j.status = 'failed'; Send $ctx 200 @{ promptId = $id; status = 'failed'; error = 'ComfyUI render failed' }; return }
      foreach ($p in $it.outputs.PSObject.Properties) {
        $imgs = $p.Value.images
        if ($imgs -and $imgs.Count -gt 0) {
          $im = $imgs[0]
          if (-not (Test-Path $j.dir)) { New-Item -ItemType Directory -Path $j.dir | Out-Null }
          $u = $script:Comfy + '/view?filename=' + [uri]::EscapeDataString($im.filename) + '&subfolder=' + [uri]::EscapeDataString([string]$im.subfolder) + '&type=' + [uri]::EscapeDataString([string]$im.type)
          $wc = New-Object System.Net.WebClient; try { $wc.DownloadFile($u, $j.path) } finally { $wc.Dispose() }
          $j.status = 'completed'
          Write-Host ("[done] " + $j.talent + " " + $j.file)
          Send $ctx 200 @{ promptId = $id; status = 'completed'; imageUrl = (Rel $j.talent $j.file) }; return
        }
      }
    }
  } catch {}
  Send $ctx 202 @{ promptId = $id; status = 'processing' }
}

$listener = New-Object System.Net.HttpListener
$listener.Prefixes.Add("http://localhost:$Port/")
$listener.Prefixes.Add("http://127.0.0.1:$Port/")
try { $listener.Start() } catch {
  $listener = New-Object System.Net.HttpListener
  $listener.Prefixes.Add("http://localhost:$Port/")
  $listener.Start()
}
Write-Host "CHANNEL EasyGen  http://localhost:$Port/"
Write-Host ("ComfyUI: " + $(if ($script:Comfy) { $script:Comfy } else { 'not found yet (start ComfyUI, it will be found on first picture)' }))
$script:LS = LoadLs
Write-Host "Images: $ImgDir"
Write-Host ("Saves:  " + $SaveDir + "  (keys: " + $script:LS.Count + ")")
Write-Host "Keep this window open while playing."
if ($args -notcontains '-nobrowser') { Start-Process "http://localhost:$Port/" }

while ($listener.IsListening) {
  $ctx = $listener.GetContext()
  try {
    $req = $ctx.Request
    $ctx.Response.Headers.Add('Access-Control-Allow-Origin', '*')
    if ($req.HttpMethod -eq 'OPTIONS') {
      $ctx.Response.Headers.Add('Access-Control-Allow-Methods', 'GET, POST, OPTIONS')
      $ctx.Response.Headers.Add('Access-Control-Allow-Headers', 'Content-Type')
      $ctx.Response.StatusCode = 204; $ctx.Response.Close(); continue
    }
    $p = [uri]::UnescapeDataString($req.Url.AbsolutePath)
    if ($p -eq '/' -or $p -eq '/index.html') { SendGame $ctx }
    elseif ($p.StartsWith('/api/disk-ls/')) {
      $key = [uri]::UnescapeDataString($p.Substring(13))
      if ($req.HttpMethod -eq 'PUT' -or $req.HttpMethod -eq 'POST') {
        $val = ReadBody $ctx
        $script:LS[$key] = $val
        WriteAtomic (LsFile $key) $val ($val.Length -gt 100000)
        Send $ctx 200 @{ ok = $true }
      } elseif ($req.HttpMethod -eq 'DELETE') {
        $script:LS.Remove($key) | Out-Null
        $f = LsFile $key; if (Test-Path $f) { Remove-Item $f -Force }
        Send $ctx 200 @{ ok = $true }
      } else { Send $ctx 405 @{ error = 'method' } }
    }
    elseif ($p -eq '/api/disk/saves') {
      $all = @(Get-ChildItem $SlotDir -Filter *.json -ErrorAction SilentlyContinue | ForEach-Object { $_.BaseName })
      Send $ctx 200 @{ slots = $all }
    }
    elseif ($p.StartsWith('/api/disk/saves/')) {
      $id = [uri]::UnescapeDataString($p.Substring(16))
      if ($id -notmatch '^[A-Za-z0-9_-]{1,80}$') { Send $ctx 400 @{ error = 'bad id' } }
      else {
        $f = Join-Path $SlotDir ($id + '.json')
        if ($req.HttpMethod -eq 'GET') {
          if (Test-Path $f) { SendFile $ctx $f } else { Send $ctx 404 @{ error = 'none' } }
        } elseif ($req.HttpMethod -eq 'PUT' -or $req.HttpMethod -eq 'POST') {
          $val = ReadBody $ctx
          $good = $true
          try { $null = ConvertFrom-Json $val } catch { $good = $false }
          if ($good) { WriteAtomic $f $val $true; Send $ctx 200 @{ ok = $true } } else { Send $ctx 400 @{ error = 'bad json' } }
        } elseif ($req.HttpMethod -eq 'DELETE') {
          if (Test-Path $f) { Remove-Item $f -Force }
          Send $ctx 200 @{ ok = $true }
        } else { Send $ctx 405 @{ error = 'method' } }
      }
    }
    elseif ($p -eq '/api/image/generate' -and $req.HttpMethod -eq 'POST') { On-Generate $ctx }
    elseif ($p.StartsWith('/api/image/status/')) { On-Status $ctx $p.Substring(18) }
    elseif ($p -eq '/api/settings/models') { $m = Get-Models; if ($m) { Send $ctx 200 @{ checkpoints = $m.checkpoints; loras = $m.loras; samplers = $m.samplers; schedulers = $m.schedulers; unets = $m.unets; clips = $m.clips; clipTypes = $m.clipTypes; vaes = $m.vaes; comfy = $script:Comfy; duo = (Hooks-Ok) } } else { Send $ctx 503 @{ error = 'ComfyUI is not running'; checkpoints = @(); loras = @() } } }
    elseif ($p -eq '/api/health') { Send $ctx 200 @{ ok = $true; comfy = $script:Comfy } }
    elseif ($p.StartsWith('/images/')) {
      $rel = $p.Substring(8) -replace '/', '\'
      if ($rel -match '\.\.') { Send $ctx 403 @{ error = 'no' } } else { SendFile $ctx (Join-Path $ImgDir $rel) }
    }
    else { Send $ctx 404 @{ error = 'not found' } }
  } catch {
    try { Send $ctx 500 @{ error = $_.Exception.Message } } catch {}
  }
}
