// 고객 프로젝트 실적. 고객사·프로젝트명·기간만 사실로 둔다.
// 과업(work)은 프로젝트명에 적힌 낱말에서, 기술(stack)은 프로젝트명에 나온 것만 옮긴다.

export interface ClientProject {
  client: string;
  title: string;
  short: string; // 제목에서 뽑은 짧은 이름
  start: string; // YYYY-MM-DD
  end: string; // YYYY-MM-DD
  work: string[];
  stack: string[];
}

export const clientProjects: ClientProject[] = [
  {
    client: '에이트스튜디오',
    title: '메디스텝 웹 대시보드 개발 및 유지보수',
    short: '메디스텝',
    start: '2025-05-30',
    end: '2025-07-31',
    work: ['개발', '유지보수'],
    stack: [],
  },
  {
    client: '여기어때투어',
    title: 'IBE 시스템 구축',
    short: 'IBE 시스템',
    start: '2025-06-10',
    end: '2026-10-07',
    work: ['구축'],
    stack: [],
  },
  {
    client: '티머니',
    title: 'AWS 기반 비상발권 관리서버 구축 개발 프로젝트',
    short: '비상발권 관리서버',
    start: '2025-07-01',
    end: '2025-11-30',
    work: ['구축', '개발'],
    stack: ['AWS'],
  },
  {
    client: '엔젤로보틱스',
    title: '엔젤플로우 웹사이트 개발',
    short: '엔젤플로우',
    start: '2026-01-22',
    end: '2026-03-31',
    work: ['개발'],
    stack: [],
  },
  {
    client: '한패스',
    title: '선물하기 기능 개발',
    short: '선물하기',
    start: '2026-02-01',
    end: '2026-04-30',
    work: ['개발'],
    stack: [],
  },
  {
    client: '한패스',
    title: '외국인관리시스템 구축',
    short: '외국인관리시스템',
    start: '2026-02-01',
    end: '2026-04-30',
    work: ['구축'],
    stack: [],
  },
];

const DAY = 86_400_000;

const utc = (iso: string) => {
  const [y, m, d] = iso.split('-').map(Number);
  return Date.UTC(y, m - 1, d);
};

// 타임라인 축: 2025.05.01 ~ 2026.10.31
export const AXIS_START = '2025-05-01';
export const AXIS_END = '2026-10-31';
const axisStart = utc(AXIS_START);
const axisDays = (utc(AXIS_END) - axisStart) / DAY + 1;

/** 축 위의 위치(%) — 그날 0시 기준 */
export const axisPos = (iso: string) => ((utc(iso) - axisStart) / DAY / axisDays) * 100;

/** 막대의 시작 위치와 너비(%) — 종료일 당일까지 포함 */
export const barOf = (p: ClientProject) => {
  const left = axisPos(p.start);
  const right = ((utc(p.end) - axisStart) / DAY + 1) / axisDays * 100;
  return { left, width: right - left, right };
};

/** 축에 놓이는 달 목록 */
export const axisMonths = Array.from({ length: 18 }, (_, i) => {
  const y = 2025 + Math.floor((4 + i) / 12);
  const m = ((4 + i) % 12) + 1;
  const iso = `${y}-${String(m).padStart(2, '0')}-01`;
  return { y, m, label: String(m).padStart(2, '0'), left: axisPos(iso) };
});

/** 기간(일 포함)을 개월 수로. 1일에 시작해 말일에 끝나면 정확한 값, 아니면 근삿값 */
export const durationOf = (p: ClientProject) => {
  const s = utc(p.start);
  const e = utc(p.end);
  const days = (e - s) / DAY + 1;
  const months = Math.round(days / 30.44);
  const startsOnFirst = new Date(s).getUTCDate() === 1;
  const endsOnLast = new Date(e + DAY).getUTCDate() === 1;
  const exact = startsOnFirst && endsOnLast;
  return { days, months, exact, label: `${exact ? '' : '약 '}${months}개월` };
};

export const fmtDate = (iso: string) => iso.replaceAll('-', '.');
export const fmtMonth = (iso: string) => iso.slice(0, 7).replace('-', '.');

export const projectCount = clientProjects.length;
export const clientCount = new Set(clientProjects.map((p) => p.client)).size;

/** 종료일이 늦은 순 */
export const recentProjects = [...clientProjects].sort((a, b) => utc(b.end) - utc(a.end));

// ── 회사 전체 현황 (주요 6건과 구분해서 쓴다) ─────────────────────────────
export const company = {
  founded: '2025-03-06',
  foundedLabel: '2025.03',
  partners: 15, // 거래처 수
  projectsLabel: '20+', // 수행 프로젝트 수
  areas: 6, // 사업 영역 수
};

// ── 사업 영역별 수행 프로젝트 (제목·고객명만) ─────────────────────────────
// major: 위 주요 프로젝트 6건에 포함된 건
export interface AreaItem {
  title: string;
  client?: string;
  major?: boolean;
  ongoing?: boolean; // 현재 진행 중
  note?: string; // 제목 외에 오너가 확인해 준 작업 내용
}
export interface BusinessArea {
  name: string;
  items: AreaItem[];
}

const MAGO_NOTE = 'GCP 기반 구축 · AI 파이프라인 구축';

export const businessAreas: BusinessArea[] = [
  {
    name: '클라우드 / AWS 인프라',
    items: [
      { title: 'AWS 기반 비상발권 관리서버', client: '티머니', major: true },
      { title: 'AWS 구축·개발 지원', client: '내일신문' },
    ],
  },
  {
    name: '네트워크 인프라',
    items: [{ title: '네트워크 기술지원', client: '포션플러스' }],
  },
  {
    name: '백엔드 시스템 구축',
    items: [
      { title: 'IBE 시스템 구축', client: '여기어때투어', major: true },
      { title: '시외버스 AFC 서버 구축', client: '티머니' },
      { title: '오디온-소리 백엔드 시스템', client: '마고', note: MAGO_NOTE },
      { title: 'AI 스마트 케어 플랫폼 백엔드', client: '마고', note: MAGO_NOTE },
      { title: 'MXPLANIT 유지보수', client: '해브어바이트', ongoing: true },
    ],
  },
  {
    name: '웹 / 대시보드 개발',
    items: [
      { title: '메디스텝', client: '에이트스튜디오', major: true },
      { title: '엔젤플로우', client: '엔젤로보틱스', major: true },
      { title: '소재모아 웹사이트', client: '파운드오브제' },
      { title: '차이그래픽스 홈페이지', client: '차이그래픽스' },
    ],
  },
  {
    name: '핀테크 / 결제 / 송금',
    items: [
      { title: '한패스 선물하기', client: '한패스', major: true },
      { title: '한패스 외국인관리시스템', client: '한패스', major: true },
    ],
  },
  {
    name: 'AI 서비스 / 봇',
    items: [
      { title: 'GTR Discord 개발 지원', client: '포션' },
      { title: 'AI 서비스 DB 설계 자문', client: '마고', note: MAGO_NOTE },
    ],
  },
];
