"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { companyApi } from "../api/company.api";
import { ApiError } from "@/lib/http/api-error";
import type { CompanyPaymentMethodPayload, CompanySettingsPayload, ExchangeRatePayload, ExchangeSettingPayload } from "../types";
import { translate } from "@/i18n/translate";

const SETTINGS_KEY = ["company", "settings"] as const;
const METHODS_KEY = ["company", "payment-methods"] as const;
const CURRENCIES_KEY = ["company", "currencies"] as const;
const EXCHANGE_SETTINGS_KEY = ["company", "exchange-settings"] as const;
const EXCHANGE_QUOTE_KEY = ["company", "exchange-quote"] as const;

function onErr(fallback: string) {
  return (error: unknown) => toast.error(error instanceof ApiError ? error.message : fallback);
}

// --- Identité de l'entreprise ---

export function useCompanySettings() {
  return useQuery({ queryKey: SETTINGS_KEY, queryFn: () => companyApi.settings(), select: (d) => d.data });
}

export function useUpdateCompanySettings() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ payload, logo }: { payload: CompanySettingsPayload; logo?: File | null }) =>
      logo ? companyApi.updateSettingsWithLogo(payload, logo) : companyApi.updateSettings(payload),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: SETTINGS_KEY });
      // Le logo est aussi dans le menu.
      qc.invalidateQueries({ queryKey: ["auth", "me"] });
      toast.success(translate("toast.parametresSocieteMisAJour"));
    },
    onError: onErr(translate("toast.miseAJourImpossible")),
  });
}

export function useRemoveCompanyLogo() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: () => companyApi.removeLogo(),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: SETTINGS_KEY });
      // Le logo est aussi dans le menu.
      qc.invalidateQueries({ queryKey: ["auth", "me"] });
      toast.success(translate("toast.logoSupprime"));
    },
    onError: onErr(translate("toast.suppressionImpossible")),
  });
}

// --- Moyens de paiement ---

export function useCompanyPaymentMethods() {
  return useQuery({ queryKey: METHODS_KEY, queryFn: () => companyApi.paymentMethods(), select: (d) => d.data });
}

export function useCompanyPaymentMethodMutations() {
  const qc = useQueryClient();
  const invalidate = () => qc.invalidateQueries({ queryKey: METHODS_KEY });

  return {
    create: useMutation({
      mutationFn: (payload: CompanyPaymentMethodPayload) => companyApi.createPaymentMethod(payload),
      onSuccess: () => {
        invalidate();
        toast.success(translate("toast.moyenDePaiementCree"));
      },
      onError: onErr(translate("toast.creationImpossible")),
    }),
    update: useMutation({
      mutationFn: ({ id, payload }: { id: string; payload: Partial<CompanyPaymentMethodPayload> }) =>
        companyApi.updatePaymentMethod(id, payload),
      onSuccess: () => {
        invalidate();
        toast.success(translate("toast.moyenDePaiementMisAJour"));
      },
      onError: onErr(translate("toast.miseAJourImpossible")),
    }),
    remove: useMutation({
      mutationFn: (id: string) => companyApi.deletePaymentMethod(id),
      onSuccess: () => {
        invalidate();
        toast.success(translate("toast.moyenDePaiementSupprime"));
      },
      onError: onErr(translate("toast.suppressionImpossible")),
    }),
  };
}

// --- Devises ---

export function useAdminCurrencies() {
  return useQuery({ queryKey: CURRENCIES_KEY, queryFn: () => companyApi.currencies(), select: (d) => d.data });
}

export function useAddExchangeRate() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, payload }: { id: string; payload: ExchangeRatePayload }) => companyApi.addExchangeRate(id, payload),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: CURRENCIES_KEY });
      qc.invalidateQueries({ queryKey: ["reference-data", "currencies"] });
      qc.invalidateQueries({ queryKey: EXCHANGE_QUOTE_KEY });
      toast.success(translate("toast.tauxDeChangeEnregistre"));
    },
    onError: onErr(translate("toast.enregistrementImpossible")),
  });
}

// --- Taux pratiqués ---

export function useExchangeSettings() {
  return useQuery({ queryKey: EXCHANGE_SETTINGS_KEY, queryFn: () => companyApi.exchangeSettings(), select: (d) => d.data });
}

export function useExchangeSettingMutations() {
  const qc = useQueryClient();
  const succeed = (key: string) => () => {
    qc.invalidateQueries({ queryKey: EXCHANGE_SETTINGS_KEY });
    qc.invalidateQueries({ queryKey: EXCHANGE_QUOTE_KEY });
    toast.success(translate(key));
  };

  return {
    save: useMutation({
      mutationFn: ({ id, payload }: { id?: string; payload: ExchangeSettingPayload }) => (id ? companyApi.updateExchangeSetting(id, payload) : companyApi.createExchangeSetting(payload)),
      onSuccess: succeed("exchange.saved"),
      onError: onErr(translate("toast.enregistrementImpossible")),
    }),
    remove: useMutation({ mutationFn: (id: string) => companyApi.deleteExchangeSetting(id), onSuccess: succeed("exchange.deleted"), onError: onErr(translate("toast.suppressionImpossible")) }),
  };
}

/** Taux d'achat proposé pour une ligne ; aucune demande à devise identique. */
export function usePurchaseQuote(from?: string, to?: string, clientId?: string) {
  return useQuery({
    queryKey: [...EXCHANGE_QUOTE_KEY, from, to, clientId],
    queryFn: () => companyApi.purchaseQuote({ from: from ?? "", to: to ?? "", client_id: clientId }),
    select: (d) => d.data,
    enabled: Boolean(from && to && from !== to),
  });
}
