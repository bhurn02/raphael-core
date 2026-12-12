# Capturing the two app stills for the promo

The promo needs two clean screenshots of the Claude desktop app with Raphael running. They replace the stand-in in shot 3 (the dive into the app) and shot 5 (the work cues). About 10 minutes.

## 1. Make a safe sample project

Claude will really run on the prompt, so give it a tiny throwaway folder with one failing test. In PowerShell:

```powershell
New-Item -ItemType Directory -Force C:\Temp\promo-demo | Out-Null
Set-Content C:\Temp\promo-demo\math.js "export const add = (a, b) => a - b"
Set-Content C:\Temp\promo-demo\math.test.js "import { add } from './math.js'`nif (add(2, 3) !== 5) throw new Error('add(2, 3) should be 5')"
```

## 2. Set Raphael to the look in the video

The promo shows the gold tier with the Japanese voice. In any Claude session, type each line:

```
/raphael tier raphael
/raphael sensei on
/raphael address sensei
/raphael motion on
/raphael side right
/raphael voice on
/raphael cues on
```

You run English with no address today. Step 6 puts that back.

## 3. Open a clean session

1. In the Claude desktop app, start a **new session in `C:\Temp\promo-demo`**.
2. **Rename the session** to `Promo` (click the title at the top).
3. **Collapse the left sidebar**, so other session names don't show.
4. **Maximize the window.** A bigger window gives sharper stills.
5. Wait for the boot line to finish, so the core is in STANDBY and the band reads 《Notice》 System initialized.

## 4. Still 1: `app-before.png` (the prompt typed, not sent)

1. Type `fix the failing test` in the prompt box. **Don't press Enter.**
2. Press **Win + Shift + S**, choose **Window mode** in the bar at the top, and click the Claude window.
3. Click the notification that appears, then **Save as** `app-before.png` in `C:\System\raphael-core\docs\demo\promo\captures\` (create the `captures` folder if it isn't there).

## 5. Still 2: `app-reading.png` (Raphael reading, a cue in the band)

The cue shows for only a second or two, so use the Snipping Tool's delay:

1. Open the **Snipping Tool** app, choose **Window** mode, and set the **delay to 3 seconds**.
2. Click **New**, then click straight back into Claude and press **Enter** to send the prompt.
3. When the delay ends, click the Claude window. You want the core pulsing and the band showing a 《Notice》 cue such as "Querying repository." or "Searching." If you miss it, press **Esc** in Claude to stop, type the prompt again and retry.
4. Save it as `app-reading.png` in the same `captures` folder.
5. Press **Esc** in Claude to stop the run.

## 6. Put your settings back

```
/raphael sensei off
/raphael address none
```

## Check before you tell me

- [ ] `captures\app-before.png` and `captures\app-reading.png` exist
- [ ] No other session names, file paths or personal text are visible
- [ ] The core is gold and sits in the right margin
- [ ] In `app-reading.png` the band shows a 《Notice》 cue
