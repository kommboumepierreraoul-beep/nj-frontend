import type { ApiCollection } from "@/types/api";

/** Maximum accepté par toutes les listes de l'API. */
const PAGE_SIZE = 200;

/** Export complet : recharge la liste filtrée page par page, sans troncature. */
export async function fetchAllPages<T, R extends ApiCollection<T>>(fetchPage: (page: { page: number; per_page: number }) => Promise<R & ApiCollection<T>>) {
  const first = await fetchPage({ page: 1, per_page: PAGE_SIZE });
  const data = [...first.data];
  for (let page = 2; page <= first.meta.last_page; page++) data.push(...(await fetchPage({ page, per_page: PAGE_SIZE })).data);
  return { ...first, data };
}
