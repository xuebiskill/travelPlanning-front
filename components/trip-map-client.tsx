'use client'

import { useState } from 'react'
import { MapContainer, Marker, Polyline, TileLayer, Tooltip, ZoomControl } from 'react-leaflet'
import L from 'leaflet'
import 'leaflet/dist/leaflet.css'

/* 川西稻城亚丁三日路线：坐标均为中国境内 */
const days = [
  {
    label: '第 1 天 · 高原落地',
    center: [29.08, 100.22] as [number, number],
    places: [
      { name: '稻城亚丁机场', detail: '10:30 · 落地高原', position: [29.323, 100.06] as [number, number] },
      { name: '海子山', detail: '冰川遗迹与海子', position: [29.28, 100.12] as [number, number] },
      { name: '香格里拉镇', detail: '入住 · 适应海拔', position: [28.75, 100.33] as [number, number] },
    ],
  },
  {
    label: '第 2 天 · 亚丁村',
    center: [28.445, 100.355] as [number, number],
    places: [
      { name: '亚丁村', detail: '09:00 · 雪山下的村子', position: [28.44, 100.35] as [number, number] },
      { name: '冲古寺', detail: '古寺与经幡', position: [28.447, 100.36] as [number, number] },
      { name: '珍珠海', detail: '雪山倒影', position: [28.452, 100.368] as [number, number] },
    ],
  },
  {
    label: '第 3 天 · 牛奶海',
    center: [28.39, 100.34] as [number, number],
    places: [
      { name: '洛绒牛场', detail: '08:00 · 草甸与牛群', position: [28.4, 100.33] as [number, number] },
      { name: '牛奶海', detail: '4,600 米的高原海子', position: [28.375, 100.345] as [number, number] },
      { name: '五色海', detail: '午后开始返程', position: [28.368, 100.352] as [number, number] },
    ],
  },
]

const makeMarker = (index: number) => L.divIcon({
  className: 'route-marker-wrap',
  html: `<span class="route-marker">${index + 1}</span>`,
  iconSize: [30, 36],
  iconAnchor: [15, 32],
})

export function TripMap() {
  const [selectedDay, setSelectedDay] = useState(0)
  const day = days[selectedDay]

  return (
    <div className="map-card">
      <div className="map-toolbar">
        <div className="map-day-tabs" role="tablist" aria-label="选择行程日期">
          {days.map((item, index) => (
            <button key={item.label} role="tab" aria-selected={selectedDay === index} className={selectedDay === index ? 'map-day active' : 'map-day'} onClick={() => setSelectedDay(index)}>
              <span>0{index + 1}</span><span className="map-day-full">{item.label.split('· ')[1]}</span>
            </button>
          ))}
        </div>
        <span className="map-live"><i /> 已规划</span>
      </div>
      <div className="map-canvas">
        <MapContainer key={selectedDay} center={day.center} zoom={selectedDay === 0 ? 10 : 13} scrollWheelZoom={false} zoomControl={false} className="trip-leaflet">
          <TileLayer attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors' url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />
          <ZoomControl position="bottomright" />
          <Polyline positions={day.places.map((place) => place.position)} color="#2f5b4a" weight={4} opacity={0.85} dashArray="7 8" />
          {day.places.map((place, index) => (
            <Marker key={place.name} position={place.position} icon={makeMarker(index)}>
              <Tooltip direction="top" offset={[0, -24]}>{place.name} · {place.detail}</Tooltip>
            </Marker>
          ))}
        </MapContainer>
        <div className="map-scale"><span className="scale-line" /> 10 km</div>
      </div>
      <div className="map-caption">
        <span><strong>{day.label}</strong><small>{day.places.length} 个停靠点 · 建议包车与徒步</small></span>
        <button className="map-open" onClick={() => window.open(`https://www.openstreetmap.org/?mlat=${day.center[0]}&mlon=${day.center[1]}#map=12/${day.center[0]}/${day.center[1]}`, '_blank', 'noopener,noreferrer')}>在地图中查看 <span>↗</span></button>
      </div>
    </div>
  )
}
