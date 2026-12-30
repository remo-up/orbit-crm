import { DatabaseSync } from 'node:sqlite'

export function openStore(path = ':memory:') {
  const db = new DatabaseSync(path)
  db.exec('CREATE TABLE IF NOT EXISTS deals(id INTEGER PRIMARY KEY, name TEXT, amount INTEGER, stage INTEGER DEFAULT 0)')
  const list = () => db.prepare('SELECT * FROM deals ORDER BY id DESC').all()
  function add({ name, amount }) {
    if (typeof name !== 'string' || !name.trim() || name.length > 60 ||
        !Number.isSafeInteger(amount) || amount < 1 || amount > 99999999)
      throw new Error('Enter an account and a positive whole-rand value up to 99,999,999.')
    db.prepare('INSERT INTO deals(name,amount) VALUES (?,?)').run(name.trim(), amount)
  }
  function move({ id, stage }) {
    if (!Number.isInteger(stage) || stage < 0 || stage > 3 || !Number.isInteger(id))
      throw new Error('Invalid stage or deal')
    if (!db.prepare('UPDATE deals SET stage=? WHERE id=?').run(stage,id).changes)
      throw new Error('Deal not found')
  }
  return { list, add, move, close: () => db.close() }
}
