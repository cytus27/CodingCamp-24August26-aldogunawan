# Requirements — Todo List Life Dashboard

## Overview
A browser-based personal productivity dashboard that combines a greeting, focus timer, task manager, and quick links into one clean interface. All data is persisted client-side using the browser's LocalStorage API.

---

## Functional Requirements

### FR-1: Greeting Section
- **FR-1.1** Display the current time, updating every second.
- **FR-1.2** Display the current date in a human-readable format.
- **FR-1.3** Show a greeting message that changes based on the time of day:
  - 00:00–04:59 → "Sweet dreams"
  - 05:00–11:59 → "Good morning"
  - 12:00–16:59 → "Good afternoon"
  - 17:00–20:59 → "Good evening"
  - 21:00–23:59 → "Good night"

### FR-2: Focus Timer
- **FR-2.1** Default timer duration is 25 minutes (Pomodoro).
- **FR-2.2** Provide Start, Stop (pause), and Reset controls.
- **FR-2.3** Display remaining time as MM:SS.
- **FR-2.4** Show a circular SVG progress ring that drains as time passes.
- **FR-2.5** Play an audio notification when the timer reaches 00:00.

### FR-3: To-Do List
- **FR-3.1** Users can add a new task via a text input and submit button.
- **FR-3.2** Tasks are displayed in a scrollable list.
- **FR-3.3** Each task has a checkbox to mark it as complete (with strikethrough).
- **FR-3.4** Each task has an edit button that opens a modal for inline editing.
- **FR-3.5** Each task has a delete button to remove it permanently.
- **FR-3.6** All tasks are saved to LocalStorage and restored on page load.

### FR-4: Quick Links
- **FR-4.1** Users can add a named bookmark (label + URL).
- **FR-4.2** Links are displayed as clickable pill chips that open in a new tab.
- **FR-4.3** Each link has a remove button.
- **FR-4.4** All links are saved to LocalStorage and restored on page load.

---

## Challenge Requirements (chosen 4 of 5)

### CR-1: Light / Dark Mode
- Toggle between light and dark themes via a button in the top bar.
- Theme preference is saved to LocalStorage.

### CR-2: Custom Name in Greeting
- Users can set their name via an inline editor in the greeting section.
- The name is displayed in the greeting message (e.g. "Good morning, Aldo.").
- Name is saved to LocalStorage.

### CR-3: Change Pomodoro Time
- Users can set a custom timer duration (1–120 minutes) via a number input.
- The new duration takes effect immediately (when not running).
- Preference is saved to LocalStorage.

### CR-4: Prevent Duplicate Tasks
- Adding a task whose text already exists (case-insensitive) is blocked.
- A warning message is shown briefly to the user.
- The same check applies when editing a task.

### CR-5: Sort Tasks
- A dropdown allows sorting the task list by:
  - Default (insertion order)
  - A → Z (alphabetical)
  - Z → A (reverse alphabetical)
  - Done last

---

## Non-Functional Requirements

### NFR-1: Technology Stack
- HTML5, CSS3, Vanilla JavaScript (ES6+) only.
- No frameworks (React, Vue, Angular, etc.).
- No backend server.

### NFR-2: Data Storage
- Browser LocalStorage API only.
- All data is client-side.

### NFR-3: Browser Compatibility
- Must work in modern browsers: Chrome, Firefox, Edge, Safari.

### NFR-4: Performance
- Page must load and be interactive in under 1 second on a modern machine.
- No noticeable lag when adding, editing, or sorting tasks.

### NFR-5: Visual Design
- Clean, minimal, and user-friendly interface.
- Clear visual hierarchy and readable typography.
- Responsive layout that works on both desktop and mobile screens.

### NFR-6: Folder Rules
- Only 1 CSS file inside `css/`.
- Only 1 JavaScript file inside `js/`.
