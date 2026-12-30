import { date, escapeHtml as h, number as N, xaf as X } from "./format";
import type { Agency, Client, IssuedDocument, Line, Order } from "./types";
import { commission, lineTotal, MODES, PAY, RANK, sums, TAG } from "./model";

/** Dessins des produits et documents de l'agence fictive, dans la mise en page des vrais PDF. */
const ART: Record<string, string> = {
  lampe: '<path d="M24 28h48l6 10H18z" fill="#2b2b2d"/><path d="M34 28l-3 10M48 28v10M62 28l3 10" stroke="#b9babf" stroke-width="1.6"/><rect x="22" y="38" width="52" height="26" fill="#56575c"/><rect x="28" y="44" width="40" height="14" fill="#ffcf00"/><circle cx="48" cy="71" r="6" fill="#2b2b2d"/><circle cx="48" cy="71" r="2.4" fill="#d9dadd"/>',
  ventilo: '<circle cx="48" cy="34" r="22" fill="none" stroke="#56575c" stroke-width="3"/><path d="M48 34c-3-9 0-16 6-17 5 6 2 13-6 17zm0 0c9 3 13 9 11 15-8 1-12-6-11-15zm0 0c-6 7-13 9-18 5 3-7 10-9 18-5z" fill="#a3a4a9"/><circle cx="48" cy="34" r="4" fill="#2b2b2d"/><path d="M48 56v24" stroke="#56575c" stroke-width="4"/><path d="M32 82h32" stroke="#2b2b2d" stroke-width="6"/>',
  multi: '<rect x="12" y="38" width="72" height="22" fill="#fff" stroke="#56575c" stroke-width="2.5"/>' + [22, 35, 48, 61].map(x => `<circle cx="${x}" cy="49" r="4.6" fill="#d9dadd"/><path d="M${x - 2} 49h.1M${x + 2} 49h.1" stroke="#2b2b2d" stroke-width="2" stroke-linecap="round"/>`).join('') + '<rect x="71" y="44" width="8" height="10" fill="#c0503f"/><path d="M12 49H6v24h24" fill="none" stroke="#2b2b2d" stroke-width="3"/>',
  rallonge: '<circle cx="48" cy="46" r="26" fill="none" stroke="#e0b400" stroke-width="5"/><circle cx="48" cy="46" r="18" fill="none" stroke="#e0b400" stroke-width="5"/><circle cx="48" cy="46" r="10" fill="none" stroke="#e0b400" stroke-width="5"/><path d="M70 60l8 16" stroke="#e0b400" stroke-width="5"/><rect x="72" y="74" width="13" height="11" fill="#2b2b2d"/>',
  coque: '<rect x="31" y="14" width="34" height="68" rx="7" fill="#77787d"/><rect x="36" y="20" width="14" height="16" rx="3" fill="#2b2b2d"/><circle cx="43" cy="25" r="2.4" fill="#d9dadd"/><circle cx="43" cy="31.500" r="2.400" fill="#d9dadd"/>',
  sac: '<path d="M38 20c0-9 20-9 20 0" fill="none" stroke="#2b2b2d" stroke-width="4"/><path d="M26 34c0-10 8-15 22-15s22 5 22 15v46H26z" fill="#3b3c40"/><path d="M32 52h32v22H32z" fill="#2b2b2d"/><path d="M32 58h32" stroke="#b9babf" stroke-width="1.6"/><rect x="42" y="32" width="12" height="9" fill="#ffcf00"/>',
  ecouteurs: '<path d="M26 26a9 9 0 0 1 14 7v22h-6V41a9 9 0 0 1-8-15zM70 26a9 9 0 0 0-14 7v22h6V41a9 9 0 0 0 8-15z" fill="#2b2b2d"/><rect x="28" y="62" width="40" height="20" rx="9" fill="#fff" stroke="#56575c" stroke-width="2.500"/><path d="M28 70h40" stroke="#56575c" stroke-width="1.600"/>',
  bouilloire: '<path d="M32 26h28l6 52H28z" fill="#c2c3c7"/><path d="M60 32c16 0 18 28 5 32" fill="none" stroke="#2b2b2d" stroke-width="5"/><path d="M32 34l-10-6v8l9 6z" fill="#c2c3c7"/><rect x="40" y="19" width="14" height="6" fill="#2b2b2d"/><rect x="25" y="78" width="44" height="6" fill="#2b2b2d"/><path d="M42 44h8v22h-8z" fill="#f3f3f4"/>',
  neuf: '<path d="M20 34l28-14 28 14v32L48 80 20 66z" fill="#ececee" stroke="#56575c" stroke-width="2.500"/><path d="M20 34l28 14 28-14M48 48v32" fill="none" stroke="#56575c" stroke-width="2.500"/>'
};
export const art = (k: string) => `<svg viewBox="0 0 96 96" aria-hidden="true">${ART[k] || ART.neuf}</svg>`;
const mark = `<span class="mark"><svg viewBox="0 0 32 32" aria-hidden="true"><path d="M4 22h24l-4 6H8zM8 12h7v8H8zM17 8h7v12h-7z" fill="currentColor"/></svg>Simulation</span>`;
export function pdf(S: Agency, o: Order, d: IssuedDocument) {
  const c = S.clients.find(x => x.id === o.client) ?? ({} as Client);
  const m = { sens: o.lines.some(l => prod(S, l)?.sens) };
  const T = (t: string, s: string) => `<div class="hd0">${mark}<div><b class="ti">${t}</b><small>${s}</small></div></div>`;
  const M = (a: string[][]) => `<div class="mt">${a.filter(x => x[1]).map(([k, v]) => `<div><small>${k}</small><b>${h(v)}</b></div>`).join('')}</div>`;
  const at = date(d.at);
  const parts = (l: string) => `<div class="in2 top"><div><small>Émis par</small><b>Simulation</b>12 avenue de la Démonstration, Guangzhou<br>Bureau de Douala</div><div><small>${l}</small><b>${h(c.name)}</b>${h([c.city, c.country].filter(Boolean).join(', '))}<br><small>Mode de facturation : Commission visible</small></div></div>`;
  const items = (t: string, L: Line[]) => `<p class="h">${t}</p><div class="sc"><table><thead><tr><th>Désignation</th><th class="r">Quantité</th><th class="r">Prix unitaire</th><th class="r">Sous-total</th></tr></thead><tbody>${L.map(l => `<tr><td>${h(l.name)}</td><td class="r">${N(l.q)}</td><td class="r">${X(l.sell)}</td><td class="r">${X(l.q * l.sell)}</td></tr>`).join('')}</tbody></table></div>`;
  const tot = (R: [string, number][], l: string, v: number) => `<table class="half"><tbody>${R.filter(r => r[1]).map(r => `<tr><td>${r[0]}</td><td class="r">${X(r[1])}</td></tr>`).join('')}<tr class="tt"><td>${l}</td><td class="r">${X(v)}</td></tr></tbody></table>`;
  const note = (t: string, x: string) => `<div class="nt"><b>${t}</b>${x}</div>`;
  const cond = note('Conditions et validité', `Ce document est un devis (proforma), il n'a pas valeur de facture ni de reçu. Il reste valable jusqu'au ${date(o.valid)}. La commande est considérée comme confirmée à réception d'un acompte ou du règlement total. Exemple fictif.`);
  const s = sums(S, o);
  let b: string;
  let cls = '';
  if (d.t === 'PROFORMA' && d.cmp) {
    const L = d.lines;
    const row = (l: string, f: (line: Line, i: number) => string, k = '') => `<tr class="${k}"><td class="c">${l}</td>${L.map((x, i) => `<td>${f(x, i)}</td>`).join('')}</tr>`;
    const p = prod(S, L[0]);
    const cm = (x: Line) => Math.round(lineTotal(x) * commission(S, o, lineTotal(x)).r / 100);
    b = T('DEVIS PROFORMA', 'Ce document est un devis, il n’a pas valeur de facture') + M([['Référence', d.n], ['Date d’émission', at], ['Valable jusqu’au', date(o.valid)]]) + `<p class="h">Informations client</p><div class="in2"><div><small>Nom du client</small><b>${h(c.name)}</b></div><div><small>Adresse / Ville</small><b>${h(c.city)}, ${h(c.country)}</b></div></div><p class="h">Produit / besoin</p><p class="nd"><b>${h(o.need || p?.name)}</b><br>${h(p?.desc || '')} Type de colis : ${m.sens ? 'Sensible / Batterie' : 'Standard'}</p><p class="h">Comparatif des options</p><div class="sc" tabindex="0" role="region" aria-label="Comparatif des options"><table style="min-width:${L.length > 3 ? 600 : 0}px"><thead><tr><th>Critères</th>${L.map((x, i) => `<th>${RANK[i]}<i>${TAG[i]}</i></th>`).join('')}</tr></thead><tbody>${row('Délai de production', x => x.days ? x.days + ' jours' : '—') + row('Quantité minimum (MOQ)', x => x.moq ? N(x.moq) : '—') + row('Quantité commandée', x => N(x.q)) + row('Prix unitaire', x => X(x.sell)) + row('Sous-total', x => X(lineTotal(x))) + row('Commission', x => X(cm(x))) + row('Total', x => X(lineTotal(x) + cm(x)), 'tt')}</tbody></table></div>` + cond;
  }
  else if (d.t === 'PROFORMA' || d.t === 'FACTURE') {
    const L = d.t === 'FACTURE' || o.type !== 'C' ? d.lines : d.lines.filter(l => l.sel);
    const f = d.t === 'FACTURE';
    b = T(f ? 'FACTURE' : 'DEVIS PROFORMA', f ? 'Facture définitive, émise après encaissement intégral' : 'Ce document est un devis, il n’a pas valeur de facture') + M([['Référence', d.n], ['Date d’émission', at], f ? ['Commande liée', o.ref] : ['Valable jusqu’au', date(o.valid)]]) + parts(f ? 'Facturé à' : 'Adressé à') + items('Détail de la commande', L) + (o.mode && o.mode !== 'NA' ? `<p class="h">Transport</p><div class="in2"><div><small>Mode</small><b>${MODES[o.mode]}</b></div><div><small>Délai indicatif</small><b>${o.mode === 'MA' ? '30 à 45 jours' : '7 à 12 jours'}</b></div></div>` : '') + tot([['Sous-total marchandise', s.sub], ['Remise', -o.disc], ['Commission', s.com], ['TVA ' + o.tva + ' %', s.tax]], f ? 'Total réglé' : 'Total', s.total) + (f ? note('Reçu de règlement', 'Facture émise automatiquement après encaissement intégral du montant dû. Exemple fictif.') : cond);
  }
  else if (d.t === 'RECU') {
    const full = !d.due;
    const col = full ? '#16703a' : '#1c4aa0';
    b = T('REÇU', 'Reçu officiel de paiement') + M([['N° de reçu', d.n], ['Date d’émission', at], ['Commande liée', o.ref]]) + `<div class="rc"><div><small>Montant encaissé</small><p class="amt">${X(d.amt)}</p><div class="in2"><div><small>Mode de paiement</small><b>${PAY[d.pay!.method]}</b></div><div><small>Date d’encaissement</small><b>${at}</b></div>${d.pay!.ref ? `<div><small>Référence transaction</small><b>${h(d.pay!.ref)}</b></div>` : ''}</div></div><svg class="stp" viewBox="0 0 200 200" role="img" aria-label="Tampon : ${full ? 'Payé intégralement' : 'Acompte'}" style="color:${col}"><g fill="none" stroke="currentColor"><circle cx="100" cy="100" r="94" stroke-width="4"/><circle cx="100" cy="100" r="88" stroke-width="1.500"/><circle cx="100" cy="100" r="64" stroke-width="2"/><path d="M48 79h104M48 118h104" stroke-width="2"/></g><g fill="currentColor" font-family="Arial" font-weight="700" text-anchor="middle"><path id="arc${d.n}" d="M27 100a73 73 0 0 1 146 0" fill="none"/><text font-size="12" letter-spacing="1.500"><textPath href="#arc${d.n}" startOffset="50%">SIMULATION GUANGZHOU</textPath></text><text x="100" y="107" font-size="${full ? 28 : 21}">${full ? 'PAYÉ' : 'ACOMPTE'}</text><text x="100" y="135" font-size="11">${at}</text></g></svg></div>` + parts('Reçu de') + items('Détail de la commande réglée', d.lines) + tot([['Total de la commande', d.total ?? 0], ['Total réglé à ce jour', d.paid ?? 0], ['Reste à payer', d.due ?? 0]], 'Montant encaissé', d.amt) + note('Reçu de paiement', 'Ce document atteste la réception du règlement porté ci-dessus. Exemple fictif.');
  }
  else {
    cls = ' red';
    b = T('AVOIR', 'Note de crédit') + M([['Référence', d.n], ['Date d’émission', at], ['Commande liée', o.ref]]) + parts('Facturé à') + `<p class="nd">Cet avoir crédite le document ${h(d.of)} (${d.ofT === 'FACTURE' ? 'facture' : 'proforma'} émise le ${date(d.ofAt ?? '')}).</p>` + items('Détail de l’avoir', d.lines) + tot([], 'Total crédité', d.amt) + note('Conditions', 'Cet avoir vient en déduction du montant restant dû sur la commande associée. Exemple fictif.');
  }
  return `<div class="pdf${cls}">${b}</div>`;
}
export const prod = (S: Agency, l: { p: string }) => S.products.find(p => p.id === l.p);
