// 레벨별 한–영 문장 데이터셋.
//  ko : 한국어 프롬프트 (한→영 모드에서 제시 / 영→한 모드에서 정답)
//  en : 허용 가능한 영어 답안 목록 (첫 번째가 대표 모범답안)
//  hint : 선택적 힌트 (문법 포인트 등)
//
// 새 문장을 추가하려면 같은 형식으로 객체를 더하면 됩니다.
// 나중에 Tatoeba 등 외부 코퍼스를 import 할 때도 이 형식에 맞추면 그대로 동작합니다.

import { IMPORTED } from './imported.js'

export const LEVELS = [
  { id: 1, name: '레벨 1 · 입문', cefr: 'A1', desc: '기본 어순, 현재시제, 일상 단어' },
  { id: 2, name: '레벨 2 · 기초', cefr: 'A2', desc: '과거시제, 간단한 접속사, 빈도 표현' },
  { id: 3, name: '레벨 3 · 중급', cefr: 'B1', desc: '현재완료, 미래, 조동사, 비교' },
  { id: 4, name: '레벨 4 · 중상급', cefr: 'B2', desc: '관계절, 수동태, 가정법, 분사' },
  { id: 5, name: '레벨 5 · 고급', cefr: 'C1', desc: '복합 구문, 관용 표현, 미묘한 뉘앙스' },
]

export const SENTENCES = [
  // ───────────── 레벨 1 · 입문 (A1) ─────────────
  { id: 101, level: 1, ko: '나는 학생이다.', en: ['I am a student.', "I'm a student."] },
  { id: 102, level: 1, ko: '이것은 책이다.', en: ['This is a book.', "It's a book.", 'This is a book'] },
  { id: 103, level: 1, ko: '그녀는 의사이다.', en: ['She is a doctor.', "She's a doctor."] },
  { id: 104, level: 1, ko: '나는 커피를 좋아한다.', en: ['I like coffee.'] },
  { id: 105, level: 1, ko: '우리는 친구이다.', en: ['We are friends.', "We're friends."] },
  { id: 106, level: 1, ko: '그는 학교에 간다.', en: ['He goes to school.'] },
  { id: 107, level: 1, ko: '나는 물이 필요하다.', en: ['I need water.', 'I need some water.'] },
  { id: 108, level: 1, ko: '고양이가 탁자 위에 있다.', en: ['The cat is on the table.', 'A cat is on the table.'] },
  { id: 109, level: 1, ko: '오늘은 날씨가 좋다.', en: ['The weather is nice today.', 'It is nice today.', "It's nice today.", 'The weather is good today.'] },
  { id: 110, level: 1, ko: '나는 매일 아침을 먹는다.', en: ['I eat breakfast every day.', 'I have breakfast every day.'] },
  { id: 111, level: 1, ko: '그들은 음악을 듣는다.', en: ['They listen to music.'] },
  { id: 112, level: 1, ko: '내 이름은 민수이다.', en: ['My name is Minsu.', "I'm Minsu.", 'My name is Min-su.'] },
  { id: 113, level: 1, ko: '나는 빨간 차를 가지고 있다.', en: ['I have a red car.', "I've got a red car."] },
  { id: 114, level: 1, ko: '지금 비가 온다.', en: ['It is raining now.', "It's raining now.", 'It rains now.'] },
  { id: 115, level: 1, ko: '문을 닫아 주세요.', en: ['Please close the door.', 'Close the door, please.'] },

  // ───────────── 레벨 2 · 기초 (A2) ─────────────
  { id: 201, level: 2, ko: '나는 어제 영화를 봤다.', en: ['I watched a movie yesterday.', 'I saw a movie yesterday.', 'Yesterday I watched a movie.'] },
  { id: 202, level: 2, ko: '그녀는 보통 7시에 일어난다.', en: ['She usually gets up at seven.', 'She usually wakes up at seven.', 'She usually gets up at 7.'] },
  { id: 203, level: 2, ko: '우리는 주말에 공원에 갔다.', en: ['We went to the park on the weekend.', 'We went to the park at the weekend.'] },
  { id: 204, level: 2, ko: '나는 피곤했지만 계속 일했다.', en: ['I was tired, but I kept working.', 'I was tired but I kept working.', 'Although I was tired, I kept working.'] },
  { id: 205, level: 2, ko: '그는 한 시간 전에 떠났다.', en: ['He left an hour ago.', 'He left one hour ago.'] },
  { id: 206, level: 2, ko: '나는 자주 도서관에서 공부한다.', en: ['I often study at the library.', 'I often study in the library.'] },
  { id: 207, level: 2, ko: '날씨가 추워서 우리는 집에 있었다.', en: ['It was cold, so we stayed home.', 'Because it was cold, we stayed home.', 'It was cold so we stayed at home.'] },
  { id: 208, level: 2, ko: '그녀는 어제 새 신발을 샀다.', en: ['She bought new shoes yesterday.', 'She bought a new pair of shoes yesterday.'] },
  { id: 209, level: 2, ko: '나는 커피보다 차를 더 좋아한다.', en: ['I prefer tea to coffee.', 'I like tea more than coffee.', 'I like tea better than coffee.'] },
  { id: 210, level: 2, ko: '그들은 지난주에 부산을 방문했다.', en: ['They visited Busan last week.'] },
  { id: 211, level: 2, ko: '나는 보통 버스로 출근한다.', en: ['I usually go to work by bus.', 'I usually take the bus to work.', 'I usually commute by bus.'] },
  { id: 212, level: 2, ko: '그 영화는 정말 지루했다.', en: ['The movie was really boring.', 'That movie was really boring.', 'The film was really boring.'] },
  { id: 213, level: 2, ko: '우리는 점심을 먹은 후에 산책했다.', en: ['We took a walk after lunch.', 'After lunch, we took a walk.', 'We went for a walk after lunch.'] },
  { id: 214, level: 2, ko: '나는 그 책을 아직 읽지 않았다.', en: ['I have not read the book yet.', "I haven't read the book yet.", 'I did not read the book yet.'] },
  { id: 215, level: 2, ko: '그는 빨리 달릴 수 있다.', en: ['He can run fast.', 'He is able to run fast.'] },

  // ───────────── 레벨 3 · 중급 (B1) ─────────────
  { id: 301, level: 3, ko: '나는 그를 3년 동안 알고 지냈다.', en: ['I have known him for three years.', "I've known him for three years.", 'I have known him for 3 years.'] },
  { id: 302, level: 3, ko: '비가 그치면 우리는 나갈 것이다.', en: ['We will go out when the rain stops.', 'When the rain stops, we will go out.', "We'll go out when it stops raining."] },
  { id: 303, level: 3, ko: '너는 더 일찍 출발했어야 했다.', en: ['You should have left earlier.', 'You should have started earlier.'] },
  { id: 304, level: 3, ko: '그녀는 영어를 한국어보다 더 잘한다.', en: ['She speaks English better than Korean.', 'She is better at English than Korean.'] },
  { id: 305, level: 3, ko: '나는 다음 달에 새 직장을 시작할 예정이다.', en: ['I am going to start a new job next month.', "I'm starting a new job next month.", 'I will start a new job next month.'] },
  { id: 306, level: 3, ko: '그는 회의에 늦을지도 모른다.', en: ['He might be late for the meeting.', 'He may be late for the meeting.', 'He could be late for the meeting.'] },
  { id: 307, level: 3, ko: '나는 한 번도 외국에 가 본 적이 없다.', en: ['I have never been abroad.', "I've never been abroad.", 'I have never been overseas.'] },
  { id: 308, level: 3, ko: '우리가 도착했을 때 영화는 이미 시작했었다.', en: ['The movie had already started when we arrived.', 'When we arrived, the movie had already started.'] },
  { id: 309, level: 3, ko: '너는 이 보고서를 오늘까지 끝내야 한다.', en: ['You have to finish this report by today.', 'You must finish this report by today.', 'You need to finish this report today.'] },
  { id: 310, level: 3, ko: '그녀는 살을 빼기 위해 매일 운동한다.', en: ['She exercises every day to lose weight.', 'She works out every day to lose weight.', 'She exercises daily in order to lose weight.'] },
  { id: 311, level: 3, ko: '나는 그 소식을 듣고 놀랐다.', en: ['I was surprised to hear the news.', 'I was surprised when I heard the news.'] },
  { id: 312, level: 3, ko: '그는 돈이 충분하지 않아서 그 차를 살 수 없었다.', en: ["He couldn't buy the car because he didn't have enough money.", 'He could not buy the car because he did not have enough money.', "He didn't have enough money, so he couldn't buy the car."] },
  { id: 313, level: 3, ko: '내가 너라면 그 제안을 받아들이겠다.', en: ['If I were you, I would accept the offer.', 'I would accept the offer if I were you.', "If I were you, I'd take the offer."] },
  { id: 314, level: 3, ko: '그들은 새 집을 짓고 있다.', en: ['They are building a new house.', "They're building a new house.", 'They are having a new house built.'] },
  { id: 315, level: 3, ko: '나는 공부하는 것보다 가르치는 것이 더 어렵다고 생각한다.', en: ['I think teaching is harder than studying.', 'I think that teaching is more difficult than studying.'] },

  // ───────────── 레벨 4 · 중상급 (B2) ─────────────
  { id: 401, level: 4, ko: '내가 어제 만난 사람이 우리 새 매니저이다.', en: ['The person I met yesterday is our new manager.', 'The man I met yesterday is our new manager.', 'The person whom I met yesterday is our new manager.'] },
  { id: 402, level: 4, ko: '그 다리는 작년에 폭풍으로 파괴되었다.', en: ['The bridge was destroyed by a storm last year.', 'The bridge was destroyed in a storm last year.'] },
  { id: 403, level: 4, ko: '더 일찍 알았더라면 나는 너를 도왔을 것이다.', en: ['If I had known earlier, I would have helped you.', 'I would have helped you if I had known earlier.', "Had I known earlier, I would have helped you."] },
  { id: 404, level: 4, ko: '그 문제를 어떻게 해결할지 아무도 모른다.', en: ['Nobody knows how to solve the problem.', 'No one knows how to solve the problem.', 'Nobody knows how the problem can be solved.'] },
  { id: 405, level: 4, ko: '바쁜 일정에도 불구하고 그녀는 매일 운동할 시간을 낸다.', en: ['Despite her busy schedule, she finds time to exercise every day.', 'In spite of her busy schedule, she makes time to work out every day.', 'Even though she has a busy schedule, she finds time to exercise every day.'] },
  { id: 406, level: 4, ko: '나는 그가 진실을 말하고 있다고 확신한다.', en: ['I am convinced that he is telling the truth.', "I'm sure that he is telling the truth.", 'I am certain he is telling the truth.'] },
  { id: 407, level: 4, ko: '그 회사는 비용을 줄이기 위해 수백 명의 직원을 해고했다.', en: ['The company laid off hundreds of employees to cut costs.', 'The company fired hundreds of workers in order to cut costs.', 'To cut costs, the company laid off hundreds of employees.'] },
  { id: 408, level: 4, ko: '읽을수록 그 책은 더 흥미로워진다.', en: ['The more I read, the more interesting the book becomes.', 'The more I read it, the more interesting the book gets.'] },
  { id: 409, level: 4, ko: '그는 마치 모든 것을 다 아는 것처럼 말한다.', en: ['He talks as if he knew everything.', 'He talks as though he knows everything.', 'He speaks as if he knew everything.'] },
  { id: 410, level: 4, ko: '계획이 변경되었다는 사실을 나에게 아무도 알려주지 않았다.', en: ['Nobody told me that the plan had changed.', 'No one informed me that the plan had been changed.', 'I was not told that the plan had changed.'] },
  { id: 411, level: 4, ko: '날씨가 허락한다면 우리는 내일 등산을 갈 것이다.', en: ['Weather permitting, we will go hiking tomorrow.', 'If the weather allows, we will go hiking tomorrow.', 'We will go hiking tomorrow if the weather is good.'] },
  { id: 412, level: 4, ko: '그녀가 그렇게 화를 낸 것은 놀랄 일이 아니다.', en: ['It is no surprise that she got so angry.', "It's not surprising that she got so angry.", 'No wonder she got so angry.'] },
  { id: 413, level: 4, ko: '나는 그 프로젝트가 제때 끝나기를 바랐지만 그러지 못했다.', en: ['I had hoped the project would finish on time, but it did not.', "I had hoped that the project would be finished on time, but it wasn't.", 'I was hoping the project would finish on time, but it did not.'] },
  { id: 414, level: 4, ko: '경험이 풍부한 그는 그 일에 가장 적합한 후보이다.', en: ['Being experienced, he is the best candidate for the job.', 'As he is experienced, he is the best candidate for the job.', 'With his experience, he is the best candidate for the job.'] },
  { id: 415, level: 4, ko: '우리가 더 일찍 떠났더라면 교통 체증을 피할 수 있었을 텐데.', en: ['If we had left earlier, we could have avoided the traffic.', 'We could have avoided the traffic if we had left earlier.', 'Had we left earlier, we could have avoided the traffic jam.'] },

  // ───────────── 레벨 5 · 고급 (C1) ─────────────
  { id: 501, level: 5, ko: '그 정책이 의도한 효과를 낼지는 여전히 불확실하다.', en: ['It remains uncertain whether the policy will have its intended effect.', 'Whether the policy will achieve its intended effect is still uncertain.', 'It is still unclear whether the policy will produce the intended effect.'] },
  { id: 502, level: 5, ko: '그는 자신의 실수를 인정하기는커녕 오히려 남을 탓했다.', en: ['Far from admitting his mistake, he blamed others.', 'Rather than admitting his mistake, he blamed others instead.', 'Instead of admitting his mistake, he actually blamed others.'] },
  { id: 503, level: 5, ko: '아무리 노력해도 그를 설득할 수 없을 것 같다.', en: ['No matter how hard I try, I do not think I can persuade him.', "However hard I try, I don't think I can convince him.", 'No matter how much I try, it seems I cannot persuade him.'] },
  { id: 504, level: 5, ko: '그 소설은 전쟁이 평범한 사람들에게 미치는 영향을 섬세하게 그려낸다.', en: ['The novel delicately portrays the impact of war on ordinary people.', 'The novel subtly depicts how war affects ordinary people.', 'The novel sensitively portrays the effect of war on ordinary people.'] },
  { id: 505, level: 5, ko: '내가 그 일을 맡았더라면 지금쯤 상황이 달라졌을 것이다.', en: ['Had I taken on the task, things would be different by now.', 'If I had taken the job, things would be different now.', 'Things would have turned out differently by now if I had taken on the task.'] },
  { id: 506, level: 5, ko: '그녀의 주장은 설득력이 있었지만 증거가 부족했다.', en: ['Her argument was compelling, but it lacked evidence.', 'Although her argument was persuasive, it lacked supporting evidence.', 'Her argument was convincing but short on evidence.'] },
  { id: 507, level: 5, ko: '우리는 문제가 더 악화되기 전에 조치를 취해야 한다.', en: ['We must take action before the problem gets any worse.', 'We need to act before the situation deteriorates further.', 'We should take measures before the problem worsens.'] },
  { id: 508, level: 5, ko: '그 발견은 우리가 우주를 이해하는 방식을 근본적으로 바꿔 놓았다.', en: ['The discovery fundamentally changed the way we understand the universe.', 'The discovery radically transformed how we understand the universe.', 'That discovery fundamentally altered the way we view the universe.'] },
  { id: 509, level: 5, ko: '그는 비판을 받아들이는 데 익숙하지 않은 듯 보였다.', en: ['He seemed unaccustomed to taking criticism.', 'He appeared to be unused to receiving criticism.', 'He did not seem used to accepting criticism.'] },
  { id: 510, level: 5, ko: '경제가 회복되고 있다는 신호에도 불구하고 사람들은 여전히 신중하다.', en: ['Despite signs that the economy is recovering, people remain cautious.', 'Even though there are signs of economic recovery, people are still cautious.', 'In spite of signs of recovery, people remain wary.'] },
  { id: 511, level: 5, ko: '그 결정이 옳았는지는 시간이 지나야 알 수 있을 것이다.', en: ['Only time will tell whether the decision was right.', 'Whether the decision was right will only become clear with time.', 'We will only know in time whether the decision was correct.'] },
  { id: 512, level: 5, ko: '그녀는 자신이 한 약속을 끝까지 지킨 것으로 유명하다.', en: ['She is known for keeping her promises to the end.', 'She is famous for always keeping the promises she makes.', 'She is renowned for honoring her commitments.'] },
  { id: 513, level: 5, ko: '문제의 근본 원인을 다루지 않으면 같은 일이 반복될 것이다.', en: ['Unless we address the root cause of the problem, the same thing will happen again.', 'If we do not deal with the underlying cause, the same thing will recur.', 'The same thing will keep happening unless the root cause is addressed.'] },
  { id: 514, level: 5, ko: '그의 침묵은 동의라기보다는 체념에 가까웠다.', en: ['His silence was closer to resignation than agreement.', 'His silence was less agreement than resignation.', 'His silence indicated resignation rather than consent.'] },
  { id: 515, level: 5, ko: '아무도 예상하지 못했던 방식으로 상황이 전개되었다.', en: ['Things unfolded in a way that no one had expected.', 'The situation developed in a way nobody had anticipated.', 'Events unfolded in a way that no one could have predicted.'] },
]

// 큐레이션 문장 + Tatoeba import 문장을 합친 전체 풀
export const ALL_SENTENCES = [...SENTENCES, ...IMPORTED]

export function sentencesByLevel(level) {
  return ALL_SENTENCES.filter((s) => s.level === level)
}

export function importedCount() {
  return IMPORTED.length
}
