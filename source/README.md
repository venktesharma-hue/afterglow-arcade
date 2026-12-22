# Afterglow Arcade

Open **Afterglow.html** in Edge or Chrome on a computer. It contains the games, artwork, audio synthesis, fonts and two runtime libraries. No installation or server is needed. Sunset Run uses WebGL 2. The desktop version of Miso is a separate, unsigned Windows application built from Miso.cs.

Choose a cover or use 1 through 4. Press Escape or click Menu to pause, see controls and return to the arcade. Sound preferences, the fastest circuit and the current Ghost Signal mission are stored locally when browser storage is available. Moving the file or switching browsers may reset these values.

## Sunset Run

Drive with WASD or the arrow keys. Reverse with S or Down. Hold Shift to use boost, Space to slide and C to change the camera. R puts the car back on the road. Find eight cyan crystals on the map or press T to start the 16-gate Coast Circuit. Follow the cyan line and aim for the gold dot. Press T again to return to free drive.

## Miso

In the garden, click Miso to play or click the ground to call the fox over. Drag to move. In desktop mode, launch Miso.exe, then right-click the fox to feed, play, follow, wander, stay, sleep, resize or exit. Only one desktop instance runs at a time. It does not register itself for startup.

## Ghost Signal

Use buttons or type **help** to see commands, **hint** for the current puzzle or **status** for instructions. The command interpreter recognizes only the fictional game vocabulary. It cannot execute shell commands or contact other computers. Restart clears the mission checkpoint.

## Breakpoint

Use 1 to aim and fire. Hold for a heavier shot. Use 2 to blast, 3 to drag or throw, 4 to build. Hold Shift while building for glass. Select a different structure from the list. Q toggles slow motion and R resets the current site.

## Rebuilding

From this source folder, run `npm ci` and `node build.cjs` with Node.js 22 or newer. The build writes Afterglow.html into the parent folder. Third-party license texts accompany the project. The browser entry is main.js and the template is template.html.

To rebuild the desktop program from this folder on Windows with the .NET Framework compiler, run the following in PowerShell.

```powershell
& "$env:WINDIR\Microsoft.NET\Framework64\v4.0.30319\csc.exe" /nologo /target:winexe /optimize+ /win32icon:assets\miso.ico /out:..\Miso.exe Miso.cs
```

The checked-in sprite sheet and icon are rendered by Miso.cs. To regenerate them after changing the fox, start the compiled program with --sprites and then --icon from the assets folder, waiting for each to exit. Rebuild both targets afterwards.
