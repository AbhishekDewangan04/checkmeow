const S = 173.7178;

export function glicko2(me, opp, score) {
  const mu = (me.rating - 1500) / S;
  const phi = me.rd / S;
  const sig = me.vol;
  const muj = (opp.rating - 1500) / S;
  const phij = opp.rd / S;
  const g = 1 / Math.sqrt(1 + (3 * phij * phij) / (Math.PI * Math.PI));
  const E = 1 / (1 + Math.exp(-g * (mu - muj)));
  const v = 1 / (g * g * E * (1 - E));
  const delta = v * g * (score - E);
  const a = Math.log(sig * sig);
  const tau = 0.5;
  const f = (x) => {
    const ex = Math.exp(x);
    return (ex * (delta * delta - phi * phi - v - ex)) / (2 * (phi * phi + v + ex) ** 2) - (x - a) / (tau * tau);
  };
  let A = a;
  let B;
  if (delta * delta > phi * phi + v) B = Math.log(delta * delta - phi * phi - v);
  else {
    let k = 1;
    while (f(a - k * tau) < 0) k++;
    B = a - k * tau;
  }
  let fA = f(A);
  let fB = f(B);
  while (Math.abs(B - A) > 1e-6) {
    const C = A + ((A - B) * fA) / (fB - fA);
    const fC = f(C);
    if (fC * fB <= 0) {
      A = B;
      fA = fB;
    } else fA /= 2;
    B = C;
    fB = fC;
  }
  const sigN = Math.exp(A / 2);
  const phiS = Math.sqrt(phi * phi + sigN * sigN);
  const phiN = 1 / Math.sqrt(1 / (phiS * phiS) + 1 / v);
  const muN = mu + phiN * phiN * g * (score - E);
  return { rating: Math.round(muN * S + 1500), rd: Math.round(phiN * S * 10) / 10, vol: sigN };
}