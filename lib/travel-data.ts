export type DestinationCategory = 'mountain' | 'water' | 'village'

export type TravelDestination = {
  city: string
  country: string
  season: string
  days: string
  bestTime: string
  summary: string
  highlights: string[]
  image: string
  className: string
  category: DestinationCategory
}

export type LocalGuide = {
  title: string
  place: string
  details: string
  image: string
  prompt: string
}

export type ExpenseIcon = 'plane' | 'stay' | 'drive' | 'ticket'

export type Expense = {
  name: string
  note: string
  price: number
  paid: boolean
  icon: ExpenseIcon
  category?: string
  date?: string
}

export type ItineraryDay = {
  date: string
  day: string
  title: string
  detail: string
  weather: string
  icon: 'sun' | 'cloud'
}

/** 本次行程预算总额 */
export const TRIP_BUDGET = 8500

export const destinations: TravelDestination[] = [
  {
    city: '稻城亚丁',
    country: '四川 · 甘孜',
    season: '秋日雪山',
    days: '5 天',
    bestTime: '9—10 月',
    summary: '雪山、海子与高原草甸排成一条安静的环线，适合先适应海拔，再慢慢走进山谷。',
    highlights: ['牛奶海与五色海', '洛绒牛场', '冲古寺与珍珠海'],
    image: '/images/cn-hero-plateau.jpg',
    className: 'yading',
    category: 'mountain',
  },
  {
    city: '喀纳斯',
    country: '新疆 · 阿勒泰',
    season: '金秋林海',
    days: '7 天',
    bestTime: '9 月中—10 月初',
    summary: '晨雾落在湖湾与白桦林之间，把禾木的日出和喀纳斯湖的蓝一起收进行程。',
    highlights: ['喀纳斯湖观鱼台', '禾木村晨雾', '白哈巴边境村落'],
    image: '/images/cn-kanas.jpg',
    className: 'kanas',
    category: 'water',
  },
  {
    city: '阳朔',
    country: '广西 · 桂林',
    season: '烟雨漓江',
    days: '4 天',
    bestTime: '4—5 月、9—10 月',
    summary: '竹筏顺着遇龙河慢慢漂，骑行穿过稻田与喀斯特峰林，把节奏放得很轻。',
    highlights: ['遇龙河竹筏', '十里画廊骑行', '兴坪古镇与漓江'],
    image: '/images/cn-yangshuo.jpg',
    className: 'yangshuo',
    category: 'water',
  },
  {
    city: '婺源',
    country: '江西 · 上饶',
    season: '春日徽州',
    days: '3 天',
    bestTime: '3—4 月、11 月',
    summary: '白墙黛瓦藏在山谷与稻田之间，把篁岭的晒秋和江岭的花期排进同一条散步路线。',
    highlights: ['篁岭晒秋', '江岭梯田', '李坑与思溪延村'],
    image: '/images/cn-wuyuan.jpg',
    className: 'wuyuan',
    category: 'village',
  },
  {
    city: '霞浦',
    country: '福建 · 宁德',
    season: '滩涂日落',
    days: '3 天',
    bestTime: '4—6 月、9—11 月',
    summary: '跟着潮汐安排行程，在北岐与东壁等一场把整片滩涂染成金色的日落。',
    highlights: ['北岐滩涂日出', '东壁日落', '杨家溪榕树群'],
    image: '/images/cn-xiapu.jpg',
    className: 'xiapu',
    category: 'water',
  },
  {
    city: '查济',
    country: '安徽 · 泾县',
    season: '江南水岸',
    days: '2 天',
    bestTime: '4—5 月、10 月',
    summary: '青弋江边的老宅与渡口安静得很，适合一个周末的慢行、喝茶和发呆。',
    highlights: ['查济古村', '桃花潭渡口', '章渡吊栋阁'],
    image: '/images/cn-heyang.jpg',
    className: 'chaji',
    category: 'village',
  },
]

export const localGuides: LocalGuide[] = [
  { title: '高原海子徒步', place: '四川 · 稻城亚丁', details: '2–8 位 · 6 小时', image: '/images/cn-hero-plateau.jpg', prompt: '喜欢自然风光和徒步，帮我推荐 3–5 个适合的景点' },
  { title: '滩涂摄影小环线', place: '福建 · 霞浦', details: '1–6 位 · 4 小时', image: '/images/cn-xiapu.jpg', prompt: '喜欢摄影和日落，帮我推荐 3–5 个适合拍照的景点' },
  { title: '篁岭晒秋慢行', place: '江西 · 婺源', details: '2–10 位 · 5 小时', image: '/images/cn-wuyuan.jpg', prompt: '喜欢古村和慢节奏，帮我推荐 3–5 个适合慢走的景点' },
  { title: '遇龙河竹筏漂流', place: '广西 · 阳朔', details: '2–4 位 · 3 小时', image: '/images/cn-yangshuo.jpg', prompt: '喜欢山水和轻松节奏，帮我推荐 3–5 个适合的景点' },
]

/** AI 推荐面板里的快捷需求，点一下填入输入框 */
export const aiPrompts = [
  '第一次来，帮我挑经典景点',
  '喜欢历史和博物馆',
  '想多吃点本地小吃',
  '带孩子，行程别太赶',
]

export const initialExpenses: Expense[] = [
  { name: '往返机票', note: '成都 — 稻城 · 2 人', price: 2360, paid: true, icon: 'plane' },
  { name: '亚丁民宿', note: '香格里拉镇 · 3 晚', price: 1290, paid: true, icon: 'stay' },
  { name: '包车与油费', note: '当地司机 · 4 天', price: 1180, paid: false, icon: 'drive' },
  { name: '亚丁景区门票', note: '门票 + 观光车 · 2 人', price: 292, paid: false, icon: 'ticket' },
]

export const itinerary: ItineraryDay[] = [
  { date: '18', day: 'DAY 01 · 稻城', title: '落地高原，先适应海拔', detail: '稻城机场 · 海子山 · 香格里拉镇', weather: '12°', icon: 'sun' },
  { date: '19', day: 'DAY 02 · 亚丁村', title: '在雪山下走一段慢路', detail: '冲古寺 · 珍珠海 · 亚丁村', weather: '10°', icon: 'sun' },
  { date: '20', day: 'DAY 03 · 洛绒牛场', title: '把清晨留给牛奶海', detail: '洛绒牛场 · 牛奶海 · 五色海', weather: '8°', icon: 'cloud' },
]
