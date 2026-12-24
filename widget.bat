@echo off
rem Opens the app in a small window, like a widget. Run start.bat first.
start "" msedge --app=http://127.0.0.1:8000/?widget --window-size=400,520
if errorlevel 1 start http://127.0.0.1:8000/?widget
