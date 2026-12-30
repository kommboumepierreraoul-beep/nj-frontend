/**
 * Règles de l'agence fictive « Simulation » : le compte démo de la page d'accueil, sans API.
 * Reprises de nj-backend (OrderLines, SalesOrderStatus, DocumentIssuer, SalesSummary, CreditNoteController).
 * Une erreur de saisie est rendue en texte ; rien n'est rendu quand l'action a réussi.
 */
import type { Agency, Currency, Errors, IssuedDocument, Line, Order, OrderForm, Payment, Product, Rate, Status } from "./types";

export const TODAY = '2027-01-28';
export const add = (d: string, n: number) => {
  const x = new Date(d + 'T12:00:00Z');
  x.setUTCDate(x.getUTCDate() + n);
  return x.toISOString().slice(0, 10);
};
export const MARKET = { CNY: 84, USD: 605 };
export const COUNTRY = ['Cameroun', 'Côte d’Ivoire', 'Gabon', 'Sénégal', 'Congo', 'Chine'];
export const ST: Record<Status, string> = {
  BROUILLON: 'Brouillon', PROFORMA_ENVOYEE: 'Proforma envoyée', CONFIRMEE: 'Confirmée', EXPEDIEE: 'Expédiée', LIVREE: 'Livrée', ANNULEE: 'Annulée'
};
export const NEXT: Record<Status, Status[]> = {
  BROUILLON: ['PROFORMA_ENVOYEE', 'ANNULEE'], PROFORMA_ENVOYEE: ['BROUILLON', 'CONFIRMEE', 'ANNULEE'], CONFIRMEE: ['EXPEDIEE', 'ANNULEE'], EXPEDIEE: ['LIVREE', 'ANNULEE'], LIVREE: [], ANNULEE: []
};
export const SOLD: Status[] = ['CONFIRMEE', 'EXPEDIEE', 'LIVREE'];
export const TYPES = { C: 'Produit unique (plusieurs choix)', M: 'Multi-produits', S: 'Prestation de service' };
export const MODES = { AS: 'Aérien standard', AB: 'Aérien sensible', MA: 'Maritime', NA: 'Non applicable' };
export const RANK = ['Premier choix', 'Deuxième choix', 'Troisième choix', 'Quatrième choix', 'Cinquième choix'];
export const TAG = ['Premium', 'Meilleur compromis', 'Volume négocié', 'Petit budget', 'Emballage neutre'];
export const PAY = {
  ESPECES: 'Espèces', OM: 'Orange Money', MOMO: 'MTN MoMo', WAVE: 'Wave', UBA: 'Virement UBA', AUTRE: 'Autre'
};
export const OWNER = 'Awa Simo';
export function seed(): Agency {
  const S: Agency = {
    focus: 'SIM-2027-0105-002', log: [],
    rules: [{ l: 'Petites commandes', min: 0, max: 1e6, r: 10 }, { l: 'Commandes moyennes', min: 1e6, max: 5e6, r: 8 }, { l: 'Grandes commandes', min: 5e6, max: null, r: 6 }],
    ship: [['Aérien', '0 → 45 kg', '8 000 FCFA / kg', '7 à 12 jours'], ['Aérien', '45 → 200 kg', '7 200 FCFA / kg', '7 à 12 jours'], ['Maritime', '0 → 5 m³', '250 000 FCFA / m³', '30 à 45 jours'], ['Maritime', '5 m³ → Illimité', '225 000 FCFA / m³', '30 à 45 jours']],
    rates: [{ id: 1, cur: 'CNY', country: null, m: 5 }, {
        id: 2, cur: 'CNY', country: 'Gabon', m: null, buy: 90, sell: 80
      }, { id: 3, cur: 'USD', country: null, m: 5 }, {
        id: 4, cur: 'USD', country: 'Gabon', m: null, buy: 630, sell: 570
      }],
    members: [['Awa Simo', 'awa@simulation.example', 'Propriétaire', '28 janv. 2027, 08:12'], ['Idriss Bello', 'idriss@simulation.example', 'Gestionnaire', '27 janv. 2027, 17:40'], ['Lina Mbarga', 'lina@simulation.example', 'Lecture seule', '25 janv. 2027, 10:05']],
    cats: ['Éclairage', 'Électroménager', 'Électricité', 'Téléphonie', 'Bagagerie'],
    clients: [
      {
        id: 'c1', name: 'Boutique Awa', legal: 'Boutique Awa SARL', type: 'Entreprise', cat: 'Revendeur', country: 'Cameroun', city: 'Douala', seg: 'Fidèle', contact: 'Awa Ngo', phone: '+237 600 00 00 01', email: 'boutique@client.example', valid: 15, com: null
      },
      {
        id: 'c2', name: 'Kofi Équipement', legal: 'Kofi Équipement SA', type: 'Entreprise', cat: 'Grossiste', country: 'Côte d’Ivoire', city: 'Abidjan', seg: 'Standard', contact: 'Kofi Yao', phone: '+225 00 00 00 02', email: 'kofi@client.example', valid: 18, com: null
      },
      {
        id: 'c3', name: 'Maison Nala', legal: '', type: 'Entreprise', cat: 'Revendeur', country: 'Côte d’Ivoire', city: 'Abidjan', seg: 'Prioritaire', contact: 'Nala Koné', phone: '+225 00 00 00 03', email: 'nala@client.example', valid: 7, com: 7
      },
      {
        id: 'c4', name: 'Librairie du Port', legal: 'Librairie du Port SARL', type: 'Entreprise', cat: 'Client direct', country: 'Gabon', city: 'Libreville', seg: 'Standard', contact: 'Paul Obame', phone: '+241 00 00 00 04', email: 'port@client.example', valid: 10, com: null
      }
    ],
    suppliers: [
      {
        id: 'f1', name: 'Lumière du Sud', contact: 'Mme Chen', wechat: 'lumsud_demo', prov: 'Guangdong', city: 'Guangzhou', rel: 'Excellent', score: 92, terms: '30 % à la commande, solde avant expédition'
      },
      {
        id: 'f2', name: 'Atelier Rivière', contact: 'M. Lin', wechat: 'riviere_demo', prov: 'Guangdong', city: 'Shenzhen', rel: 'Bon', score: 81, terms: '50 % à la commande'
      },
      {
        id: 'f3', name: 'Comptoir de Yiwu', contact: 'Mme Wu', wechat: 'yiwu_demo', prov: 'Zhejiang', city: 'Yiwu', rel: 'Moyen', score: 64, terms: 'Paiement complet à la commande'
      },
      {
        id: 'f4', name: 'Usine du Port', contact: 'M. Zhao', wechat: 'port_demo', prov: 'Zhejiang', city: 'Ningbo', rel: 'Bon', score: 78, terms: '30 % à la commande, solde avant expédition'
      }
    ],
    products: [
      P('p1', 'LAM-SOL', 'Lampe solaire d’extérieur', 'Éclairage', 'lampe', .35, 'Batterie intégrée', 'Panneau intégré, détecteur de mouvement.', [['Verre trempé', 20, 3000, 50, 'f1', 15], ['Finition courante', 12, 2000, 100, 'f1', 20], ['Économique', 9, 1500, 300, 'f3', 30], ['Entrée de gamme', 8, 1300, 500, 'f3', 35]]),
      P('p2', 'VEN-PIE', 'Ventilateur sur pied', 'Électroménager', 'ventilo', 4.2, null, 'Trois vitesses, tête orientable, 45 W.', [['Pied rond', 62, 9000, 30, 'f4', 18], ['Pied en croix', 54, 7900, 60, 'f4', 22]]),
      P('p3', 'MUL-005', 'Multiprise 5 prises', 'Électricité', 'multi', .4, null, 'Interrupteur général, câble de 2 m.', [['Blanche', 9, 1500, 100, 'f2', 12]]),
      P('p4', 'RAL-010', 'Rallonge 10 m', 'Électricité', 'rallonge', .7, null, 'Câble souple, prise de terre.', [['10 m', 9.5, 1500, 100, 'f2', 12], ['25 m', 19, 3100, 60, 'f2', 14]]),
      P('p5', 'COQ-TEL', 'Coque de téléphone', 'Téléphonie', 'coque', .05, null, 'Bords renforcés, plusieurs couleurs.', [['Transparente', 4.5, 900, 300, 'f3', 10], ['Mate', 5.5, 1100, 300, 'f3', 10]]),
      P('p6', 'SAC-DOS', 'Sac à dos avec logo', 'Bagagerie', 'sac', .8, null, 'Toile épaisse, compartiment ordinateur, logo brodé.', [['Toile épaisse', 68, 11000, 50, 'f1', 20], ['Toile standard', 52, 8500, 80, 'f1', 18], ['Toile légère', 44, 7200, 100, 'f3', 25], ['Simple', 38, 6200, 200, 'f3', 30]]),
      P('p7', 'ECO-SSF', 'Écouteurs sans fil', 'Téléphonie', 'ecouteurs', .12, 'Batterie intégrée', 'Boîtier de charge, commandes tactiles.', [['Boîtier compact', 62, 9900, 50, 'f2', 9]]),
      P('p8', 'BOU-017', 'Bouilloire électrique', 'Électroménager', 'bouilloire', 1.1, null, '1,7 litre, arrêt automatique.', [['Inox', 45, 7500, 40, 'f4', 16]])
    ],
    orders: []
  };
  const L = (p: string, v: number, q: number, x: Partial<Line> = {}): Line => {
    const o = S.products.find(a => a.id === p)!;
    const w = o.vars[v];
    return {
      p, v, name: o.name + (o.vars.length > 1 ? ', ' + w.name.toLowerCase() : ''), q, sell: w.sell, buy: w.buy, rate: 88.2, sup: w.sup, moq: w.moq, days: w.days, disc: 0, sel: true, ...x
    };
  };
  const O = (ref: string, client: string, type: Order["type"], need: string, date: string, lines: Line[], steps: ((order: Order) => unknown)[], x: Partial<Order> = {}) => {
    const c = S.clients.find(k => k.id === client)!;
    const o: Order = {
      ref, client, type, need, date, valid: add(date, c.valid), status: 'BROUILLON', com: c.com, rule: null, disc: 0, tva: 0, mode: 'AS', carrier: '', track: '', note: '', lines, pays: [], docs: [], hist: [{ s: 'BROUILLON', at: date + ' 09:10', by: OWNER }], bill: 'Commission visible', ...x
    };
    S.orders.unshift(o);
    for (const step of steps) step(o);
  };
  const at = (d: string, h = '10:20') => d + ' ' + h;
  O('SIM-2027-0105-002', 'c1', 'C', '100 lampes solaires', '2027-01-05', [L('p1', 0, 100), L('p1', 1, 100), L('p1', 2, 300)].map(l => ({ ...l, sel: false })), [o => emit(S, o, at('2027-01-05')), o => setStatus(S, o, 'PROFORMA_ENVOYEE', '', at('2027-01-05', '10:25')), o => choose(S, o, 1), o => setStatus(S, o, 'CONFIRMEE', '', at('2027-01-08')), o => pay(S, o, { amt: 100000, method: 'ESPECES', date: at('2027-01-08', '11:00'), ref: '' }), o => setStatus(S, o, 'EXPEDIEE', '', at('2027-01-24'))], { mode: 'AB', carrier: 'Fret Simulation', track: 'SIM-LTA-4471' });
  O('SIM-2027-0108-001', 'c3', 'M', 'Coques et écouteurs pour la rentrée', '2027-01-08', [L('p5', 0, 500), L('p7', 0, 50)], [o => emit(S, o, at('2027-01-08', '14:00')), o => setStatus(S, o, 'PROFORMA_ENVOYEE', '', at('2027-01-08', '14:02')), o => setStatus(S, o, 'CONFIRMEE', '', at('2027-01-10')), o => pay(S, o, { amt: 500000, method: 'WAVE', date: at('2027-01-10', '12:00'), ref: 'W-DEMO-18' }), o => setStatus(S, o, 'EXPEDIEE', '', at('2027-01-14')), o => pay(S, o, { amt: 511150, method: 'UBA', date: at('2027-01-22', '09:30'), ref: 'VIR-DEMO-7' }), o => setStatus(S, o, 'LIVREE', '', at('2027-01-23'))], { mode: 'AB', carrier: 'Fret Simulation', track: 'SIM-LTA-4420' });
  O('SIM-2027-0112-001', 'c2', 'M', 'Matériel électrique pour la boutique', '2027-01-12', [L('p2', 0, 60), L('p3', 0, 200), L('p4', 0, 120)], [o => emit(S, o, at('2027-01-12')), o => setStatus(S, o, 'PROFORMA_ENVOYEE', '', at('2027-01-12', '10:30'))], { mode: 'MA' });
  O('SIM-2027-0118-001', 'c3', 'C', '200 sacs à dos avec logo', '2027-01-18', [0, 1, 2, 3].map(v => L('p6', v, 200, { sel: false })), [o => emit(S, o, at('2027-01-18')), o => setStatus(S, o, 'PROFORMA_ENVOYEE', '', at('2027-01-18', '10:41'))], { mode: 'MA' });
  O('SIM-2027-0121-001', 'c4', 'M', '80 sacs pour la rentrée', '2027-01-21', [L('p6', 1, 80, { rate: 90 })], [o => emit(S, o, at('2027-01-21')), o => setStatus(S, o, 'PROFORMA_ENVOYEE', '', at('2027-01-21', '10:22')), o => setStatus(S, o, 'CONFIRMEE', '', at('2027-01-25')), o => pay(S, o, { amt: 350000, method: 'MOMO', date: at('2027-01-25', '15:10'), ref: 'MM-DEMO-52' })], { mode: 'AS' });
  O('SIM-2027-0127-001', 'c1', 'M', '40 bouilloires', '2027-01-27', [L('p8', 0, 40)], [], {});
  S.log.sort((a, b) => b.at.localeCompare(a.at));
  S.focus = 'SIM-2027-0105-002';
  return S;
}
export function P(id: string, ref: string, name: string, cat: string, art: string, kg: number, sens: string | null, desc: string, v: [string, number, number, number, string, number][]): Product {
  return {
    id, ref, name, cat, art, kg, sens, desc, unit: 'pièce', moq: v[0]?.[3] ?? null, brand: '—', at: '2026-11-12', vars: v.map(([n, buy, sell, moq, sup, days], i) => ({
      sku: ref + '-' + String(i + 1).padStart(2, '0'), name: n, buy, sell, moq, sup, days, level: v.length > 2 ? (['Premier choix', 'Deuxième choix', 'Troisième choix'][i] || 'Standard') : 'Standard', def: !i, hist: [[add('2026-11-12', 0), Math.round(buy * 1.06 * 10) / 10], ['2027-01-04', buy]]
    }))
  };
}
/* taux appliqués : exception du pays, sinon réglage général, sinon taux du marché */
export function applied(S: Agency, cur: Currency, country?: string | null): Pick<Rate, "m"> & { buy: number; sell: number } {
  const r = S.rates.find(x => x.cur === cur && x.country === country) || S.rates.find(x => x.cur === cur && !x.country);
  const m = MARKET[cur];
  if (!r) {
    return { buy: m, sell: m, m: null };
  }
  return r.m == null ? { buy: r.buy ?? m, sell: r.sell ?? m, m: null } : { buy: m * (100 + r.m) / 100, sell: m * (100 - r.m) / 100, m: r.m };
}
export const lineTotal = (l: Line) => Math.max(0, Math.round(l.q * l.sell - (l.disc || 0)));
export const lineCost = (l: Line) => l.buy ? Math.round(l.q * l.buy * l.rate) : null;
export function commission(S: Agency, o: Pick<Order, "com" | "rule">, sub: number) {
  if (o.com != null) {
    return { r: o.com, l: 'Dérogatoire' };
  }
  if (o.rule) {
    return o.rule;
  }
  const x = S.rules.find(k => sub >= k.min && (k.max == null || sub < k.max))!;
  return { r: x.r, l: x.l };
}
export function sums(S: Agency, o: Pick<Order, "type" | "lines" | "com" | "rule" | "disc" | "tva" | "pays" | "docs">) {
  const on = o.type === 'C' ? o.lines.filter(l => l.sel) : o.lines;
  const pending = o.type === 'C' && !on.length;
  const sub = on.reduce((a, l) => a + lineTotal(l), 0);
  const c = commission(S, o, sub);
  const com = pending ? 0 : Math.round(sub * c.r / 100);
  const base = pending ? 0 : sub - (Number(o.disc) || 0) + com;
  const tax = Math.round(base * (Number(o.tva) || 0) / 100);
  const total = base + tax;
  const costs = on.map(lineCost);
  const cost = costs.includes(null) ? null : costs.reduce<number>((a, b) => a + (b ?? 0), 0);
  const margin = pending || cost == null ? null : base - cost;
  const paid = o.pays.reduce((a, p) => a + (p.out ? -p.amt : p.amt), 0);
  const credit = o.docs.filter(d => d.t === 'AVOIR').reduce((a, d) => a + d.amt, 0);
  const due = Math.max(0, total - credit - paid);
  return {
    on, pending, sub, rate: c.r, rule: c.l, com, tax, total, cost, margin, paid, credit, due, pay: pending || paid <= 0 ? 'Non payée' : due > 0 ? 'Partiellement payée' : 'Payée'
  };
}
export function log(S: Agency, at: string, mod: string, act: string, ref: string) {
  S.log.unshift({ at, mod, act, ref, by: OWNER });
}
function doc(S: Agency, o: Order, d: Omit<IssuedDocument, "lines"> & { lines?: Line[] }) {
  o.docs.push({ by: OWNER, status: 'Émise', ...d, lines: d.lines || o.lines.map(l => ({ ...l })) });
  log(S, d.at, 'Factures', d.t === 'AVOIR' ? 'Avoir émis' : 'Document émis', d.n);
}
/* Chaque fonction renvoie un message d'erreur, ou rien si c'est fait. */
export function emit(S: Agency, o: Order, at: string) {
  if (['ANNULEE', 'LIVREE'].includes(o.status)) {
    return 'Une commande annulée ou livrée ne peut plus recevoir de proforma.';
  }
  const s = sums(S, o);
  if (o.type === 'C' && s.pending && o.lines.length < 2) {
    return 'Un comparatif demande au moins deux offres.';
  }
  if (!o.lines.length) {
    return 'Ajoutez une ligne avant d’émettre.';
  }
  const old = o.docs.filter(d => d.t === 'PROFORMA');
  const v = old.length + 1;
  old.forEach(d => d.status = 'Remplacée');
  doc(S, o, {
    t: 'PROFORMA', n: o.ref + (v > 1 ? '-V' + v : ''), v, at, amt: s.total, cmp: s.pending
  });
}
export function choose(S: Agency, o: Order, i: number) {
  if (o.pays.length) {
    return 'Le choix est verrouillé dès le premier paiement.';
  }
  if (['LIVREE', 'ANNULEE'].includes(o.status)) {
    return 'Cette commande est terminée.';
  }
  o.lines.forEach((l, k) => l.sel = k === i);
}
export function setStatus(S: Agency, o: Order, to: Status, why: string, at: string) {
  if (!NEXT[o.status].includes(to)) {
    return 'Ce passage n’est pas possible.';
  }
  if (to === 'CONFIRMEE' && sums(S, o).pending) {
    return 'Choisissez d’abord l’offre retenue par le client.';
  }
  if (to === 'PROFORMA_ENVOYEE' && o.type === 'C' && o.lines.length < 2) {
    return 'Un comparatif demande au moins deux offres.';
  }
  if (to === 'ANNULEE' && !why.trim()) {
    return 'Indiquez le motif de l’annulation.';
  }
  if (to === 'BROUILLON' && o.pays.length) {
    return 'Une commande déjà payée ne revient pas en brouillon.';
  }
  if (to === 'CONFIRMEE') {
    const s = sums(S, o);
    o.rule = { r: s.rate, l: s.rule };
  }
  o.status = to;
  o.hist.push({ s: to, at, by: OWNER, why });
  log(S, at, 'Commandes clients', to === 'ANNULEE' ? 'Commande annulée' : 'Statut modifié', o.ref);
}
export function pay(S: Agency, o: Order, p: Payment) {
  const s = sums(S, o);
  p.amt = Math.round(Number(p.amt));
  if (o.status === 'ANNULEE') {
    return 'Une commande annulée ne reçoit plus de paiement.';
  }
  if (s.pending) {
    return 'Le total est à zéro : choisissez d’abord une offre.';
  }
  if (!(p.amt > 0)) {
    return 'Saisissez un montant.';
  }
  if (p.out && p.amt > s.paid) {
    return 'Le remboursement dépasse ce que vous avez reçu.';
  }
  if (!p.out && p.amt > s.due && !p.ok) {
    return 'over';
  }
  if (!o.rule && o.com == null) {
    o.rule = { r: s.rate, l: s.rule };
  }
  const n = o.pays.filter(x => !x.out).length + 1;
  o.pays.push({ ...p, by: OWNER, rec: p.out ? '—' : 'REC-' + o.ref + (n > 1 ? '-' + n : '') });
  log(S, p.date, 'Commandes clients', p.out ? 'Remboursement enregistré' : 'Encaissement enregistré', o.ref);
  if (p.out) {
    return;
  }
  const z = sums(S, o);
  doc(S, o, {
    t: 'RECU', n: 'REC-' + o.ref + (n > 1 ? '-' + n : ''), at: p.date, amt: p.amt, pay: { ...p }, paid: z.paid, due: z.due, total: z.total, lines: z.on
  });
  if (!z.due && !o.docs.some(d => d.t === 'FACTURE')) {
    doc(S, o, { t: 'FACTURE', n: 'FACT-' + o.ref, at: p.date, amt: z.total, lines: z.on });
  }
}
export function creditable(o: Order, d: IssuedDocument, i: number) {
  return d.lines[i].q - o.docs.filter(x => x.t === 'AVOIR').reduce((a, x) => a + (x.lines.find(l => l.i === i)?.q || 0), 0);
}
export function credit(S: Agency, o: Order, d: IssuedDocument, qty: Record<number, unknown>, why: string, at: string) {
  const L = d.lines.map((l, i) => ({ ...l, i, q: Math.min(Number(qty[i]) || 0, creditable(o, d, i)) })).filter(l => l.q > 0);
  if (!L.length) {
    return 'Indiquez au moins une quantité.';
  }
  const k = o.docs.filter(x => x.t === 'AVOIR').length + 1;
  doc(S, o, {
    t: 'AVOIR', n: 'AVR-' + o.ref + '-' + k, at, amt: L.reduce((a, l) => a + Math.round(l.q * l.sell), 0), lines: L, of: d.n, ofT: d.t, ofAt: d.at, why
  });
}
function nextRef(S: Agency, date: string) {
  const p = 'SIM-' + date.slice(0, 4) + '-' + date.slice(5, 7) + date.slice(8, 10) + '-';
  const n = S.orders.filter(o => o.ref.startsWith(p)).length + 1;
  return p + String(n).padStart(3, '0');
}
export function create(S: Agency, f: OrderForm, now: string): { E: Errors; o?: undefined } | { o: Order; E?: undefined } {
  const E: Errors = {};
  if (!f.client) {
    E.client = 'Choisissez un client.';
  }
  f.lines.forEach((l, i) => {
    if (!l.name.trim()) {
      E['name' + i] = 'Indiquez une désignation.';
    }
    if (!(Number(l.q) > 0)) {
      E['q' + i] = 'Quantité requise.';
    }
    if (!(Number(l.sell) > 0)) {
      E['sell' + i] = 'Prix requis.';
    }
  });
  if (f.type === 'C' && f.lines.length < 2) {
    E.lines = 'Un comparatif demande au moins deux offres.';
  }
  if (Object.keys(E).length) {
    return { E };
  }
  const c = S.clients.find(x => x.id === f.client)!;
  const o: Order = {
    ref: nextRef(S, f.date), client: f.client, type: f.type, need: f.need, date: f.date, valid: add(f.date, Number(f.valid) || 7), status: 'BROUILLON', com: c.com, rule: null, disc: Number(f.disc) || 0, tva: Number(f.tva) || 0, mode: f.mode, carrier: f.carrier, track: f.track, note: f.note, bill: 'Commission visible', pays: [], docs: [], hist: [{ s: 'BROUILLON', at: now, by: OWNER }], lines: f.lines.map(l => ({
      ...l, q: Number(l.q), sell: Number(l.sell), buy: Number(l.buy) || 0, rate: Number(l.rate), disc: Number(l.disc) || 0, moq: Number(l.moq) || null, days: Number(l.days) || null, sel: f.type !== 'C'
    }))
  };
  S.orders.unshift(o);
  S.focus = o.ref;
  log(S, now, 'Commandes clients', 'Commande client créé(e)', o.ref);
  return { o };
}
/* tableau de bord : ventes à la date de commande, encaissé à la date du paiement, reste dû toutes périodes */
export function dash(S: Agency, per: string) {
  const from = per === 'day' ? TODAY : per === 'week' ? add(TODAY, -3) : TODAY.slice(0, 8) + '01';
  const cf = per === 'day' ? add(TODAY, -6) : from;
  const days: string[] = [];
  for (let d = cf; d <= TODAY; d = add(d, 1))
    days.push(d);
  const A = S.orders.map(o => ({ o, s: sums(S, o) }));
  const sold = A.filter(x => SOLD.includes(x.o.status));
  const pays = S.orders.flatMap(o => o.pays.map(p => ({ d: p.date.slice(0, 10), a: p.out ? -p.amt : p.amt })));
  const cum = (f: (day: string) => number) => {
    let t = 0;
    return days.map(d => t += f(d));
  };
  const sum = <T,>(a: T[], f: (item: T) => number) => a.reduce((x, y) => x + f(y), 0);
  const inp = sold.filter(x => x.o.date >= from);
  const sent = S.orders.filter(o => o.date >= from && o.hist.some(h => h.s === 'PROFORMA_ENVOYEE'));
  return {
    from, days, sales: sum(inp, x => x.s.total), got: sum(pays.filter(p => p.d >= from), p => p.a), due: sum(sold, x => x.s.due), margin: sum(inp, x => x.s.margin || 0), com: sum(inp, x => x.s.com), n: inp.length, sent: sent.length, conf: sent.filter(o => SOLD.includes(o.status)).length,
    cs: cum(d => sum(sold.filter(x => x.o.date === d), x => x.s.total)), cg: cum(d => sum(pays.filter(p => p.d === d), p => p.a)), cm: cum(d => sum(sold.filter(x => x.o.date === d), x => x.s.margin || 0)),
    rel: A.filter(x => x.o.status === 'PROFORMA_ENVOYEE').sort((a, b) => a.o.valid.localeCompare(b.o.valid)),
    top: Object.entries(inp.reduce((m, x) => ({ ...m, [x.o.client]: (m[x.o.client] ?? 0) + x.s.total }), {} as Record<string, number>)).sort((a, b) => b[1] - a[1]),
    by: (Object.keys(ST) as Status[]).map((k): [Status, number] => [k, S.orders.filter(o => o.status === k).length])
  };
}
