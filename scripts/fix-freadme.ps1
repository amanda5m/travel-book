# 以高完整性寫入 F:\README.md（補登 travel-book 專案）；冪等
$p = 'F:\README.md'
$old = '| `novel_video\` | 小說影片生成 | Python（gen_images.py / make_audio.py / make_video.py） |'
$line = '| `travel-book\` | 多人協作旅遊手冊網站 | Vite+React+TS+Tailwind；git repo：amanda5m/travel-book（GitHub Pages）；2026-12-26 新建；舊 tokyo-2027-travel-web 保留 |'
$c = [System.IO.File]::ReadAllText($p)
if ($c.Contains($line)) {
  'ALREADY'
} else {
  [System.IO.File]::WriteAllText($p, $c.Replace($old, $old + "`n" + $line), (New-Object System.Text.UTF8Encoding $false))
  'INSERTED'
}