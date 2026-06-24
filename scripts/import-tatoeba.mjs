// Tatoeba(무료, CC-BY/CC0)에서 한–영 문장쌍을 가져와 src/data/imported.js 로 저장.
//
// 사용법:
//   node scripts/import-tatoeba.mjs            # 기본 600문장 목표
//   node scripts/import-tatoeba.mjs 1200       # 1200문장 목표
//
// Tatoeba API(JSON)를 페이지 단위로 호출하므로 대용량 파일 다운로드가 필요 없습니다.
// 레벨은 영어 문장의 단어 수 휴리스틱으로 자동 분류합니다(크라우드소싱이라 완벽하진 않음).
import { writeFile } from 'node:fs/promises'
import { fileURLToPath } from 'node:url'
import { dirname, join } from 'node:path'

const __dirname = dirname(fileURLToPath(import.meta.url))
const OUT = join(__dirname, '..', 'src', 'data', 'imported.js')

const TARGET = Math.max(50, parseInt(process.argv[2] || '600', 10))
const MAX_PAGES = 200
const BASE = 'https://tatoeba.org/en/api_v0/search'

// 영어 단어 수 → 레벨(1~5)
function levelForEnglish(en) {
  const w = en.trim().split(/\s+/).length
  if (w <= 4) return 1
  if (w <= 6) return 2
  if (w <= 9) return 3
  if (w <= 13) return 4
  return 5
}

// 명백히 부적합한 문장 거르기
function usable(ko, en) {
  if (!ko || !en) return false
  if (en.length > 160 || ko.length > 120) return false
  if (!/[a-zA-Z]/.test(en)) return false
  if (!/[가-힣]/.test(ko)) return false // 한글 포함 여부
  return true
}

async function fetchPage(page) {
  const url = `${BASE}?from=kor&to=eng&trans_to=eng&sort=random&page=${page}`
  for (let attempt = 0; attempt < 3; attempt++) {
    try {
      const res = await fetch(url, { headers: { 'User-Agent': 'ekt-importer/1.0' } })
      if (!res.ok) throw new Error(`HTTP ${res.status}`)
      return await res.json()
    } catch (e) {
      if (attempt === 2) throw e
      await new Promise((r) => setTimeout(r, 800 * (attempt + 1)))
    }
  }
}

function firstEnglish(result) {
  for (const group of result.translations || []) {
    for (const t of group || []) {
      if (t && t.lang === 'eng' && t.text) return t.text.trim()
    }
  }
  return null
}

async function main() {
  console.log(`Tatoeba 한–영 문장쌍 import 시작 (목표 ${TARGET}문장)…`)
  const seen = new Set()
  const items = []
  let id = 10000
  let pageCount = MAX_PAGES

  for (let page = 1; page <= Math.min(pageCount, MAX_PAGES) && items.length < TARGET; page++) {
    const data = await fetchPage(page)
    if (data.paging && data.paging.pageCount) pageCount = data.paging.pageCount
    for (const r of data.results || []) {
      const ko = (r.text || '').trim()
      const en = firstEnglish(r)
      if (!usable(ko, en)) continue
      const key = ko.replace(/\s+/g, '')
      if (seen.has(key)) continue
      seen.add(key)
      items.push({ id: id++, level: levelForEnglish(en), ko, en: [en] })
      if (items.length >= TARGET) break
    }
    process.stdout.write(`\r  ${items.length}/${TARGET} 수집 (page ${page}/${pageCount})…`)
    await new Promise((r) => setTimeout(r, 300)) // 서버 예의상 간격
  }
  process.stdout.write('\n')

  // 레벨 분포 출력
  const dist = [1, 2, 3, 4, 5].map((l) => items.filter((i) => i.level === l).length)
  console.log(`레벨 분포  L1:${dist[0]} L2:${dist[1]} L3:${dist[2]} L4:${dist[3]} L5:${dist[4]}`)

  const header =
    '// 자동 생성 파일 — scripts/import-tatoeba.mjs 가 덮어씁니다. 직접 수정하지 마세요.\n' +
    '// 출처: Tatoeba (https://tatoeba.org) · 라이선스 CC-BY 2.0 FR / CC0 1.0\n'
  const body = `export const IMPORTED = ${JSON.stringify(items, null, 0)}\n`
  await writeFile(OUT, header + body, 'utf8')
  console.log(`완료: ${items.length}문장 → ${OUT}`)
}

main().catch((e) => {
  console.error('\nimport 실패:', e.message)
  process.exit(1)
})
