export type Status = "BROUILLON" | "PROFORMA_ENVOYEE" | "CONFIRMEE" | "EXPEDIEE" | "LIVREE" | "ANNULEE";
export type OrderType = "C" | "M" | "S";
export type PaymentMethod = "ESPECES" | "OM" | "MOMO" | "WAVE" | "UBA" | "AUTRE";
export type Currency = "CNY" | "USD";
/** Ce que rend un champ : du texte, ou le nombre proposé avant toute saisie. */
type Field = string | number | null;

export interface Line { p: string; v: number; name: string; q: number; sell: number; buy: number; rate: number; sup: string; moq: number | null; days: number | null; disc: number; sel?: boolean; i?: number }
export interface Variant { sku: string; name: string; buy: number; sell: number; moq: number | null; sup: string; days: number | null; level: string; def: boolean; hist: [string, number][] }
export interface Product { id: string; ref: string; name: string; cat: string; art: string; kg: number; sens: string | null; desc: string; unit: string; moq: number | null; brand: string; at: string; vars: Variant[] }
export interface Client { id: string; name: string; legal: string; type: string; cat: string; country: string; city: string; seg: string; contact: string; phone: string; email: string; valid: number; com: number | null }
export interface Supplier { id: string; name: string; contact: string; wechat: string; prov: string; city: string; rel: string; score: number; terms: string }
export interface Payment { amt: number; method: PaymentMethod; date: string; ref: string; out?: boolean; ok?: boolean; by?: string; rec?: string }
export interface IssuedDocument { t: "PROFORMA" | "RECU" | "FACTURE" | "AVOIR"; n: string; at: string; amt: number; lines: Line[]; by?: string; status?: string; v?: number; cmp?: boolean; pay?: Payment; paid?: number; due?: number; total?: number; of?: string; ofT?: string; ofAt?: string; why?: string }
export interface Order {
  ref: string; client: string; type: OrderType; need: string; date: string; valid: string; status: Status; com: number | null; rule: { r: number; l: string } | null; disc: number; tva: number;
  mode: "AS" | "AB" | "MA" | "NA"; carrier: string; track: string; note: string; bill: string; lines: Line[]; pays: Payment[]; docs: IssuedDocument[]; hist: { s: Status; at: string; by: string; why?: string }[];
}
export interface Rate { id: number; cur: Currency; country: string | null; m: number | null; buy?: number; sell?: number }
export interface Agency {
  focus: string; log: { at: string; mod: string; act: string; ref: string; by: string }[]; rules: { l: string; min: number; max: number | null; r: number }[]; ship: string[][]; rates: Rate[]; members: string[][];
  cats: string[]; clients: Client[]; suppliers: Supplier[]; products: Product[]; orders: Order[];
}

export type Errors = Record<string, string>;
export type FormLine = Omit<Line, "q" | "sell" | "buy" | "rate" | "disc" | "moq" | "days"> & Record<"q" | "sell" | "buy" | "rate" | "disc" | "moq" | "days", Field>;
export interface OrderForm { client: string; type: OrderType; need: string; date: string; disc: Field; tva: Field; valid: Field; mode: Order["mode"]; carrier: string; track: string; note: string; lines: FormLine[] }
/** Tous les champs des formulaires de la simulation ; chacun n'en remplit qu'une partie. */
export interface Form extends OrderForm {
  E?: Errors; ref: string; name: string; cat: string; desc: string; s: boolean; sens: string; unit: string; kg: Field; moq: Field; brand: string; p: string; level: string; buy: Field; sell: Field; days: Field; sup: string;
  country: string; city: string; contact: string; phone: string; email: string; com: Field; wechat: string; prov: string; rel: string; terms: string; amt: Field; method: PaymentMethod; ext: string; out: boolean; any: boolean; ok: boolean;
  to: Status; why: string; id: number; i: number; m: Field; how: "m" | "p"; q: string; credited?: Record<number, Field>;
}
