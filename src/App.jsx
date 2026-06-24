import { useEffect, useRef, useState } from 'react'
import { LEVELS, sentencesByLevel, importedCount } from './data/sentences.js'
import { gradeEnglish, gradeKorean, PASS_THRESHOLD } from './grading.js'
import { gradeWithLLM } from './llm.js'
import {
  loadSettings, saveSettings, loadMistakes, saveMistakes, mistakeKey,
} from './store.js'

const STORE_KEY = 'ekt-progress-v1'
const UNLOCK_MIN_CORRECT = 8
const UNLOCK_MIN_ACCURACY = 70

function loadProgress() {
  try {
    const raw = localStorage.getItem(STORE_KEY)
    if (raw) return JSON.parse(raw)
  } catch {}
  return { unlockedLevel: 1, stats: {} }
}

function shuffle(arr) {
  const a = [...arr]
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[a[i], a[j]] = [a[j], a[i]]
  }
  return a
}

export default function App() {
  const [view, setView] = useState('practice') // 'practice' | 'mistakes'
  const [mode, setMode] = useState('ko2en')     // 'ko2en' | 'en2ko'
  const [level, setLevel] = useState(1)
  const [progress, setProgress] = useState(loadProgress)
  const [settings, setSettings] = useState(loadSettings)
  const [mistakes, setMistakes] = useState(loadMistakes)
  const [showSettings, setShowSettings] = useState(false)

  const [queue, setQueue] = useState([])
  const [qIndex, setQIndex] = useState(0)
  const [input, setInput] = useState('')
  const [result, setResult] = useState(null) // { graded, resolved, counted, llm }
  const [grading, setGrading] = useState(false)
  const inputRef = useRef(null)

  useEffect(() => { localStorage.setItem(STORE_KEY, JSON.stringify(progress)) }, [progress])
  useEffect(() => { saveSettings(settings) }, [settings])
  useEffect(() => { saveMistakes(mistakes) }, [mistakes])

  // 큐 재생성
  function rebuildQueue() {
    if (view === 'mistakes') {
      setQueue(shuffle(mistakes))
    } else {
      setQueue(shuffle(sentencesByLevel(level)))
    }
    setQIndex(0)
    setInput('')
    setResult(null)
  }
  useEffect(() => { rebuildQueue() }, [view, level, mode]) // eslint-disable-line

  const current = queue[qIndex]
  // 현재 문제의 모드: 연습은 선택한 모드, 오답노트는 항목에 저장된 모드
  const activeMode = view === 'mistakes' && current ? current.mode : mode
  const isKo2En = activeMode === 'ko2en'
  const prompt = current ? (isKo2En ? current.ko : current.en[0]) : ''
  const levelInfo = LEVELS.find((l) => l.id === level)
  const llmOn = settings.useLLM && settings.apiKey.trim().length > 0

  const stats = progress.stats[level] || { attempts: 0, correct: 0 }
  const accuracy = stats.attempts ? Math.round((stats.correct / stats.attempts) * 100) : 0

  // 통계/잠금 갱신 + 오답노트 반영을 한 번에 처리. 최초 기록과 사후 정정 모두 지원.
  function setVerdict(isCorrect) {
    if (!current || !result) return
    const lvl = current.level
    const prev = result.resolved // null | 'correct' | 'wrong'
    const wasCounted = result.counted

    setProgress((p) => {
      const s = p.stats[lvl] || { attempts: 0, correct: 0 }
      const attempts = s.attempts + (wasCounted ? 0 : 1)
      const correct = s.correct + (isCorrect ? 1 : 0) - (prev === 'correct' ? 1 : 0)
      const next = { attempts, correct: Math.max(0, correct) }
      const newStats = { ...p.stats, [lvl]: next }
      let unlocked = p.unlockedLevel
      const acc = next.attempts ? (next.correct / next.attempts) * 100 : 0
      if (lvl === p.unlockedLevel && lvl < LEVELS.length &&
          next.correct >= UNLOCK_MIN_CORRECT && acc >= UNLOCK_MIN_ACCURACY) {
        unlocked = lvl + 1
      }
      return { unlockedLevel: unlocked, stats: newStats }
    })

    // 오답노트 갱신
    const key = mistakeKey(activeMode, current.id)
    setMistakes((list) => {
      const without = list.filter((m) => mistakeKey(m.mode, m.id) !== key)
      if (isCorrect) return without // 정답이면 졸업(제거)
      return [
        { id: current.id, mode: activeMode, level: current.level, ko: current.ko, en: current.en },
        ...without,
      ]
    })

    setResult((r) => ({ ...r, resolved: isCorrect ? 'correct' : 'wrong', counted: true }))
  }

  async function handleSubmit() {
    if (!current || !input.trim() || result || grading) return

    if (llmOn) {
      setGrading(true)
      try {
        const refs = isKo2En ? current.en : [current.ko]
        const verdict = await gradeWithLLM({
          apiKey: settings.apiKey, model: settings.model, mode: activeMode,
          source: prompt, refs, userAnswer: input,
        })
        setResult({ graded: { ...verdict, llm: true }, resolved: null, counted: false, llm: true })
        // LLM 판정으로 자동 기록 (사용자가 사후 정정 가능)
        queueMicrotask(() => setVerdictForLLM(verdict.correct))
      } catch (e) {
        setResult({ graded: { error: e.message || 'API 호출 실패' }, resolved: null, counted: false, llm: true })
      } finally {
        setGrading(false)
      }
      return
    }

    // 알고리즘 채점 (무료, API 없음)
    if (isKo2En) {
      const graded = gradeEnglish(input, current.en)
      const auto = graded.score >= PASS_THRESHOLD
      setResult({ graded, resolved: null, counted: false, llm: false })
      if (auto) queueMicrotask(() => setVerdict(true))
    } else {
      const graded = gradeKorean(input, current.ko)
      setResult({ graded, resolved: null, counted: false, llm: false })
    }
  }

  // LLM 결과 직후 자동 기록용 (setResult 반영 전이라 result 의존 setVerdict 대신 직접 처리)
  function setVerdictForLLM(isCorrect) {
    const lvl = current.level
    setProgress((p) => {
      const s = p.stats[lvl] || { attempts: 0, correct: 0 }
      const next = { attempts: s.attempts + 1, correct: s.correct + (isCorrect ? 1 : 0) }
      const newStats = { ...p.stats, [lvl]: next }
      let unlocked = p.unlockedLevel
      const acc = next.attempts ? (next.correct / next.attempts) * 100 : 0
      if (lvl === p.unlockedLevel && lvl < LEVELS.length &&
          next.correct >= UNLOCK_MIN_CORRECT && acc >= UNLOCK_MIN_ACCURACY) {
        unlocked = lvl + 1
      }
      return { unlockedLevel: unlocked, stats: newStats }
    })
    const key = mistakeKey(activeMode, current.id)
    setMistakes((list) => {
      const without = list.filter((m) => mistakeKey(m.mode, m.id) !== key)
      if (isCorrect) return without
      return [{ id: current.id, mode: activeMode, level: current.level, ko: current.ko, en: current.en }, ...without]
    })
    setResult((r) => (r ? { ...r, resolved: isCorrect ? 'correct' : 'wrong', counted: true } : r))
  }

  function nextQuestion() {
    if (view === 'mistakes') {
      const fresh = shuffle(mistakes)
      if (fresh.length === 0) { setQueue([]); setResult(null); setInput(''); return }
      setQueue(fresh); setQIndex(0)
    } else {
      let ni = qIndex + 1
      if (ni >= queue.length) { setQueue(shuffle(sentencesByLevel(level))); ni = 0 }
      setQIndex(ni)
    }
    setInput('')
    setResult(null)
    setTimeout(() => inputRef.current?.focus(), 0)
  }

  function onKeyDown(e) {
    if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) {
      e.preventDefault()
      if (result && result.resolved) nextQuestion()
      else if (!result) handleSubmit()
    }
  }

  function resetProgress() {
    if (!confirm('진도/잠금/오답노트를 모두 초기화할까요?')) return
    setProgress({ unlockedLevel: 1, stats: {} })
    setMistakes([])
    setLevel(1)
  }

  return (
    <div className="app">
      <header className="topbar">
        <h1>영어 작문·번역 트레이너</h1>
        <div className="top-actions">
          <span className={'llm-badge ' + (llmOn ? 'on' : '')}>{llmOn ? 'AI 채점 ON' : 'AI 채점 OFF'}</span>
          <button className="ghost" onClick={() => setShowSettings(true)}>⚙ 설정</button>
          <button className="ghost" onClick={resetProgress}>초기화</button>
        </div>
      </header>

      <div className="view-tabs">
        <button className={view === 'practice' ? 'vtab active' : 'vtab'} onClick={() => setView('practice')}>
          연습
        </button>
        <button className={view === 'mistakes' ? 'vtab active' : 'vtab'} onClick={() => setView('mistakes')}>
          오답노트 {mistakes.length > 0 && <span className="count">{mistakes.length}</span>}
        </button>
      </div>

      {view === 'practice' && (
        <>
          <div className="mode-tabs">
            <button className={isKo2En ? 'tab active' : 'tab'} onClick={() => setMode('ko2en')}>
              🇰🇷 → 🇬🇧 한글 보고 영작
            </button>
            <button className={!isKo2En ? 'tab active' : 'tab'} onClick={() => setMode('en2ko')}>
              🇬🇧 → 🇰🇷 영어 보고 번역
            </button>
          </div>

          <div className="levels">
            {LEVELS.map((l) => {
              const locked = l.id > progress.unlockedLevel
              return (
                <button key={l.id}
                  className={'level-chip' + (l.id === level ? ' active' : '') + (locked ? ' locked' : '')}
                  disabled={locked} onClick={() => setLevel(l.id)}
                  title={locked ? '이전 레벨을 더 풀면 잠금 해제됩니다' : l.desc}>
                  {locked ? '🔒 ' : ''}{l.name}
                </button>
              )
            })}
          </div>

          <div className="level-meta">
            <span className="cefr">{levelInfo?.cefr}</span>
            <span className="desc">{levelInfo?.desc}</span>
            <span className="spacer" />
            <span className="stat">정답 {stats.correct} / 시도 {stats.attempts} · 정답률 {accuracy}%</span>
            {level < LEVELS.length && level === progress.unlockedLevel && (
              <span className="unlock-hint">
                다음 레벨까지: 정답 {Math.max(0, UNLOCK_MIN_CORRECT - stats.correct)}개 · 정답률 {UNLOCK_MIN_ACCURACY}%
              </span>
            )}
          </div>
        </>
      )}

      {view === 'mistakes' && (
        <div className="mistakes-head">
          {mistakes.length === 0
            ? '오답노트가 비어 있습니다. 틀린 문제가 여기에 모이고, 다시 맞히면 졸업(제거)됩니다.'
            : `틀린 문제 ${mistakes.length}개 — 다시 맞히면 목록에서 사라집니다.`}
        </div>
      )}

      <main className="card">
        {current ? (
          <>
            <div className="prompt-label">
              {isKo2En ? '이 문장을 영어로 작문하세요' : '이 문장을 한국어로 번역하세요'}
              {view === 'mistakes' && <span className="from-level"> · {LEVELS.find((l) => l.id === current.level)?.name}</span>}
            </div>
            <div className={'prompt ' + (isKo2En ? 'ko' : 'en')}>{prompt}</div>

            <textarea ref={inputRef} className="answer"
              placeholder={isKo2En ? 'Type your English here…' : '여기에 한국어로 입력하세요…'}
              value={input} onChange={(e) => setInput(e.target.value)} onKeyDown={onKeyDown}
              disabled={!!result || grading} autoFocus />

            {!result ? (
              <div className="actions">
                <button className="primary" onClick={handleSubmit} disabled={!input.trim() || grading}>
                  {grading ? 'AI 채점 중…' : <>확인 <kbd>Ctrl+Enter</kbd></>}
                </button>
              </div>
            ) : (
              <ResultPanel isKo2En={isKo2En} result={result} current={current}
                onVerdict={setVerdict} onNext={nextQuestion} />
            )}
          </>
        ) : (
          <div className="empty">
            {view === 'mistakes' ? '오답노트가 비어 있습니다 🎉' : '이 레벨에 문제가 없습니다.'}
          </div>
        )}
      </main>

      <footer className="foot">
        무료·오프라인 동작 · 진도는 이 브라우저에 저장 · 문제 {importedCount() > 0 ? `(Tatoeba ${importedCount()}문장 포함)` : ''}
        는 <code>src/data/sentences.js</code> 또는 <code>npm run import</code>로 확장
      </footer>

      {showSettings && (
        <SettingsModal settings={settings} setSettings={setSettings} onClose={() => setShowSettings(false)} />
      )}
    </div>
  )
}

function ResultPanel({ isKo2En, result, current, onVerdict, onNext }) {
  const { graded, resolved, llm } = result
  const verdictClass = resolved === 'correct' ? 'ok' : resolved === 'wrong' ? 'bad' : 'pending'

  if (graded.error) {
    return (
      <div className="result">
        <div className="verdict bad">⚠ AI 채점 실패: {graded.error}</div>
        <div className="answers">
          <div className="answers-title">모범답안</div>
          {(isKo2En ? current.en : [current.ko]).map((a, i) => <div key={i} className="model-answer">{a}</div>)}
        </div>
        <div className="self-assess">
          <span>직접 판단하세요:</span>
          <button className="ok-btn" onClick={() => onVerdict(true)}>맞음 ✓</button>
          <button className="bad-btn" onClick={() => onVerdict(false)}>틀림 ✗</button>
        </div>
        {resolved !== null && (
          <div className="actions"><button className="primary" onClick={onNext}>다음 문제 <kbd>Ctrl+Enter</kbd></button></div>
        )}
      </div>
    )
  }

  return (
    <div className="result">
      <div className={'verdict ' + verdictClass}>
        {resolved === 'correct' && '✅ 정답!'}
        {resolved === 'wrong' && '❌ 오답 — 오답노트에 추가됨'}
        {resolved === null && (isKo2En ? '🤔 확인해 보세요' : '🤔 모범답안과 비교해 직접 판단하세요')}
        {llm && <span className="ai-tag">AI 판정</span>}
        <span className="score">근접도 {graded.score}%</span>
      </div>

      {/* LLM 피드백 */}
      {llm && graded.feedback && <div className="feedback">💬 {graded.feedback}</div>}
      {llm && graded.correction && (
        <div className="correction"><span className="lbl">자연스러운 표현</span> {graded.correction}</div>
      )}

      {/* 알고리즘 채점: 단어 단위 diff */}
      {!llm && isKo2En && graded.diff && (
        <div className="diff">
          {graded.diff.map((d, i) => <span key={i} className={'w ' + d.status}>{d.token}</span>)}
        </div>
      )}

      <div className="answers">
        <div className="answers-title">모범답안</div>
        {(isKo2En ? current.en : [current.ko]).map((a, i) => <div key={i} className="model-answer">{a}</div>)}
      </div>

      {/* 자동 판정 안 된 경우 자가채점 */}
      {resolved === null && (
        <div className="self-assess">
          <span>내 답이 맞았나요?</span>
          <button className="ok-btn" onClick={() => onVerdict(true)}>맞음 ✓</button>
          <button className="bad-btn" onClick={() => onVerdict(false)}>틀림 ✗</button>
        </div>
      )}

      {/* 판정 후: 정정 + 다음 */}
      {resolved !== null && (
        <div className="post-actions">
          <div className="override">
            판정 정정:
            <button className="mini" onClick={() => onVerdict(true)} disabled={resolved === 'correct'}>맞음</button>
            <button className="mini" onClick={() => onVerdict(false)} disabled={resolved === 'wrong'}>틀림</button>
          </div>
          <button className="primary" onClick={onNext}>다음 문제 <kbd>Ctrl+Enter</kbd></button>
        </div>
      )}
    </div>
  )
}

function SettingsModal({ settings, setSettings, onClose }) {
  const [key, setKey] = useState(settings.apiKey)
  const [use, setUse] = useState(settings.useLLM)

  function save() {
    setSettings({ ...settings, apiKey: key.trim(), useLLM: use })
    onClose()
  }

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal" onClick={(e) => e.stopPropagation()}>
        <h2>채점 설정</h2>
        <label className="toggle">
          <input type="checkbox" checked={use} onChange={(e) => setUse(e.target.checked)} />
          <span>AI(Claude) 채점 사용 — 문법·의미 기반 판정 + 피드백</span>
        </label>
        <div className="field">
          <div className="field-label">Anthropic API 키</div>
          <input type="password" value={key} placeholder="sk-ant-…"
            onChange={(e) => setKey(e.target.value)} />
          <div className="hint-text">
            <a href="https://console.anthropic.com/settings/keys" target="_blank" rel="noreferrer">console.anthropic.com</a>
            에서 발급. 키는 <b>이 브라우저에만</b> 저장되며 채점 시 Anthropic API로만 전송됩니다.
            채점은 저렴한 <code>claude-haiku-4-5</code> 모델을 사용합니다.
          </div>
          <div className="warn-text">
            ⚠ 브라우저 저장 특성상 공용 PC에서는 사용을 권장하지 않습니다. AI 채점을 끄면 무료 알고리즘 채점으로 동작합니다.
          </div>
        </div>
        <div className="modal-actions">
          <button className="ghost" onClick={onClose}>취소</button>
          <button className="primary" onClick={save}>저장</button>
        </div>
      </div>
    </div>
  )
}
