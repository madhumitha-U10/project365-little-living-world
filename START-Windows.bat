@echo off
cd /d "%~dp0"
if not exist node_modules\.installed (
  echo First-time setup. This takes a few minutes...
  call npm install || goto :failed
  echo done> node_modules\.installed
)
echo Starting Project 365. Keep this window open while you use it.
call npm run dev -- --port 8080 --open || goto :failed
exit /b 0
:failed
echo.
echo Something went wrong. Take a screenshot of this window.
pause
