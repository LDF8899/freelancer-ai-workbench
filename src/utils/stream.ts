export interface StreamOptions {
  url: string
  body: Record<string, unknown>
  onMessage: (text: string) => void
  onDone: () => void
  onError: (err: Error) => void
}

export function streamChat(options: StreamOptions): AbortController {
  const controller = new AbortController()

  fetch(options.url, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${localStorage.getItem('token') || ''}`
    },
    body: JSON.stringify(options.body),
    signal: controller.signal
  })
    .then(async (res) => {
      if (!res.ok || !res.body) throw new Error(`HTTP ${res.status}`)
      const reader = res.body.getReader()
      const decoder = new TextDecoder()
      let buffer = ''

      while (true) {
        const { done, value } = await reader.read()
        if (done) break
        buffer += decoder.decode(value, { stream: true })
        const lines = buffer.split('\n')
        buffer = lines.pop() || ''

        for (const line of lines) {
          const trimmed = line.trim()
          if (!trimmed || !trimmed.startsWith('data:')) continue
          const payload = trimmed.slice(5).trim()
          if (payload === '[DONE]') {
            options.onDone()
            return
          }
          try {
            const json = JSON.parse(payload)
            const text = json.choices?.[0]?.delta?.content || json.text || json.content || ''
            if (text) options.onMessage(text)
          } catch {}
        }
      }
      options.onDone()
    })
    .catch((err) => {
      if (err.name !== 'AbortError') options.onError(err)
    })

  return controller
}
