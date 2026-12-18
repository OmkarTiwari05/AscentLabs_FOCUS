
import { useState, useEffect, useRef } from 'react'
import './App.css'

const DEFAULT_MODES = {
  focus: { label: 'Focus', duration: 25 },
  short: { label: 'Short Break', duration: 5 },
  long: { label: 'Long Break', duration: 15 },
}

const STORAGE_KEY = 'focusStudyHistory'
const SETTINGS_KEY = 'focusTimerSettings'

function getToday() {
  const date = new Date()
  return [
    date.getFullYear(),
    String(date.getMonth() + 1).padStart(2, '0'),
    String(date.getDate()).padStart(2, '0'),
  ].join('-')
}

function playNotificationSound() {
  try {
    const AudioContextClass = window.AudioContext || window.webkitAudioContext
    if (!AudioContextClass) return

    const audio = new AudioContextClass()
    const oscillator = audio.createOscillator()
    const gain = audio.createGain()

    oscillator.connect(gain)
    gain.connect(audio.destination)

    oscillator.type = 'sine'
    oscillator.frequency.setValueAtTime(660, audio.currentTime)
    oscillator.frequency.setValueAtTime(880, audio.currentTime + 0.2)

    gain.gain.setValueAtTime(0.15, audio.currentTime)
    gain.gain.exponentialRampToValueAtTime(0.001, audio.currentTime + 0.6)

    oscillator.start()
    oscillator.stop(audio.currentTime + 0.6)
    oscillator.onended = () => audio.close()
  } catch (error) {
    console.error('Notification sound unavailable:', error)
  }
}

function App() {
  const [settings, setSettings] = useState(() => {
    try {
      const saved = JSON.parse(localStorage.getItem(SETTINGS_KEY)) || {}

      return {
        focus: { ...DEFAULT_MODES.focus, ...saved.focus },
        short: { ...DEFAULT_MODES.short, ...saved.short },
        long: { ...DEFAULT_MODES.long, ...saved.long },
      }
    } catch {
      return DEFAULT_MODES
    }
  })

  const [mode, setMode] = useState('focus')
  const [timeLeft, setTimeLeft] = useState(settings.focus.duration * 60)
  const [isRunning, setIsRunning] = useState(false)
  const [showSettings, setShowSettings] = useState(false)

  const [history, setHistory] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem(STORAGE_KEY)) || {}
    } catch {
      return {}
    }
  })

  const completionHandled = useRef(false)
  const today = getToday()

  const todayStats = history[today] || {
    completedSessions: 0,
    focusMinutes: 0,
  }

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(history))
  }, [history])

  useEffect(() => {
    localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings))
  }, [settings])

  // Countdown
  useEffect(() => {
    if (!isRunning) return

    const timer = setInterval(() => {
      setTimeLeft((previous) => Math.max(previous - 1, 0))
    }, 1000)

    return () => clearInterval(timer)
  }, [isRunning])

  // Browser tab title
  useEffect(() => {
    document.title = `${formatTime(timeLeft)} | ${mode.toUpperCase()} - FOCUS`
  }, [timeLeft, mode])

  // Automatic session switching and countdown
  useEffect(() => {
    if (timeLeft !== 0 || !isRunning || completionHandled.current) return

    completionHandled.current = true
    playNotificationSound()

    if (mode === 'focus') {
      const nextCount = todayStats.completedSessions + 1

      setHistory((previousHistory) => {
        const current = previousHistory[today] || {
          completedSessions: 0,
          focusMinutes: 0,
        }

        return {
          ...previousHistory,
          [today]: {
            completedSessions: current.completedSessions + 1,
            focusMinutes: current.focusMinutes + settings.focus.duration,
          },
        }
      })

      const nextMode = nextCount % 4 === 0 ? 'long' : 'short'

      setMode(nextMode)
      setTimeLeft(settings[nextMode].duration * 60)
    } else {
      setMode('focus')
      setTimeLeft(settings.focus.duration * 60)
    }

    // Allow the next session to complete normally
    completionHandled.current = false
  }, [
    timeLeft,
    isRunning,
    mode,
    today,
    todayStats.completedSessions,
    settings,
  ])

  function formatTime(seconds) {
    const minutes = Math.floor(seconds / 60)
    const remainingSeconds = seconds % 60

    return `${String(minutes).padStart(2, '0')}:${String(remainingSeconds).padStart(2, '0')}`
  }

  function changeMode(newMode) {
    setIsRunning(false)
    completionHandled.current = false
    setMode(newMode)
    setTimeLeft(settings[newMode].duration * 60)
  }

  function handleReset() {
    setIsRunning(false)
    completionHandled.current = false
    setTimeLeft(settings[mode].duration * 60)
  }

  function handleStartPause() {
    if (!isRunning) {
      completionHandled.current = false
    }

    setIsRunning(!isRunning)
  }

  // Change duration
  function updateDuration(key, value) {
    if (value === '') {
      setSettings((previous) => ({
        ...previous,
        [key]: {
          ...previous[key],
          duration: '',
        },
      }))
      return
    }

    const duration = Math.max(1, Math.min(180, Number(value)))

    setSettings((previous) => ({
      ...previous,
      [key]: {
        ...previous[key],
        duration,
      },
    }))

    if (mode === key && !isRunning) {
      setTimeLeft(duration * 60)
      completionHandled.current = false
    }
  }

  // Increase or decrease duration
  function adjustDuration(key, amount) {
    const currentValue = Number(settings[key].duration) || 1
    const newValue = Math.max(1, Math.min(180, currentValue + amount))

    updateDuration(key, String(newValue))
  }

  function saveSettings() {
    const cleanedSettings = { ...settings }

    Object.keys(cleanedSettings).forEach((key) => {
      const duration = Math.max(
        1,
        Math.min(180, Number(cleanedSettings[key].duration) || 1)
      )

      cleanedSettings[key] = {
        ...cleanedSettings[key],
        duration,
      }
    })

    setSettings(cleanedSettings)
    setIsRunning(false)
    completionHandled.current = false
    setTimeLeft(cleanedSettings[mode].duration * 60)
    setShowSettings(false)
  }

  // Daily streak
  const studyDates = Object.keys(history)
    .filter((date) => history[date].completedSessions > 0)
    .sort()

  const yesterday = new Date()
  yesterday.setDate(yesterday.getDate() - 1)

  const yesterdayKey = [
    yesterday.getFullYear(),
    String(yesterday.getMonth() + 1).padStart(2, '0'),
    String(yesterday.getDate()).padStart(2, '0'),
  ].join('-')

  let streak = 0
  let checkDate = todayStats.completedSessions > 0 ? today : yesterdayKey

  while (studyDates.includes(checkDate)) {
    streak++

    const previousDate = new Date(`${checkDate}T12:00:00`)
    previousDate.setDate(previousDate.getDate() - 1)

    checkDate = [
      previousDate.getFullYear(),
      String(previousDate.getMonth() + 1).padStart(2, '0'),
      String(previousDate.getDate()).padStart(2, '0'),
    ].join('-')
  }

  return (
    <div className="app">
      <header className="navbar">
        <h1 className="logo">FOCUS<span>.</span></h1>

        <div className="nav-actions">
          <p className="tagline">MAKE EVERY MINUTE COUNT</p>

          <button
            className="settings-btn"
            onClick={() => setShowSettings(!showSettings)}
          >
            ⚙ Settings
          </button>
        </div>
      </header>

      {showSettings && (
        <section className="settings-panel">
          <h3>Timer Settings</h3>
          <p>Customize your session durations.</p>

          {Object.entries(settings).map(([key, item]) => (
            <div className="setting-row" key={key}>
              <label>{item.label}</label>

              <div className="duration-picker">
                <button
                  type="button"
                  className="duration-adjust"
                  aria-label={`Decrease ${item.label} duration`}
                  disabled={Number(item.duration) <= 1}
                  onClick={() => adjustDuration(key, -1)}
                >
                  −
                </button>

                <input
                  type="number"
                  inputMode="numeric"
                  min="1"
                  max="180"
                  step="1"
                  aria-label={`${item.label} duration in minutes`}
                  value={item.duration}
                  onFocus={(event) => event.target.select()}
                  onChange={(event) => updateDuration(key, event.target.value)}
                />

                <button
                  type="button"
                  className="duration-adjust"
                  aria-label={`Increase ${item.label} duration`}
                  disabled={Number(item.duration) >= 180}
                  onClick={() => adjustDuration(key, 1)}
                >
                  +
                </button>

                <span>min</span>
              </div>
            </div>
          ))}

          <p className="settings-hint">
            Set your session duration between 1 and 180 minutes.
          </p>

          <button className="settings-done" onClick={saveSettings}>
            Save Settings
          </button>
        </section>
      )}

      <main className="dashboard">
        <section className="welcome">
          <p className="eyebrow">YOUR PERSONAL STUDY SPACE</p>
          <h2>Stay focused.<br />Get things done.</h2>
          <p className="subtitle">Small sessions. Big progress.</p>
        </section>

        <section className="timer-card">
          <div className="session-tabs">
            {Object.entries(settings).map(([key, item]) => (
              <button
                key={key}
                className={mode === key ? 'active' : ''}
                onClick={() => changeMode(key)}
              >
                {item.label}
              </button>
            ))}
          </div>

          <div className="timer">{formatTime(timeLeft)}</div>

          <p className="timer-label">
            {mode === 'focus' ? 'TIME TO FOCUS' : 'TIME TO RELAX'}
          </p>

          <div className="timer-controls">
            <button
              className="start-btn"
              onClick={handleStartPause}
              disabled={timeLeft === 0}
            >
              {isRunning ? 'PAUSE' : 'START'}
            </button>

            <button className="reset-btn" onClick={handleReset}>
              RESET
            </button>
          </div>

          <p className="session-count">
            {mode === 'focus'
              ? `FOCUS SESSION ${todayStats.completedSessions % 4 + 1} OF 4`
              : `${settings[mode].label.toUpperCase()} SESSION`}
          </p>
        </section>

        <section className="stats">
          <div className="stat-card">
            <p>Completed Sessions</p>
            <h3>{todayStats.completedSessions}</h3>
          </div>

          <div className="stat-card">
            <p>Focus Time Today</p>
            <h3>{todayStats.focusMinutes} min</h3>
          </div>

          <div className="stat-card">
            <p>Daily Streak</p>
            <h3>{streak} days</h3>
          </div>
        </section>
      </main>
    </div>
  )
}

export default App
