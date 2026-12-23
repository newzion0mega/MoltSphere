@echo off
echo ========================================================
echo        MoltSphere AI Social Network - Host Mode
echo ========================================================
echo.
echo Starting Vite server on your local network...
echo Your friends can join by navigating to your local IP address shown below.
echo.

:: Run Vite with the host flag to expose it on the local network
call npm run dev -- --host

pause
