@echo off
echo Creating images folder...
if not exist "images" mkdir images

echo Copying image files...
if exist "..\src\logo.png" (
    copy "..\src\logo.png" "images\"
    echo [OK] logo.png copied
) else (
    echo [ERROR] logo.png not found in ..\src\
)

if exist "..\src\signature.png" (
    copy "..\src\signature.png" "images\"
    echo [OK] signature.png copied
) else (
    echo [ERROR] signature.png not found in ..\src\
)

if exist "..\src\logot.png" (
    copy "..\src\logot.png" "images\"
    echo [OK] logot.png copied
) else (
    echo [ERROR] logot.png not found in ..\src\
)

echo.
echo Done! Images copied to backend\images\
pause
