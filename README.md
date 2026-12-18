# FOCUS – Pomodoro Study App

FOCUS is a simple and modern Pomodoro Study App built with React. It helps students improve productivity through focused study sessions, scheduled breaks, and daily progress tracking.

## ✨ Features

- **Customizable Timer:** Set your own Focus, Short Break, and Long Break durations.
- **Timer Controls:** Start, pause, resume, and reset sessions.
- **Automatic Session Switching:** Automatically switches between focus and break sessions.
- **Long Break Cycle:** Takes a long break after every four completed focus sessions.
- **Study Tracking:** Tracks completed focus sessions and total focus time today.
- **Daily Study Streak:** Tracks consecutive days of studying.
- **Sound Notification:** Plays a notification sound when a session ends.
- **Live Browser Title:** Displays the remaining time in the browser tab.
- **Data Persistence:** Saves study history and timer settings using localStorage.
- **Responsive Design:** Works on desktop and mobile devices.

## 🛠️ Tech Stack

- React
- JavaScript
- CSS3
- Vite
- Browser localStorage
- Web Audio API

## 🚀 Getting Started

### Prerequisites

- Node.js
- npm

### Installation

1. Clone the repository:

   ```bash
   git clone <your-repository-url>
   ```

2. Navigate to the project directory:

   ```bash
   cd FOCUS
   ```

3. Install dependencies:

   ```bash
   npm install
   ```

4. Start the development server:

   ```bash
   npm run dev
   ```

5. Open the local URL displayed in your terminal.

## 📦 Build for Production

```bash
npm run build
```

To preview the production build:

```bash
npm run preview
```

## 📁 Project Structure

```text
FOCUS/
├── public/
├── src/
│   ├── assets/
│   ├── App.css
│   ├── App.jsx
│   ├── index.css
│   └── main.jsx
├── index.html
├── package.json
└── README.md
```

## 💾 Data Storage

FOCUS uses browser localStorage to save timer settings and study history. Data remains available in the same browser unless its local storage is cleared.

## 👨‍💻 Author

**Omkar Tiwari**

GitHub: [OmkarTiwari05](https://github.com/OmkarTiwari05)

---

Built with ❤️ to make every study session count.