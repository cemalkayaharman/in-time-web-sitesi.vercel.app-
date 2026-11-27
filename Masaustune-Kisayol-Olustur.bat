@echo off
chcp 65001 >nul
title OtoRezerv Pro Masaustu Kisayolu Olusturucu
echo Masaustune kisayol olusturuluyor...

powershell -NoProfile -ExecutionPolicy Bypass -Command "$ws = New-Object -ComObject WScript.Shell; $desktop = [Environment]::GetFolderPath('Desktop'); $s = $ws.CreateShortcut((Join-Path $desktop 'OtoRezerv Pro (Rent A Car).lnk')); $s.TargetPath = (Join-Path '%~dp0' 'Baslat.bat'); $s.WorkingDirectory = '%~dp0'; $s.IconLocation = (Join-Path '%~dp0' 'icon-192.png'); $s.Save(); Write-Host 'Masaustune OtoRezerv Pro (Rent A Car) kisayolu basariyla olusturuldu!' -ForegroundColor Green"
