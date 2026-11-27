@echo off
chcp 65001 >nul
title OtoRezerv Pro - Rent A Car Yonetim Sistemi
echo =======================================================
echo   OtoRezerv Pro - Rent A Car Sistemi Baslatiliyor...
echo =======================================================
cd /d "%~dp0"
powershell -NoProfile -ExecutionPolicy Bypass -File "%~dp0server.ps1"
if %errorlevel% neq 0 (
    echo.
    echo Bir hata olustu veya sunucu durduruldu.
    pause
)
