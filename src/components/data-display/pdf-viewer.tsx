"use client";

import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { Download, Eye, Loader2, Minus, Plus } from "lucide-react";
import type { PDFDocumentProxy } from "pdfjs-dist";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent } from "@/components/ui/dialog";
import { Skeleton } from "@/components/ui/skeleton";
import { DialogFormFooter, DialogFormHeader } from "@/components/forms/dialog-form-chrome";
import { ErrorState } from "@/components/data-display/error-state";
import { ApiError } from "@/lib/http/api-error";
import { apiClient } from "@/lib/http/api-client";
import { downloadBlob } from "@/lib/export";
import { cn } from "@/lib/utils";
import { translate } from "@/i18n/translate";

/** Un PDF servi par l'API. Avec `body`, il est généré à la demande (aperçu avant émission). */
export interface PdfSource {
  title: string;
  fileName: string;
  path: string;
  body?: unknown;
}

const load = ({ path, body }: PdfSource) => apiClient.pdf(path, body);

/** Lecteur de PDF de l'application : charge le document et l'affiche page par page. */
export function PdfPreview({ source, className }: { source: PdfSource; className?: string }) {
  const query = useQuery({
    queryKey: ["pdf", source.path, source.body],
    queryFn: () => load(source),
    // Le document affiché reste en place pendant qu'on recalcule le suivant.
    placeholderData: keepPreviousData,
    gcTime: 0,
    staleTime: Infinity,
    retry: false,
  });

  return (
    <div className={cn("flex flex-col overflow-hidden rounded-[12px] border border-border bg-background", className)} aria-busy={query.isFetching}>
      {query.isError ? (
        <div className="overflow-y-auto p-4">
          <ErrorState error={query.error} onRetry={() => query.refetch()} />
        </div>
      ) : (
        <PdfPages data={query.data} title={source.title} busy={query.isFetching} />
      )}
    </div>
  );
}

const ZOOMS = [0.5, 0.75, 1, 1.25, 1.5, 2, 3];

function PdfPages({ data, title, busy }: { data: Blob | undefined; title: string; busy: boolean }) {
  const scroller = useRef<HTMLDivElement>(null);
  const [pdf, setPdf] = useState<{ document: PDFDocumentProxy; ratio: number } | null>(null);
  const [unreadable, setUnreadable] = useState(false);
  const [width, setWidth] = useState(0);
  const [zoom, setZoom] = useState(1);
  const [page, setPage] = useState(1);

  useEffect(() => {
    if (!data) return;
    let cancelled = false;
    let close = () => {};
    (async () => {
      const pdfjs = await import("pdfjs-dist/legacy/build/pdf.mjs");
      pdfjs.GlobalWorkerOptions.workerSrc = new URL("pdfjs-dist/legacy/build/pdf.worker.min.mjs", import.meta.url).toString();
      const content = await data.arrayBuffer();
      if (cancelled) return;
      const task = pdfjs.getDocument({ data: content });
      close = () => void task.destroy();
      const document = await task.promise;
      const { width: w, height: h } = (await document.getPage(1)).getViewport({ scale: 1 });
      if (cancelled) return;
      setUnreadable(false);
      setPdf({ document, ratio: h / w });
    })().catch(() => {
      if (!cancelled) setUnreadable(true);
    });
    return () => {
      cancelled = true;
      close();
    };
  }, [data]);

  useEffect(() => {
    const element = scroller.current;
    if (!element) return;
    const observer = new ResizeObserver(([entry]) => setWidth(Math.floor(entry.contentRect.width)));
    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  // Écouteur natif : React ne permet pas d'empêcher ici le zoom du navigateur.
  const pointer = useRef<{ x: number; y: number; zoom: number } | null>(null);
  useEffect(() => {
    const element = scroller.current;
    if (!element) return;
    function onWheel(event: WheelEvent) {
      if (!event.ctrlKey && !event.metaKey) return;
      event.preventDefault();
      const box = element!.getBoundingClientRect();
      const delta = event.deltaMode === WheelEvent.DOM_DELTA_LINE ? event.deltaY * 33 : event.deltaY;
      setZoom((current) => {
        pointer.current = { x: event.clientX - box.left, y: event.clientY - box.top, zoom: pointer.current?.zoom ?? current };
        const next = Math.min(ZOOMS[ZOOMS.length - 1], Math.max(ZOOMS[0], current * Math.exp(-delta / 600)));
        return Math.round(next * 100) / 100;
      });
    }
    element.addEventListener("wheel", onWheel, { passive: false });
    return () => element.removeEventListener("wheel", onWheel);
  }, []);

  // Le point sous le pointeur reste en place.
  useLayoutEffect(() => {
    const element = scroller.current;
    const from = pointer.current;
    pointer.current = null;
    if (!element || !from) return;
    const factor = zoom / from.zoom;
    element.scrollLeft = (element.scrollLeft + from.x) * factor - from.x;
    element.scrollTop = (element.scrollTop + from.y) * factor - from.y;
  }, [zoom]);

  const total = pdf?.document.numPages ?? 0;
  const smaller = ZOOMS.filter((value) => value < zoom).at(-1);
  const larger = ZOOMS.find((value) => value > zoom);

  function trackPage() {
    const element = scroller.current;
    if (!element) return;
    const middle = element.scrollTop + element.clientHeight / 2;
    const pages = Array.from(element.querySelectorAll<HTMLElement>("[data-page]"));
    setPage(Math.max(1, pages.filter((node) => node.offsetTop <= middle).length));
  }

  return (
    <>
      <div className="flex min-h-11 shrink-0 items-center gap-1 border-b border-border bg-surface px-3">
        <span className="mr-auto text-[12.5px] font-medium tabular-nums text-muted-foreground" role="status">
          {total === 0 || busy ? translate("pdf.loading") : translate("pdf.page", { x: Math.min(page, total), total })}
        </span>
        <span className="mr-2 hidden text-xs text-muted-foreground xl:inline">{translate("pdf.wheelHint")}</span>
        {busy ? <Loader2 aria-hidden className="mr-2 h-4 w-4 animate-spin text-muted-foreground" /> : null}
        <Button type="button" variant="ghost" size="icon" title={translate("pdf.zoomOut")} aria-label={translate("pdf.zoomOut")} disabled={!smaller} onClick={() => smaller && setZoom(smaller)}>
          <Minus className="h-4 w-4" />
        </Button>
        <button type="button" title={translate("pdf.fit")} onClick={() => setZoom(1)} className="h-8 min-w-14 rounded-lg text-[12.5px] font-semibold tabular-nums text-foreground hover:bg-background">
          {Math.round(zoom * 100)} %
        </button>
        <Button type="button" variant="ghost" size="icon" title={translate("pdf.zoomIn")} aria-label={translate("pdf.zoomIn")} disabled={!larger} onClick={() => larger && setZoom(larger)}>
          <Plus className="h-4 w-4" />
        </Button>
      </div>
      <div ref={scroller} onScroll={trackPage} tabIndex={0} role="region" aria-label={title} className="relative min-h-0 flex-1 overflow-auto p-3 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-accent sm:p-4">
        {unreadable ? (
          <p className="px-6 py-12 text-center text-sm text-muted-foreground">{translate("pdf.unreadable")}</p>
        ) : !pdf || width === 0 ? (
          <Skeleton className="mx-auto aspect-[1/1.41] w-full" />
        ) : (
          <div className="mx-auto w-fit space-y-4">
            {Array.from({ length: total }, (_, index) => (
              <PdfPage key={index} pdf={pdf.document} number={index + 1} width={Math.round(width * zoom)} ratio={pdf.ratio} label={`${title}, ${translate("pdf.page", { x: index + 1, total })}`} />
            ))}
          </div>
        )}
      </div>
    </>
  );
}

/** Une page, dessinée quand elle approche de la zone visible. */
function PdfPage({ pdf, number, width, ratio, label }: { pdf: PDFDocumentProxy; number: number; width: number; ratio: number; label: string }) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const [near, setNear] = useState(false);

  useEffect(() => {
    if (!canvas.current) return;
    const observer = new IntersectionObserver(([entry]) => entry.isIntersecting && setNear(true), { rootMargin: "800px" });
    observer.observe(canvas.current);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (!near) return;
    let cancelled = false;
    let stop = () => {};
    (async () => {
      const page = await pdf.getPage(number);
      if (cancelled) return;
      const natural = page.getViewport({ scale: 1 });
      const viewport = page.getViewport({ scale: (width / natural.width) * Math.min(window.devicePixelRatio || 1, 2) });
      // Dessinée à part puis recopiée : la page affichée ne clignote pas.
      const draft = document.createElement("canvas");
      draft.width = Math.floor(viewport.width);
      draft.height = Math.floor(viewport.height);
      const task = page.render({ canvas: draft, viewport });
      stop = () => task.cancel();
      await task.promise;
      const target = canvas.current;
      if (cancelled || !target) return;
      target.width = draft.width;
      target.height = draft.height;
      target.style.height = `${(width * natural.height) / natural.width}px`;
      target.getContext("2d")?.drawImage(draft, 0, 0);
    })().catch(() => {
      // Rendu annulé : une autre taille ou un autre document prend la suite.
    });
    return () => {
      cancelled = true;
      stop();
    };
  }, [near, pdf, number, width]);

  return <canvas ref={canvas} data-page={number} role="img" aria-label={label} className="block bg-white shadow-[0_1px_4px_rgba(0,0,0,0.18)]" style={{ width, height: width * ratio }} />;
}

export function PdfDialog({ source, onClose }: { source: PdfSource | null; onClose: () => void }) {
  return (
    <Dialog open={Boolean(source)} onOpenChange={(open) => !open && onClose()}>
      {source ? (
        <DialogContent className="max-w-[920px]">
          <DialogFormHeader title={source.title} />
          <div className="p-3 sm:p-4">
            <PdfPreview source={source} className="h-[calc(100dvh-16rem)] min-h-[320px] w-full" />
          </div>
          <DialogFormFooter>
            <Button type="button" variant="outline" onClick={onClose}>
              {translate("action.close")}
            </Button>
            <DownloadPdfButton source={source} withLabel />
          </DialogFormFooter>
        </DialogContent>
      ) : null}
    </Dialog>
  );
}

function DownloadPdfButton({ source, withLabel = false }: { source: PdfSource; withLabel?: boolean }) {
  const [pending, setPending] = useState(false);

  async function download() {
    setPending(true);
    await load(source)
      .then((blob) => downloadBlob(source.fileName, blob))
      .catch((error) => toast.error(error instanceof ApiError ? error.message : translate("pdf.failed")));
    setPending(false);
  }

  return (
    <Button
      type="button"
      variant={withLabel ? "default" : "ghost"}
      size={withLabel ? "default" : "icon"}
      title={translate("pdf.download")}
      aria-label={translate("pdf.download")}
      loading={pending}
      onClick={download}
    >
      {pending ? null : <Download className="h-4 w-4" />}
      {withLabel ? translate("pdf.download") : null}
    </Button>
  );
}

/** Boutons « Aperçu » et « Télécharger » d'une ligne de liste. */
export function PdfActions({ source }: { source: PdfSource }) {
  const [open, setOpen] = useState(false);

  return (
    <>
      <Button type="button" variant="ghost" size="icon" title={translate("pdf.preview")} aria-label={translate("pdf.preview")} onClick={() => setOpen(true)}>
        <Eye className="h-4 w-4" />
      </Button>
      <DownloadPdfButton source={source} />
      <PdfDialog source={open ? source : null} onClose={() => setOpen(false)} />
    </>
  );
}
