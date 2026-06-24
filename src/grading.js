// LLM 없이 동작하는 채점 로직.
//  - 영어: 정규화(축약형 전개·문장부호 제거) 후 여러 모범답안과 비교, 단어 단위 유사도 점수
//  - 한국어: 공백/문장부호를 무시한 문자 단위 유사도 (자동채점은 보조, 최종 판단은 사용자)

const CONTRACTIONS = {
  "i'm": 'i am', "you're": 'you are', "he's": 'he is', "she's": 'she is',
  "it's": 'it is', "we're": 'we are', "they're": 'they are', "that's": 'that is',
  "there's": 'there is', "here's": 'here is', "what's": 'what is', "who's": 'who is',
  "let's": 'let us', "don't": 'do not', "doesn't": 'does not', "didn't": 'did not',
  "isn't": 'is not', "aren't": 'are not', "wasn't": 'was not', "weren't": 'were not',
  "can't": 'cannot', "won't": 'will not', "wouldn't": 'would not', "shouldn't": 'should not',
  "couldn't": 'could not', "mustn't": 'must not', "haven't": 'have not', "hasn't": 'has not',
  "hadn't": 'had not', "i've": 'i have', "you've": 'you have', "we've": 'we have',
  "they've": 'they have', "i'll": 'i will', "you'll": 'you will', "he'll": 'he will',
  "she'll": 'she will', "we'll": 'we will', "they'll": 'they will', "it'll": 'it will',
  "i'd": 'i would', "you'd": 'you would', "he'd": 'he would', "she'd": 'she would',
  "we'd": 'we would', "they'd": 'they would',
}

// 영어 문장을 비교용 토큰 배열로 정규화한다.
export function normalizeEnglish(text) {
  let s = (text || '').toLowerCase().normalize('NFC').trim()
  // 축약형 전개 (단어 경계 기준)
  s = s.replace(/[a-z]+'[a-z]+/g, (m) => CONTRACTIONS[m] || m)
  // 문장부호 제거 (남은 아포스트로피 포함)
  s = s.replace(/[.,!?;:"“”‘’()\-—–'`]/g, ' ')
  s = s.replace(/\s+/g, ' ').trim()
  return s ? s.split(' ') : []
}

// 한국어를 비교용 문자열로 정규화 (공백·문장부호 제거)
function normalizeKorean(text) {
  return (text || '')
    .normalize('NFC')
    .replace(/[\s.,!?;:"“”‘’()~·…]/g, '')
    .trim()
}

// 두 토큰 배열의 Levenshtein 거리
function levenshtein(a, b) {
  const m = a.length, n = b.length
  if (m === 0) return n
  if (n === 0) return m
  let prev = Array.from({ length: n + 1 }, (_, i) => i)
  let curr = new Array(n + 1)
  for (let i = 1; i <= m; i++) {
    curr[0] = i
    for (let j = 1; j <= n; j++) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1
      curr[j] = Math.min(prev[j] + 1, curr[j - 1] + 1, prev[j - 1] + cost)
    }
    ;[prev, curr] = [curr, prev]
  }
  return prev[n]
}

// 0~100 유사도 점수
function similarity(aTokens, bTokens) {
  const maxLen = Math.max(aTokens.length, bTokens.length)
  if (maxLen === 0) return 100
  const dist = levenshtein(aTokens, bTokens)
  return Math.round((1 - dist / maxLen) * 100)
}

// 단어 단위 diff: 사용자 답안과 모범답안을 정렬해 일치/누락/추가 표시
// LCS 기반. 반환: [{ token, status: 'match'|'extra'|'missing' }]
export function wordDiff(userTokens, refTokens) {
  const m = userTokens.length, n = refTokens.length
  const dp = Array.from({ length: m + 1 }, () => new Array(n + 1).fill(0))
  for (let i = m - 1; i >= 0; i--) {
    for (let j = n - 1; j >= 0; j--) {
      dp[i][j] = userTokens[i] === refTokens[j]
        ? dp[i + 1][j + 1] + 1
        : Math.max(dp[i + 1][j], dp[i][j + 1])
    }
  }
  const out = []
  let i = 0, j = 0
  while (i < m && j < n) {
    if (userTokens[i] === refTokens[j]) {
      out.push({ token: userTokens[i], status: 'match' }); i++; j++
    } else if (dp[i + 1][j] >= dp[i][j + 1]) {
      out.push({ token: userTokens[i], status: 'extra' }); i++ // 사용자가 더 쓴 단어
    } else {
      out.push({ token: refTokens[j], status: 'missing' }); j++ // 빠뜨린 단어
    }
  }
  while (i < m) { out.push({ token: userTokens[i++], status: 'extra' }) }
  while (j < n) { out.push({ token: refTokens[j++], status: 'missing' }) }
  return out
}

// 영어 답안 채점. 여러 모범답안 중 가장 가까운 것 기준.
// 반환: { score, exact, best(원문), diff }
export function gradeEnglish(userAnswer, acceptedList) {
  const userTokens = normalizeEnglish(userAnswer)
  let bestScore = -1, bestRef = acceptedList[0], bestRefTokens = []
  for (const ref of acceptedList) {
    const refTokens = normalizeEnglish(ref)
    const score = similarity(userTokens, refTokens)
    if (score > bestScore) { bestScore = score; bestRef = ref; bestRefTokens = refTokens }
  }
  return {
    score: bestScore,
    exact: bestScore === 100,
    best: bestRef,
    diff: wordDiff(userTokens, bestRefTokens),
  }
}

// 한국어 답안 채점 (보조 점수만; 최종 정/오답은 사용자가 판단)
export function gradeKorean(userAnswer, accepted) {
  const u = normalizeKorean(userAnswer)
  const a = normalizeKorean(accepted)
  if (!u) return { score: 0, exact: false }
  const dist = levenshtein(u.split(''), a.split(''))
  const score = Math.round((1 - dist / Math.max(u.length, a.length)) * 100)
  return { score: Math.max(0, score), exact: u === a }
}

// 자동 정답 처리 임계값
export const PASS_THRESHOLD = 85
