$ErrorActionPreference = 'Stop'
$root = Split-Path -Parent $MyInvocation.MyCommand.Path
$dataDir = Join-Path $root '日数据'
$out = Join-Path $root 'ACC运营看板.html'
$files = @(Get-ChildItem -LiteralPath $dataDir -Filter '*.csv' -File | Sort-Object Name)
if ($files.Count -eq 0) {
  Write-Host '请先把 Amazon ACC CSV 放入“日数据”文件夹。'
  Read-Host '按 Enter 退出'
  exit 1
}
$node = (Get-Command node.exe -ErrorAction SilentlyContinue).Source
if (-not $node) { $node = 'C:\Users\Administrator\.cache\codex-runtimes\codex-primary-runtime\dependencies\node\bin\node.exe' }
Write-Host ('正在合并 ' + $files.Count + ' 个 CSV 文件。')
& $node (Join-Path $root 'build.cjs') @($files.FullName) $out
if ($LASTEXITCODE -ne 0) { throw '看板生成失败。请把错误信息发给我。' }
Copy-Item -LiteralPath $out -Destination (Join-Path $root 'index.html') -Force
Write-Host ('已更新：' + $out)
Write-Host '下一步：把 index.html、ACC运营看板.html 和 acc-data.js 上传到 GitHub，公开网址会更新。'
Read-Host '按 Enter 退出'
