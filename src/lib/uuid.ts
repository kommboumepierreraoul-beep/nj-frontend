const UUID = /^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i;

/** Un identifiant lu dans l'URL a-t-il la forme attendue par l'API ? */
export function isUuid(value: string): boolean {
  return UUID.test(value);
}
