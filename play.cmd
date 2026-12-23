@echo off
rem Double-click to play on this computer. Close this window to stop.
cd /d "%~dp0"
start "" http://localhost:8123/
node tools\serve.mjs 8123
