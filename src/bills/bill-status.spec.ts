// import { assertTransition, IllegalTransitionError } from './bill-status.js';

describe('assertTransition (Level 3)', () => {
  it.todo('OPEN → PARTIALLY_SETTLED diizinkan');
  it.todo('OPEN → SETTLED diizinkan');
  it.todo('PARTIALLY_SETTLED → SETTLED diizinkan');
  it.todo('OPEN → VOID dan PARTIALLY_SETTLED → VOID diizinkan');
  it.todo('SETTLED → OPEN ditolak dengan IllegalTransitionError');
  it.todo('SETTLED → VOID ditolak');
  it.todo('VOID → status apa pun ditolak');
});
