import http from 'node:http'
import { URL } from 'node:url'
import { BotRunner } from '../runner.js'
import { createLogger } from '../services/logger.js'
import { createTimer } from '../services/timer.js'
import type { Button, MessagingService, TicketService, UserMessage } from '../types.js'

type Message = { text: string; buttons?: Button[] }
type TicketState = { status: 'aguardando' | 'em_andamento' | 'fechado'; transfers: Array<{ type: 'agent' | 'broker'; id: string }> }

const logger = createLogger()

const messages = new Map<string, Message[]>()
const contexts = new Map<string, any>()
const tickets = new Map<string, TicketState>()

const webMessaging: MessagingService = {
  send: async (ticketId, payload) => {
    const arr = messages.get(ticketId) ?? []
    arr.push({ text: payload.text, buttons: payload.buttons })
    messages.set(ticketId, arr)
  }
}

const webTickets: TicketService = {
  updateStatus: async (ticketId, status) => {
    const t = tickets.get(ticketId) ?? { status: 'aguardando', transfers: [] }
    t.status = status
    tickets.set(ticketId, t)
  },
  transferToAgent: async (ticketId, agentId) => {
    const t = tickets.get(ticketId) ?? { status: 'aguardando', transfers: [] }
    t.transfers.push({ type: 'agent', id: agentId })
    tickets.set(ticketId, t)
  },
  transferToBroker: async (ticketId, brokerId) => {
    const t = tickets.get(ticketId) ?? { status: 'aguardando', transfers: [] }
    t.transfers.push({ type: 'broker', id: brokerId })
    tickets.set(ticketId, t)
  }
}

const runner = new BotRunner({ logger, messaging: webMessaging, tickets: webTickets, timer: createTimer() })

function send(res: http.ServerResponse, status: number, data: unknown, headers: Record<string, string> = {}) {
  const body = typeof data === 'string' ? data : JSON.stringify(data)
  res.writeHead(status, {
    'content-type': typeof data === 'string' ? 'text/html; charset=utf-8' : 'application/json; charset=utf-8',
    'cache-control': 'no-store',
    ...headers
  })
  res.end(body)
}

function parseBody(req: http.IncomingMessage): Promise<any> {
  return new Promise((resolve) => {
    const chunks: Buffer[] = []
    req.on('data', (c) => chunks.push(c))
    req.on('end', () => {
      const raw = Buffer.concat(chunks).toString('utf8')
      try { resolve(JSON.parse(raw || '{}')) } catch { resolve({}) }
    })
  })
}

function html(): string {
  return `<!doctype html>
<html lang="pt-br">
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width, initial-scale=1" />
<title>Acresenta • Atendimento</title>
<style>
  :root {
    --bg: #0f172a;
    --panel: #111827;
    --muted: #9ca3af;
    --text: #e5e7eb;
    --primary: #10b981;
    --primary-600: #059669;
    --border: #1f2937;
    --bubble: #1f2937;
  }
  * { box-sizing: border-box; }
  body { margin: 0; background: linear-gradient(180deg, #060b26 0%, #0f172a 100%); color: var(--text); font-family: Inter, system-ui, Arial, sans-serif; }
  header { background: #0b1220; border-bottom: 1px solid var(--border); padding: 16px 24px; display: flex; align-items: center; justify-content: space-between; }
  header .brand { display: flex; align-items: center; gap: 12px; font-weight: 700; letter-spacing: .3px; }
  header .brand .dot { width: 10px; height: 10px; background: var(--primary); border-radius: 50%; box-shadow: 0 0 8px rgba(16,185,129,.6); }
  main { display: grid; grid-template-columns: 2fr 1fr; gap: 16px; padding: 16px; max-width: 1200px; margin: 0 auto; }
  .panel { background: var(--panel); border: 1px solid var(--border); border-radius: 12px; overflow: hidden; }
  .chat { display: flex; flex-direction: column; height: calc(100vh - 140px); }
  .chat-header { padding: 12px 16px; border-bottom: 1px solid var(--border); font-weight: 600; }
  .chat-log { padding: 16px; overflow: auto; flex: 1; }
  .msg { margin: 10px 0; max-width: 80%; }
  .bubble { display: inline-block; padding: 10px 12px; border-radius: 12px; background: var(--bubble); line-height: 1.4; }
  .buttons { margin-top: 8px; display: flex; flex-wrap: wrap; gap: 8px; }
  .buttons button { padding: 8px 12px; background: transparent; color: var(--text); border: 1px solid var(--border); border-radius: 999px; cursor: pointer; transition: border-color .15s, background .15s; }
  .buttons button:hover { border-color: var(--primary); background: rgba(16,185,129,.1); }
  .composer { display: grid; grid-template-columns: 1fr auto auto auto; gap: 8px; padding: 12px; border-top: 1px solid var(--border); }
  .composer input[type="text"] { background: #0b1220; border: 1px solid var(--border); color: var(--text); padding: 10px 12px; border-radius: 8px; }
  .composer .right { display: flex; gap: 8px; }
  .btn { background: var(--primary); color: #062e1e; border: none; border-radius: 8px; padding: 10px 12px; font-weight: 600; cursor: pointer; transition: background .15s; }
  .btn:hover { background: var(--primary-600); color: #042317; }
  .aside { padding: 12px 16px; }
  .aside h3 { margin-top: 8px; margin-bottom: 6px; font-size: 14px; color: var(--muted); text-transform: uppercase; letter-spacing: .6px; }
  .kv { display: grid; grid-template-columns: 90px 1fr; gap: 6px; font-size: 14px; }
  .badge { display: inline-flex; align-items: center; gap: 6px; padding: 4px 8px; border-radius: 999px; border: 1px solid var(--border); color: var(--text); font-size: 12px; }
  .list { display: flex; flex-direction: column; gap: 6px; font-size: 14px; }
  .muted { color: var(--muted); }
  @media (max-width: 900px) { main { grid-template-columns: 1fr; } .chat { height: calc(100vh - 200px); } }
</style>
<header>
  <div class="brand"><span class="dot"></span> Acresenta Atendimento</div>
  <div class="muted">Teste Local</div>
</header>
<main>
  <section class="panel chat">
    <div class="chat-header">Conversa</div>
    <div id="log" class="chat-log"></div>
    <div class="composer">
      <input id="nome" placeholder="Nome do cliente" />
      <input id="texto" placeholder="Mensagem (texto)" />
      <label class="muted" style="display:flex;align-items:center;gap:6px;"><input type="checkbox" id="espera-curta" /> Espera curta</label>
      <button id="ativar" class="btn">Ativar</button>
      <button id="ativar-broker" class="btn">Ativar Corretor</button>
      <button id="ativar-crm" class="btn">Ativar CRM</button>
      <button id="enviar-texto" class="btn">Enviar Texto</button>
    </div>
  </section>
  <aside class="panel aside">
    <h3>Ticket</h3>
    <div class="kv">
      <div class="muted">ID</div><div id="ticket" class="badge">–</div>
      <div class="muted">Status</div><div id="status" class="badge">–</div>
    </div>
    <h3>Transferências</h3>
    <div id="transfers" class="list muted">Nenhum registro</div>
  </aside>
</main>
<script>
const logDiv = document.getElementById('log')
const statusSpan = document.getElementById('status')
const ticketSpan = document.getElementById('ticket')
const transfersDiv = document.getElementById('transfers')
let ticketId = null
let pollHandle = null

function renderMessage(m) {
  const wrap = document.createElement('div')
  wrap.className = 'msg'
  const p = document.createElement('div')
  p.className = 'bubble'
  p.textContent = m.text
  wrap.appendChild(p)
  if (m.buttons && m.buttons.length) {
    const btns = document.createElement('div')
    btns.className = 'buttons'
    m.buttons.forEach(b => {
      const bt = document.createElement('button')
      bt.textContent = b.title
      bt.onclick = () => sendButton(b.id)
      btns.appendChild(bt)
    })
    wrap.appendChild(btns)
  }
  logDiv.appendChild(wrap)
  logDiv.scrollTop = logDiv.scrollHeight
}

async function poll() {
  if (!ticketId) return
  const r = await fetch('/events?ticketId=' + encodeURIComponent(ticketId))
  const data = await r.json()
  data.messages.forEach(renderMessage)
  statusSpan.textContent = data.status ? data.status : '–'
  if (Array.isArray(data.transfers) && data.transfers.length) {
    transfersDiv.innerHTML = ''
    data.transfers.forEach(t => {
      const li = document.createElement('div')
      li.textContent = t.type + ' → ' + t.id
      transfersDiv.appendChild(li)
    })
  }
}

function startPolling() {
  if (pollHandle) clearInterval(pollHandle)
  pollHandle = setInterval(poll, 1000)
}

async function activate(kind) {
  const esperaCurta = document.getElementById('espera-curta').checked
  const firstName = document.getElementById('nome').value || 'Cliente'
  const r = await fetch('/activate', { method: 'POST', headers: {'content-type':'application/json'}, body: JSON.stringify({ firstName, kind, esperaCurta }) })
  const data = await r.json()
  ticketId = data.ticketId
  ticketSpan.textContent = ticketId
  logDiv.innerHTML = ''
  transfersDiv.innerHTML = 'Nenhum registro'
  startPolling()
}

async function sendButton(id) {
  if (!ticketId) return
  try {
    await fetch('/button', { method: 'POST', headers: {'content-type':'application/json'}, body: JSON.stringify({ ticketId, id }) })
  } finally {
    await poll()
  }
}

async function sendText() {
  if (!ticketId) return
  const text = document.getElementById('texto').value || ''
  if (!text) return
  document.getElementById('texto').value = ''
  try {
    await fetch('/text', { method: 'POST', headers: {'content-type':'application/json'}, body: JSON.stringify({ ticketId, text }) })
  } finally {
    await poll()
  }
}

document.getElementById('ativar').onclick = () => activate('agent')
document.getElementById('ativar-broker').onclick = () => activate('broker')
document.getElementById('ativar-crm').onclick = () => activate('crm')
document.getElementById('enviar-texto').onclick = () => sendText()
</script>
</html>`
}

const server = http.createServer(async (req, res) => {
  try {
    const url = new URL(req.url ?? '/', 'http://localhost')
    if (req.method === 'GET' && url.pathname === '/') {
      return send(res, 200, html())
    }
    if (req.method === 'POST' && url.pathname === '/activate') {
      const body = await parseBody(req)
      const firstName = String(body.firstName || 'Cliente')
      const id = 'T-' + Date.now().toString(36)
      const prev = process.env.WAIT_MS_OVERRIDE
      if (body.esperaCurta) process.env.WAIT_MS_OVERRIDE = '5000'
      const source = body.kind === 'crm' ? 'crm' : 'default'
      const ctx = await runner.activate({ ticketId: id, firstName, source })
      if (body.kind === 'broker') {
        const msg: UserMessage = { type: 'button', id: 'VALOR_1' as any }
        await runner.handle(ctx, msg)
      }
      if (prev !== undefined) process.env.WAIT_MS_OVERRIDE = prev
      contexts.set(id, ctx)
      return send(res, 200, { ticketId: id })
    }
    if (req.method === 'POST' && url.pathname === '/button') {
      const body = await parseBody(req)
      const id = String(body.ticketId)
      const btnId = String(body.id)
      const ctx = contexts.get(id)
      if (!ctx) return send(res, 404, { error: 'ticket not found' })
      const msg: UserMessage = { type: 'button', id: btnId as any }
      await runner.handle(ctx, msg)
      return send(res, 200, { ok: true })
    }
    if (req.method === 'POST' && url.pathname === '/text') {
      const body = await parseBody(req)
      const id = String(body.ticketId)
      const text = String(body.text ?? '')
      const ctx = contexts.get(id)
      if (!ctx) return send(res, 404, { error: 'ticket not found' })
      const msg: UserMessage = { type: 'text', text }
      await runner.handle(ctx, msg)
      return send(res, 200, { ok: true })
    }
    if (req.method === 'GET' && url.pathname === '/events') {
      const id = String(url.searchParams.get('ticketId') ?? '')
      const msgs = messages.get(id) ?? []
      messages.set(id, [])
      const state = tickets.get(id)
      return send(res, 200, { messages: msgs, status: state?.status ?? null, transfers: state?.transfers ?? [] })
    }
    send(res, 404, { error: 'not found' })
  } catch (e: any) {
    logger.error({ error: String(e) })
    send(res, 500, { error: 'internal_error' })
  }
})

const PORT = Number(process.env.PORT ?? 3000)
server.listen(PORT, () => {
  console.log('Servidor iniciado em http://localhost:' + PORT)
})
