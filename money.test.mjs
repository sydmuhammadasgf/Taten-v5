import test from 'node:test'
import assert from 'node:assert/strict'
import {CURRENCIES,parseMinor,formatMoney,pct,splitMinor,convertMinor,installment} from '../money.ts'

test('14 mata uang PRD tersedia',()=>assert.equal(Object.keys(CURRENCIES).length,14))
test('parse angka Indonesia dan internasional',()=>{
  assert.equal(parseMinor('1.234,56','SAR'),123456)
  assert.equal(parseMinor('1,234.56','USD'),123456)
  assert.equal(parseMinor('1.234','IDR'),1234)
  assert.equal(parseMinor('-12,50','SAR'),-1250)
  assert.equal(parseMinor('12,34','IDR'),null)
  assert.equal(parseMinor('1.2.3','SAR'),null)
  assert.equal(parseMinor('abc','IDR'),null)
})
test('presisi mata uang tanpa desimal dan dua desimal',()=>{
  assert.equal(parseMinor('1250','IDR'),1250)
  assert.equal(parseMinor('12.5','USD'),1250)
  assert.equal(formatMoney(123456,'SAR'),'SAR 1.234,56')
  assert.equal(formatMoney(1234,'IDR'),'IDR 1.234')
})
test('persentase aman dan clamp',()=>{
  assert.equal(pct(1,0),0)
  assert.equal(pct(150,100,[0,100]),100)
  assert.equal(pct(25,100),25)
})
test('pembagian minor unit tidak kehilangan nilai',()=>{
  assert.deepEqual(splitMinor(10,3),[4,3,3])
  assert.deepEqual(splitMinor(-5,2),[-3,-2])
  assert.equal(splitMinor(10,3).reduce((a,b)=>a+b,0),10)
  assert.deepEqual(splitMinor(10,0),[])
})
test('konversi kurs lintas presisi',()=>{
  assert.equal(convertMinor(10000,'USD','IDR',15000),1500000)
  assert.equal(convertMinor(10000,'IDR','USD',0.0000666667),67)
  assert.throws(()=>convertMinor(100,'USD','IDR',0),RangeError)
  assert.throws(()=>convertMinor(Number.MAX_SAFE_INTEGER,'USD','IDR',1e9),RangeError)
})
test('cicilan anuitas termasuk bunga nol',()=>{
  assert.equal(installment(120000,0,12),10000)
  assert.ok(installment(120000,12,12)>10000)
  assert.equal(installment(120000,12,0),0)
})
