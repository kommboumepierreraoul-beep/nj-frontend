import { getActiveLocale } from "@/i18n/locale";
import { EN } from "./en";

/** Textes qui contiennent un nombre, une référence ou un nom. */
const RULES: [RegExp, string][] = [
  [/^(\d+) sur 4\. (.+)$/, "$1 of 4. {2}"],
  [/^(\d+) actifs$/, "$1 active"],
  [/^(\d+) entrées$/, "$1 entries"],
  [/^(\d+) (?:jours|j)$/, "$1 days"],
  [/^(\d+) à (\d+) jours$/, "$1 to $2 days"],
  [/^(.+) % \((\d+) sur (\d+)\)$/, "$1% ($2 of $3)"],
  [/^Au plus (.+)$/, "Up to $1"],
  [/^(\d+) % à la commande$/, "$1% on order"],
  [/^Marge de (.+) %$/, "$1% margin"],
  [/^Marge (.+)$/, "Margin $1"],
  [/^Commission \((.+) %\)$/, "Commission ($1%)"],
  [/^TVA (.+) %$/, "VAT $1%"],
  [/^(.+) \((.+) %$/, "$1 ($2%"],
  [/^Dérogatoire\)$/, "Custom)"],
  [/^Petites commandes\)$/, "Small orders)"],
  [/^Commandes moyennes\)$/, "Medium orders)"],
  [/^Grandes commandes\)$/, "Large orders)"],
  [/^Commandes à relancer \((\d+)\)$/, "Orders to chase ($1)"],
  [/^Offre (\d+)$/, "Offer $1"],
  [/^Ligne (\d+)$/, "Line $1"],
  [/^Retirer la ligne (\d+)$/, "Remove line $1"],
  [/^Retirer (.+)$/, "Remove {1}"],
  [/^Choisir cette offre$/, "Choose this offer"],
  [/^(.+) → Illimité$/, "$1 → No limit"],
  [/^commande du (.+)$/, "order of $1"],
  [/^émis le (.+)$/, "issued on $1"],
  [/^reste dû (.+)$/, "balance due $1"],
  [/^par (.+)$/, "by $1"],
  [/^actuellement « (.+) »$/, "currently “{1}”"],
  [/^achat (.+)$/, "purchase $1"],
  [/^vente (.+)$/, "sale $1"],
  [/^Motif : (.+)$/, "Reason: $1"],
  [/^Émettre un avoir sur (.+)$/, "Issue a credit note for $1"],
  [/^Modifier le réglage (.+)$/, "Edit the setting $1"],
  [/^Terminé : (.+)$/, "Done: $1"],
  [/^Statut : (.+)\.$/, "Status: {1}."],
  [/^Commande (.+) créée\.$/, "Order $1 created."],
  [/^(.+) retenu\. Le total de la commande est calculé\.$/, "{1} kept. The order total is calculated."],
  [/^(.+) : disponible dans votre espace\.$/, "{1}: available in your space."],
  [/^Document crédité : (.+)\. Indiquez la quantité à créditer\.$/, "Credited document: $1. Enter the quantity to credit."],
  [/^Le reste dû est de (.+)\.$/, "The balance due is $1."],
  [/^À l'achat : 1 (\w+) en XAF$/, "Purchase: 1 $1 in XAF"],
  [/^À la vente : 1 (\w+) en XAF$/, "Sale: 1 $1 in XAF"],
  [/^(.+) XAF\. Un achat de 1 000 (\w+) vous est compté (.+)\.$/, "$1 XAF. A purchase of 1,000 $2 costs you $3."],
  [/^(.+) XAF\. Un client qui doit 100 000 XAF paie (.+)\.$/, "$1 XAF. A client who owes 100,000 XAF pays $2."],
  [/^Proposé : (.+)\. Taux du marché (.+) \+ (.+) % de marge\.$/, "Suggested: $1. Market rate $2 + $3% margin."],
  [/^Proposé : (.+)\. Taux précis fixé pour (.+)\.$/, "Suggested: $1. Exact rate set for $2."],
  [/^Cet avoir crédite le document (.+) \((facture|proforma) émise le (.+)\)\.$/, "This credit note credits document $1 ({2} issued on $3)."],
  [/^Ce document est un devis \(proforma\).+jusqu'au (.+)\. La commande.+$/, "This document is a quotation (proforma), it is not an invoice or a receipt. It remains valid until $1. The order is considered confirmed upon receipt of a deposit or of full payment. Fictional example."],
  [/^(.*) Type de colis : (.+)$/, "{1} Package type: {2}"],
  [/^Tampon : (.+)$/, "Stamp: {1}"],
  [/^Ventes (.+), encaissé (.+), marge brute (.+)$/, "Sales $1, collected $2, gross margin $3"],
];

/** Un texte seul. Sans traduction connue, il reste tel quel : c'est un nom, un montant ou une saisie. */
export function localizeText(text: string): string {
  if (getActiveLocale() === "fr") return text;
  const core = text.trim();
  // Même apostrophe et mêmes espaces que dans le dictionnaire.
  const key = core.replaceAll("’", "'").replace(/[\u00a0\u202f]/g, " ");
  if (!/\p{L}/u.test(key)) return text;
  return text.replace(core, () => lookup(key) ?? core);
}

function lookup(key: string): string | undefined {
  if (key in EN) return EN[key];
  // « Lampe solaire, finition courante » : la variante s'écrit en minuscules.
  const capital = key[0].toUpperCase() + key.slice(1);
  if (capital in EN) return EN[capital][0].toLowerCase() + EN[capital].slice(1);
  for (const [pattern, result] of RULES) {
    const match = key.match(pattern);
    if (match) return result.replace(/\$(\d)/g, (_, index) => match[index]).replace(/\{(\d)\}/g, (_, index) => lookup(match[index]) ?? match[index]);
  }
  const cut = key.indexOf(", ");
  if (cut < 0) return undefined;
  const [first, rest] = [key.slice(0, cut), key.slice(cut + 2)];
  return `${lookup(first) ?? first}, ${lookup(rest) ?? rest}`;
}

/** Textes et attributs lus par le visiteur dans un écran de la simulation. */
export function localize(html: string): string {
  if (getActiveLocale() === "fr") return html;
  return html
    .replace(/>([^<>]+)</g, (_, text) => `>${localizeText(text)}<`)
    .replace(/\b(aria-label|placeholder|title)="([^"]+)"/g, (_, name, text) => `${name}="${localizeText(text)}"`)
    .replace(/(<input[^>]* value=")([^"]+)"/g, (_, before, text) => `${before}${localizeText(text)}"`);
}
