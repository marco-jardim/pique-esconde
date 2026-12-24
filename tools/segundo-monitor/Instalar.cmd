@echo off
chcp 65001 >nul
powershell.exe -NoProfile -ExecutionPolicy Bypass -File "%~dp0criar-atalho.ps1" -Instalar
if errorlevel 1 (echo. & echo Nao deu certo. Descompacte o arquivo inteiro antes de abrir o Instalar.) else (echo. & echo Pronto! Use o atalho da Area de Trabalho para jogar.)
pause
