/**
 * 后端接口类型与调用封装（浏览器端使用，走同源 /api/backend 代理）。
 *
 * 注意：雪花 ID 是 19 位整数，超过 JS 安全整数范围，直接 JSON.parse 会丢精度。
 * 这里先把 16 位以上的整数字面量转成字符串再解析，所有 id 字段统一按 string 处理。
 */

export type Destination = {
  id: string
  name: string
  country: string | null
  province: string | null
  city: string | null
  summary: string | null
  coverImage: string | null
  hot: number
}

export type Region = {
  id: string
  name: string
  type: 'PROVINCE' | 'CITY' | string
  province: string | null
  summary: string | null
  sort: number | null
}

export type AttractionOption = {
  id: string
  destinationId: string
  name: string
  description: string | null
  address: string | null
  category: string | null
  ticketPrice: number | null
  openTime: string | null
  coverImage: string | null
  rating: number | null
  tags: string | null
  reason: string
}

export type TravelListItem = {
  id: string
  attractionId: string
  attractionName: string
  coverImage: string | null
  address: string | null
  sort: number
  note: string | null
}

export type TravelList = {
  id: string | null
  destinationId: string
  destinationName: string
  title: string | null
  state: string | null
  items: TravelListItem[]
  createTime: string | null
}

type ResultPayload<T> = {
  code?: number
  msg?: string | null
  data?: T
}

export class BackendApiError extends Error {
  status: number

  constructor(message: string, status: number) {
    super(message)
    this.name = 'BackendApiError'
    this.status = status
  }
}

/** 把 JSON 里 16 位以上的整数字面量（冒号或数组元素后面）转成字符串，保住雪花 ID 精度 */
export function parseJsonKeepingIds(text: string): unknown {
  const quoted = text.replace(/([:,[,]\s*)(\d{16,})(?=\s*[,\]}])/g, '$1"$2"')
  return JSON.parse(quoted)
}

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  const response = await fetch(`/api/backend${path}`, {
    cache: 'no-store',
    ...init,
    headers: {
      ...(init?.body ? { 'Content-Type': 'application/json' } : {}),
      ...init?.headers,
    },
  })

  if (response.status === 204) {
    return undefined as T
  }

  const text = await response.text()
  let payload: ResultPayload<T> | null = null
  if (text) {
    try {
      payload = parseJsonKeepingIds(text) as ResultPayload<T>
    } catch {
      payload = null
    }
  }

  if (response.status === 401) {
    throw new BackendApiError('登录状态已失效，请重新登录', 401)
  }

  if (!response.ok || !payload || payload.code !== 1) {
    throw new BackendApiError(payload?.msg?.trim() || '请求失败，请稍后再试', response.status)
  }

  return payload.data as T
}

export function listDestinations() {
  return request<Destination[]>('/api/v1/destinations')
}

export function listRegions() {
  return request<Region[]>('/api/v1/regions')
}

export function addDestinations(regionIds: string[]) {
  return request<Destination[]>('/api/v1/destinations', {
    method: 'POST',
    body: JSON.stringify({ regionIds }),
  })
}

export function getTravelList(destinationId: string) {
  return request<TravelList>(`/api/v1/travel-lists?destinationId=${encodeURIComponent(destinationId)}`)
}

export function addToTravelList(destinationId: string, attractionIds: string[]) {
  return request<TravelList>('/api/v1/travel-lists/items', {
    method: 'POST',
    body: JSON.stringify({ destinationId, attractionIds }),
  })
}

export function removeFromTravelList(destinationId: string, attractionId: string) {
  return request<void>(
    `/api/v1/travel-lists/items/${encodeURIComponent(attractionId)}?destinationId=${encodeURIComponent(destinationId)}`,
    { method: 'DELETE' },
  )
}
