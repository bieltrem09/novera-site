const test = require('node:test');
const assert = require('node:assert');
const N = require('../assets/finance.js');

const perto = (a, b, tol = 0.01) => assert.ok(Math.abs(a - b) <= tol, `${a} != ${b}`);

test('Price: parcela conhecida (R$ 100.000, 1% a.m., 12x)', () => {
  const r = N.simular({ valor: 100000, taxa: 0.01, prazo: 12, sistema: 'price' });
  perto(r.primeiraParcela, 8884.88);
  perto(r.ultimaParcela, 8884.88);
  assert.strictEqual(r.prazo, 12);
  assert.strictEqual(r.linhas.at(-1).saldo, 0);
});

test('SAC: amortização constante e total de juros pela fórmula', () => {
  const r = N.simular({ valor: 120000, taxa: 0.01, prazo: 120, sistema: 'sac' });
  perto(r.primeiraParcela, 2200);
  perto(r.totalJuros, 0.01 * 120000 * 121 / 2);
});

test('amortização extra reduz prazo e juros, e o principal fecha', () => {
  for (const sistema of ['price', 'sac']) {
    const o = { valor: 250000, taxa: N.taxaMensal(10.5), prazo: 360, sistema, extraMensal: 500 };
    const e = N.economia(o);
    assert.ok(e.meses > 0 && e.juros > 0);
    perto(e.novo.totalPago - e.novo.totalJuros, 250000, 0.05);
  }
});

test('taxa zero e entradas inválidas', () => {
  perto(N.simular({ valor: 1200, taxa: 0, prazo: 12 }).primeiraParcela, 100);
  assert.throws(() => N.simular({ valor: 0, taxa: 0.01, prazo: 12 }), RangeError);
});

test('duração em português', () => {
  assert.strictEqual(N.duracao(27), '2 anos e 3 meses');
  assert.strictEqual(N.duracao(1), '1 mês');
});
