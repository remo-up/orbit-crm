import * as React from 'react'
import { createRoot } from 'react-dom/client'

type Deal = {id:number, name:string, amount:number, stage:number}
const stages = ['New', 'Qualified', 'Proposal', 'Won']
const money = (n:number) => 'R' + n.toLocaleString('en-US')
function App() {
  const [deals,setDeals] = React.useState<Deal[]>([])
  const [query,search] = React.useState('')
  const [error,warn] = React.useState('')
  const [busy,setBusy] = React.useState(false)
  async function request(method='GET',data?:Partial<Deal>) {
    setBusy(true)
    warn('')
    try {
      const response = await fetch('/deals',{method,headers:{'Content-Type':'application/json'},body:JSON.stringify(data)})
      const result = await response.json()
      if (!response.ok) throw new Error(result.error)
      setDeals(result)
      return true
    } catch (e) {
      warn(String(e))
      return false
    } finally { setBusy(false) }
  }
  React.useEffect(()=>{void request()},[])
  const visible = deals.filter(d=>d.name.toLowerCase().includes(query.toLowerCase()))
  const total = (items:Deal[])=>money(items.reduce((sum,d)=>sum+d.amount,0))
  return <main>
    <header><b>◉ Orbit</b><small>SALES WORKSPACE / DEMO</small></header>
    <h1>Deal pipeline</h1>
    <aside>Open {total(visible.filter(d=>d.stage!==3))} · Won {total(visible.filter(d=>d.stage===3))}</aside>
    <form onSubmit={async e=>{
      e.preventDefault()
      const form=e.currentTarget, fields=new FormData(form)
      if(await request('POST',{name:String(fields.get('name')),amount:Number(fields.get('amount'))})) {
        form.reset()
        search('')
      }
    }}>
      <input name="name" aria-label="Account" placeholder="Account name" required maxLength={60}/>
      <input name="amount" aria-label="Value in rand" placeholder="Value in ZAR" type="number" required min="1" max="99999999"/>
      <button disabled={busy}>+ Add deal</button>
      <input aria-label="Search" placeholder="Search accounts" type="search" value={query} onChange={e=>search(e.target.value)}/>
    </form>
    {error && <p role="alert">{error}</p>}
    <section>{stages.map((label,i)=>{
      const items=visible.filter(d=>d.stage===i)
      return <div key={label}>
        <h2>{label} · {items.length}</h2><small>{total(items)}</small>
        {items.map(d=><article key={d.id}>
          <strong>{d.name}</strong><p>{money(d.amount)}</p>
          <select aria-label={'Stage for '+d.name} disabled={busy} value={i}
            onChange={e=>request('PATCH',{id:d.id,stage:Number(e.target.value)})}>
            {stages.map((s,k)=><option key={s} value={k}>{s}</option>)}
          </select>
        </article>)}
        {!items.length && <p>No deals</p>}
      </div>
    })}</section>
  </main>
}
createRoot(document.getElementById('root')!).render(<App/>)
