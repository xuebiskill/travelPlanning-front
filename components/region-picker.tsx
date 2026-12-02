'use client'

import { useEffect, useMemo, useState } from 'react'
import { Check, Loader2, MapPin, Search, X } from 'lucide-react'
import { BackendApiError, addDestinations, listRegions } from '@/lib/backend-api'
import type { Destination, Region } from '@/lib/backend-api'

type RegionPickerProps = {
  existingNames: string[]
  onAdded: (destinations: Destination[]) => void
  onClose: () => void
}

function errorMessage(error: unknown) {
  return error instanceof BackendApiError ? error.message : '地区目录加载失败，请稍后再试'
}

export function RegionPicker({ existingNames, onAdded, onClose }: RegionPickerProps) {
  const [regions, setRegions] = useState<Region[]>([])
  const [loading, setLoading] = useState(true)
  const [loadError, setLoadError] = useState('')
  const [query, setQuery] = useState('')
  const [province, setProvince] = useState('')
  const [selectedIds, setSelectedIds] = useState<Set<string>>(() => new Set())
  const [submitting, setSubmitting] = useState(false)
  const [submitError, setSubmitError] = useState('')

  useEffect(() => {
    let active = true
    setLoading(true)
    setLoadError('')
    listRegions()
      .then((items) => {
        if (active) setRegions(items)
      })
      .catch((error: unknown) => {
        if (active) setLoadError(errorMessage(error))
      })
      .finally(() => {
        if (active) setLoading(false)
      })
    return () => {
      active = false
    }
  }, [])

  const provinces = useMemo(
    () => regions.filter((region) => region.type === 'PROVINCE'),
    [regions],
  )

  const addedNames = useMemo(() => new Set(existingNames), [existingNames])

  const filtered = useMemo(() => {
    const keyword = query.trim().toLowerCase()
    return regions
      .filter((region) => {
        if (province && region.province !== province) return false
        if (!keyword) return true
        return (
          region.name.toLowerCase().includes(keyword) ||
          (region.province ?? '').toLowerCase().includes(keyword)
        )
      })
      /* 旅行目的地以城市为主，城市排在省级行政区前面 */
      .sort((left, right) => {
        const typeOrder = Number(left.type !== 'CITY') - Number(right.type !== 'CITY')
        return typeOrder || (left.sort ?? 0) - (right.sort ?? 0)
      })
  }, [regions, province, query])

  const selectedCount = selectedIds.size

  function toggle(region: Region) {
    if (addedNames.has(region.name) || submitting) return
    setSelectedIds((current) => {
      const next = new Set(current)
      if (next.has(region.id)) next.delete(region.id)
      else next.add(region.id)
      return next
    })
  }

  async function handleAdd() {
    if (selectedIds.size === 0 || submitting) return
    setSubmitting(true)
    setSubmitError('')
    try {
      const items = await addDestinations(Array.from(selectedIds))
      setSelectedIds(new Set())
      onAdded(items)
    } catch (error) {
      setSubmitError(error instanceof BackendApiError ? error.message : '加入目的地失败，请稍后再试')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="ai-region-picker">
      <div className="ai-region-picker-head">
        <div>
          <span>全国地区目录</span>
          <strong>选择想加入的目的地</strong>
        </div>
        <button type="button" className="ai-region-close" aria-label="关闭地区选择" onClick={onClose}>
          <X size={15} />
        </button>
      </div>

      <div className="ai-region-toolbar">
        <label className="ai-region-search">
          <Search size={14} />
          <input
            value={query}
            onChange={(event) => setQuery(event.target.value.slice(0, 32))}
            placeholder="搜索城市或省份，例如 成都"
            aria-label="搜索地区"
          />
        </label>
        <select
          value={province}
          onChange={(event) => setProvince(event.target.value)}
          aria-label="按省份筛选"
          className="ai-region-province"
        >
          <option value="">全部省份</option>
          {provinces.map((item) => (
            <option key={item.id} value={item.name}>{item.name}</option>
          ))}
        </select>
      </div>

      {loading ? (
        <div className="ai-region-loading"><Loader2 size={16} className="spin" /> 正在加载全国地区目录…</div>
      ) : loadError ? (
        <div className="ai-inline-error" role="alert">
          <span>{loadError}</span>
          <button type="button" onClick={() => window.location.reload()}>重新加载</button>
        </div>
      ) : filtered.length === 0 ? (
        <div className="ai-empty">没有匹配的地区，换个关键词试试。</div>
      ) : (
        <div className="ai-region-list">
          {filtered.map((region) => {
            const added = addedNames.has(region.name)
            const selected = selectedIds.has(region.id)
            return (
              <button
                key={region.id}
                type="button"
                className={`ai-region-card ${selected ? 'is-selected' : ''} ${added ? 'is-added' : ''}`}
                aria-pressed={selected}
                disabled={added || submitting}
                onClick={() => toggle(region)}
              >
                <span className="ai-region-card-top">
                  <span className="ai-region-card-name">{region.name}</span>
                  <span className={`ai-region-type ${region.type === 'PROVINCE' ? 'is-province' : ''}`}>
                    {region.type === 'PROVINCE' ? '省级' : '城市'}
                  </span>
                  <span className="ai-region-card-check">
                    {added ? '已添加' : selected ? <Check size={13} /> : null}
                  </span>
                </span>
                <span className="ai-region-card-meta">
                  <MapPin size={11} />
                  {region.province ?? '全国'}
                </span>
                {region.summary && <span className="ai-region-card-summary">{region.summary}</span>}
              </button>
            )
          })}
        </div>
      )}

      {submitError && <p className="ai-error" role="alert">{submitError}</p>}

      <div className="ai-region-picker-footer">
        <span>已选 {selectedCount} 个地区</span>
        <button
          type="button"
          className="planner-generate"
          onClick={() => void handleAdd()}
          disabled={selectedCount === 0 || submitting || loading}
        >
          {submitting ? <><Loader2 size={15} className="spin" /> 正在加入…</> : <>加入目的地 <Check size={14} /></>}
        </button>
      </div>
    </div>
  )
}
