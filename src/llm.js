// Claude API 기반 채점. 문법 + 의미가 맞으면 정답으로 판정 (완전 일치 불필요).
// API 키는 사용자가 앱 설정에 입력하며 브라우저(localStorage)에만 저장된다.
// 브라우저에서 직접 호출하므로 dangerouslyAllowBrowser 옵션을 사용한다.
import Anthropic from '@anthropic-ai/sdk'

export const DEFAULT_MODEL = 'claude-haiku-4-5' // 저렴·빠름. 채점에 충분.

const SYSTEM = `You are a strict but fair grader for Korean–English translation practice.
You are given a SOURCE sentence and a STUDENT translation.
Decide whether the student's translation is BOTH:
(a) grammatically correct, AND
(b) faithful in meaning to the source.
Accept ANY natural wording — do NOT require it to match the reference translations.
Ignore differences in punctuation and capitalization. Minor typos that do not change the meaning are acceptable.
Mark it incorrect only if there is a real grammar error or a meaning difference.
Reply with ONLY a JSON object (no markdown, no code fences, no extra text) with exactly these keys:
{"correct": boolean, "score": integer 0-100, "feedback": string, "correction": string}
- "feedback": one or two short sentences IN KOREAN explaining what is right or wrong.
- "correction": a natural, corrected version of the student's answer (or their answer unchanged if already good).`

function parseJson(text) {
  const start = text.indexOf('{')
  const end = text.lastIndexOf('}')
  if (start === -1 || end === -1) throw new Error('JSON 응답을 찾을 수 없습니다.')
  return JSON.parse(text.slice(start, end + 1))
}

// mode: 'ko2en' | 'en2ko'
// source: 제시된 원문, refs: 모범답안 배열, userAnswer: 사용자 입력
export async function gradeWithLLM({ apiKey, model, mode, source, refs, userAnswer }) {
  const client = new Anthropic({ apiKey, dangerouslyAllowBrowser: true })
  const [srcLang, tgtLang] =
    mode === 'ko2en' ? ['Korean', 'English'] : ['English', 'Korean']

  const userMsg =
    `SOURCE (${srcLang}): ${source}\n` +
    `REFERENCE ${tgtLang} translations: ${refs.join(' | ')}\n` +
    `STUDENT (${tgtLang}): ${userAnswer}`

  const res = await client.messages.create({
    model: model || DEFAULT_MODEL,
    max_tokens: 400,
    system: SYSTEM,
    messages: [{ role: 'user', content: userMsg }],
  })

  const text = (res.content || [])
    .filter((b) => b.type === 'text')
    .map((b) => b.text)
    .join('')

  const data = parseJson(text)
  return {
    correct: !!data.correct,
    score: Math.max(0, Math.min(100, Math.round(Number(data.score) || 0))),
    feedback: String(data.feedback || '').trim(),
    correction: String(data.correction || '').trim(),
  }
}
