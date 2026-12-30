import type { Agency, Client, Errors, Form, FormLine, IssuedDocument, Order, Payment, Product, Rate, Status, Supplier, Variant } from "./types";
import { useUiStore } from "@/stores/ui.store";
import { dayMonth as DM, escapeHtml as h, fcfa as F, longDate as D, longDateTime as DT, number as N, yuan as Y } from "./format";
import { ic } from "./icons";
import { localize, localizeText } from "./localize";
import { applied, choose, commission, COUNTRY, create, credit, creditable, dash, emit, lineCost, lineTotal, log, MARKET, MODES, NEXT, OWNER, P, pay, PAY, RANK, seed, setStatus, SOLD, ST, sums, TODAY, TYPES } from "./model";
import { art, pdf, prod } from "./sheets";
import "./sheet.css";
import "./simulation.css";

/**
 * Compte démo de la page d'accueil : les écrans de l'application, joués dans la page sans compte ni envoi de données.
 * Chargé à l'approche de la section (demo-section.tsx). `data-a="action:paramètre"` relie un bouton à une entrée de `A`.
 */
// Les éléments cherchés sont écrits par ce fichier ; le type le plus riche évite un cas par balise.
const $ = (s: string, r: ParentNode = document) => r.querySelector(s) as HTMLInputElement;
const $$ = (s: string, r: ParentNode = document) => [...r.querySelectorAll<HTMLInputElement>(s)];
let clock = 600;
const now = () => { clock++; return TODAY + ' ' + String(clock / 60 | 0).padStart(2, '0') + ':' + String(clock % 60).padStart(2, '0'); };
/** En-tête, largeur, masquée sur téléphone, largeur sur téléphone. */
type Column = [string, string, (0 | 1)?, string?];
type DocumentRow = [Order, IssuedDocument, number];
type Dialog = 'order' | 'product' | 'variant' | 'client' | 'supplier' | 'pay' | 'status' | 'rate' | 'credit' | 'doc' | 'search';

export function openSimulation(root: HTMLElement, onChange?: (agency: Agency) => void) {
  let S = seed();
  let R = { v: 'dash', id: '', i: 0 };
  let T: Record<string, string> = {};
  let dlg: Dialog | null = null;
  let tour = -1;
  let form = {} as Form;
  const open: Record<string, boolean> = {};
  let flt: Record<string, Record<string, string>> = {};
  let per = 'month';
  let opener: string | undefined;
  const ord = (r: string) => S.orders.find(o => o.ref === r)!;
  const cli = (i: string) => S.clients.find(c => c.id === i) ?? ({} as Client);
  const sup = (i: string) => S.suppliers.find(c => c.id === i) ?? ({} as Supplier);
  const TN: Record<string, string> = {
    BROUILLON: 'n', PROFORMA_ENVOYEE: 'n', CONFIRMEE: 'a', EXPEDIEE: 'w', LIVREE: 's', ANNULEE: 'd', 'Non payée': 'd', 'Partiellement payée': 'w', 'Payée': 's'
  };
  const bd = (t: string | number, k = 'n') => `<span class="bd ${k}">${h(t)}</span>`;
  const st = (o: Order) => bd(ST[o.status], TN[o.status]);
  const pb = (s: { pay: string }) => bd(s.pay, TN[s.pay]);
  const B = (t: string, a: string, k = 'o', i = '', x = '') => `<button type="button" class="b ${k}" data-a="${a}" ${x}>${i ? ic(i, 17) : ''}${t}</button>`;
  const go = (t: string, a: string) => `<button type="button" class="lk" data-a="${a}">${t}</button>`;
  const head = (t: string, { c = [], b = '', d = '', a = '' }: { c?: string[][]; b?: string; d?: string; a?: string } = {}) => `${c.length ? `<nav class="cr" aria-label="Fil d’Ariane">${c.map(([l, x]) => x ? go(h(l), x) : `<span>${h(l)}</span>`).join(ic('chevron-right', 13))}</nav>` : ''}<div class="ph"><div><h3 class="h1" tabindex="-1">${h(t)}</h3>${b}${d ? `<p>${d}</p>` : ''}</div><div class="ac">${a}</div></div>`;
  const tbl = (C: Column[], rows: (string | number)[][], e = 'Aucun résultat', ed = '') => `<div class="tb"><div class="tr th" style="--c:${C.map(c => c[1]).join(' ')};--cm:${C.filter(c => !c[2]).map(c => c[3] || c[1]).join(' ')}">${C.map(c => `<span class="${c[2] ? 'm0' : ''}">${c[0]}</span>`).join('')}</div>${rows.length ? rows.map(r => `<div class="tr" style="--c:${C.map(c => c[1]).join(' ')};--cm:${C.filter(c => !c[2]).map(c => c[3] || c[1]).join(' ')}">${r.map((x, i) => `<span class="${C[i][2] ? 'm0' : ''}">${x}</span>`).join('')}</div>`).join('') : `<div class="em"><b>${e}</b>${ed}</div>`}</div>`;
  const info = (a: [string, unknown, 1?][]) => `<dl class="inf">${a.map(([k, v, w]) => `<div class="${w ? 'wd' : ''}"><dt>${k}</dt><dd>${v === '' || v == null ? '—' : v}</dd></div>`).join('')}</dl>`;
  const card = (t: string, x: string) => `<section class="cd"><h4 class="ct">${t}</h4>${x}</section>`;
  const tabs = (id: string, a: string[][]) => `<div class="tabs" role="group" aria-label="Rubriques">${a.map(([k, l, i]) => `<button type="button" data-a="tab:${id}:${k}" aria-pressed="${(T[id] || a[0][0]) === k}">${ic(i, 17)}${l}</button>`).join('')}</div>`;
  const sel = (n: string, opts: (string | string[])[], v?: string, x = '') => `<span class="sl"><select name="${n}" ${x}>${opts.map(o => {
    const [k, l] = Array.isArray(o) ? o : [o, o];
    return `<option value="${h(k)}" ${String(k) === String(v ?? '') ? 'selected' : ''}>${h(l)}</option>`;
  }).join('')}</select>${ic('chevron-down', 16)}</span>`;
  let uid = 0;
  const fd = (l: string, c: string, { r, w, hint, e }: { r?: 1 | boolean; w?: 1; hint?: string; e?: string } = {}) => {
    const id = 'd' + (++uid);
    return `<div class="fd ${w ? 'wd' : ''}"><label for="${id}">${l}${r ? ' <i>*</i>' : ''}</label>${c.replace(/<(input|select|textarea)/, `<$1 id="${id}" ${e ? `aria-invalid="true" aria-describedby="${id}e"` : ''}`)}${hint ? `<small>${hint}</small>` : ''}${e ? `<small class="er" id="${id}e">${e}</small>` : ''}</div>`;
  };
  const inp = (n: string, v: unknown = '', x = '') => `<input name="${n}" value="${h(v)}" ${x}>`;
  const num = (n: string, v?: unknown, x = '') => inp(n, v, `type="number" inputmode="decimal" min="0" step="any" ${x}`);
  const sec = (t: string, x: string) => `<fieldset><legend>${t}</legend><div class="fg">${x}</div></fieldset>`;
  const val = (o: Order) => {
    const n = Math.round((Date.parse(o.valid) - Date.parse(TODAY)) / 864e5);
    return n < 0 ? 'd' : n <= 2 ? 'w' : 'n';
  };
  /* écrans */
  const V: Record<string, () => string> = {
    dash() {
      const d = dash(S, per);
      const k = (l: string, v: number, i: string, s = '', t = '') => `<div class="kp ${t}"><div><span>${l}</span><i>${ic(i)}</i></div><b>${F(v)}</b><small>${s}</small></div>`;
      const mx = Math.max(1, ...d.cs, ...d.cg);
      const W = 720;
      const H = 190;
      const px = (i: number) => d.days.length < 2 ? W / 2 : i * W / (d.days.length - 1);
      const line = (a: number[], c: string) => `<polyline points="${a.map((v, i) => px(i).toFixed(1) + ',' + (H - v / mx * (H - 14)).toFixed(1)).join(' ')}" fill="none" stroke="var(--${c})" stroke-width="2.500" stroke-linejoin="round" vector-effect="non-scaling-stroke"/>`;
      return head('Tableau de bord', { d: 'Bonjour Awa, voici votre activité.', a: B('Nouvelle commande', 'new-order', 'p', 'plus') }) + `<div class="pr"><div class="sg" role="group" aria-label="Période">${[['day', 'Jour'], ['week', 'Semaine'], ['month', 'Mois']].map(([a, l]) => `<button type="button" data-a="per:${a}" aria-pressed="${per === a}">${l}</button>`).join('')}</div><span>${D(d.from)} – ${D(TODAY)}</span></div><div class="ks">${k('Ventes', d.sales, 'trending-up') + k('Encaissé', d.got, 'banknote', '', 's') + k('Reste à encaisser', d.due, 'hourglass', 'À ce jour, toutes périodes confondues', d.due ? 'w' : '') + k('Marge brute', d.margin, 'circle-dollar-sign', 'Hors transport')}</div>
 <dl class="fig">${[['Commandes confirmées', d.n], ['Montant moyen par commande', d.n ? F(d.sales / d.n) : '—'], ['Commissions', F(d.com)], ['Proformas confirmées', d.sent ? Math.round(d.conf / d.sent * 100) + ' % (' + d.conf + ' sur ' + d.sent + ')' : '—']].map(([a, b]) => `<div><dt>${a}</dt><dd>${b}</dd></div>`).join('')}</dl>
 <section class="cd ch"><h4>Évolution sur la période</h4><p>Montants cumulés ${per === 'day' ? 'sur les sept derniers jours' : 'depuis le début de la période'}, en FCFA</p><ul>${([['Ventes', 'c1', d.cs], ['Encaissé', 'c2', d.cg], ['Marge brute', 'c3', d.cm]] as [string, string, number[]][]).map(([a, c, v]) => `<li><i style="background:var(--${c})"></i>${a} <b>${N(v.at(-1) ?? 0)}</b></li>`).join('')}</ul><div class="gr"><div class="ax"><span>${N(mx)}</span><span>${N(mx / 2)}</span><span>0</span></div><svg viewBox="0 0 ${W} ${H + 4}" preserveAspectRatio="none" role="img" aria-label="Ventes ${F(d.cs.at(-1) ?? 0)}, encaissé ${F(d.cg.at(-1) ?? 0)}, marge brute ${F(d.cm.at(-1) ?? 0)}"><path d="M0 14H${W}M0 ${H / 2 + 7}H${W}M0 ${H}H${W}" stroke="var(--bo)" vector-effect="non-scaling-stroke"/>${line(d.cs, 'c1') + line(d.cg, 'c2') + line(d.cm, 'c3')}</svg></div><div class="ad"><span>${DM(d.days[0])}</span><span>${DM(TODAY)}</span></div></section>
 <div class="g2"><section class="cd li"><h4>Commandes à relancer (${d.rel.length})</h4>${d.rel.map(({ o, s }) => `<button type="button" data-a="order:${o.ref}"><span><b>${o.ref}</b>${h(cli(o.client).name)}</span><span><b>${s.pending ? 'Choix du client attendu' : F(s.due)}</b>${bd(D(o.valid), val(o))}</span></button>`).join('') || '<p class="em">Aucune commande à relancer.</p>'}</section>
 <section class="cd li"><h4>Meilleurs clients de la période</h4>${d.top.map(([c, v]) => `<button type="button" data-a="client:${c}"><span><b>${h(cli(c).name)}</b>${h(cli(c).city)}</span><span><b>${F(v)}</b></span></button>`).join('') || '<p class="em">Aucune vente sur cette période</p>'}</section>
 <section class="cd li"><h4>Commandes par statut</h4>${d.by.filter(x => x[1]).map(([k, n]) => `<button type="button" data-a="by:${k}"><span>${bd(ST[k], TN[k])}</span><span><b>${n}</b></span></button>`).join('')}</section></div>`;
    },
    orders() {
      const q = flt.orders || {};
      const L = S.orders.filter(o => (!q.c || o.client === q.c) && (!q.s || o.status === q.s) && (!q.p || sums(S, o).pay === q.p) && (!q.t || o.type === q.t)).sort((a, b) => b.ref.localeCompare(a.ref));
      return head('Commandes clients', { b: bd(L.length), d: 'Proformas, encaissements et suivi logistique du portefeuille de commandes.', a: B('Barème de commission', 'go:commissions', 'o m0') + B('Nouvelle commande', 'new-order', 'p', 'plus', 'data-t="new"') }) + `<div class="fl" data-flt="orders">${sel('c', [['', 'Tous les clients'], ...S.clients.map(c => [c.id, c.name])], q.c, 'aria-label="Client"') + sel('s', [['', 'Tous les statuts'], ...Object.entries(ST)], q.s, 'aria-label="Statut"') + sel('p', [['', 'Tous les statuts de paiement'], 'Non payée', 'Partiellement payée', 'Payée'], q.p, 'aria-label="Statut de paiement"') + sel('t', [['', 'Tous les types'], ...Object.entries(TYPES)], q.t, 'aria-label="Type de commande"')}</div>` +
        tbl([['Référence', '1.35fr', 0, '1.25fr'], ['Client', '1.1fr', 1], ['Type', '1fr', 1], ['Statut', '1.05fr', 1], ['Paiement', '1.1fr', 1], ['Montant total', '1fr', 0, 'auto'], ['Date', '.8fr', 1]], L.map(o => {
          const s = sums(S, o);
          return [go(o.ref, 'order:' + o.ref) + `<em class="m1">${h(cli(o.client).name)}</em>` + st(o).replace('class="', 'class="m1 '), h(cli(o.client).name), TYPES[o.type].replace(' (plusieurs choix)', ''), st(o), pb(s), `<b>${s.pending ? 'Choix en attente' : F(s.total)}</b>`, D(o.date)];
        }), 'Aucune commande ne correspond à ces filtres');
    },
    order() {
      const o = ord(R.id);
      const s = sums(S, o);
      const c = cli(o.client);
      const t = T.o || 'l';
      const end = ['LIVREE', 'ANNULEE'].includes(o.status);
      const w = (k: Status) => {
        const x = o.hist.filter(y => y.s === k).at(-1);
        return x ? DT(x.at) : '';
      };
      let b = '';
      if (t === 'l') {
        b = tbl([[o.type === 'C' ? 'Offre' : 'Désignation', '1.7fr', 0, '1.6fr'], ['Quantité', '.6fr', 1], ['Prix de vente unitaire', '.95fr', 1], ['Prix d’achat unitaire', '.95fr', 1], ['Total client', '1fr', 0, '1fr'], ['Marge brute', '.9fr', 1], ...(o.type === 'C' ? [['Choix du client', '1.15fr', 0, 'auto'] as Column] : [])], o.lines.map((l, i) => {
          const lt = lineTotal(l);
          const cm = o.type === 'C' ? Math.round(lt * commission(S, o, lt).r / 100) : 0;
          return [`<b>${o.type === 'C' ? RANK[i] + '<br>' : ''}</b>${h(l.name)}`, N(l.q), F(l.sell), l.buy ? Y(l.buy) : '—', `<b>${F(lt + cm)}</b>`, l.buy ? F(lt + cm - (lineCost(l) ?? 0)) : '—', ...(o.type === 'C' ? [l.sel ? bd('Retenue', 's') : o.pays.length || end ? '—' : B('<span>Choisir<span class="m0"> cette offre</span></span>', 'choose:' + i, 'o sm', '', `aria-label="Choisir cette offre : ${RANK[i]}"`)] : [])];
        }));
      }
      if (t === 'p') {
        b = `<div class="ks k3">${([['Total', s.total], ['Encaissé', s.paid], ['Reste dû', s.due]] as [string, number][]).map(([a, v]) => `<div class="kp"><div><span>${a}</span></div><b>${F(v)}</b></div>`).join('')}</div>` + tbl([['Sens', '.9fr', 1], ['Montant', '1fr'], ['Méthode', '.9fr'], ['N° de reçu', '1.500fr', 0, '1.500fr'], ['Date', '1fr', 1], ['Statut', '.6fr', 1]], o.pays.map(p => [p.out ? 'Remboursement' : 'Encaissement', `<b>${F(p.amt)}</b>`, PAY[p.method], p.out ? '—' : go(p.rec ?? '', `doc:${o.ref}:${o.docs.findIndex(d => d.n === p.rec)}`), DT(p.date), bd('Actif', 's')]), 'Aucun mouvement enregistré', 'Un paiement déjà reçu se note avec « Enregistrer un encaissement ».');
      }
      if (t === 'h') {
        b = `<ol class="hs">${[...o.hist].reverse().map(x => `<li>${bd(ST[x.s], TN[x.s])}<span>${DT(x.at)}, par ${x.by}${x.why ? `<br>Motif : ${h(x.why)}` : ''}</span></li>`).join('')}</ol>`;
      }
      if (t === 'd') {
        b = `<div class="sb"><b>Historique des documents</b>${end ? '' : B('Émettre une proforma', 'emit', 'p', 'file-text', 'data-t="emit"')}</div>` + docs(o.docs.map((d, i) => [o, d, i] as DocumentRow).reverse(), true);
      }
      if (t === 'a') {
        b = `<div class="em"><b>Aucune pièce jointe</b>Dans votre espace, vous rangez ici les photos, vidéos et fichiers de la commande.</div>`;
      }
      return head(o.ref, { c: [['Commandes clients', 'go:orders'], [o.ref]], b: bd(TYPES[o.type]) + st(o) + pb(s), d: `${h(c.name)}, commande du ${D(o.date)}`, a: (NEXT[o.status].length ? B('Changer le statut', 'status', 'o', 'history', 'data-t="status"') : '') + (o.status !== 'ANNULEE' ? B(s.due || s.pending ? 'Enregistrer un encaissement' : 'Enregistrer un remboursement', s.due || s.pending ? 'pay' : 'refund', 'p', 'circle-dollar-sign', 'data-t="pay"') : '') }) +
        card('Informations générales', info([['Besoin du client', h(o.need), 1], ['Client', go(h(c.name), 'client:' + c.id)], ['Type', TYPES[o.type]], ['Devise', 'XAF'], ['Mode de facturation', o.bill], ['Sous-total', F(s.sub)], ['Remise globale', F(o.disc)], [o.rule || o.com != null ? 'Commission (figée)' : 'Commission', `${F(s.com)} (${N(s.rate, s.rate % 1 ? 1 : 0)} %, ${s.rule})`], ['TVA', o.tva ? F(s.tax) : ''], ['Total', `<b>${s.pending ? 'Choix en attente' : F(s.total)}</b>`], ['Marge brute (hors transport)', s.margin == null ? '' : F(s.margin)], ['Validité', D(o.valid)], ['Transport', MODES[o.mode]], ['Transporteur', h(o.carrier)], ['N° de suivi', h(o.track)], ['Confirmée le', w('CONFIRMEE')], ['Expédiée le', w('EXPEDIEE')], ['Livrée le', w('LIVREE')]])) +
        tabs('o', [['l', o.type === 'C' ? 'Offres' : 'Lignes', 'list-checks'], ['p', 'Paiements', 'circle-dollar-sign'], ['h', 'Historique de statut', 'history'], ['d', 'Documents', 'receipt-text'], ['a', 'Pièces jointes', 'folder-open']]) + b;
    },
    products() {
      const q = flt.products || {};
      const L = S.products.filter(p => (!q.c || p.cat === q.c) && (!q.q || (localizeText(p.name) + p.ref).toLowerCase().includes(q.q.toLowerCase())));
      return head('Catalogue produits', { b: bd(L.length), d: 'Vos produits, leurs variantes, leurs prix et les fournisseurs qui les proposent.', a: B('Nouveau produit', 'new-product', 'p', 'plus') }) + `<div class="fl" data-flt="products">${`<input name="q" value="${h(q.q)}" placeholder="Rechercher un produit…" aria-label="Rechercher un produit">` + sel('c', [['', 'Toutes les catégories'], ...S.cats], q.c, 'aria-label="Catégorie"')}</div>` +
        tbl([['Produit', '2.200fr', 0, '1fr'], ['Catégorie', '1fr', 1], ['Statut', '.7fr', 1], ['Sensible', '.9fr', 1], ['Variantes', '.7fr', 1], ['MOQ', '.5fr', 1], ['À partir de', '.9fr', 0, 'auto']], L.map(p => [`<span class="pd"><i>${art(p.art)}</i><span>${go(h(p.name), 'product:' + p.id)}<em>${p.ref}</em></span></span>`, h(p.cat), bd('Actif', 's'), p.sens ? bd('Sensible', 'w') : 'Non', p.vars.length, p.moq ? N(p.moq) : '—', p.vars.length ? `<b>${F(Math.min(...p.vars.map(v => v.sell)))}</b>` : '—']), 'Aucun produit ne correspond à ces filtres');
    },
    product() {
      const p = S.products.find(x => x.id === R.id)!;
      return head(p.name, { c: [['Produits', 'go:products'], [p.name]], b: bd('Actif', 's') + (p.sens ? bd('Sensible', 'w') : ''), d: p.ref, a: B('Ajouter une variante', 'new-variant:' + p.id, 'o', 'plus') + B('Commander ce produit', 'order-product:' + p.id, 'p', 'shopping-cart', p.vars.length ? '' : 'disabled') }) +
        `<div class="pg"><div class="bigart">${art(p.art)}</div>${card('Informations du produit', info([['Catégorie', h(p.cat)], ['Marque', h(p.brand)], ['Pays d’origine', 'Chine'], ['Unité par défaut', h(p.unit)], ['Poids par défaut', p.kg ? N(p.kg, 2) + ' kg' : ''], ['Quantité minimale de commande', p.moq ? N(p.moq) : ''], ['Créé le', D(p.at)], ['Motif de sensibilité', h(p.sens)], ['Description', h(p.desc), 1]]))}</div>` + `<h4 class="h2">Variantes</h4>` +
        tbl([['SKU', '.9fr', 1], ['Nom', '1.2fr'], ['Niveau', '1fr', 1], ['Prix d’achat', '.8fr'], ['Prix de vente', '.9fr'], ['Fournisseur préféré', '1.100fr', 1], ['Délai', '.6fr', 1], ['Défaut', '.6fr', 1]], p.vars.map((v, i) => [v.sku, go(h(v.name), `variant:${p.id}:${i}`), v.level, Y(v.buy), `<b>${F(v.sell)}</b>`, h(sup(v.sup).name || '—'), v.days ? v.days + ' j' : '—', v.def ? bd('Défaut', 'a') : '—']), 'Aucune variante', 'Ajoutez une variante pour lui donner un prix et un fournisseur.');
    },
    variant() {
      const p = S.products.find(x => x.id === R.id)!;
      const v = p.vars[R.i];
      const a = applied(S, 'CNY').buy;
      return head(v.name, { c: [['Produits', 'go:products'], [p.name, 'product:' + p.id], [v.name]], b: bd('Active', 's') + (v.def ? bd('Variante par défaut', 'a') : ''), d: `SKU ${v.sku}, achat ${Y(v.buy)}, vente ${F(v.sell)}` }) + card('Informations de la variante', info([['Niveau', v.level], ['MOQ', v.moq ? N(v.moq) : ''], ['Coût au taux appliqué', F(v.buy * a)], ['Marge', F(v.sell - v.buy * a)]])) + `<h4 class="h2">Fournisseurs liés</h4>` + tbl([['Fournisseur', '1.500fr'], ['Prix unitaire', '1fr'], ['Délai (j)', '.7fr', 1], ['Préféré', '.8fr', 0]], v.sup ? [[go(h(sup(v.sup).name), 'supplier:' + v.sup), Y(v.buy), v.days || '—', bd('Préféré', 'a')]] : [], 'Aucun fournisseur lié') + `<h4 class="h2">Historique des prix</h4>` + tbl([['Date', '1fr'], ['Prix d’achat', '1fr'], ['Source', '1fr', 1]], [...v.hist].reverse().map(([d, x]) => [D(d), Y(x), 'Mise à jour fournisseur']));
    },
    cats() {
      return head('Catégories', { c: [['Produits', 'go:products'], ['Catégories']], b: bd(S.cats.length), d: 'Pour ranger et filtrer votre catalogue.' }) + tbl([['Libellé', '2fr'], ['Produits', '1fr']], S.cats.map(c => [h(c), S.products.filter(p => p.cat === c).length]));
    },
    clients() {
      return head('Clients', { b: bd(S.clients.length), d: 'Les entreprises et les personnes qui vous passent commande.', a: B('Nouveau client', 'new-client', 'p', 'plus') }) + tbl([['Client', '1.700fr'], ['Type', '.8fr', 1], ['Pays', '1fr', 0], ['Statut', '.7fr', 1], ['Segment', '.8fr', 1], ['Contact préféré', '1fr', 1], ['Commandes', '.7fr', 1]], S.clients.map(c => [`<span class="pd"><i class="av">${h(c.name.split(' ').map(w => w[0]).join('').slice(0, 2))}</i><span>${go(h(c.name), 'client:' + c.id)}<em>${h(c.cat)}</em></span></span>`, c.type, h(c.country), bd('Actif', 's'), h(c.seg), h(c.contact), S.orders.filter(o => o.client === c.id).length]));
    },
    client() {
      const c = cli(R.id);
      const L = S.orders.filter(o => o.client === c.id);
      return head(c.name, { c: [['Clients', 'go:clients'], [c.name]], b: bd('Actif', 's') + bd(c.cat, 'cl'), d: h([c.city, c.country].filter(Boolean).join(', ')), a: B('Nouvelle commande', 'order-client:' + c.id, 'p', 'plus') }) + card('Informations générales', info([['Dénomination légale', h(c.legal)], ['Type', c.type], ['Segment', h(c.seg)], ['Langue', 'Français'], ['Contact préféré', h(c.contact)], ['Téléphone', h(c.phone)], ['E-mail', h(c.email)], ['Validité des proformas', c.valid + ' jours'], ['Commission', c.com != null ? `Dérogatoire, ${N(c.com ?? 0, (c.com ?? 0) % 1 ? 1 : 0)} %` : 'Barème standard'], ['Reste dû', F(L.reduce((a, o) => a + (SOLD.includes(o.status) ? sums(S, o).due : 0), 0))]])) + tabs('c', [['o', 'Commandes', 'shopping-cart'], ['d', 'Documents', 'receipt-text']]) + ((T.c || 'o') === 'o' ? tbl([['Référence', '1.400fr'], ['Statut', '1fr', 0, 'auto'], ['Paiement', '1fr', 1], ['Montant total', '1fr']], L.map(o => {
        const s = sums(S, o);
        return [go(o.ref, 'order:' + o.ref), st(o), pb(s), `<b>${s.pending ? 'Choix en attente' : F(s.total)}</b>`];
      }), 'Aucune commande') : docs(L.flatMap(o => o.docs.map((d, i) => [o, d, i] as DocumentRow))));
    },
    suppliers() {
      return head('Fournisseurs', { b: bd(S.suppliers.length), d: 'Vos usines et vos grossistes, avec leur fiabilité et leurs conditions.', a: B('Nouveau fournisseur', 'new-supplier', 'p', 'plus') }) + tbl([['Fournisseur', '1.500fr'], ['Contact', '1fr', 1], ['Ville', '1fr'], ['Fiabilité', '.9fr', 0, 'auto'], ['Score', '.6fr', 1], ['Statut', '.7fr', 1]], S.suppliers.map(f => [go(h(f.name), 'supplier:' + f.id), h(f.contact), h(f.city), bd(f.rel, f.rel === 'Excellent' || f.rel === 'Bon' ? 's' : f.rel === 'Moyen' ? 'w' : 'n'), f.score ? N(f.score) + ' / 100' : '—', bd('Actif', 's')]));
    },
    supplier() {
      const f = sup(R.id);
      const L = S.products.flatMap(p => p.vars.map((v, i): [Product, Variant, number] => [p, v, i])).filter(x => x[1].sup === f.id);
      return head(f.name, { c: [['Fournisseurs', 'go:suppliers'], [f.name]], b: bd('Actif', 's') + bd(f.rel, f.rel === 'Moyen' ? 'w' : 's'), d: h([f.city, f.prov, 'Chine'].filter(Boolean).join(', ')) }) + card('Informations générales', info([['Contact', h(f.contact)], ['WeChat ID', h(f.wechat)], ['Province', h(f.prov)], ['Ville', h(f.city)], ['Score', f.score ? f.score + ' / 100' : ''], ['Conditions de paiement', h(f.terms), 1]])) + `<h4 class="h2">Produits proposés</h4>` + tbl([['Produit', '1.600fr'], ['Prix d’achat', '.8fr'], ['MOQ', '.6fr', 1], ['Délai', '.6fr', 1]], L.map(([p, v, i]) => [`<span class="pd"><i>${art(p.art)}</i><span>${go(h(p.name), `variant:${p.id}:${i}`)}<em>${h(v.name)}</em></span></span>`, Y(v.buy), v.moq || '—', v.days ? v.days + ' j' : '—']), 'Aucun produit lié');
    },
    payments() {
      const L = S.orders.flatMap(o => o.pays.map((p): [Order, Payment] => [o, p])).sort((a, b) => b[1].date.localeCompare(a[1].date));
      return head('Paiements', { b: bd(L.length), d: 'Registre des encaissements et remboursements que vous avez notés, toutes commandes confondues.', a: B('Noter un paiement', 'pay-any', 'p', 'plus') }) + `<div class="ks k3"><div class="kp s"><div><span>Net encaissé</span><i>${ic('banknote')}</i></div><b>${F(L.reduce((a, [, p]) => a + (p.out ? -p.amt : p.amt), 0))}</b></div></div>` + tbl([['Sens', '1fr', 1], ['Montant', '1fr'], ['Méthode', '.9fr'], ['Commande', '1.300fr', 1], ['N° de reçu', '1.600fr', 0, '1.500fr'], ['Date', '1.100fr', 1]], L.map(([o, p]) => [bd(p.out ? 'Remboursement' : 'Encaissement', p.out ? 'd' : 's'), `<b>${F(p.amt)}</b>`, PAY[p.method], go(o.ref, 'order:' + o.ref), p.out ? '—' : go(p.rec ?? '', `doc:${o.ref}:${o.docs.findIndex(d => d.n === p.rec)}`), DT(p.date)]));
    },
    invoices() {
      const q = flt.invoices || {};
      const L = S.orders.flatMap(o => o.docs.map((d, i) => [o, d, i] as DocumentRow)).filter(x => !q.t || x[1].t === q.t).sort((a, b) => b[1].at.localeCompare(a[1].at));
      return head('Factures', { b: bd(L.length), d: 'Proformas, reçus, factures et avoirs émis pour l’ensemble des commandes.' }) + `<div class="fl" data-flt="invoices">${sel('t', [['', 'Tous les types'], ['PROFORMA', 'Proforma'], ['RECU', 'Reçu'], ['FACTURE', 'Facture'], ['AVOIR', 'Avoir']], q.t, 'aria-label="Type de document"')}</div>` + docs(L);
    },
    company() {
      const r = S.rates;
      return head('Entreprise', { c: [['Paramètres'], ['Entreprise']], d: 'Identité de votre agence, devises et taux appliqués.' }) + card('Identité', info([['Raison sociale', 'Simulation'], ['Adresse', '12 avenue de la Démonstration, Guangzhou'], ['Bureau', 'Douala'], ['WhatsApp', '+237 600 00 00 00'], ['E-mail', 'contact@simulation.example'], ['Devise de l’agence', 'XAF']])) + `<h4 class="h2">Taux du marché</h4>` + tbl([['Devise', '1fr'], ['Taux du marché', '2fr']], [['XAF', 'Devise de votre agence'], ['CNY', '1 CNY = ' + N(MARKET.CNY, 2) + ' XAF'], ['USD', '1 USD = ' + N(MARKET.USD, 2) + ' XAF']]) + `<h4 class="h2">Taux appliqués à vos commandes</h4><p class="nt2">Protégez-vous des écarts de change : ajoutez une marge, ou fixez vos propres taux. Un réglage par pays remplace le réglage général.</p>` + tbl([['Devise', '.6fr'], ['Pays du client', '1.200fr'], ['Réglage', '1.100fr', 1], ['À l’achat (XAF)', '1fr'], ['À la vente (XAF)', '1fr', 1], ['', '44px', 0, '44px']], r.map(x => {
        const a = applied(S, x.cur, x.country);
        return [`<b>${x.cur}</b>`, x.country || 'Tous les pays', x.m == null ? 'Taux précis' : 'Marge de ' + N(x.m, x.m % 1 ? 1 : 0) + ' %', N(a.buy, 2), N(a.sell, 2), B('', 'rate:' + x.id, 'g', 'pencil', `aria-label="Modifier le réglage ${x.cur}, ${x.country || 'tous les pays'}"`)];
      }));
    },
    commissions() {
      return head('Barème de commission', { c: [['Paramètres'], ['Commissions']], b: bd('Commercial') + bd(S.rules.length + ' actifs', 's'), d: 'Paliers appliqués par défaut aux nouvelles commandes. Les exceptions par client priment toujours sur ce barème.' }) + tbl([['Libellé', '1.300fr'], ['Plage de montant', '1.800fr'], ['Type', '1fr', 1], ['Taux', '.7fr', 0, 'auto'], ['Statut', '.7fr', 1]], S.rules.map(r => [r.l, `${F(r.min)} → ${r.max ? F(r.max) : 'Illimité'}`, 'Pourcentage', `<b>${r.r} %</b>`, bd('Actif', 's')])) + `<h4 class="h2">Exceptions par client</h4>` + tbl([['Client', '1fr'], ['Commission dérogatoire', '1fr']], S.clients.filter(c => c.com != null).map(c => [go(h(c.name), 'client:' + c.id), N(c.com ?? 0, (c.com ?? 0) % 1 ? 1 : 0) + ' %']));
    },
    shipping() {
      return head('Tarifs de transport', { c: [['Paramètres'], ['Tarifs de transport']], b: bd('Commercial') + bd(S.ship.length + ' actifs', 's'), d: 'Grille aérien et maritime utilisée pour l’estimation logistique du comparatif proforma.' }) + tbl([['Mode', '.8fr', 0, 'auto'], ['Plage de quantité', '1.200fr'], ['Taux / montant', '1.400fr'], ['Délai indicatif', '1fr', 1], ['Statut', '.7fr', 1]], S.ship.map(r => [bd(r[0]), r[1], `<b>${r[2]}</b>`, r[3], bd('Actif', 's')]));
    },
    members() {
      return head('Membres', { b: bd(S.members.length), d: 'Les personnes qui ont accès à cette organisation, et leur rôle.', a: B('Inviter un membre', 'soon:Inviter un membre', 'p', 'plus') }) + tbl([['Membre', '1.300fr'], ['Email', '1.500fr', 1], ['Rôle', '1fr'], ['Statut', '.7fr', 1], ['Dernière connexion', '1.200fr', 1]], S.members.map(m => [`<span class="pd"><i class="av">${m[0].split(' ').map(w => w[0]).join('')}</i><b>${m[0]}</b></span>`, m[1], m[2], bd('Actif', 's'), m[3]])) + card('Ce que chaque rôle permet', info([['Propriétaire', 'Tout voir et tout modifier, y compris les taux, les commissions et les membres.', 1], ['Gestionnaire', 'Créer et suivre les commandes, noter les paiements, gérer le catalogue.', 1], ['Lecture seule', 'Consulter, sans rien modifier.', 1]]));
    },
    log() {
      return head('Journal d’activité', { b: bd('Lecture seule') + bd(S.log.length + ' entrées', 's'), d: 'Qui a fait quoi, et quand. Le journal ne se modifie pas.' }) + tbl([['Date', '1.100fr', 0, '.9fr'], ['Acteur', '.9fr', 1], ['Module', '1fr', 1], ['Action', '1.300fr'], ['Entité', '1.500fr', 0, '1.300fr']], S.log.slice(0, 40).map(l => [DT(l.at), l.by, l.mod, l.act, h(l.ref)]));
    }
  };
  function docs(L: [Order, IssuedDocument, number][], inOrder = false) {
    const K = { PROFORMA: ['Proforma', 'n'], RECU: ['Reçu', 'a'], FACTURE: ['Facture', 's'], AVOIR: ['Avoir', 'd'] };
    return tbl([['Type', '.8fr', 0, '76px'], ['Numéro', '1.700fr'], ['Statut', '.8fr', 1], ...(inOrder ? [] : [['Client', '1fr', 1] as Column]), ['Montant', '1fr', 0, 'auto'], ['Émis le', '1.100fr', 1], ['', '44px', 1]], L.map(([o, d, i]) => [bd(K[d.t][0], K[d.t][1]), go(d.n, `doc:${o.ref}:${i}`), bd(d.status ?? '', d.status === 'Remplacée' ? 'n' : 's'), ...(inOrder ? [] : [h(cli(o.client).name)]), `<b>${d.cmp ? 'Choix en attente' : (d.t === 'AVOIR' ? '− ' : '') + F(d.amt)}</b>`, DT(d.at), (d.t === 'FACTURE' || d.t === 'PROFORMA' && !d.cmp && d.status !== 'Remplacée') && o.status !== 'ANNULEE' ? B('', `credit:${o.ref}:${i}`, 'g', 'receipt', `aria-label="Émettre un avoir sur ${d.n}" title="Émettre un avoir"`) : '']), 'Aucun document émis', 'Émettez une proforma pour démarrer l’historique.');
  }
  /* dialogues */
  const wrap = (t: string, sub: string, body: string, ft: string, w = '') => `<form class="dg ${w}" role="dialog" aria-modal="true" aria-label="${h(t)}" novalidate><header><div><h3 tabindex="-1">${h(t)}</h3>${sub ? `<p>${sub}</p>` : ''}</div><button type="button" class="b g" data-a="close" aria-label="Fermer">${ic('x', 18)}</button></header><div class="bdy">${body}</div><footer>${ft}</footer></form>`;
  const ft = (l: string) => B('Annuler', 'close') + `<button class="b p" type="submit" data-t="ok">${l}</button>`;
  const line = (p?: Product, i = 0, c = ''): FormLine => {
    const v = p?.vars[i];
    const r = applied(S, 'CNY', cli(c).country).buy;
    return v ? {
      p: p.id, v: i, name: p.name + (p.vars.length > 1 ? ', ' + v.name.toLowerCase() : ''), q: v.moq || 1, sell: v.sell, buy: v.buy, rate: Number(r.toFixed(2)), sup: v.sup, moq: v.moq, days: v.days, disc: 0
    } : {
      p: '', v: 0, name: '', q: 1, sell: '', buy: '', rate: Number(r.toFixed(2)), sup: '', moq: '', days: '', disc: 0
    };
  };
  const G: Record<Dialog, () => string> = {
    order() {
      const f = form;
      const E = f.E || {};
      const c = cli(f.client);
      const a = applied(S, 'CNY', c.country);
      const opt = [['', 'Saisie libre'], ...S.products.flatMap(p => p.vars.map((v, i) => [p.id + '|' + i, p.name + (p.vars.length > 1 ? ', ' + v.name.toLowerCase() : '')]))];
      const C = f.type === 'C';
      return wrap('Nouvelle commande client', '', sec('Commande', fd('Client', sel('client', [['', 'Sélectionner'], ...S.clients.map(x => [x.id, x.name])], f.client), { r: 1, e: E.client }) + fd('Type de commande', sel('type', Object.entries(TYPES), f.type), { r: 1 }) + fd('Besoin du client', inp('need', f.need, 'placeholder="Exemple : 200 sacs à dos avec logo"'), { w: 1 }) + fd('Devise', sel('cur', ['XAF'], 'XAF'), { r: 1 }) + fd('Date de commande', inp('date', f.date, `type="date" max="${TODAY}"`), { r: 1 }) + fd('Remise (XAF)', num('disc', f.disc)) + fd('TVA (%)', num('tva', f.tva)) + fd('Validité (jours)', num('valid', f.valid))) +
        sec('Logistique', fd('Mode de transport', sel('mode', Object.entries(MODES), f.mode)) + fd('Transporteur', inp('carrier', f.carrier)) + fd('N° de suivi', inp('track', f.track))) +
        `<fieldset><legend>${C ? 'Offres' : 'Lignes'}</legend>${E.lines ? `<p class="er" role="alert">${E.lines}</p>` : ''}${f.lines.map((l, i) => {
          const p = prod(S, l);
          return `<div class="ln"><div class="lh"><b>${C ? RANK[i] : 'Ligne ' + (i + 1)}</b>${p ? `<i>${art(p.art)}</i>` : ''}${f.lines.length > 1 ? B('', 'rm-line:' + i, 'g', 'trash-2', `aria-label="Retirer ${C ? RANK[i] : 'la ligne ' + (i + 1)}"`) : ''}</div><div class="fg">${fd('Produit du catalogue', sel('l.' + i + '.pv', opt, l.p ? l.p + '|' + l.v : ''), { w: 1 }) + fd('Désignation', inp('l.' + i + '.name', l.name), { w: 1, r: 1, e: E['name' + i] }) + fd('Quantité', num('l.' + i + '.q', l.q), { r: 1, e: E['q' + i] }) + fd('Prix de vente unitaire (XAF)', num('l.' + i + '.sell', l.sell), { r: 1, e: E['sell' + i] })}</div><div class="ach"><p><b>Achat</b> jamais visible par le client</p><div class="fg">${fd('Fournisseur', sel('l.' + i + '.sup', [['', 'Sélectionner'], ...S.suppliers.map(s => [s.id, s.name])], l.sup), { w: 1 }) + fd('Prix d’achat unitaire (CNY)', num('l.' + i + '.buy', l.buy)) + fd('Taux de change (XAF pour 1 CNY)', num('l.' + i + '.rate', l.rate), { r: 1, hint: `Proposé : ${N(a.buy, 2)}. ${a.m == null ? 'Taux précis fixé pour ' + c.country + '.' : `Taux du marché ${N(MARKET.CNY, 2)} + ${N(a.m, a.m % 1 ? 1 : 0)} % de marge.`}` })}</div><p class="mg"><span>Marge avant commission</span><output data-m="${i}"></output></p></div></div>`;
        }).join('')}${f.lines.length < 5 || !C ? B(C ? 'Ajouter une offre' : 'Ajouter une ligne', 'add-line', 'o', 'plus') : ''}</fieldset>` +
        sec('Notes', fd('Notes (visibles sur le proforma)', '<textarea name="note" rows="2">' + h(f.note) + '</textarea>', { w: 1 })) + `<div class="live" aria-live="polite"></div>`, ft('Créer la commande'), 'xl');
    },
    product() {
      const E = form.E || {};
      return wrap('Nouveau produit', '', sec('Identification', fd('Catégorie', sel('cat', S.cats, form.cat), { r: 1 }) + fd('Statut', sel('st', ['Actif', 'Inactif'], 'Actif')) + fd('Référence', inp('ref', form.ref, 'placeholder="Exemple : MON-001"'), { r: 1, e: E.ref }) + fd('Nom', inp('name', form.name), { r: 1, e: E.name }) + fd('Description', `<textarea name="desc" rows="2">${h(form.desc)}</textarea>`, { w: 1 })) + sec('Sensibilité', `<label class="ck wd"><input type="checkbox" name="s" ${form.s ? 'checked' : ''}> Produit sensible (batterie, liquide, aimant)</label>` + fd('Motif', inp('sens', form.sens), { w: 1, e: E.sens })) + sec('Logistique et origine', fd('Unité', inp('unit', form.unit || 'pièce')) + fd('Poids par défaut (kg)', num('kg', form.kg)) + fd('Quantité minimale de commande', num('moq', form.moq)) + fd('Marque', inp('brand', form.brand))), ft('Créer le produit'));
    },
    variant() {
      const E = form.E || {};
      const p = S.products.find(x => x.id === form.p)!;
      return wrap('Ajouter une variante', h(p.name), `<div class="fg">${fd('Nom', inp('name', form.name), { r: 1, e: E.name }) + fd('Niveau', sel('level', ['Standard', ...RANK.slice(0, 3)], form.level)) + fd('Prix d’achat (CNY)', num('buy', form.buy), { r: 1, e: E.buy }) + fd('Prix de vente (XAF)', num('sell', form.sell), { r: 1, e: E.sell }) + fd('MOQ', num('moq', form.moq)) + fd('Délai (jours)', num('days', form.days)) + fd('Fournisseur', sel('sup', S.suppliers.map(s => [s.id, s.name]), form.sup), { w: 1 })}</div>`, ft('Ajouter la variante'));
    },
    client() {
      const E = form.E || {};
      return wrap('Nouveau client', '', sec('Identité', fd('Nom du client', inp('name', form.name), { r: 1, e: E.name }) + fd('Type', sel('type', ['Entreprise', 'Particulier'], form.type)) + fd('Catégorie', sel('cat', ['Client direct', 'Revendeur', 'Grossiste', 'Autre'], form.cat)) + fd('Contact préféré', inp('contact', form.contact))) + sec('Localisation', fd('Pays', sel('country', COUNTRY.slice(0, 5), form.country)) + fd('Ville', inp('city', form.city)) + fd('Téléphone', inp('phone', form.phone, 'type="tel"')) + fd('E-mail', inp('email', form.email, 'type="email"'))) + sec('Facturation et commission', fd('Validité proforma (jours)', num('valid', form.valid || 7)) + fd('Commission dérogatoire (%)', num('com', form.com), { hint: 'Laissez vide pour appliquer le barème standard.' })), ft('Créer le client'));
    },
    supplier() {
      const E = form.E || {};
      return wrap('Nouveau fournisseur', '', sec('Identité', fd('Raison sociale', inp('name', form.name), { r: 1, e: E.name }) + fd('Nom du contact', inp('contact', form.contact)) + fd('WeChat ID', inp('wechat', form.wechat)) + fd('Téléphone', inp('phone', form.phone, 'type="tel"'))) + sec('Localisation', fd('Province', inp('prov', form.prov)) + fd('Ville', inp('city', form.city)) + fd('Pays', sel('country', ['Chine'], 'Chine'))) + sec('Relation', fd('Fiabilité', sel('rel', ['Inconnu', 'Faible', 'Moyen', 'Bon', 'Excellent'], form.rel)) + fd('Conditions de paiement', inp('terms', form.terms), { w: 1 })), ft('Créer le fournisseur'));
    },
    pay() {
      const o = ord(form.ref);
      const s = o && sums(S, o);
      const E = form.E || {};
      const L = S.orders.filter(x => x.status !== 'ANNULEE' && !sums(S, x).pending && sums(S, x).due);
      return wrap(form.out ? 'Enregistrer un remboursement' : 'Enregistrer un mouvement', o ? `${o.ref}, reste dû ${F(s.due)}` : 'Vous avez déjà reçu cet argent. Vous le notez ici pour tenir le compte à jour.', (form.any ? fd('Commande', sel('ref', [['', 'Sélectionner'], ...L.map(x => [x.ref, x.ref + ', ' + cli(x.client).name])], form.ref), { r: 1, w: 1, e: E.ref }) : '') + (E.top ? `<p class="er" role="alert">${E.top}</p>` : '') + `<div class="fg">${fd('Montant (XAF)', num('amt', form.amt), { r: 1, e: E.amt }) + fd('Méthode de paiement', sel('method', Object.entries(PAY), form.method), { r: 1 }) + fd('Référence externe', inp('ext', form.ext, 'placeholder="Numéro de la transaction"')) + fd('Date', inp('date', form.date, `type="date" max="${TODAY}"`), { r: 1 })}${E.over ? `<label class="ck wd"><input type="checkbox" name="ok"> Ce montant dépasse le reste dû. Je confirme le trop-perçu.</label>` : ''}</div>`, ft('Enregistrer'), 'sm');
    },
    status() {
      const o = ord(form.ref);
      const E = form.E || {};
      return wrap('Changer le statut', o.ref + ', actuellement « ' + ST[o.status] + ' »', `${E.top ? `<p class="er" role="alert">${E.top}</p>` : ''}<div class="fg">${fd('Nouveau statut', sel('to', NEXT[o.status].filter(k => k !== 'ANNULEE' || 1).map(k => [k, ST[k]]), form.to), { w: 1 }) + fd(form.to === 'ANNULEE' ? 'Motif' : 'Motif (facultatif)', `<textarea name="why" rows="2">${h(form.why)}</textarea>`, { w: 1, r: form.to === 'ANNULEE' })}</div>`, ft('Confirmer'), 'sm');
    },
    rate() {
      const r = S.rates.find(x => x.id === form.id)!;
      const a = form.how === 'm' ? { buy: MARKET[r.cur] * (100 + Number(form.m)) / 100, sell: MARKET[r.cur] * (100 - Number(form.m)) / 100 } : { buy: Number(form.buy), sell: Number(form.sell) };
      return wrap('Modifier le réglage', `${r.cur}, ${r.country || 'tous les pays'}`, `<div class="sg" role="group" aria-label="Façon de fixer le taux"><button type="button" data-a="rmode:m" aria-pressed="${form.how === 'm'}">Marge en %</button><button type="button" data-a="rmode:p" aria-pressed="${form.how === 'p'}">Taux précis</button></div><div class="fg" style="margin-top:16px">${form.how === 'm' ? fd('Marge (%)', num('m', form.m), { r: 1, w: 1 }) : fd(`À l’achat : 1 ${r.cur} en XAF`, num('buy', form.buy), { r: 1 }) + fd(`À la vente : 1 ${r.cur} en XAF`, num('sell', form.sell), { r: 1 })}</div><div class="ex" aria-live="polite">${rateEx(r, a)}</div>`, ft('Enregistrer'), 'sm');
    },
    credit() {
      const o = ord(form.ref);
      const d = o.docs[form.i];
      return wrap('Émettre un avoir', 'La commission d’origine reste due : un avoir ne la modifie jamais.', `${form.E?.top ? `<p class="er" role="alert">${form.E.top}</p>` : ''}<p class="nt2">Document crédité : ${d.n}. Indiquez la quantité à créditer.</p><div class="fg">${d.lines.map((l, i) => o.type === 'C' && !l.sel ? '' : fd(h(l.name), num('q.' + i, form.credited?.[i] ?? creditable(o, d, i), `max="${creditable(o, d, i)}"`), { w: 1, hint: 'Au plus ' + N(creditable(o, d, i)) })).join('') + fd('Motif', `<textarea name="why" rows="2" placeholder="Ex. Retour marchandise, erreur de facturation…">${h(form.why)}</textarea>`, { w: 1 })}</div>`, ft('Confirmer l’avoir'), 'sm');
    },
    doc() {
      const o = ord(form.ref);
      const d = o.docs[form.i];
      return wrap(d.n, `${h(cli(o.client).name)}, émis le ${DT(d.at)}`, `<div class="vw">${pdf(S, o, d)}</div>`, B('Voir la commande', 'order:' + o.ref) + B('Fermer', 'close', 'p'), 'xl');
    },
    search() {
      return wrap('Rechercher', 'Commandes, clients, produits, fournisseurs', `<input name="q" class="sq" placeholder="Rechercher…" aria-label="Rechercher" autocomplete="off"><div class="res"></div>`, B('Fermer', 'close'), 'sm');
    }
  };
  const rateEx = (r: Rate, a: { buy: number; sell: number }) => `<p><b>À l’achat :</b> ${N(a.buy, 2)} XAF. Un achat de 1 000 ${r.cur} vous est compté ${F(1000 * a.buy)}.</p><p><b>À la vente :</b> ${N(a.sell, 2)} XAF. Un client qui doit 100 000 XAF paie ${N(1e5 / a.sell, 2)} ${r.cur}.</p>`;
  function live() {
    if (dlg === 'order') {
      const f = form;
      const o = {
        type: f.type, disc: Number(f.disc) || 0, tva: Number(f.tva) || 0, com: cli(f.client).com ?? null, rule: null, pays: [], docs: [], lines: f.lines.map(l => ({
          ...l, q: Number(l.q) || 0, sell: Number(l.sell) || 0, buy: Number(l.buy) || 0, rate: Number(l.rate) || 0, disc: 0, moq: null, days: null, sel: f.type !== 'C'
        }))
      };
      o.lines.forEach((l, i) => {
        const e = $(`[data-m="${i}"]`, root);
        if (e) {
          const m = lineTotal(l) - (lineCost(l) || 0);
          e.textContent = l.buy ? F(m) : '—';
          e.className = m < 0 ? 'neg' : '';
        }
      });
      const e = $('.live', root);
      if (!e) {
        return;
      }
      if (f.type === 'C') {
        e.innerHTML = localize(`<b>Total par offre, commission comprise</b><ul>${o.lines.map((l, i) => {
          const t = lineTotal(l);
          const c = Math.round(t * commission(S, o, t).r / 100);
          return `<li><span>${RANK[i]}</span><b>${F(t + c)}</b><small>Marge ${l.buy ? F(t + c - (lineCost(l) ?? 0)) : '—'}</small></li>`;
        }).join('')}</ul>`);
      }
      else {
        const s = sums(S, o);
        e.innerHTML = localize(`<dl><div><dt>Sous-total</dt><dd>${F(s.sub)}</dd></div><div><dt>Commission (${N(s.rate, s.rate % 1 ? 1 : 0)} %)</dt><dd>${F(s.com)}</dd></div>${s.tax ? `<div><dt>TVA</dt><dd>${F(s.tax)}</dd></div>` : ''}<div class="t"><dt>Total</dt><dd>${F(s.total)}</dd></div><div class="m"><dt>Marge brute</dt><dd>${s.margin == null ? '—' : F(s.margin)}</dd></div></dl>`);
      }
    }
    if (dlg === 'rate') {
      const r = S.rates.find(x => x.id === form.id)!;
      $('.ex', root).innerHTML = localize(rateEx(r, form.how === 'm' ? { buy: MARKET[r.cur] * (100 + Number(form.m)) / 100, sell: MARKET[r.cur] * (100 - Number(form.m)) / 100 } : { buy: Number(form.buy) || 0, sell: Number(form.sell) || 1 }));
    }
    if (dlg === 'search') {
      const q = (form.q || '').toLowerCase().trim();
      const hit = [...S.orders.map(o => [o.ref, 'Commande, ' + cli(o.client).name, 'order:' + o.ref]), ...S.clients.map(c => [c.name, 'Client', 'client:' + c.id]), ...S.products.map(p => [p.name, 'Produit', 'product:' + p.id]), ...S.suppliers.map(p => [p.name, 'Fournisseur', 'supplier:' + p.id])].filter(x => q && (localizeText(x[0]) + localizeText(x[1])).toLowerCase().includes(q)).slice(0, 7);
      $('.res', root).innerHTML = localize(hit.map(x => `<button type="button" data-a="${x[2]}"><b>${h(x[0])}</b><span>${h(x[1])}</span></button>`).join('') || (q ? '<p class="em">Aucun résultat</p>' : ''));
    }
  }
  /* menu */
  const NAV: [string, string?, string?, string[][]?][] = [['dash', 'Tableau de bord', 'layout-dashboard'], ['Gestion'], ['orders', 'Commandes', 'shopping-cart'], ['', 'Clients', 'users', [['clients', 'Clients'], ['soon:Provenances', 'Provenances'], ['soon:Canaux', 'Canaux']]], ['suppliers', 'Fournisseurs', 'truck'], ['', 'Produits', 'package', [['products', 'Catalogue'], ['cats', 'Catégories']]], ['Finances'], ['payments', 'Paiements', 'credit-card'], ['invoices', 'Factures', 'receipt'], ['Administration'], ['', 'Paramètres', 'settings', [['company', 'Entreprise'], ['commissions', 'Commissions'], ['shipping', 'Tarifs de transport']]], ['members', 'Membres', 'shield-check'], ['log', 'Journal d’activité', 'file-text'], ['Mon espace'], ['', 'Mon espace', 'circle-user', [['soon:Centre de notifications', 'Centre de notifications'], ['soon:Mon compte', 'Mon compte'], ['soon:Sécurité et sessions', 'Sécurité et sessions']]]];
  const PAR: Record<string, string> = { order: 'orders', client: 'clients', product: 'products', variant: 'products', supplier: 'suppliers' };
  const act = (a: string) => a.includes(':') ? a : 'go:' + a;
  function nav() {
    const cur = PAR[R.v] || R.v;
    return NAV.map(([k, l, i = '', sub]) => !l ? `<p>${k}</p>` : sub ? (() => {
      const on = sub.some(x => x[0] === cur);
      const op = open[l] ?? on;
      return `<button type="button" class="${on ? 'on' : ''}" data-a="fold:${l}" aria-expanded="${op}">${ic(i, 20)}<span>${l}</span>${ic('chevron-down', 17)}</button>${op ? `<div class="sub">${sub.map(([a, t]) => `<button type="button" data-a="${act(a)}" ${a === cur ? 'aria-current="page"' : ''}>${t}</button>`).join('')}</div>` : ''}`;
    })() : `<button type="button" data-a="${act(k)}" ${k === cur ? 'aria-current="page" class="on"' : ''} data-t="nav-${k}">${ic(i, 20)}<span>${l}</span></button>`).join('');
  }
  /* visite guidée */
  const TOUR: [string, string, (order: Order) => boolean][] = [['Créer une commande', 'Ouvrez le formulaire, choisissez un client et un produit : le total et la marge se calculent.', () => false], ['Générer la proforma', 'Le document reprend la commande. Rien à recopier.', o => o.docs.some(d => d.t === 'PROFORMA')], ['Noter l’acompte', 'Votre client vous a versé la moitié. Notez-le : le reçu sort tout seul.', o => o.pays.length > 0], ['Livrer', 'Faites avancer le statut jusqu’à « Livrée ». Chaque passage garde sa date.', o => o.status === 'LIVREE']];
  let mine = '';
  function tourBox() {
    if (tour < 0) {
      return '';
    }
    if (tour >= 4) {
      return `<div class="tour" role="status"><div><b>Terminé : ${mine}</b><p>Votre commande est livrée. Elle apparaît dans la liste, le tableau de bord et les documents.</p></div><div>${B('Fermer', 'tour-end', 'w')}${B('Voir le tableau de bord', 'tour-dash', 'p')}</div></div>`;
    }
    const t = TOUR[tour];
    return `<div class="tour" role="status"><div><b>${tour + 1} sur 4. ${t[0]}</b><p>${t[1]}</p></div><div>${B('Quitter', 'tour-end', 'w')}${B(['Ouvrir le formulaire', 'Émettre la proforma', 'Noter l’acompte', 'Étape suivante'][tour], 'tour-do', 'p')}</div></div>`;
  }
  function check() {
    if (tour < 0 || tour > 3) {
      return;
    }
    const o = mine && ord(mine);
    while (o && tour < 4 && (tour === 0 || TOUR[tour][2](o)))
      tour++;
  }
  /* rendu */
  let toastT: ReturnType<typeof setTimeout>;
  const toast = (t: string, a?: [string, string]) => {
    const e = $('.toast', root);
    e.innerHTML = localize(`<span>${t}</span>${a ? B(a[0], a[1], 'w sm') : ''}`);
    e.hidden = false;
    clearTimeout(toastT);
    toastT = setTimeout(() => e.hidden = true, 6000);
  };
  function shell() {
    root.innerHTML = localize(`<div class="sh"><aside><div class="lg"><img src="/logo-dark-400.webp" alt="NJ Global Trade"><button type="button" class="b g m1b" data-a="drawer" aria-label="Fermer le menu">${ic('x', 20)}</button></div><nav aria-label="Menu de l’application"></nav></aside><div class="scrim" data-a="drawer"></div><div class="mn"><div class="tp"><button type="button" class="ib m1b" data-a="drawer" aria-label="Ouvrir le menu de l’application">${ic('menu', 20)}</button><button type="button" class="se" data-a="search">${ic('search', 18)}<span>Rechercher…</span></button><b class="og m0">Simulation</b><div class="pl"><button type="button" class="m0" data-a="soon:Notifications" aria-label="Notifications">${ic('bell', 18)}</button><button type="button" class="m0" data-a="tour" aria-label="Visite guidée">${ic('circle-help', 18)}</button><button type="button" data-a="theme" aria-label="Changer le thème">${ic('moon', 18)}</button></div><span class="us"><i>AS</i><span class="m0">${OWNER}<small>PROPRIÉTAIRE</small></span></span></div><div class="ct0" tabindex="0" role="region" aria-label="Contenu de l’écran"></div></div></div><div class="ov" hidden></div><div class="toast" role="status" hidden></div><div class="tb0"></div>`);
  }
  function render(f = false) {
    $('aside nav', root).innerHTML = localize(nav());
    $('.ct0', root).innerHTML = localize(V[R.v]());
    $('.tb0', root).innerHTML = localize(tourBox());
    if (f) {
      $('.ct0', root).scrollTop = 0;
      $('.h1', root)?.focus({ preventScroll: true });
    }
    onChange?.(S);
  }
  function show(k: Dialog, f: Partial<Form> = {}) {
    if (!dlg) {
      opener = (document.activeElement as HTMLElement | null)?.dataset.a;
    }
    dlg = k;
    form = f as Form;
    paint();
    ($('.dg input:not([type=checkbox]):not([type=date]),.dg select', root) && k !== 'doc' ? $('.dg input,.dg select', root) : $('.dg h3', root)).focus({ preventScroll: true });
  }
  function paint() {
    uid = 0;
    const e = $('.ov', root);
    const y = $('.bdy', root)?.scrollTop || 0;
    e.hidden = false;
    e.innerHTML = localize(dlg ? G[dlg]() : '');
    $('.bdy', root).scrollTop = y;
    $('.sh', root).inert = true;
    live();
  }
  function close(quiet = false) {
    dlg = null;
    form = {} as Form;
    $('.ov', root).hidden = true;
    $('.ov', root).innerHTML = '';
    $('.sh', root).inert = false;
    if (!quiet && opener) {
      $(`[data-a="${CSS.escape(opener)}"]`, root)?.focus({ preventScroll: true });
    }
  }
  const nw = (x: Partial<Form> = {}): Partial<Form> => ({
    client: '', type: 'M', need: '', date: TODAY, disc: '', tva: '', valid: 7, mode: 'AS', carrier: '', track: '', note: '', lines: [line()], ...x
  });
  const to = (v: string, x: { id?: string; i?: number } = {}) => {
    if (dlg) {
      close(true);
    }
    R = { v, id: '', i: 0, ...x };
    root.classList.remove('dw');
    render(true);
  };
  const A: Record<string, (...parameters: string[]) => unknown> = {
    go: v => to(v), order: id => {
      S.focus = id;
      if (R.id !== id) {
        T.o = 'l';
      }
      to('order', { id });
    }, client: id => to('client', { id }), product: id => to('product', { id }), supplier: id => to('supplier', { id }), variant: (id, i) => to('variant', { id, i: Number(i) }),
    by: k => {
      flt.orders = { s: k };
      to('orders');
    }, tab: (a, b) => {
      T[a] = b;
      const y = $('.ct0', root).scrollTop;
      render();
      $('.ct0', root).scrollTop = y;
      $(`[data-a="tab:${a}:${b}"]`, root).focus({ preventScroll: true });
    }, per: p => {
      per = p;
      render();
      $(`[data-a="per:${p}"]`, root).focus();
    }, fold: l => {
      const e = $(`[data-a="fold:${l}"]`, root);
      open[l] = e.getAttribute('aria-expanded') !== 'true';
      $('aside nav', root).innerHTML = localize(nav());
      $(`[data-a="fold:${l}"]`, root).focus();
    },
    drawer() {
      const o = root.classList.toggle('dw');
      (o ? $('aside button', root) : $('.tp .ib', root)).focus();
    }, theme() {
      useUiStore.getState().toggleTheme();
    }, search: () => show('search'), soon: l => toast(l + ' : disponible dans votre espace.'), close: () => close(),
    'new-order': () => show('order', nw()), 'order-client': id => show('order', nw({ client: id, valid: cli(id).valid, lines: [line(undefined, 0, id)] })), 'order-product': id => {
      const p = S.products.find(x => x.id === id)!;
      const C = p.vars.length > 2;
      show('order', nw({ type: C ? 'C' : 'M', need: p.name, mode: p.sens ? 'AB' : 'AS', lines: C ? p.vars.slice(0, 3).map((v, i) => line(p, i)) : [line(p)] }));
    },
    'add-line': () => {
      const l = form.lines[form.lines.length - 1];
      const p = form.type === 'C' && prod(S, l);
      const i = l.v + 1;
      form.lines.push(p && p.vars[i] ? line(p, i, form.client) : line(undefined, 0, form.client));
      paint();
      $$('.ln select', root).at(-2)?.focus();
    }, 'rm-line': i => {
      form.lines.splice(Number(i), 1);
      paint();
      $('[data-a="add-line"]', root).focus();
    },
    'new-product': () => show('product', {}), 'new-variant': p => show('variant', { p, level: 'Standard' }), 'new-client': () => show('client', { country: 'Cameroun' }), 'new-supplier': () => show('supplier', { rel: 'Inconnu' }),
    emit() {
      const o = ord(R.id);
      const e = emit(S, o, now());
      if (e) {
        return toast(e);
      }
      T.o = 'd';
      check();
      render();
      show('doc', { ref: o.ref, i: o.docs.length - 1 });
    },
    pay() {
      const o = ord(R.id);
      const s = sums(S, o);
      if (s.pending) {
        return toast('Choisissez d’abord l’offre retenue par le client.');
      }
      show('pay', { ref: o.ref, amt: tour === 2 ? Math.round(s.due / 2) : s.due, method: 'ESPECES', date: TODAY });
    }, refund() {
      show('pay', { ref: R.id, out: true, amt: '', method: 'ESPECES', date: TODAY });
    }, 'pay-any': () => show('pay', { any: true, ref: '', amt: '', method: 'ESPECES', date: TODAY }),
    status() {
      show('status', { ref: R.id, to: NEXT[ord(R.id).status].filter(k => k !== 'BROUILLON')[0], why: '' });
    }, choose(i) {
      const o = ord(R.id);
      const e = choose(S, o, Number(i));
      if (e) {
        toast(e);
      }
      else {
        toast(RANK[Number(i)] + ' retenu. Le total de la commande est calculé.');
        render();
      }
    },
    doc(ref, i) {
      if (dlg) {
        close(true);
      }
      S.focus = ref;
      show('doc', { ref, i: Number(i) });
      onChange?.(S);
    }, credit(ref, i) {
      show('credit', { ref, i: Number(i) });
    }, rate(id) {
      const r = S.rates.find(x => x.id === Number(id))!;
      const a = applied(S, r.cur, r.country);
      show('rate', { id: Number(id), how: r.m == null ? 'p' : 'm', m: r.m ?? 5, buy: a.buy, sell: a.sell });
    }, rmode(m) {
      form.how = m as Form['how'];
      paint();
    },
    tour() {
      if (dlg) {
        close(true);
      }
      tour = 0;
      mine = '';
      to('orders');
    }, 'tour-end'() {
      tour = -1;
      render();
    }, 'tour-dash'() {
      tour = -1;
      to('dash');
    }, 'tour-do'() {
      if (tour === 0) {
        to('orders');
        const p = S.products[0];
        return show('order', nw({ client: 'c1', valid: 15, need: '100 lampes solaires finition courante', mode: 'AB', lines: [line(p, 1, 'c1')] }));
      }
      if (R.v !== 'order' || R.id !== mine) {
        to('order', { id: mine });
      }
      if (tour === 1) {
        A.emit();
      }
      else {
        A[tour === 2 ? 'pay' : 'status']();
      }
    }
  };
  root.addEventListener('click', e => {
    const target = e.target as HTMLInputElement;
    const b = target.closest<HTMLButtonElement>('[data-a]');
    if (!b || !root.contains(b) || b.disabled) {
      return;
    }
    $('.toast', root).hidden = true;
    const [k, ...x] = (b.dataset.a ?? '').split(':');
    A[k]?.(...x);
  });
  const read = (e: HTMLInputElement) => {
    const n = e.name;
    if (!n) {
      return;
    }
    const v = e.value;
    if (n.startsWith('l.')) {
      const [, i, k] = n.split('.');
      const l = form.lines[Number(i)];
      if (k === 'pv') {
        const [p, j] = v.split('|');
        form.lines[Number(i)] = { ...line(S.products.find(y => y.id === p), Number(j) || 0, form.client), ...(p ? {} : { name: l.name }) };
        paint();
        return $(`[name="${n}"]`, root).focus();
      }
      Object.assign(l, { [k]: v });
    }
    else if (n.startsWith('q.')) {
      form.credited = { ...form.credited, [Number(n.slice(2))]: v };
    }
    else {
      Object.assign(form, { [n]: e.type === 'checkbox' ? e.checked : v });
    }
    return n;
  };
  root.addEventListener('input', e => {
    const target = e.target as HTMLInputElement;
    const q = target.closest<HTMLElement>('[data-flt]');
    if (q) {
      const k = q.dataset.flt;
      const n = target.name;
      const p = target.selectionStart;
      (flt[k ?? ''] ??= {})[n] = target.value;
      render();
      const z = $(`[data-flt] [name="${n}"]`, root);
      z.focus({ preventScroll: true });
      if (n === 'q') {
        z.setSelectionRange(p, p);
      }
      return;
    }
    if (!dlg || target.tagName === 'SELECT') {
      return;
    }
    read(target);
    live();
  });
  root.addEventListener('change', e => {
    const target = e.target as HTMLInputElement;
    if (!dlg || target.tagName !== 'SELECT') {
      return;
    }
    const n = read(target);
    if (dlg === 'order' && ['client', 'type'].includes(n ?? '')) {
      const r = Number(applied(S, 'CNY', cli(form.client).country).buy.toFixed(2));
      form.lines.forEach(l => l.rate = r);
      if (n === 'client') {
        form.valid = cli(form.client).valid || 7;
      }
      if (n === 'type' && form.type === 'C') {
        form.lines.length = Math.min(5, form.lines.length);
        const l = form.lines[0];
        const p = prod(S, l);
        if (form.lines.length < 2) {
          form.lines.push(p?.vars[l.v + 1] ? line(p, l.v + 1, form.client) : line(undefined, 0, form.client));
        }
      }
      paint();
      $(`[name="${n}"]`, root).focus();
    }
    else if (dlg === 'pay' && n === 'ref') {
      const o = ord(form.ref);
      form.amt = o ? sums(S, o).due : '';
      paint();
      $('[name=ref]', root).focus();
    }
    else if (dlg === 'status' && n === 'to') {
      paint();
      $('[name=to]', root).focus();
    }
    else {
      live();
    }
  });
  const bad = (E: Errors) => {
    form.E = E;
    paint();
    ($('[aria-invalid]', root) || $('.er', root))?.scrollIntoView({ block: 'center' });
    $('[aria-invalid]', root)?.focus({ preventScroll: true });
  };
  root.addEventListener('submit', e => {
    e.preventDefault();
    const f = form;
    const E: Errors = {};
    if (dlg === 'order') {
      const r = create(S, f, now());
      if (r.E) {
        return bad(r.E);
      }
      if (tour === 0) {
        mine = r.o.ref;
        tour = 1;
      }
      T.o = 'l';
      to('order', { id: r.o.ref });
      toast(`Commande ${r.o.ref} créée.`);
    }
    if (dlg === 'product') {
      if (!f.ref?.trim()) {
        E.ref = 'Indiquez une référence.';
      }
      if (!f.name?.trim()) {
        E.name = 'Indiquez un nom.';
      }
      if (f.s && !f.sens?.trim()) {
        E.sens = 'Indiquez le motif.';
      }
      if (Object.keys(E).length) {
        return bad(E);
      }
      const p = { ...P('p' + (100 + S.products.length), f.ref.trim(), f.name.trim(), f.cat || S.cats[0], 'neuf', Number(f.kg) || 0, f.s ? f.sens : null, f.desc || '', []), unit: f.unit || 'pièce', moq: Number(f.moq) || null, brand: f.brand || '—', at: TODAY };
      S.products.unshift(p);
      log(S, now(), 'Produits', 'Produit créé(e)', p.name);
      to('product', { id: p.id });
      toast('Produit créé. Ajoutez une variante pour le vendre.', ['Ajouter une variante', 'new-variant:' + p.id]);
    }
    if (dlg === 'variant') {
      if (!f.name?.trim()) {
        E.name = 'Indiquez un nom.';
      }
      if (!(Number(f.buy) > 0)) {
        E.buy = 'Prix requis.';
      }
      if (!(Number(f.sell) > 0)) {
        E.sell = 'Prix requis.';
      }
      if (Object.keys(E).length) {
        return bad(E);
      }
      const p = S.products.find(x => x.id === f.p)!;
      p.vars.push({
        sku: p.ref + '-' + String(p.vars.length + 1).padStart(2, '0'), name: f.name.trim(), buy: Number(f.buy), sell: Number(f.sell), moq: Number(f.moq) || null, days: Number(f.days) || null, sup: f.sup || S.suppliers[0].id, level: f.level, def: !p.vars.length, hist: [[TODAY, Number(f.buy)]]
      });
      log(S, now(), 'Produits', 'Variante produit créé(e)', p.name);
      to('product', { id: p.id });
      toast('Variante ajoutée.');
    }
    if (dlg === 'client') {
      if (!f.name?.trim()) {
        return bad({ name: 'Indiquez un nom.' });
      }
      const c = {
        id: 'c' + (100 + S.clients.length), name: f.name.trim(), legal: '', type: f.type || 'Entreprise', cat: f.cat || 'Client direct', country: f.country, city: f.city || '', seg: 'Nouveau', contact: f.contact || '', phone: f.phone || '', email: f.email || '', valid: Number(f.valid) || 7, com: f.com === '' || f.com == null ? null : Number(f.com)
      };
      S.clients.unshift(c);
      log(S, now(), 'Clients', 'Client créé(e)', c.name);
      to('client', { id: c.id });
      toast('Client créé.');
    }
    if (dlg === 'supplier') {
      if (!f.name?.trim()) {
        return bad({ name: 'Indiquez une raison sociale.' });
      }
      const s = {
        id: 'f' + (100 + S.suppliers.length), name: f.name.trim(), contact: f.contact || '', wechat: f.wechat || '', prov: f.prov || '', city: f.city || '', rel: f.rel, score: 0, terms: f.terms || '', active: true
      };
      S.suppliers.unshift(s);
      log(S, now(), 'Fournisseurs', 'Fournisseur créé(e)', s.name);
      to('supplier', { id: s.id });
      toast('Fournisseur créé.');
    }
    if (dlg === 'pay') {
      const o = ord(f.ref);
      if (!o) {
        return bad({ ref: 'Choisissez une commande.' });
      }
      const t = now();
      const r = pay(S, o, {
        amt: Number(f.amt), method: f.method, ref: f.ext || '', out: f.out, ok: f.ok, date: (f.date || TODAY) + t.slice(10)
      });
      if (r) {
        return bad(r === 'over' ? { over: '1', amt: 'Le reste dû est de ' + F(sums(S, o).due) + '.' } : { top: r });
      }
      S.focus = o.ref;
      T.o = 'p';
      check();
      to('order', { id: o.ref });
      const i = o.docs.findLastIndex(d => d.t === 'RECU');
      const z = o.docs.at(-1)?.t === 'FACTURE';
      if (f.out) {
        toast('Remboursement noté.');
      }
      else {
        toast(z ? 'Commande payée : le reçu et la facture sont prêts.' : 'Paiement noté, reçu généré.', [z ? 'Voir la facture' : 'Voir le reçu', `doc:${o.ref}:${z ? o.docs.length - 1 : i}`]);
      }
    }
    if (dlg === 'status') {
      const o = ord(f.ref);
      const r = setStatus(S, o, f.to, f.why || '', now());
      if (r) {
        return bad({ top: r });
      }
      check();
      close(true);
      render(true);
      toast(`Statut : ${ST[o.status]}.`);
    }
    if (dlg === 'rate') {
      const r = S.rates.find(x => x.id === f.id)!;
      if (f.how === 'm') {
        if (!(Number(f.m) >= 0 && Number(f.m) < 100) || f.m === '') {
          return;
        }
        r.m = Number(f.m);
        delete r.buy;
        delete r.sell;
      }
      else {
        if (!(Number(f.buy) > 0 && Number(f.sell) > 0)) {
          return;
        }
        r.m = null;
        r.buy = Number(f.buy);
        r.sell = Number(f.sell);
      }
      log(S, now(), 'Entreprise', 'Taux appliqué modifié(e)', r.cur);
      close();
      render();
      toast('Réglage enregistré. Les nouvelles commandes l’utiliseront.');
    }
    if (dlg === 'credit') {
      const o = ord(f.ref);
      const d = o.docs[f.i];
      const q = Object.fromEntries(d.lines.map((l, i) => [i, o.type === 'C' && !l.sel ? 0 : f.credited?.[i] ?? creditable(o, d, i)]));
      const r = credit(S, o, d, q, f.why || '', now());
      if (r) {
        return bad({ top: r });
      }
      close(true);
      render();
      show('doc', { ref: o.ref, i: o.docs.length - 1 });
    }
  });
  root.addEventListener('keydown', e => {
    if (e.key === 'Escape') {
      if (dlg) {
        e.stopPropagation();
        close();
      }
      else if (root.classList.contains('dw')) {
        e.stopPropagation();
        A.drawer();
      }
    }
    if (e.key === 'Tab' && dlg) {
      const a = $$('button,input,select,textarea,[tabindex="0"]', $('.dg', root)).filter(x => !x.disabled && x.offsetParent);
      if (e.shiftKey && (document.activeElement === a[0] || !a.includes(document.activeElement as HTMLInputElement))) {
        e.preventDefault();
        a.at(-1)?.focus();
      }
      else if (!e.shiftKey && document.activeElement === a.at(-1)) {
        e.preventDefault();
        a[0].focus();
      }
    }
  });
  shell();
  render();
  return {
    run: (s: string) => {
      const [k, ...x] = s.split(':');
      A[k](...x);
    }, reset() {
      if (dlg) {
        close(true);
      }
      S = seed();
      clock = 600;
      R = { v: 'dash', id: '', i: 0 };
      T = {};
      flt = {};
      per = 'month';
      tour = -1;
      mine = '';
      render(true);
    }
  };
}
