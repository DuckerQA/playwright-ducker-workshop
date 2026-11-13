import type { Server } from 'node:http'
import { WebSocketServer } from 'ws'
import { initialStock } from './data.ts'

// Live stock: a snapshot on connect. Tests push updates with page.routeWebSocket.
export function attachStockSocket(server: Server) {
  const wss = new WebSocketServer({ server, path: '/ws/stock' })
  wss.on('connection', (socket) => {
    socket.send(JSON.stringify({ type: 'snapshot', stock: initialStock }))
  })
}
