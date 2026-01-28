@echo off
echo ============================================
echo Reflow App - Local Development Server
echo ============================================
echo.
echo Starting local server on port 8000...
echo.
echo Once started, open your browser and visit:
echo http://localhost:8000
echo.
echo Press Ctrl+C to stop the server
echo.
echo ============================================
echo.

REM Try Python first
python --version >nul 2>&1
if %errorlevel% equ 0 (
    echo Using Python server...
    python -m http.server 8000
    goto :end
)

REM Try Python3
python3 --version >nul 2>&1
if %errorlevel% equ 0 (
    echo Using Python3 server...
    python3 -m http.server 8000
    goto :end
)

REM Try PHP
php --version >nul 2>&1
if %errorlevel% equ 0 (
    echo Using PHP server...
    php -S localhost:8000
    goto :end
)

REM No server found
echo ERROR: No suitable server found!
echo.
echo Please install one of the following:
echo - Python (recommended): https://www.python.org/downloads/
echo - PHP: https://www.php.net/downloads
echo - Node.js (then run: npx serve)
echo.
pause
goto :end

:end
