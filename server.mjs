import { createServer } from 'node:http'
import { readFileSync } from 'node:fs'
import { openStore } from './store.mjs'

const store = openStore('demo.sqlite')
if (!store.list().length) {
  for (const [name,amount,stage] of [
    ['Juniper Lab',14500,1],['Harbour Bikes',8200,2],['Nova Print',32000,3],
    ['Cobalt Coffee',17500,0],['Oak Audio',29000,1],['Fjord Studio',6600,0]
  ]) {
    store.add({name,amount})
    store.move({id:store.list()[0].id,stage})
  }
}
const files = new Map([['/', 'index.html'], ['/app.js','app.js']])
createServer(async (req,res) => {
  if (req.headers.host !== '127.0.0.1:4141') return res.writeHead(403).end()
  if (files.has(req.url)) {
    res.setHeader('Content-Type', req.url === '/' ? 'text/html' : 'text/javascript')
    return res.end(readFileSync(files.get(req.url)))
  }
  if (req.url !== '/deals') return res.writeHead(404).end()
  res.setHeader('Content-Type','application/json')
  try {
    if (req.method !== 'GET') {
      if (req.headers['content-type'] !== 'application/json' ||
          !['POST','PATCH'].includes(req.method)) return res.writeHead(400).end()
      let body = ''
      req.setEncoding('utf8')
      for await (const part of req) {
        body += part
        if (body.length > 4096) throw new Error('Request too large')
      }
      const change = req.method === 'POST' ? store.add : store.move
      change(JSON.parse(body))
    }
    res.end(JSON.stringify(store.list()))
  } catch (error) {
    res.writeHead(400).end(JSON.stringify({error:error.message}))
  }
}).listen(4141,'127.0.0.1',() => console.log('http://127.0.0.1:4141'))
