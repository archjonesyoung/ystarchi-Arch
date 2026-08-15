Set WshShell = CreateObject("WScript.Shell")
Set fso = CreateObject("Scripting.FileSystemObject")

' Get project root directory
scriptDir = fso.GetParentFolderName(WScript.ScriptFullName)
rootDir = fso.GetParentFolderName(scriptDir)

' Set current working directory to project root
WshShell.CurrentDirectory = rootDir

' Launch server quietly in background if not already running
WshShell.Run "cmd /c node server.js", 0, False

' Give server a second to initialize
WScript.Sleep 1200

' Open browser to localhost:3000
WshShell.Run "cmd /c start http://localhost:3000", 0, False
