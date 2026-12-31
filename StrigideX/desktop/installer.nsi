Unicode True
RequestExecutionLevel user
Name "StrigideX Control Room"
OutFile "StrigideX-3.5.1-Windows-x64.exe"
Icon "icons/icon.ico"
InstallDir "$LOCALAPPDATA\Programs\StrigideX-ControlRoom"
!include "MUI2.nsh"
!define MUI_ICON "icons/icon.ico"
!define MUI_FINISHPAGE_RUN "$INSTDIR\observatory.exe"
!insertmacro MUI_PAGE_WELCOME
!insertmacro MUI_PAGE_LICENSE "NOTICE-PILOT.txt"
!insertmacro MUI_PAGE_COMPONENTS
!insertmacro MUI_PAGE_DIRECTORY
!insertmacro MUI_PAGE_INSTFILES
!insertmacro MUI_PAGE_FINISH
!insertmacro MUI_UNPAGE_CONFIRM
!insertmacro MUI_UNPAGE_INSTFILES
!insertmacro MUI_LANGUAGE "English"
Section "StrigideX Control Room"
  SectionIn RO
  SetOutPath "$INSTDIR"
  File "${OUTDIR}/x86_64-pc-windows-gnu/release/observatory.exe"
  File "${OUTDIR}/x86_64-pc-windows-gnu/release/WebView2Loader.dll"
  File "NOTICES.txt"
  File "SUPABASE-LICENSE.txt"
  WriteUninstaller "$INSTDIR\Uninstall.exe"
  CreateShortcut "$SMPROGRAMS\StrigideX Control Room.lnk" "$INSTDIR\observatory.exe"
  ; Desktop shortcut is optional
  ; CreateShortcut "$DESKTOP\StrigideX Control Room.lnk" "$INSTDIR\observatory.exe"
  WriteRegStr HKCU "Software\Microsoft\Windows\CurrentVersion\Uninstall\StrigideXControlRoom" "DisplayName" "StrigideX Control Room"
  WriteRegStr HKCU "Software\Microsoft\Windows\CurrentVersion\Uninstall\StrigideXControlRoom" "UninstallString" '"$INSTDIR\Uninstall.exe"'
  WriteRegStr HKCU "Software\Microsoft\Windows\CurrentVersion\Uninstall\StrigideXControlRoom" "DisplayVersion" "3.5.1"
  WriteRegStr HKCU "Software\Microsoft\Windows\CurrentVersion\Uninstall\StrigideXControlRoom" "Publisher" "StrigideX"
  WriteRegStr HKCU "Software\Microsoft\Windows\CurrentVersion\Uninstall\StrigideXControlRoom" "DisplayIcon" "$INSTDIR\observatory.exe"
SectionEnd
Section "Desktop shortcut"
  CreateShortcut "$DESKTOP\StrigideX Control Room.lnk" "$INSTDIR\observatory.exe"
SectionEnd
Section "Uninstall"
  Delete "$SMPROGRAMS\StrigideX Control Room.lnk"
  Delete "$DESKTOP\StrigideX Control Room.lnk"
  Delete "$INSTDIR\observatory.exe"
  Delete "$INSTDIR\WebView2Loader.dll"
  Delete "$INSTDIR\NOTICES.txt"
  Delete "$INSTDIR\SUPABASE-LICENSE.txt"
  Delete "$INSTDIR\Uninstall.exe"
  RMDir "$INSTDIR"
  DeleteRegKey HKCU "Software\Microsoft\Windows\CurrentVersion\Uninstall\StrigideXControlRoom"
SectionEnd
