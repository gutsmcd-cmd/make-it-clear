// Online AI (free Pollinations text API, no key). Needs internet.
export type Msg = { role: 'system' | 'user' | 'assistant'; content: string }
export type Engine = 'small' | 'better'

export const MODELS = {
  small: { id: 'openai-fast', gpuDtype: '', cpuDtype: '', gpuMB: 0, cpuMB: 0 },
  better: { id: 'openai', gpuDtype: '', cpuDtype: '', gpuMB: 0, cpuMB: 0 },
} as const

export const isMock = new URLSearchParams(location.search).has('mock')
export async function hasWebGPU(): Promise<boolean> { return true }

let mockStop = false
let ctl: AbortController | null = null

export interface LoadInfo { device: 'online' | 'mock'; sizeMB: number }
export async function loadModel(_e: Engine, onProgress: (frac: number, loadedMB: number, totalMB: number) => void): Promise<LoadInfo> {
  onProgress(1, 0, 0)
  return { device: isMock ? 'mock' : 'online', sizeMB: 0 }
}

export function cancel(_loading: boolean) { mockStop = true; ctl?.abort() }

// Deterministic fake for automated tests (?mock): streams slowly so cancel can be tested.
async function mock(messages: Msg[], onToken?: (t: string) => void): Promise<string> {
  const u = messages[messages.length - 1].content
  const hook = (window as unknown as { __mockReply?: (u: string) => string }).__mockReply
  const s = hook ? hook(u) : `MOCK[${messages[0].content.slice(0, 20)}] ` + u.replace(/\s+/g, ' ').slice(-60)
  const delay = Number(new URLSearchParams(location.search).get('mockdelay') ?? 5)
  mockStop = false
  let acc = ''
  for (const ch of s.match(/.{1,4}/gs) ?? []) {
    if (mockStop) break
    acc += ch; onToken?.(ch)
    await new Promise(r => setTimeout(r, delay))
  }
  return acc
}

export async function generate(engine: Engine, messages: Msg[], maxNewTokens: number, onToken?: (t: string) => void): Promise<string> {
  if (isMock) return mock(messages, onToken)
  if (!navigator.onLine) throw new Error('offline')
  const tries: [string, string][] = [
    ['https://text.pollinations.ai/openai', 'openai'],
    ['https://gen.pollinations.ai/v1/chat/completions', 'openai-fast'],
    ['https://text.pollinations.ai/openai', 'openai'],
  ]
  void engine; void maxNewTokens
  let last: unknown
  for (const [url, model] of tries) {
    ctl = new AbortController()
    const c = ctl; const tid = setTimeout(() => c.abort(), 90000)
    try {
      const r = await fetch(url, { method: 'POST', headers: { 'Content-Type': 'application/json' }, signal: c.signal,
        body: JSON.stringify({ model, messages, temperature: 0.2, seed: Math.floor(Math.random() * 1e9) }) })
      if (!r.ok) throw new Error('HTTP ' + r.status)
      const j = await r.json()
      let txt: string = (j.choices?.[0]?.message?.content ?? '').replace(/<think>[\s\S]*?<\/think>/g, '').trim()
      if (!txt) throw new Error('empty')
      onToken?.(txt)
      return txt
    } catch (e) {
      last = e
      if (c.signal.aborted && mockStop) throw e
      await new Promise(res => setTimeout(res, 2000))
    } finally { clearTimeout(tid) }
  }
  throw last
}
