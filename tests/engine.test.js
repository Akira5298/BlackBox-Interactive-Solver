const assert=require('node:assert/strict');
const E=require('../src/engine.js')();
const board=(n,atoms)=>{const b=new Uint8Array(n*n);for(const [x,y] of atoms)b[E.index(n,x,y)]=1;return b;};
assert.equal(E.signature(E.trace(4,board(4,[]),'N2')),'P:S2');
assert.equal(E.signature(E.trace(4,board(4,[[2,1],[1,1]]),'N2')),'A');
assert.equal(E.signature(E.trace(4,board(4,[[1,1]]),'N2')),'R');
assert.equal(E.signature(E.trace(4,board(4,[[1,3]]),'N2')),'P:E2');
assert.equal(E.signature(E.trace(4,board(4,[[1,3],[3,3]]),'N2')),'R');
assert.equal(E.choose(64,4),635376);
const example=board(8,[[2,3],[7,3],[4,6],[7,8]]);
const expected=['P:W2','A','P:N6','A','P:E5','P:N3','A','P:E2','P:W1','P:N8','A','P:E7','P:N5','A','P:E4','A','P:W4','A','P:W7','A','P:W5','R','A','R','P:E1','P:N1','A','P:S1','P:S5','A','P:S3','A'];
// Compare the full coursework example against the independently transcribed expected outcomes below.
const actual=E.interactions(8,example);assert.deepEqual(actual.map(([,v])=>v),expected);console.log('Example interactions:',actual.map(([e,v])=>e+'='+v).join(' '));
const r=E.solve(8,4,actual);assert.equal(r.valid,1);assert.deepEqual(r.samples[0],[17,22,43,62]);assert.equal(r.checked,635376);
const partial=E.solve(2,1,[['N2','A']]);assert.equal(partial.valid,2);assert.deepEqual(partial.counts,[0,1,0,1]);
assert.equal(E.solve(2,1,[['N2','A'],['N2','R']]).valid,0);
assert.equal(E.solve(3,0,[]).valid,1);
console.log('All tests passed.');
