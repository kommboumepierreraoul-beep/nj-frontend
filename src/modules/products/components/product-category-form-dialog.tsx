"use client";

import { useEffect, useState } from "react";
import { Controller, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Dialog, DialogContent } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import { FormField, FormSection } from "@/components/forms/form-section";
import { HelpButton } from "@/components/forms/help-button";
import { DialogFormHeader, DialogFormFooter } from "@/components/forms/dialog-form-chrome";
import { ImageUploadField } from "@/components/forms/image-upload-field";
import { CategoryTreeSelect } from "./category-tree-select";
import { productCategorySchema, type ProductCategorySchema } from "../schemas/product-category.schema";
import { useCreateProductCategory, useProductCategories, useUpdateProductCategory } from "../hooks/use-product-categories";
import { slugify } from "@/lib/utils";
import { applyApiErrors } from "@/lib/http/form-errors";
import { useAuthStore } from "@/stores/auth.store";
import { rootCategory, suggestCategoryCode } from "../utils";
import type { ProductCategory } from "../types";
import { translate } from "@/i18n/translate";

const helpEntries = () => [
  { field: translate("field.categorieParente"), help: translate("t.laissezVidePourUneCategorieRacineUneCategorieNePeu") },
  { field: translate("field.codeDesReferences"), help: translate("t.aideCodeDesReferences") },
  { field: translate("field.slug"), help: translate("t.genereAutomatiquementDepuisLeNomModifiableDoitRest") },
  { field: translate("field.ordreDAffichage"), help: translate("t.determineLOrdreDansLArborescenceDuPlusPetitAuPlusGra") },
];

export function ProductCategoryFormDialog({
  open,
  onOpenChange,
  category,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  category?: ProductCategory | null;
}) {
  const isEdit = Boolean(category);
  const prefix = useAuthStore((state) => state.user?.organization?.document_prefix) ?? "…";
  const categories = useProductCategories();
  const createMutation = useCreateProductCategory();
  const updateMutation = useUpdateProductCategory();
  const isPending = createMutation.isPending || updateMutation.isPending;
  const [slugTouched, setSlugTouched] = useState(false);
  const [codeTouched, setCodeTouched] = useState(false);
  // Logo géré hors du formulaire react-hook-form/zod (fichier brut, pas une
  // chaîne validable) — voir le commentaire du schéma.
  const [image, setImage] = useState<File | null>(null);
  const [removeImage, setRemoveImage] = useState(false);

  const {
    register,
    handleSubmit,
    reset,
    watch,
    setValue,
    setError,
    control,
    formState: { errors },
  } = useForm<ProductCategorySchema>({
    resolver: zodResolver(productCategorySchema),
    defaultValues: { code: "", name: "", slug: "", description: "", is_active: true },
  });

  useEffect(() => {
    if (!open) return;
    setSlugTouched(Boolean(category));
    setCodeTouched(Boolean(category?.code));
    setImage(null);
    setRemoveImage(false);
    reset(
      category
        ? {
            parent_id: category.parent_id ?? undefined,
            code: category.code ?? "",
            name: category.name,
            slug: category.slug,
            description: category.description ?? "",
            sort_order: category.sort_order,
            is_active: category.is_active,
          }
        : { code: "", name: "", slug: "", description: "", is_active: true },
    );
  }, [open, category, reset]);

  const isActive = watch("is_active");
  const name = watch("name");
  const parentId = watch("parent_id");
  const root = rootCategory(categories.data ?? [], parentId);

  useEffect(() => {
    if (!slugTouched && name) setValue("slug", slugify(name));
  }, [name, slugTouched, setValue]);

  useEffect(() => {
    if (open && !codeTouched) setValue("code", suggestCategoryCode(name ?? "", (categories.data ?? []).map((item) => item.code)));
  }, [open, name, codeTouched, categories.data, setValue]);

  function onSubmit(values: ProductCategorySchema) {
    const onError = (error: unknown) => applyApiErrors(error, setError);
    const payload = { ...values, code: values.parent_id ? undefined : values.code?.toUpperCase(), parent_id: values.parent_id ?? "", description: values.description ?? "", image: image ?? undefined };
    if (isEdit && category) {
      updateMutation.mutate(
        { id: category.id, payload: { ...payload, remove_image: removeImage && !image } },
        { onSuccess: () => onOpenChange(false), onError },
      );
    } else {
      createMutation.mutate(payload, { onSuccess: () => onOpenChange(false), onError });
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-[600px]">
        <form onSubmit={handleSubmit(onSubmit)} className="flex min-h-0 flex-col">
          <DialogFormHeader
            title={isEdit ? translate("t.modifierLaCategorie") : translate("t.nouvelleCategorie")}
            actions={<HelpButton entries={helpEntries()} />}
            pending={isPending}
          />
          <div className="flex-1 space-y-5 overflow-y-auto px-6 py-5">
            <FormSection cols={2}>
              <FormField label={translate("field.categorieParente")} htmlFor="parent_id">
                <Controller
                  control={control}
                  name="parent_id"
                  render={({ field }) => (
                    <CategoryTreeSelect
                      id="parent_id"
                      categories={categories.data ?? []}
                      value={field.value}
                      onChange={field.onChange}
                      placeholder={translate("ph.categorieRacine")}
                      clearLabel={translate("t.aucuneRacine")}
                      excludeId={category?.id}
                    />
                  )}
                />
              </FormField>
              <FormField label={translate("field.ordreDAffichage")} htmlFor="sort_order">
                <Input id="sort_order" type="number" {...register("sort_order")} placeholder="0" />
              </FormField>
              <FormField label={translate("field.nom")} htmlFor="name" required error={errors.name?.message}>
                <Input id="name" {...register("name")} />
              </FormField>
              <FormField label={translate("field.slug")} htmlFor="slug" required error={errors.slug?.message}>
                <Input
                  id="slug"
                  {...register("slug")}
                  onChange={(event) => {
                    setSlugTouched(true);
                    register("slug").onChange(event);
                  }}
                />
              </FormField>
              {parentId ? (
                <p className="text-xs text-muted-foreground sm:col-span-2">
                  {root?.code ? translate("t.codeUtilise", { a: root.code, b: root.name }) : null}
                </p>
              ) : (
                <FormField
                  label={translate("field.codeDesReferences")}
                  htmlFor="code"
                  span={2}
                  error={errors.code?.message}
                  hint={category?.code ? translate("t.lesReferencesDejaCreeesNeChangentPas") : translate("t.exempleDeReference", { a: `${prefix}-PRO-${watch("code")?.toUpperCase() || "…"}-001` })}
                >
                  <Input
                    id="code"
                    maxLength={6}
                    className="uppercase"
                    {...register("code")}
                    onChange={(event) => {
                      setCodeTouched(true);
                      register("code").onChange(event);
                    }}
                  />
                </FormField>
              )}
            </FormSection>
            <FormField label={translate("field.description")} htmlFor="description">
              <Textarea id="description" {...register("description")} rows={3} />
            </FormField>
            <FormField label={translate("section.logo")}>
              <ImageUploadField
                value={image}
                onChange={(file) => {
                  setImage(file);
                  if (file) setRemoveImage(false);
                }}
                existingUrl={!removeImage ? category?.image_url ?? undefined : undefined}
                onRemoveExisting={() => setRemoveImage(true)}
              />
            </FormField>
            <div className="flex items-center justify-between rounded-[10px] border border-border px-3 py-2.5">
              <Label htmlFor="is_active">{translate("t.categorieActive")}</Label>
              <Switch id="is_active" checked={isActive} onCheckedChange={(value) => setValue("is_active", value)} />
            </div>
          </div>
          <DialogFormFooter>
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>{translate("action.cancel")}</Button>
            <Button type="submit" loading={isPending}>
              {isEdit ? translate("action.save") : translate("t.creer")}
            </Button>
          </DialogFormFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
