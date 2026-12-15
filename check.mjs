import assert from 'node:assert/strict'
import b from './public/bank.json' with {type:'json'}
import {day,fresh,draw,due,grade,challenge} from './app/engine.mjs'
let d=fresh(),t=day()
assert.equal(new Set(b.map(w=>w.w.toLowerCase())).size,12000)
assert(b.every(w=>w.e[0][0]&&w.m&&w.p))
for(let i=0;i<12000;i++){let q=challenge(b,i,i,'test',null);if(q.choices){assert(q.choices.includes(i));assert.equal(new Set(q.choices).size,4)}}
grade(d,0,1,'选词',null,t);assert(d.words[0].book);assert(due(d,t+1).includes(0))
for(let n=1;n<5;n++)grade(d,0,4,'释义',null,t+n);assert(!d.words[0].done);grade(d,0,5,'拼写',null,t+30);assert(d.words[0].done);assert(!d.words[0].book);grade(d,0,1,'释义',null,t+150);assert(d.words[0].book)
for(let j=0;j<20;j++){let a=draw(b,d,10);assert(!a.includes(0));assert.equal(new Set(a).size,10)}
assert.equal(day(new Date('2026-07-01T23:30:00Z')),Date.parse('2026-07-02')/86400000)
console.log('Wordline checks passed')
