// Sample content. Prices, reviews and numbers are placeholders.

const coins = [
  ['Ethereum', '#627eea', '3,284.10', '+2.41%'], ['Solana', '#14f195', '148.62', '-1.12%'], ['BNB', '#f3ba2f', '584.30', '+0.84%'],
  ['Tether', '#26a17b', '1.0001', '+0.01%'], ['Cardano', '#0033ad', '0.4521', '-0.62%'], ['XRP', '#8b95a1', '0.6120', '+3.05%'],
  ['Bitcoin', '#f7931a', '64,210.00', '+1.27%'], ['EUR/USD', '#4ade80', '1.0842', '-0.08%'], ['XAU/USD', '#eab308', '2,341.55', '+0.46%'],
  ['GBP/JPY', '#a78bfa', '198.214', '+0.21%'],
];

const tiers = {
  copper: { fee: [25, 45, 85, 159], target: '5% / 5% / 5% / 5%', phases: 4 },
  bronze: { fee: [39, 69, 129, 229], target: '6% / 6% / 6%', phases: 3 },
  silver: { fee: [49, 89, 159, 289], target: '8% / 5%', phases: 2 },
  gold: { fee: [59, 109, 199, 349], target: '10%', phases: 1 },
  diamond: { fee: [99, 179, 329, 589], target: 'Instant', phases: 0 },
};
const sizes = ['$ 5,000', '$ 10,000', '$ 20,000', '$ 40,000'];
const rows = [
  ['Profit target', (t) => t.target],
  ['Max drawdown', () => '10%'],
  ['Daily drawdown', () => '5%'],
  ['Leverage', () => 'Up to 1:100 / FOP 1:50'],
  ['Minimum trades', (t) => (t.phases ? '4' : '—')],
  ['Maximum days', () => 'Unlimited'],
  ['Profit split', () => '80% – 90%'],
  ['Refund of fee', () => '200%'],
  ['Maximum funding', (_, i) => ['$80,000', '$160,000', '$320,000', '$640,000'][i]],
];

const faqs = [
  ['Are there any hidden fees?', 'No. The only payment is the one-off program fee shown in the price table. There are no monthly subscriptions, data fees or withdrawal charges.'],
  ['Can I have multiple accounts?', 'Yes. You can run several training accounts at once, as long as the combined funding does not exceed the maximum allocation for a single trader.'],
  ['What does overall drawdown mean?', 'Overall drawdown is the maximum amount your account equity may fall below the starting balance. Crossing it ends the current phase.'],
  ['What is a Free Trial Account?', 'A free trial gives you the exact rules of a paid program on a demo account for 14 days, so you can test the conditions before committing.'],
  ['I have successfully completed one of the training programs, what now?', 'After verification of your results you receive a funded partner account and the refund of your fee with your first profit split.'],
  ['What does a real trade mean?', 'A real trade is a position that is open for at least two minutes and is not part of a hedging or arbitrage strategy across accounts.'],
  ['Can I hold trades during the weekend?', 'Yes. Holding positions over the weekend and through news events is allowed on all programs.'],
];

const reviews = [
  ['Daniel K.', 'Fast payout, great support', 'Got my first profit split in under 24 hours. The dashboard is clean and the rules are easy to follow.', '#4ade80'],
  ['Maria S.', 'No time limit is a game changer', 'I could finally trade my own system without rushing. Passed Silver 2 in six weeks.', '#a3e635'],
  ['Tom R.', 'Best prices', 'Compared five prop firms and this one had the lowest fee for the same account size.', '#f97316'],
  ['Aisha N.', 'Helpful Discord', 'The community helped me fix my risk management. Highly recommended.', '#60a5fa'],
  ['Lukas P.', 'Transparent rules', 'Everything is clearly explained — no surprises at the payout stage.', '#eab308'],
  ['Rina W.', 'Certificate on payout!', 'Love the payout certificate, small touch but very motivating.', '#f472b6'],
];

const posts = [
  ['Best FTMO Alternatives in 2026', 'Looking for better terms? Here are the prop firms worth considering this year.', '#4ade80', 'FX'],
  ['How to Pass a Prop Firm Challenge', 'A practical, rule-by-rule guide to clearing the training phase.', '#a3e635', '%'],
  ['Drawdown Explained Simply', 'Daily vs. overall drawdown and how to keep both under control.', '#60a5fa', '↓'],
  ['Trading Gold (XAU/USD)', 'Volatility, sessions and position sizing for metals traders.', '#eab308', 'Au'],
  ['Risk Management 101', 'The 1% rule, R-multiples and why survival beats returns.', '#f97316', 'R'],
];

const esc = (s) => s.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

function candles(svg) {
  const n = +svg.dataset.candles;
  const [, , W, H] = svg.getAttribute('viewBox').split(' ').map(Number);
  const step = W / n;
  let p = H / 2, out = '';
  for (let i = 0; i < n; i++) {
    const o = p, c = Math.max(8, Math.min(H - 8, p + (Math.random() - 0.48) * H * 0.35));
    const hi = Math.min(o, c) - Math.random() * H * 0.12, lo = Math.max(o, c) + Math.random() * H * 0.12;
    const up = c < o, col = up ? '#4ade80' : '#f4f4f5';
    const x = i * step + step / 2;
    out += `<line x1="${x}" x2="${x}" y1="${hi}" y2="${lo}" stroke="${col}" stroke-width="1" opacity=".7"/>`;
    out += `<rect x="${x - step * 0.28}" y="${Math.min(o, c)}" width="${step * 0.56}" height="${Math.max(2, Math.abs(c - o))}" fill="${col}" rx="1"/>`;
    p = c;
  }
  svg.innerHTML = out;
}

export function renderPricing(tierName) {
  const t = tiers[tierName];
  const el = document.querySelector('[data-price-table]');
  const labels = `<div class="pt-col labels"><div class="pt-size">Account size</div><div class="pt-buy"></div>${rows.map(([l]) => `<div>${l}</div>`).join('')}</div>`;
  const cols = sizes.map((s, i) => `
    <div class="pt-col${i === 3 ? ' hot' : ''}">
      <div class="pt-size"><small>Virtual capital size</small><b>${s}</b></div>
      <div class="pt-buy"><a href="#">Buy for ${t.fee[i]}$</a></div>
      ${rows.map(([, fn]) => `<div class="${fn === rows[0][1] ? 'mono' : ''}">${fn(t, i)}</div>`).join('')}
    </div>`).join('');
  el.innerHTML = labels + cols;
}

export function fillContent() {
  const tk = coins.map(([n, c, p, ch]) => `<span class="tk"><i class="c" style="--c:${c}"></i><b>${n}</b>${p} USD<span class="ch ${ch[0] === '-' ? 'dn' : 'up'}">${ch}</span></span>`).join('');
  document.querySelectorAll('[data-ticker]').forEach((r) => { r.innerHTML = tk + tk; });

  renderPricing('copper');

  document.querySelector('[data-faq]').innerHTML = faqs.map(([q, a], i) => `
    <div class="faq-item">
      <button class="faq-q" aria-expanded="false" aria-controls="fa${i}">${esc(q)}<i>+</i></button>
      <div class="faq-a" id="fa${i}"><div><p>${esc(a)}</p></div></div>
    </div>`).join('');

  const rv = reviews.map(([n, t, b, c]) => `
    <article class="rev"><header><i style="--c:${c}">${n[0]}</i>${esc(n)}<span class="st5">★★★★★</span></header><b>${esc(t)}</b><p>${esc(b)}</p></article>`).join('');
  document.querySelectorAll('[data-reviews]').forEach((r) => { r.innerHTML = rv + rv; });

  document.querySelector('[data-blog]').innerHTML = posts.map(([t, d, c, sym]) => `
    <article class="post"><div class="post-img" style="--c:${c}" data-sym="${sym}"></div><h4>${esc(t)}</h4><p>${esc(d)}</p><a href="#">Read more →</a></article>`).join('');

  document.querySelectorAll('svg[data-candles]').forEach(candles);
}
