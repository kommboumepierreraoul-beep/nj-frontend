import { formatCurrency, formatDate, formatDateTime, formatNumber } from "@/lib/format";

/** Formats de l'application, appliqués aux dates « AAAA-MM-JJ HH:MM » de la simulation (heure locale, sans décalage de fuseau). */
const parse = (value: string) => new Date(value.length > 10 ? value.replace(" ", "T") : `${value}T12:00`);

export const number = (value: number, digits = 0) => formatNumber(value, digits);
export const fcfa = (value: number) => formatCurrency(Math.round(value), "XAF");
export const xaf = (value: number) => `${formatNumber(Math.round(value))}\u00a0XAF`;
export const yuan = (value: number) => `${formatNumber(value, Number.isInteger(value) ? 0 : 2)}\u00a0CNY`;
export const longDate = (value?: string) => (value ? formatDate(parse(value)) : "—");
export const longDateTime = (value: string) => (value.length > 10 ? formatDateTime(parse(value)) : longDate(value));
export const dayMonth = (value: string) => formatDate(parse(value), { day: "numeric", month: "short" });
/** Date des documents : 05/01/2027. */
export const date = (value: string) => `${value.slice(8, 10)}/${value.slice(5, 7)}/${value.slice(0, 4)}`;

const ENTITIES: Record<string, string> = { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" };
export const escapeHtml = (value: unknown) => String(value ?? "").replace(/[&<>"]/g, (character) => ENTITIES[character]);
