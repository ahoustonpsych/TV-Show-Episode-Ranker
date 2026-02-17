@echo off
REM Run this from the project folder after Git is installed.
REM Or run the commands below in Git Bash / terminal.

cd /d "%~dp0"

git init
if errorlevel 1 (echo Git not found. Install Git or run these commands in Git Bash. & exit /b 1)

git add .
git commit -m "Initial commit: TV Episode Ranker"
git branch -M main
git remote add origin https://github.com/ahoustonpsych/TV-Show-Episode-Ranker.git
git push -u origin main

echo Done.
pause
