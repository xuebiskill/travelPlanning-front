import { BackendApiError, parseJsonKeepingIds } from '@/lib/backend-api'
import type { AttractionOption } from '@/lib/backend-api'

/**
 * 后端 SSE 对话客户端。
 *
 * 事件格式（Spring SseEmitter）：
 *   event:message
 *   data:{"content":"文本片段"}
 *
 *   event:attractions
 *   data:{"attractions":[...]}
 *
 *   event:done
 *   data:{"done":true}
 *
 *   event:error
 *   data:{"message":"错误信息"}
 */
export type AiStreamHandlers = {
  onMessage: (delta: string) => void
  onAttractions: (attractions: AttractionOption[]) => void
  onDone: () => void
  onError: (message: string) => void
}

type StreamRequest = {
  destinationId: string | null
  destinationName?: string | null
  message: string
}

export async function streamAiChat(
  request: StreamRequest,
  handlers: AiStreamHandlers,
  signal?: AbortSignal,
): Promise<void> {
  const response = await fetch('/api/ai/stream', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      destinationId: request.destinationId,
      destinationName: request.destinationName ?? null,
      message: request.message,
    }),
    signal,
    cache: 'no-store',
  })

  if (response.status === 401) {
    throw new BackendApiError('登录状态已失效，请重新登录', 401)
  }

  if (!response.ok || !response.body) {
    let message = 'AI 对话失败，请稍后再试'
    try {
      const body = (await response.json()) as { msg?: string }
      if (body.msg?.trim()) message = body.msg.trim()
    } catch {
      /* 非 JSON 错误响应，保留默认文案 */
    }
    throw new BackendApiError(message, response.status)
  }

  const reader = response.body.getReader()
  const decoder = new TextDecoder()
  let buffer = ''
  let eventName = ''
  let dataLines: string[] = []
  let done = false

  function handleEvent(name: string, data: string) {
    if (!data) return
    let payload: unknown
    try {
      payload = parseJsonKeepingIds(data)
    } catch {
      return
    }
    if (name === 'message') {
      const content = (payload as { content?: unknown }).content
      if (typeof content === 'string' && content) handlers.onMessage(content)
      return
    }
    if (name === 'attractions') {
      const list = (payload as { attractions?: unknown }).attractions
      if (Array.isArray(list)) handlers.onAttractions(list as AttractionOption[])
      return
    }
    if (name === 'error') {
      const msg = (payload as { message?: unknown }).message
      handlers.onError(typeof msg === 'string' && msg.trim() ? msg.trim() : 'AI 服务暂时不可用，请稍后再试')
      return
    }
    if (name === 'done') {
      done = true
      handlers.onDone()
    }
  }

  function processLine(line: string) {
    if (line === '') {
      if (dataLines.length > 0) {
        handleEvent(eventName || 'message', dataLines.join('\n'))
        dataLines = []
        eventName = ''
      }
      return
    }
    if (line.startsWith(':')) return

    const colon = line.indexOf(':')
    const field = colon === -1 ? line : line.slice(0, colon)
    let value = colon === -1 ? '' : line.slice(colon + 1)
    if (value.startsWith(' ')) value = value.slice(1)

    if (field === 'event') eventName = value
    else if (field === 'data') dataLines.push(value)
  }

  try {
    while (true) {
      const { done: finished, value } = await reader.read()
      if (finished) break

      buffer += decoder.decode(value, { stream: true })
      buffer = buffer.replace(/\r\n/g, '\n')

      let newline = buffer.indexOf('\n')
      while (newline >= 0) {
        processLine(buffer.slice(0, newline))
        buffer = buffer.slice(newline + 1)
        newline = buffer.indexOf('\n')
      }
    }

    buffer += decoder.decode()
    if (buffer) processLine(buffer)
    if (dataLines.length > 0) {
      handleEvent(eventName || 'message', dataLines.join('\n'))
    }
    if (!done) handlers.onDone()
  } finally {
    reader.releaseLock()
  }
}
