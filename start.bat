@echo off
rem Starts the app. The first run installs everything and trains the model: it takes several minutes.
cd /d "%~dp0"

if not exist .venv\Scripts\python.exe (
  where py >nul 2>nul
  if errorlevel 1 ( python -m venv .venv ) else ( py -m venv .venv )
  if errorlevel 1 goto nopython
)

rem If the package list changed, install what's new
fc /b requirements.txt .venv\requirements.txt >nul 2>nul
if errorlevel 1 (
  .venv\Scripts\python -m pip install -r requirements.txt
  if errorlevel 1 goto failed
  copy /y requirements.txt .venv\requirements.txt >nul
)

if not exist .venv\spacy-ready.txt (
  echo.
  echo Installing the Spanish spaCy model, about 500 MB...
  .venv\Scripts\python -m pip install spacy
  .venv\Scripts\python -m spacy download es_core_news_lg
  if errorlevel 1 echo spaCy could not be installed. The app works without it, but it is less accurate.
  echo ok> .venv\spacy-ready.txt
)

rem If the examples changed, the model studies again
set train=no
if not exist classifier\model.joblib set train=yes
fc /b classifier\titles.csv .venv\titles.csv >nul 2>nul
if errorlevel 1 set train=yes
if %train%==yes (
  .venv\Scripts\python -m classifier.train
  if errorlevel 1 goto failed
  copy /y classifier\titles.csv .venv\titles.csv >nul
)

echo.
echo Starting... it opens by itself in a few seconds: http://127.0.0.1:8000  To stop it: Ctrl+C
rem Waits for the model to load before opening the browser
start "" /min cmd /c "timeout /t 12 /nobreak >nul & start http://127.0.0.1:8000"
.venv\Scripts\python -m uvicorn server.main:app --reload --reload-dir server --reload-dir classifier --reload-dir catalog
goto :eof

:nopython
echo Python was not found. Install it from https://www.python.org/downloads/ and check "Add python.exe to PATH".
pause
goto :eof

:failed
echo Something failed. The error is above.
pause
