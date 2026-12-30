"use client";

import { useRef, useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Download, FileUp, Upload } from "lucide-react";
import { toast } from "sonner";
import { Dialog, DialogContent } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { DialogFormHeader, DialogFormFooter } from "@/components/forms/dialog-form-chrome";
import { ApiError } from "@/lib/http/api-error";
import { downloadBlob } from "@/lib/export";
import { isFileTooLarge } from "@/lib/file-size";
import { translate } from "@/i18n/translate";
import { productsApi } from "../api/products.api";
import type { WorkbookIssue, WorkbookReport } from "../types";

const PREVIEW_ROWS = 12;

/** Import du catalogue Excel : le fichier est vérifié en entier, puis enregistré seulement après confirmation. */
export function ProductImportDialog({ open, onOpenChange }: { open: boolean; onOpenChange: (open: boolean) => void }) {
  const inputRef = useRef<HTMLInputElement>(null);
  const queryClient = useQueryClient();
  const [file, setFile] = useState<File | null>(null);
  const [report, setReport] = useState<WorkbookReport | null>(null);

  const template = useMutation({
    mutationFn: () => productsApi.importTemplate(),
    onSuccess: (blob) => downloadBlob(`${translate("t.nomDuModeleCatalogue")}.xlsx`, blob),
    onError: (error) => toast.error(error instanceof ApiError ? error.message : translate("toast.telechargementImpossible")),
  });
  const send = useMutation({
    mutationFn: ({ file, confirm }: { file: File; confirm: boolean }) => productsApi.importWorkbook(file, confirm),
    onSuccess: ({ data }) => {
      setReport(data);
      if (data.imported) queryClient.invalidateQueries({ queryKey: ["products"] });
    },
  });

  const imported = report?.imported ?? false;
  const changes = report ? report.products.create + report.products.update + report.variants.create + report.variants.update : 0;

  function handleOpenChange(next: boolean) {
    // Un import en cours se termine : fermer cacherait son résultat.
    if (send.isPending) return;
    if (!next) {
      setFile(null);
      setReport(null);
      send.reset();
    }
    onOpenChange(next);
  }

  function check(next: File) {
    if (isFileTooLarge(next, 20)) return;
    setFile(next);
    setReport(null);
    send.mutate({ file: next, confirm: false });
  }

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent className="max-w-[720px] p-0">
        <div className="flex min-h-0 flex-col">
          <DialogFormHeader title={translate("page.products.importTitle")} subtitle={translate("t.importCatalogueSousTitre")} pending={send.isPending} />

          <div className="flex-1 space-y-4 overflow-y-auto px-6 py-5">
            <div className="flex flex-wrap items-center gap-2">
              <input
                ref={inputRef}
                type="file"
                accept=".xlsx"
                className="hidden"
                aria-label={translate("t.choisirUnFichierExcel")}
                onChange={(event) => {
                  const next = event.target.files?.[0];
                  if (next) check(next);
                  event.target.value = "";
                }}
              />
              <Button type="button" variant="outline" onClick={() => inputRef.current?.click()} disabled={send.isPending}>
                <FileUp className="h-4 w-4" />
                {file ? translate("t.choisirUnAutreFichier") : translate("t.choisirUnFichierExcel")}
              </Button>
              <Button type="button" variant="ghost" onClick={() => template.mutate()} loading={template.isPending}>
                <Download className="h-4 w-4" />
                {translate("t.telechargerUnModele")}
              </Button>
              {file ? <span className="min-w-0 truncate text-xs text-muted-foreground">{file.name}</span> : null}
            </div>

            {!file ? (
              <ul className="list-disc space-y-1 rounded-[10px] border border-border bg-background/40 py-2.5 pr-3 pl-7 text-xs text-muted-foreground">
                <li>{translate("t.importRegleReference")}</li>
                <li>{translate("t.importRegleCaseVide")}</li>
                <li>{translate("t.importRegleImage")}</li>
              </ul>
            ) : null}

            <div aria-live="polite" className="space-y-4">
              {send.isPending ? (
                <p className="text-sm text-muted-foreground">{translate(send.variables.confirm ? "t.importEnCours" : "t.verificationDuFichier")}</p>
              ) : null}
              {send.isError ? (
                <p role="alert" className="rounded-md border border-destructive/40 bg-destructive/5 px-3 py-2 text-xs text-destructive">
                  {(send.error instanceof ApiError && (send.error.fieldError("file") ?? send.error.message)) || translate("t.lectureDuFichierImpossible")}
                </p>
              ) : null}

              {report ? (
                <>
                  {imported ? <p className="text-sm font-semibold text-success">{translate("t.importTermine")}</p> : null}
                  <dl className="grid grid-cols-3 gap-2 text-xs">
                    <Count label={translate("nav.products")} create={report.products.create} update={report.products.update} same={report.products.same} done={imported} />
                    <Count label={translate("t.variantes")} create={report.variants.create} update={report.variants.update} same={report.variants.same} done={imported} />
                    <div className="rounded-[10px] border border-border px-3 py-2">
                      <dt className="font-semibold text-foreground">{translate("t.images")}</dt>
                      <dd className="text-muted-foreground">{translate("t.xAEnregistrer", { a: report.images })}</dd>
                    </div>
                  </dl>

                  <Issues title={translate("t.importErreurs", { a: report.errors_count })} total={report.errors_count} issues={report.errors} tone="error" />
                  <Issues title={translate("t.importAvertissements", { a: report.warnings_count })} total={report.warnings_count} issues={report.warnings} tone="warning" />

                  {!imported && report.rows.length > 0 ? (
                    <div className="space-y-2">
                      <div className="overflow-x-auto rounded-[10px] border border-border">
                        <table className="w-full text-left text-xs">
                          <thead className="bg-surface-subtle text-muted-foreground">
                            <tr>
                              <th className="px-2.5 py-2 font-semibold">{translate("t.ligne")}</th>
                              <th className="px-2.5 py-2 font-semibold">{translate("field.reference")}</th>
                              <th className="px-2.5 py-2 font-semibold">{translate("field.nom")}</th>
                              <th className="px-2.5 py-2 font-semibold">{translate("t.images")}</th>
                              <th className="px-2.5 py-2 font-semibold">{translate("t.resultat")}</th>
                            </tr>
                          </thead>
                          <tbody>
                            {report.rows.slice(0, PREVIEW_ROWS).map((row) => (
                              <tr key={row.row} className="border-t border-border">
                                <td className="px-2.5 py-1.5 text-muted-foreground">{row.row}</td>
                                <td className="px-2.5 py-1.5">{row.reference ?? <span className="text-text-tertiary">{translate("t.referenceAutomatique")}</span>}</td>
                                <td className="px-2.5 py-1.5">{row.name}</td>
                                <td className="px-2.5 py-1.5">{row.image ? translate("t.oui") : "—"}</td>
                                <td className="px-2.5 py-1.5">
                                  <Badge tone={row.action === "create" ? "success" : row.action === "update" ? "accent" : "neutral"}>
                                    {translate(row.action === "create" ? "t.nouveau" : row.action === "update" ? "t.miseAJour" : "t.inchange")}
                                  </Badge>
                                </td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                      {report.rows.length > PREVIEW_ROWS ? (
                        <p className="text-[11px] text-text-quaternary">{translate("t.etXAutreSLigneS", { a: report.rows.length - PREVIEW_ROWS })}</p>
                      ) : null}
                    </div>
                  ) : null}
                </>
              ) : null}
            </div>
          </div>

          <DialogFormFooter>
            <Button type="button" variant="outline" onClick={() => handleOpenChange(false)} disabled={send.isPending}>
              {imported ? translate("action.close") : translate("action.cancel")}
            </Button>
            {!imported ? (
              <Button
                type="button"
                onClick={() => file && send.mutate({ file, confirm: true })}
                loading={send.isPending && send.variables.confirm}
                disabled={!file || !report || report.errors_count > 0 || changes === 0 || send.isPending}
              >
                <Upload className="h-4 w-4" />
                {translate("action.import")}
              </Button>
            ) : null}
          </DialogFormFooter>
        </div>
      </DialogContent>
    </Dialog>
  );
}

function Count({ label, create, update, same, done }: { label: string; create: number; update: number; same: number; done: boolean }) {
  return (
    <div className="rounded-[10px] border border-border px-3 py-2">
      <dt className="font-semibold text-foreground">{label}</dt>
      <dd className="text-muted-foreground">
        {translate(done ? "t.xCrees" : "t.xNouveauX", { a: create })}
        <br />
        {translate(done ? "t.xMisAJour" : "t.xMisesAJour", { a: update })}
        {same > 0 ? (
          <>
            <br />
            {translate("t.xInchanges", { a: same })}
          </>
        ) : null}
      </dd>
    </div>
  );
}

function Issues({ title, total, issues, tone }: { title: string; total: number; issues: WorkbookIssue[]; tone: "error" | "warning" }) {
  if (total === 0) return null;
  return (
    <div
      role={tone === "error" ? "alert" : undefined}
      className={tone === "error" ? "rounded-md border border-destructive/40 bg-destructive/5 px-3 py-2 text-xs text-destructive" : "rounded-md border border-border-2 bg-background/40 px-3 py-2 text-xs text-muted-foreground"}
    >
      <p className="font-semibold">{title}</p>
      <ul className="mt-1 max-h-40 space-y-0.5 overflow-y-auto">
        {issues.map((issue, index) => (
          <li key={index}>{translate("t.importEmplacement", { a: issue.sheet, b: issue.row, c: issue.message })}</li>
        ))}
        {total > issues.length ? <li>{translate("t.etXAutreSLigneS", { a: total - issues.length })}</li> : null}
      </ul>
    </div>
  );
}
