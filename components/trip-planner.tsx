'use client'

import { useMemo, useState, type FormEvent } from 'react'
import { ArrowLeft, ArrowRight, Check, MapPin, Plus, Sparkles, X } from 'lucide-react'
import type { TravelDestination } from '@/lib/travel-data'

type Attraction = { name: string; area: string; duration: string; image: string; description: string }
type TripPlannerProps = {
  destinations: TravelDestination[]
  onClose: () => void
  onGenerate: (prompt: string) => void
}

/* 景点全部使用项目内置图片，且只覆盖中国境内的目的地 */
const attractionCatalog: Record<string, Attraction[]> = {
  稻城亚丁: [
    { name: '牛奶海', area: '亚丁 · 高原海子', duration: '徒步约 4 小时', image: '/images/cn-hero-plateau.jpg', description: '海拔 4,600 米的冰川湖，晴天像一块蓝绿色的玉。' },
    { name: '洛绒牛场', area: '亚丁 · 高山草甸', duration: '约 2 小时', image: '/images/cn-kanas.jpg', description: '雪山下的草甸与溪流，适合慢慢走、抬头看山。' },
    { name: '珍珠海', area: '亚丁 · 雪山谷地', duration: '约 1.5 小时', image: '/images/cn-meili.jpg', description: '仙乃日雪山的倒影落在湖面，早晚光线最好。' },
    { name: '冲古寺', area: '亚丁 · 古寺', duration: '约 1 小时', image: '/images/cn-lushan.jpg', description: '经幡与玛尼堆之间，能听见山谷里的风。' },
  ],
  喀纳斯: [
    { name: '喀纳斯湖', area: '喀纳斯 · 湖泊', duration: '约 3 小时', image: '/images/cn-kanas.jpg', description: '换乘区间车到湖边，看水色随光线一点点变化。' },
    { name: '禾木村', area: '禾木 · 图瓦村落', duration: '约 4 小时', image: '/images/cn-wuyuan.jpg', description: '清晨的木屋炊烟，是禾木最值得早起的一幕。' },
    { name: '白哈巴', area: '白哈巴 · 边境村落', duration: '约 2.5 小时', image: '/images/cn-xuankong.jpg', description: '山坡上的小村与牧道，安静得像另一个季节。' },
    { name: '神仙湾晨雾', area: '三湾 · 晨雾', duration: '约 1.5 小时', image: '/images/cn-hero-plateau.jpg', description: '雾气从河湾升起，是喀纳斯最经典的清晨。' },
  ],
  阳朔: [
    { name: '遇龙河竹筏', area: '兴坪 · 竹筏', duration: '约 2 小时', image: '/images/cn-yangshuo.jpg', description: '顺水慢慢漂，两岸是稻田和喀斯特峰林。' },
    { name: '十里画廊', area: '阳朔 · 骑行', duration: '约 2.5 小时', image: '/images/cn-terrace.jpg', description: '租一辆自行车，把整个下午留给田埂与山影。' },
    { name: '兴坪古镇', area: '兴坪 · 古镇', duration: '约 1.5 小时', image: '/images/cn-taohu.jpg', description: '老街不长，适合在江边一直坐到日落。' },
    { name: '相公山', area: '兴坪 · 观景', duration: '约 1 小时', image: '/images/cn-lushan.jpg', description: '登高俯瞰漓江第一湾，天没亮就该出发。' },
  ],
  婺源: [
    { name: '篁岭', area: '篁岭 · 晒秋', duration: '约 3 小时', image: '/images/cn-wuyuan.jpg', description: '晒秋的竹匾铺满山坡，是篁岭最有人间气的一幕。' },
    { name: '江岭', area: '江岭 · 梯田', duration: '约 2 小时', image: '/images/cn-terrace.jpg', description: '春天油菜花开满山谷，适合沿着田埂慢慢往上走。' },
    { name: '李坑', area: '李坑 · 古村', duration: '约 1.5 小时', image: '/images/cn-heyang.jpg', description: '小溪穿村而过，白墙黛瓦倒在水里。' },
    { name: '月亮湾', area: '秋口 · 河湾', duration: '约 1 小时', image: '/images/cn-taohu.jpg', description: '一个弯月形的河湾，清晨有薄雾和洗衣声。' },
  ],
  霞浦: [
    { name: '北岐', area: '北岐 · 滩涂', duration: '约 2 小时', image: '/images/cn-xiapu.jpg', description: '日出时的滩涂像一面镜子，记得先看潮汐表。' },
    { name: '东壁', area: '东壁 · 日落', duration: '约 1.5 小时', image: '/images/cn-xiapu.jpg', description: '黄昏的海面被染成金色，很适合拍剪影。' },
    { name: '杨家溪', area: '杨家溪 · 榕树群', duration: '约 1.5 小时', image: '/images/cn-lushan.jpg', description: '清晨的榕树群带着雾气，老农与牛是经典画面。' },
    { name: '小皓', area: '小皓 · 海涂', duration: '约 1 小时', image: '/images/cn-erhai.jpg', description: '海带架在潮水间排成线条，适合找个高处俯拍。' },
  ],
  查济: [
    { name: '查济古村', area: '查济 · 古村', duration: '约 2 小时', image: '/images/cn-heyang.jpg', description: '明代老宅沿着溪水排开，游客不多，适合慢慢逛。' },
    { name: '桃花潭', area: '桃花潭 · 渡口', duration: '约 1.5 小时', image: '/images/cn-taohu.jpg', description: '“桃花潭水深千尺”，现在仍是一池安静的水。' },
    { name: '章渡', area: '章渡 · 吊栋阁', duration: '约 1 小时', image: '/images/cn-wuyuan.jpg', description: '沿江的吊脚木楼，是青弋江边最后的旧时光。' },
    { name: '太平湖', area: '太平湖 · 湖上', duration: '约 2 小时', image: '/images/cn-erhai.jpg', description: '湖面开阔，适合把下午交给一条船。' },
  ],
}

export function TripPlanner({ destinations, onClose, onGenerate }: TripPlannerProps) {
  const [city, setCity] = useState(destinations[0]?.city ?? '稻城亚丁')
  const [selected, setSelected] = useState<string[]>([])
  const [customAttraction, setCustomAttraction] = useState('')
  const attractions = useMemo(() => attractionCatalog[city] ?? [], [city])

  function changeDestination(nextCity: string) {
    setCity(nextCity)
    setSelected([])
  }

  function toggleAttraction(name: string) {
    setSelected((current) => (current.includes(name) ? current.filter((item) => item !== name) : [...current, name]))
  }

  function addCustomAttraction(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const name = customAttraction.trim()
    if (!name || selected.includes(name)) return
    setSelected((current) => [...current, name])
    setCustomAttraction('')
  }

  const chosenDestination = destinations.find((destination) => destination.city === city)

  return (
    <div className="trip-planner-overlay" role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget) onClose() }}>
      <section className="trip-planner" role="dialog" aria-modal="true" aria-labelledby="planner-title">
        <header className="trip-planner-header">
          <button className="planner-back" onClick={onClose}><ArrowLeft size={16} /> 返回工作台</button>
          <span className="planner-brand"><span><Sparkles size={14} /></span> 远行 · 灵感规划</span>
          <button className="planner-close" aria-label="关闭规划器" onClick={onClose}><X size={18} /></button>
        </header>
        <div className="trip-planner-scroll">
          <section className="planner-hero" style={{ backgroundImage: `linear-gradient(90deg, rgba(13,28,22,.82), rgba(13,28,22,.22)), url(${chosenDestination?.image ?? ''})` }}>
            <span className="planner-eyebrow">YOUR TRIP, YOUR WAY</span>
            <h1 id="planner-title">先选喜欢的风景，<br />再一起安排路线。</h1>
            <p>目的地都在中国境内，路线交给远行 AI 慢慢排。</p>
            <div className="planner-steps"><span className="current"><i>01</i> 选择目的地</span><b /><span className="current"><i>02</i> 挑选景点</span><b /><span><i>03</i> 生成路线</span></div>
          </section>

          <section className="planner-section" aria-labelledby="planner-destination-title">
            <div className="planner-section-heading"><div><span>STEP 01</span><h2 id="planner-destination-title">这次想去哪里？</h2></div><small>国内精选 · {destinations.length} 个目的地</small></div>
            <div className="planner-destinations">
              {destinations.map((destination) => (
                <button key={destination.city} className={`planner-destination ${city === destination.city ? 'is-selected' : ''}`} aria-pressed={city === destination.city} onClick={() => changeDestination(destination.city)}>
                  <span className="planner-destination-image" style={{ backgroundImage: `url(${destination.image})` }} />
                  {city === destination.city && <span className="planner-destination-check"><Check size={13} /></span>}
                  <span className="planner-destination-copy"><strong>{destination.city}</strong><small>{destination.country}</small></span>
                </button>
              ))}
            </div>
          </section>

          <section className="planner-section attraction-section" aria-labelledby="planner-attraction-title">
            <div className="planner-section-heading"><div><span>STEP 02 · {city}</span><h2 id="planner-attraction-title">把想去的地方，放进清单</h2></div><small>已选 {selected.length} 个景点</small></div>
            <div className="planner-attractions">
              {attractions.map((attraction) => (
                <button key={attraction.name} className={`planner-attraction ${selected.includes(attraction.name) ? 'is-selected' : ''}`} aria-pressed={selected.includes(attraction.name)} onClick={() => toggleAttraction(attraction.name)}>
                  <span className="planner-attraction-image" style={{ backgroundImage: `url(${attraction.image})` }} />
                  <span className="planner-attraction-body">
                    <span className="planner-attraction-meta"><small><MapPin size={11} />{attraction.area}</small><small>{attraction.duration}</small></span>
                    <strong>{attraction.name}</strong>
                    <span>{attraction.description}</span>
                  </span>
                  <span className="planner-attraction-select">{selected.includes(attraction.name) ? <Check size={15} /> : <Plus size={15} />}</span>
                </button>
              ))}
            </div>
            <form className="planner-custom-form" onSubmit={addCustomAttraction}>
              <label htmlFor="custom-attraction"><span className="planner-custom-icon"><Plus size={15} /></span><span><strong>清单里没有？</strong><small>手动添加你心里的那个地方</small></span></label>
              <input id="custom-attraction" value={customAttraction} onChange={(event) => setCustomAttraction(event.target.value)} placeholder="输入景点名称" maxLength={80} />
              <button type="submit" disabled={!customAttraction.trim()}>添加</button>
            </form>
          </section>
          <div className="planner-bottom-spacer" />
        </div>
        <footer className="planner-footer">
          <div className="planner-selection-summary">
            <span>已选景点 · 点击移除</span>
            <div className="planner-selected-chips">{selected.length ? selected.map((name) => <button key={name} type="button" aria-label={`从清单移除${name}`} onClick={() => toggleAttraction(name)}>{name}<X size={11} /></button>) : <strong>还没有选择景点</strong>}</div>
          </div>
          <button
            className="planner-generate"
            disabled={selected.length === 0}
            onClick={() => onGenerate(`我准备去${city}旅行，这是我亲自挑选的景点清单：${selected.join('、')}。请只围绕这些中国境内的景点规划路线，按地理位置与交通便利程度合理排序，安排每日节奏、景点间交通方式和大致停留时长。不要擅自替换清单中的景点；如果有必要补充，请单独标注为可选。`)}
          >
            用 AI 排布路线 <ArrowRight size={16} />
          </button>
        </footer>
      </section>
    </div>
  )
}
