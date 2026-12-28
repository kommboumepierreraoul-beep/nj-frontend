/** Formats acceptés par l'API (`UploadedFormat`), qui les reconnaît ensuite au contenu. */
const EXTENSIONS = ["jpg", "jpeg", "png", "gif", "webp", "avif", "heic", "heif", "pdf", "doc", "docx", "xls", "xlsx", "csv", "txt"];

/** Valeur de l'attribut `accept` d'un champ de fichier. */
export const ATTACHMENT_ACCEPT = EXTENSIONS.map((extension) => `.${extension}`).join(",");

/** Le glisser-déposer ignore `accept` : même filtre, sur l'extension. */
export function isAcceptedAttachment(fileName: string): boolean {
  const [, extension] = /\.([^.]+)$/.exec(fileName) ?? [];
  return extension !== undefined && EXTENSIONS.includes(extension.toLowerCase());
}
