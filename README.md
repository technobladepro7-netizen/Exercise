# Training Week

Training Week is a home workout planner for one dumbbell cycle. You train Monday through Sunday.

The same plan lives in two places:

- a website you can open in any browser
- an Android app with a home-screen widget

No account, server, or API key is required. Completed exercises stay on your device.

## Website

Open this file in Chrome, Edge, or Firefox:

`workout-planner/index.html`

You can also double-click it. The page does not need a local server.

From the day bar you can:

- switch between Monday and Sunday without reloading
- open the exercise library
- mark a movement done
- reset the current day
- tap an image for a larger view

Progress is saved in the browser. Clearing site data for that page removes it.

## Android app

The app shows the same plan. It opens on today’s session. The widget on the home screen shows the day and the muscle group, and tapping it opens that workout.

### Run it from Android Studio

1. Install [Android Studio](https://developer.android.com/studio).
2. Choose **File → Open** and select the `android` folder.
3. Let Gradle sync.
4. Connect a phone with USB debugging on, or start an emulator.
5. Press **Run**.

### Add the widget

Long-press the home screen, choose **Widgets**, then **Training Week**, and place **Today’s workout**.

### Install a built APK

A debug APK is created only after you build the app. It is not stored in this repository. After a successful build it is here:

`android/app/build/outputs/apk/debug/app-debug.apk`

Copy that file to the phone and open it. Android may ask you to allow installs from that source.

## Project layout

```
workout-planner/     Website
  index.html
  css/style.css
  js/app.js          Navigation, cards, and saved progress
  js/schedule-data.js  Days, sets, reps, and image names
  assets/exercises/  Demonstration images

android/             Android Studio project
  app/src/main/      App, widget, and a copy of the website
```

The website is the source of the plan. The Android app loads a copy of those same files from its assets folder. If you change the schedule, update `workout-planner/js/schedule-data.js`, then copy the website files into `android/app/src/main/assets/` and run the app again.

Image filenames are listed at the top of `schedule-data.js`. Replace a file in `assets/exercises/` and keep the name, or change the name in that map.

## What is not included

This project does not use a backend, database, or third-party API. Do not commit `.env` files, `android/local.properties`, keystores, or the `android/app/build` folder. Those are already listed in `.gitignore`.
