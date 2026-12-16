
import { useEffect, useRef, useState } from 'react'
import './Crossword.css'
import confetti from 'canvas-confetti';
import { submitLeaderboardEntry } from '../services/leaderboard'

const ROWS = 10
const COLUMNS = 11
const CHALLENGE_DURATION = 300

const entries = [
  {
    number: 1,
    direction: 'down',
    row: 0,
    col: 0,
    answer: 'STALE',
    clue: 'Your test found the element, then the page refreshed. The saved reference now throws an exception named after bread left out too long.',
  },
  {
    number: 2,
    direction: 'down',
    row: 0,
    col: 7,
    answer: 'LOCATOR',
    clue: 'ID, XPath, CSS selector and name are all strategies for finding an element. Each one is a type of this.',
  },
  {
    number: 3,
    direction: 'across',
    row: 1,
    col: 3,
    answer: 'ACTIONS',
    clue: 'The page is fully loaded, yet your hover menu and drag-and-drop need this class for mouse and keyboard interactions.',
  },
  {
    number: 4,
    direction: 'across',
    row: 4,
    col: 0,
    answer: 'EXPLICIT',
    clue: "The button appears only after an API call finishes. You tell Selenium to wait for one specific condition such as 'clickable'. What kind of wait is this?",
  },
  {
    number: 5,
    direction: 'down',
    row: 4,
    col: 4,
    answer: 'IFRAME',
    clue: 'The element is clearly visible, yet you keep getting NoSuchElementException. You must switchTo() this embedded page first.',
  },
  {
    number: 6,
    direction: 'across',
    row: 6,
    col: 6,
    answer: 'GRID',
    clue: 'You need the same suite to run in parallel across browsers and machines. Selenium ____ makes it possible.',
  },
  {
    number: 7,
    direction: 'across',
    row: 9,
    col: 3,
    answer: 'HEADLESS',
    clue: 'Your CI server has no display, so you run Chrome in this mode.',
  },
]

const getCellKey = (row, col) => `${row}-${col}`

const cellMap = new Map()
const numberMap = new Map()

entries.forEach((entry) => {
  const startKey = getCellKey(entry.row, entry.col)
  numberMap.set(startKey, entry.number)

  for (let i = 0; i < entry.answer.length; i++) {
    const row = entry.row + (entry.direction === 'down' ? i : 0)
    const col = entry.col + (entry.direction === 'across' ? i : 0)
    const key = getCellKey(row, col)

    if (!cellMap.has(key)) {
      cellMap.set(key, {
        row,
        col,
        answers: [],
      })
    }

    cellMap.get(key).answers.push({
      entryNumber: entry.number,
      letter: entry.answer[i],
      direction: entry.direction,
      position: i,
    })
  }
})

function getEntryCells(entry) {
  return Array.from({ length: entry.answer.length }, (_, i) => ({
    row: entry.row + (entry.direction === 'down' ? i : 0),
    col: entry.col + (entry.direction === 'across' ? i : 0),
  }))
}

function formatTime(seconds) {
  const safeSeconds = Math.max(0, seconds)
  const minutes = Math.floor(safeSeconds / 60)
  const remainingSeconds = safeSeconds % 60

  return `${String(minutes).padStart(2, '0')}:${String(
    remainingSeconds,
  ).padStart(2, '0')}`
}

export default function Crossword() {
  const [participantName, setParticipantName] = useState('')
  const [nameError, setNameError] = useState('')
  const [timerStarted, setTimerStarted] = useState(false)
  const leaderboardSubmittedRef = useRef(false)

  const [selectedEntry, setSelectedEntry] = useState(3)
  const [letters, setLetters] = useState({})

  const [timeLeft, setTimeLeft] = useState(CHALLENGE_DURATION)
  const [timeExpired, setTimeExpired] = useState(false)
  const [showTimeoutPrompt, setShowTimeoutPrompt] = useState(true)

  const [completionElapsed, setCompletionElapsed] = useState(null)

  const [showCompletionModal, setShowCompletionModal] = useState(false)

  const inputRefs = useRef({})
  const startTimeRef = useRef(null)
  const deadlineRef = useRef(null)
  const completionConfettiFiredRef = useRef(false)

  const currentEntry = entries.find(
    (entry) => entry.number === selectedEntry,
  )

  const selectedCells = currentEntry
    ? getEntryCells(currentEntry)
    : []

  const isCellCorrect = (key) => {
    const entered = letters[key]

    if (!entered) return false

    return (
      cellMap.get(key)?.answers.every(
        (answer) => answer.letter === entered,
      ) ?? false
    )
  }

  const isCellIncorrect = (key) => {
    const entered = letters[key]

    if (!entered) return false

    return !isCellCorrect(key)
  }

  const isEntryCorrect = (entry) => {
    return getEntryCells(entry).every(({ row, col }) => {
      const key = getCellKey(row, col)
      const position =
        entry.direction === 'across'
          ? col - entry.col
          : row - entry.row

      return letters[key] === entry.answer[position]
    })
  }

  const completedCount = entries.filter(isEntryCorrect).length
  const puzzleCompleted = completedCount === entries.length

  const progressPercentage = Math.round(
    (completedCount / entries.length) * 100,
  )

  // Absolute deadline ensures the timer does not pause
  // when the participant switches browser tabs.

  useEffect(() => {
    if (!timerStarted || puzzleCompleted || timeExpired) return undefined

    const updateTimer = () => {
      if (!deadlineRef.current) return

      const remaining = Math.max(
        0,
        Math.ceil((deadlineRef.current - Date.now()) / 1000),
      )

      setTimeLeft(remaining)

      if (remaining === 0) {
        setTimeExpired(true)
      }
    }

    updateTimer()

    const timer = window.setInterval(updateTimer, 250)

    return () => window.clearInterval(timer)
  }, [timerStarted, puzzleCompleted, timeExpired])

  // Capture actual completion time, including attempts
  // completed after the five-minute limit.

  useEffect(() => {
    if (!puzzleCompleted || !timerStarted || completionElapsed !== null) {
      return
    }
  
    const elapsed = Math.floor(
      (Date.now() - startTimeRef.current) / 1000,
    )
  
    setCompletionElapsed(elapsed)
    setShowCompletionModal(true)
  
    // Trigger confetti once on successful completion
    if (!completionConfettiFiredRef.current) {
      completionConfettiFiredRef.current = true
  
      confetti({
        particleCount: 180,
        spread: 120,
        startVelocity: 45,
        origin: { y: 0.6 },
        zIndex: 9999,
        ticks: 250
      })
    }
  }, [puzzleCompleted, timerStarted, completionElapsed])
  

  const focusCell = (row, col) => {
    const key = getCellKey(row, col)
    inputRefs.current[key]?.focus()
  }

  const startChallenge = () => {
    const trimmedName = participantName.trim()

    if (!trimmedName) {
      setNameError('Please enter your name to start the challenge.')
      return
    }

    setParticipantName(trimmedName)
    setNameError('')

    startTimeRef.current = Date.now()
    deadlineRef.current = Date.now() + CHALLENGE_DURATION * 1000

    setLetters({})
    setSelectedEntry(3)
    setTimeLeft(CHALLENGE_DURATION)
    setTimeExpired(false)
    setShowTimeoutPrompt(true)
    setCompletionElapsed(null)
    setShowCompletionModal(false)
    setTimerStarted(true)
    completionConfettiFiredRef.current = false
    leaderboardSubmittedRef.current = false
  }

  const retryChallenge = () => {
    setLetters({})
    setSelectedEntry(3)

    setTimeLeft(CHALLENGE_DURATION)
    setTimeExpired(false)
    setShowTimeoutPrompt(true)

    setCompletionElapsed(null)
    setShowCompletionModal(false)

    startTimeRef.current = null
    deadlineRef.current = null

    setTimerStarted(false)
    completionConfettiFiredRef.current = false
  }

  const selectEntry = (number) => {
    if (!timerStarted || puzzleCompleted) return

    const entry = entries.find((item) => item.number === number)

    if (!entry) return

    setSelectedEntry(number)
    focusCell(entry.row, entry.col)
  }

  const selectCell = (row, col) => {
    if (!timerStarted || puzzleCompleted) return

    const key = getCellKey(row, col)
    const cell = cellMap.get(key)

    if (!cell) return

    const matchingEntry = cell.answers.find(
      (answer) => answer.entryNumber === selectedEntry,
    )

    const nextEntry = matchingEntry
      ? selectedEntry
      : cell.answers[0].entryNumber

    setSelectedEntry(nextEntry)
    focusCell(row, col)
  }

  const handleLetterChange = (row, col, value) => {
    if (!timerStarted || puzzleCompleted) return

    const key = getCellKey(row, col)
    const letter = value.slice(-1).toUpperCase()

    if (letter && !/^[A-Z]$/.test(letter)) return

    setLetters((previous) => {
      const updated = { ...previous }

      if (letter) {
        updated[key] = letter
      } else {
        delete updated[key]
      }

      return updated
    })

    if (letter && currentEntry) {
      const index = selectedCells.findIndex(
        (cell) => cell.row === row && cell.col === col,
      )

      const nextCell = selectedCells[index + 1]

      if (nextCell) {
        focusCell(nextCell.row, nextCell.col)
      }
    }
  }

  const handleKeyDown = (event, row, col) => {
    if (!timerStarted || puzzleCompleted) return

    if (event.key === 'Backspace' && letters[getCellKey(row, col)]) {
      event.preventDefault()

      setLetters((previous) => {
        const updated = { ...previous }
        delete updated[getCellKey(row, col)]
        return updated
      })

      return
    }

    if (event.key === 'Backspace' && currentEntry) {
      event.preventDefault()

      const index = selectedCells.findIndex(
        (cell) => cell.row === row && cell.col === col,
      )

      const previousCell = selectedCells[index - 1]

      if (previousCell) {
        const previousKey = getCellKey(
          previousCell.row,
          previousCell.col,
        )

        setLetters((previous) => {
          const updated = { ...previous }
          delete updated[previousKey]
          return updated
        })

        focusCell(previousCell.row, previousCell.col)
      }
    }

    if (event.key === 'ArrowRight') {
      event.preventDefault()
      selectEntryAndMove(row, col, 'across', 1)
    }

    if (event.key === 'ArrowLeft') {
      event.preventDefault()
      selectEntryAndMove(row, col, 'across', -1)
    }

    if (event.key === 'ArrowDown') {
      event.preventDefault()
      selectEntryAndMove(row, col, 'down', 1)
    }

    if (event.key === 'ArrowUp') {
      event.preventDefault()
      selectEntryAndMove(row, col, 'down', -1)
    }

    if (event.key === 'Enter' && currentEntry) {
      event.preventDefault()

      const nextEntry = entries.find(
        (entry) =>
          entry.number > currentEntry.number &&
          entry.direction === currentEntry.direction,
      )

      if (nextEntry) selectEntry(nextEntry.number)
    }
  }

  const selectEntryAndMove = (row, col, direction, step) => {
    const cell = cellMap.get(getCellKey(row, col))

    if (!cell) return

    const matchingAnswer = cell.answers.find(
      (answer) => answer.direction === direction,
    )

    if (!matchingAnswer) return

    const entry = entries.find(
      (item) => item.number === matchingAnswer.entryNumber,
    )

    if (!entry) return

    setSelectedEntry(entry.number)

    const cells = getEntryCells(entry)

    const index = cells.findIndex(
      (item) => item.row === row && item.col === col,
    )

    const nextCell = cells[index + step]

    if (nextCell) {
      focusCell(nextCell.row, nextCell.col)
    }
  }

  // WELCOME SCREEN

  if (!timerStarted) {
    return (
      <section className="crossword-page" id="crossword">
        <div className="crossword-header">
          <span className="crossword-eyebrow">
            DOCTORED QA · LEARNING CHALLENGE
          </span>

          <h1>Selenium Scenario Crossword</h1>

          <p>
            Seven real-world scenarios. Five minutes. One challenge.
          </p>
        </div>

        <div className="dq-panel crossword-welcome">
          <h2>Ready for the Challenge?</h2>

          <p className="dq-muted">
            Test your Selenium knowledge with seven scenario-based clues.
          </p>

          <div className="crossword-welcome-details">
            <div>
              <strong>07</strong>
              <span>Questions</span>
            </div>

            <div>
              <strong>05:00</strong>
              <span>Time limit</span>
            </div>
          </div>

          <label htmlFor="participant-name">
            Your name
          </label>

          <input
            id="participant-name"
            className="dq-text-input"
            type="text"
            value={participantName}
            placeholder="Enter your name"
            maxLength={40}
            onChange={(event) => {
              setParticipantName(event.target.value)
              setNameError('')
            }}
          />

          {nameError && (
            <p className="crossword-error" role="alert">
              {nameError}
            </p>
          )}

          <p className="crossword-timer-warning">
            The timer starts when you click Start Challenge.
            It cannot be paused, even if you switch tabs.
          </p>

          <button
            type="button"
            className="dq-primary-button"
            onClick={startChallenge}
          >
            Start Challenge
          </button>
        </div>
      </section>
    )
  }

  // ACTIVE CHALLENGE

  return (
    <section className="crossword-page" id="crossword">
      <div className="crossword-header">
        <span className="crossword-eyebrow">
          DOCTORED QA · LEARNING CHALLENGE
        </span>

        <h1>Selenium Scenario Crossword</h1>

        <p>
          All the best, {participantName}!
        </p>

        <div className="crossword-progress">
          {completedCount} of {entries.length} words completed
        </div>

        <div className="dq-progress-track">
          <div
            className="dq-progress-fill"
            style={{ width: `${progressPercentage}%` }}
          />
        </div>

        <div className="crossword-status-row">
          <span>
            Progress: {progressPercentage}%
          </span>

          <strong
            className={[
              'crossword-timer',
              timeLeft <= 30 ? 'timer-danger' : '',
              timeLeft <= 60 && timeLeft > 30 ? 'timer-warning' : '',
            ].join(' ')}
          >
            {formatTime(timeLeft)}
          </strong>
        </div>
      </div>

      {timeExpired && !puzzleCompleted && showTimeoutPrompt && (
        <div className="dq-panel crossword-timeout-panel">
          <h2>That's okay, {participantName}!</h2>

          <p>
            The five minutes are up, but you made progress.
            You have completed {completedCount} out of {entries.length} words.
          </p>

          <div className="dq-progress-track">
            <div
              className="dq-progress-fill"
              style={{ width: `${progressPercentage}%` }}
            />
          </div>

          <p>
            Would you like to try again, or would you prefer
            to finish this attempt?
          </p>

          <div className="crossword-action-row">
            <button
              type="button"
              className="dq-primary-button"
              onClick={retryChallenge}
            >
              Try Again
            </button>

            <button
              type="button"
              className="dq-secondary-button"
              onClick={() => setShowTimeoutPrompt(false)}
            >
              Keep Solving
            </button>
          </div>
        </div>
      )}

      <div className="crossword-content">
        <div className="crossword-board">
          <div className="crossword-grid">
            {Array.from({ length: ROWS * COLUMNS }, (_, index) => {
              const row = Math.floor(index / COLUMNS)
              const col = index % COLUMNS
              const key = getCellKey(row, col)
              const cell = cellMap.get(key)
              const number = numberMap.get(key)

              if (!cell) {
                return (
                  <div
                    key={key}
                    className="crossword-cell inactive-cell"
                  />
                )
              }

              const isSelected = selectedCells.some(
                (item) => item.row === row && item.col === col,
              )

              const correct = isCellCorrect(key)
              const incorrect = isCellIncorrect(key)

              return (
                <div
                  key={key}
                  className={[
                    'crossword-cell',
                    'active-cell',
                    isSelected ? 'selected-cell' : '',
                    correct ? 'correct-cell' : '',
                    incorrect ? 'incorrect-cell' : '',
                  ].join(' ')}
                >
                  {number && (
                    <span className="cell-number">{number}</span>
                  )}

                  <input
                    ref={(element) => {
                      inputRefs.current[key] = element
                    }}
                    aria-label={`Row ${row + 1}, column ${col + 1}`}
                    type="text"
                    maxLength={1}
                    value={letters[key] || ''}
                    disabled={puzzleCompleted}
                    onChange={(event) =>
                      handleLetterChange(row, col, event.target.value)
                    }
                    onKeyDown={(event) =>
                      handleKeyDown(event, row, col)
                    }
                    onClick={() => selectCell(row, col)}
                    autoComplete="off"
                    spellCheck="false"
                  />
                </div>
              )
            })}
          </div>
        </div>

        <div className="crossword-clues">
          {['across', 'down'].map((direction) => (
            <section className="clue-section" key={direction}>
              <h3>{direction}</h3>

              {entries
                .filter((entry) => entry.direction === direction)
                .map((entry) => (
                  <button
                    type="button"
                    key={entry.number}
                    className={`clue-item ${
                      selectedEntry === entry.number
                        ? 'selected-clue'
                        : ''
                    } ${
                      isEntryCorrect(entry)
                        ? 'completed-clue'
                        : ''
                    }`}
                    disabled={puzzleCompleted}
                    onClick={() => selectEntry(entry.number)}
                  >
                    <strong>{entry.number}.</strong>

                    <span>
                      {entry.clue} <em>({entry.answer.length})</em>
                    </span>

                    {isEntryCorrect(entry) && (
                      <span className="clue-check">✓</span>
                    )}
                  </button>
                ))}
            </section>
          ))}
        </div>
      </div>

      {puzzleCompleted && showCompletionModal && (
        <div className="crossword-modal-overlay">
          <div
            className="dq-panel crossword-result-modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="crossword-result-title"
          >
            <div className="crossword-result-icon">✓</div>

            <h2 id="crossword-result-title">
              Congratulations, {participantName}!
            </h2>

            <p>
              You cracked the Selenium Scenario Crossword!
            </p>

            <div className="crossword-result-score">
              <strong>7 / 7</strong>
              <span>All challenges completed</span>
            </div>

            <div className="crossword-result-time">
              <span>Time taken</span>
              <strong>{formatTime(completionElapsed)}</strong>
            </div>

            {completionElapsed <= CHALLENGE_DURATION ? (
              <p className="crossword-success-message">
                Fantastic! You completed the challenge within five minutes.
              </p>
            ) : (
              <p className="crossword-success-message">
                You went beyond the time limit, but you didn't give up.
                That's what matters!
              </p>
            )}

            <p className="dq-muted">
              Look out for the next SDETQA challenge.
            </p>

            <button
              type="button"
              className="dq-primary-button"
              onClick={retryChallenge}
            >
              Try Another Attempt
            </button>
          </div>
        </div>
      )}
    </section>
  )
}
