# Plan B(reathe)

*Plan it. Teach it. Breathe.*

A planner for teachers: take attendance, track assignments from "given" to "checked", plan lessons across classes, and get a short breathing break when everything is checked.

This is still a clickable mockup. All data is sample data kept in the browser's `localStorage`, and "today" is fixed to Fri Dec 4, 2026.

## Run it

You need [Node.js](https://nodejs.org/) 20.19+ or 22.12+.

```bash
npm install
npm run dev      # start a local dev server with live reload
npm run build    # build a static site into dist/
npm run preview  # serve the built dist/ folder
```

The built `dist/` folder is plain static files, so it can be hosted anywhere (GitHub Pages, Netlify, etc.).

## Project layout

```
index.html       Page markup: the five screens, nav bar and dialogs
src/styles.css   All styles
src/main.js      App logic (state, rendering, event handlers, saving)
vite.config.js   Build settings
```

`src/main.js` is organized in sections, in this order:

1. Home: sample data, calendar (day, week, month) and attendance taking
2. Assignment tracker (Work tab)
3. Lesson plan (Plan tab)
4. Setup: term dates, blocked days, classes and activities
5. Assignment summary, class overview, delete and save/load
6. Attendance records and student detail

## Saved data

Changes are saved to `localStorage` under the key `teacher-mockup-v2`. Use **Setup → Reset to sample data** to start over.
