import test from 'node:test'
import assert from 'node:assert/strict'
import { openStore } from './store.mjs'

test('change stage and preserve the account name', () => {
  const db=openStore()
  db.add({name:"Jo's Bikes",amount:300})
  db.move({id:1,stage:3})
  assert.equal(db.list()[0].stage,3)
  assert.equal(db.list()[0].name,"Jo's Bikes")
  db.close()
})
test('reject invalid input', () => {
  const db=openStore()
  assert.throws(()=>db.add({name:' ',amount:1}))
  assert.throws(()=>db.add({name:'Box',amount:-1}))
  assert.throws(()=>db.move({id:1,stage:4}))
  assert.throws(()=>db.move({id:42,stage:1}))
  db.close()
})
