// localStorage 기반 저장: 설정(API 키), 오답노트.
import { DEFAULT_MODEL } from './llm.js'

const SETTINGS_KEY = 'ekt-settings-v1'
const MISTAKES_KEY = 'ekt-mistakes-v1'

export function loadSettings() {
  try {
    const raw = localStorage.getItem(SETTINGS_KEY)
    if (raw) return { useLLM: false, apiKey: '', model: DEFAULT_MODEL, ...JSON.parse(raw) }
  } catch {}
  return { useLLM: false, apiKey: '', model: DEFAULT_MODEL }
}

export function saveSettings(s) {
  localStorage.setItem(SETTINGS_KEY, JSON.stringify(s))
}

export function loadMistakes() {
  try {
    const raw = localStorage.getItem(MISTAKES_KEY)
    if (raw) return JSON.parse(raw)
  } catch {}
  return []
}

export function saveMistakes(list) {
  localStorage.setItem(MISTAKES_KEY, JSON.stringify(list))
}

// 오답노트 항목 키 (모드 + 문제 id)
export function mistakeKey(mode, id) {
  return `${mode}:${id}`
}
