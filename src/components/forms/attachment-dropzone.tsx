"use client";

import { useRef, useState } from "react";
import { FileText, Pencil, Star, Trash2, Upload } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Dialog, DialogContent } from "@/components/ui/dialog";
import { DialogFormFooter, DialogFormHeader } from "@/components/forms/dialog-form-chrome";
import { FormField } from "@/components/forms/form-section";
import { ConfirmDialog } from "@/components/forms/confirm-dialog";
import { EmptyState } from "@/components/data-display/empty-state";
import { PdfActions } from "@/components/data-display/pdf-viewer";
import { endpoints } from "@/lib/http/endpoints";
import { Skeleton } from "@/components/ui/skeleton";
import {
  useAttachments,
  useCreateAttachment,
  useDeleteAttachment,
  useUpdateAttachment,
} from "@/modules/attachments/hooks/use-attachments";
import type { AttachableType, Attachment, AttachmentType } from "@/modules/attachments/types";
import { formatDateTime } from "@/lib/format";
import { ATTACHMENT_ACCEPT, isAcceptedAttachment } from "@/lib/attachment-formats";
import { isFileTooLarge } from "@/lib/file-size";
import { cn } from "@/lib/utils";
import { usePermission } from "@/hooks/use-permission";
import { translate } from "@/i18n/translate";

const MAX_SIZE_MB = 20;

const MEDIA_TYPE_LABELS: Record<AttachmentType, string> = {
  get PRODUCT_IMAGE() { return translate("t.imageProduit"); },
  get PAYMENT_PROOF() { return translate("t.preuveDePaiement"); },
  get SUPPLIER_DOCUMENT() { return translate("t.documentFournisseur"); },
  get CLIENT_DOCUMENT() { return translate("t.documentClient"); },
  SALES_ORDER_PROFORMA: "Proforma",
  get SALES_ORDER_RECEIPT() { return translate("t.recu"); },
  get SALES_ORDER_DELIVERY_NOTE() { return translate("t.bonDeLivraison"); },
  get INVOICE_DOCUMENT() { return translate("t.documentDeFacture"); },
  get OTHER() { return translate("t.autre"); },
};

/**
 * Composant transverse « Pièces jointes » (§ 4.3) : réutilisé par Produits
 * (galerie), Fournisseurs (documents), Clients (KYC), Commandes (documents).
 * `mediaTypes` doit toujours être restreint au sous-ensemble pertinent de
 * l'écran, jamais l'énumération complète — voir chaque appelant.
 */
export function AttachmentDropzone({
  attachableType,
  attachableId,
  mediaTypes,
  allowPrimary = false,
  className,
}: {
  attachableType: AttachableType;
  attachableId: string;
  mediaTypes: AttachmentType[];
  allowPrimary?: boolean;
  className?: string;
}) {
  const hasPermission = usePermission("attachments.manage");
  // Fichiers d'un document émis : figés, l'API refuse aussi toute modification.
  const canManage = hasPermission && attachableType !== "invoice";
  const inputRef = useRef<HTMLInputElement>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [selectedType, setSelectedType] = useState<AttachmentType>(mediaTypes[0] ?? "OTHER");
  const [editing, setEditing] = useState<Attachment | null>(null);
  const [editMediaTypes, setEditMediaTypes] = useState<AttachmentType[]>([]);
  const [editSortOrder, setEditSortOrder] = useState("0");
  const [toDelete, setToDelete] = useState<Attachment | null>(null);

  const attachmentsQuery = useAttachments(attachableType, attachableId);
  const createMutation = useCreateAttachment(attachableType, attachableId);
  const updateMutation = useUpdateAttachment(attachableType, attachableId);
  const deleteMutation = useDeleteAttachment(attachableType, attachableId);

  function handleFiles(files: FileList | null) {
    if (!files || files.length === 0) return;
    for (const file of Array.from(files)) {
      if (!isAcceptedAttachment(file.name)) {
        toast.error(translate("attachment.formatRefused", { x: file.name }), { description: translate("attachment.formats") });
        continue;
      }
      if (isFileTooLarge(file, MAX_SIZE_MB)) continue;
      createMutation.mutate({ file, media_types: [selectedType] });
    }
  }

  function openEdit(attachment: Attachment) {
    setEditing(attachment);
    setEditMediaTypes(attachment.media_types);
    setEditSortOrder(String(attachment.sort_order ?? 0));
  }

  function submitEdit() {
    if (!editing || editMediaTypes.length === 0) return;
    updateMutation.mutate(
      { id: editing.id, payload: { media_types: editMediaTypes, sort_order: Number(editSortOrder) || 0 } },
      { onSuccess: () => setEditing(null) },
    );
  }

  function toggleEditType(type: AttachmentType) {
    setEditMediaTypes((current) => (current.includes(type) ? current.filter((t) => t !== type) : current.concat(type)));
  }

  return (
    <div className={cn("space-y-3", className)}>
      {canManage && mediaTypes.length > 1 ? (
        <div className="flex flex-wrap gap-2">
          {mediaTypes.map((type) => (
            <button
              key={type}
              type="button"
              onClick={() => setSelectedType(type)}
              className={cn(
                "rounded-full border px-3 py-1 text-xs font-medium transition-colors",
                selectedType === type
                  ? "border-accent bg-accent-bg text-link"
                  : "border-border bg-surface text-muted-foreground hover:text-foreground",
              )}
            >
              {MEDIA_TYPE_LABELS[type]}
            </button>
          ))}
        </div>
      ) : null}

      {canManage ? (
        <div
          onDragOver={(event) => {
            event.preventDefault();
            setIsDragging(true);
          }}
          onDragLeave={() => setIsDragging(false)}
          onDrop={(event) => {
            event.preventDefault();
            setIsDragging(false);
            handleFiles(event.dataTransfer.files);
          }}
          className={cn(
            "flex flex-col items-center justify-center gap-2 rounded-lg border-2 border-dashed px-6 py-8 text-center transition-colors",
            isDragging ? "border-accent bg-accent-bg/40" : "border-border-2 bg-background/50",
          )}
        >
          <Upload className="h-5 w-5 text-muted-foreground" />
          <p className="text-sm text-muted-foreground">{translate("t.glissezDeposezUnFichierIciOu")}</p>
          <Button type="button" variant="outline" size="sm" onClick={() => inputRef.current?.click()} disabled={createMutation.isPending}>
            {translate("t.choisirUnFichier")}
          </Button>
          <p className="text-xs text-text-tertiary">{translate("attachment.formats")}</p>
          <p className="text-xs text-text-tertiary">{translate("t.20MoMaximum")}</p>
          <input
            ref={inputRef}
            type="file"
            accept={ATTACHMENT_ACCEPT}
            className="hidden"
            onChange={(event) => {
              handleFiles(event.target.files);
              event.target.value = "";
            }}
          />
        </div>
      ) : null}

      <div className="space-y-2">
        {attachmentsQuery.isLoading ? (
          <>
            <Skeleton className="h-14 w-full" />
            <Skeleton className="h-14 w-full" />
          </>
        ) : !attachmentsQuery.data || attachmentsQuery.data.length === 0 ? (
          <EmptyState title={translate("t.aucunePieceJointe")} className="py-8" />
        ) : (
          attachmentsQuery.data.map((attachment) => {
            // HEIC et HEIF : la plupart des navigateurs ne savent pas les afficher.
            const isImage = attachment.mime_type?.startsWith("image/") && !/hei[cf]/.test(attachment.mime_type);
            const url = attachment.url;
            return (
              <div
                key={attachment.id}
                className="flex items-center gap-3 rounded-[14px] border border-border bg-surface px-3 py-2.5"
              >
                {isImage ? (
                  // eslint-disable-next-line @next/next/no-img-element -- miniature d'une pièce jointe déjà hébergée par l'API, pas d'optimisation Next nécessaire
                  <img src={url} alt="" className="h-9 w-9 shrink-0 rounded-[10px] border border-border object-cover" />
                ) : (
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-md bg-background text-muted-foreground">
                    <FileText className="h-4 w-4" />
                  </span>
                )}
                <a
                  href={url}
                  target="_blank"
                  rel="noreferrer"
                  className="min-w-0 flex-1 truncate text-sm font-medium text-foreground hover:text-link"
                >
                  {attachment.file_name}
                  <span className="block text-xs font-normal text-muted-foreground">
                    {attachment.media_types.map((type) => MEDIA_TYPE_LABELS[type]).join(", ")} · {formatDateTime(attachment.uploaded_at)}
                  </span>
                </a>
                {attachment.mime_type === "application/pdf" ? (
                  <span className="flex shrink-0">
                    <PdfActions source={{ title: attachment.file_name, fileName: attachment.file_name, path: endpoints.attachments.pdf(attachment.id) }} />
                  </span>
                ) : null}
                {canManage && allowPrimary ? (
                  <button
                    type="button"
                    title={translate("t.imagePrincipale")}
                    onClick={() => updateMutation.mutate({ id: attachment.id, payload: { is_primary: !attachment.is_primary } })}
                    className={cn("shrink-0", attachment.is_primary ? "text-accent" : "text-text-tertiary hover:text-foreground")}
                  >
                    <Star className="h-4 w-4" fill={attachment.is_primary ? "currentColor" : "none"} />
                  </button>
                ) : null}
                {canManage ? (
                  <>
                    <button
                      type="button"
                      onClick={() => openEdit(attachment)}
                      className="shrink-0 text-text-tertiary hover:text-foreground"
                      title={translate("action.edit")}
                    >
                      <Pencil className="h-4 w-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => setToDelete(attachment)}
                      className="shrink-0 text-text-tertiary hover:text-destructive"
                      title={translate("action.delete")}
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </>
                ) : null}
              </div>
            );
          })
        )}
      </div>

      {/* Modale « Modifier la pièce jointe » — mockup NJ Global Trade
          Produits.dc.html / nj-product-forms.js (`attachment`, mode édition) :
          le fichier n'est pas remplaçable, seuls types de média et ordre
          d'affichage se modifient ici. */}
      <Dialog open={Boolean(editing)} onOpenChange={(open) => !open && setEditing(null)}>
        <DialogContent className="max-w-[480px] p-0">
          <DialogFormHeader title={translate("t.modifierLaPieceJointe")} subtitle={translate("t.leFichierNEstPasRemplacableSupprimezPuisReajoutezL")} pending={createMutation.isPending} />
          <div className="space-y-4 px-6 py-5">
            <FormField label={translate("t.typesDeMedia")} required>
              <div className="flex flex-wrap gap-2">
                {mediaTypes.map((type) => (
                  <button
                    key={type}
                    type="button"
                    onClick={() => toggleEditType(type)}
                    className={cn(
                      "rounded-full border px-3 py-1 text-xs font-medium transition-colors",
                      editMediaTypes.includes(type)
                        ? "border-accent bg-accent-bg text-link"
                        : "border-border bg-surface text-muted-foreground hover:text-foreground",
                    )}
                  >
                    {MEDIA_TYPE_LABELS[type]}
                  </button>
                ))}
              </div>
            </FormField>
            <FormField label={translate("field.ordreDAffichage")} htmlFor="attachment_sort_order">
              <Input id="attachment_sort_order" type="number" value={editSortOrder} onChange={(event) => setEditSortOrder(event.target.value)} />
            </FormField>
          </div>
          <DialogFormFooter>
            <Button type="button" variant="outline" onClick={() => setEditing(null)}>
              {translate("action.cancel")}
            </Button>
            <Button type="button" onClick={submitEdit} loading={updateMutation.isPending} disabled={editMediaTypes.length === 0}>
              {translate("action.save")}
            </Button>
          </DialogFormFooter>
        </DialogContent>
      </Dialog>

      <ConfirmDialog
        open={Boolean(toDelete)}
        onOpenChange={(open) => !open && setToDelete(null)}
        title={translate("t.supprimerCettePieceJointe")}
        description={toDelete ? translate("t.xSeraSupprimee", { a: toDelete.file_name }) : undefined}
        confirmLabel={translate("action.delete")}
        isPending={deleteMutation.isPending}
        onConfirm={() => {
          if (toDelete) deleteMutation.mutate(toDelete.id, { onSuccess: () => setToDelete(null) });
        }}
      />
    </div>
  );
}
