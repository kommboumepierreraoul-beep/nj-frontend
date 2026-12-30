/**
 * Chemins de l'API nj-backend, relatifs à `env.NEXT_PUBLIC_API_BASE_URL`
 * (qui inclut déjà `/api`). Aucune URL en dur ailleurs dans le code — un
 * changement de route côté backend se corrige à un seul endroit.
 *
 * Seul le module `auth` est renseigné pour l'instant (bases du projet). Les
 * autres modules suivent exactement le même schéma : un objet
 * `endpoints.<module>` ajouté ici au moment de construire ce module,
 * construit à partir de la spec correspondante (Doc/spec_pages_*.md) et des
 * fichiers routes/*.php réels — jamais deviné.
 */
export const endpoints = {
  auth: {
    login: "/auth/login",
    demo: "/auth/demo",
    googleRedirect: "/auth/google/redirect",
    googleCallback: "/auth/google/callback",
    forgotPassword: "/auth/forgot-password",
    resetPassword: "/auth/reset-password",
    me: "/auth/me",
    logout: "/auth/logout",
    logoutAll: "/auth/logout-all",
    changePassword: "/auth/change-password",
    sessions: "/auth/sessions",
    revokeSession: (tokenId: string) => `/auth/sessions/${tokenId}`,
    invitations: "/auth/invitations",
    acceptInvitation: (id: string) => `/auth/invitations/${id}/accept`,
    declineInvitation: (id: string) => `/auth/invitations/${id}/decline`,
  },

  /** Composant transverse « Pièces jointes » (Doc/spec_pages_produits.md § Composant transverse). */
  attachments: {
    base: "/attachments",
    detail: (id: string) => `/attachments/${id}`,
    pdf: (id: string) => `/attachments/${id}/pdf`,
  },

  dashboard: {
    summary: "/dashboard/summary",
    pendingSalesOrders: "/dashboard/pending-sales-orders",
  },

  /** Référentiels transverses (Doc/spec_pages_clients.md § Conventions générales). */
  referenceData: {
    countries: "/countries",
    currencies: "/currencies",
    units: "/units",
  },

  /** Paramètres → Entreprise (Doc/design_system_maquette_complete.md § 5.10 / § 8.2 — API livrée 2026-09-03). */
  company: {
    settings: "/company-settings",
    settingsLogo: "/company-settings/logo",
    paymentMethods: "/company-payment-methods",
    paymentMethodDetail: (id: string) => `/company-payment-methods/${id}`,
    currencies: "/currencies",
    currencyExchangeRates: (id: string) => `/currencies/${id}/exchange-rates`,
    exchangeSettings: "/exchange-settings",
    exchangeSettingDetail: (id: string) => `/exchange-settings/${id}`,
    exchangeQuote: "/exchange-quote",
  },

  clients: {
    categories: "/client-categories",
    categoryDetail: (id: string) => `/client-categories/${id}`,
    contactChannels: "/contact-channel-types",
    contactChannelDetail: (id: string) => `/contact-channel-types/${id}`,
    base: "/clients",
    detail: (id: string) => `/clients/${id}`,
    status: (id: string) => `/clients/${id}/status`,
    valueSegment: (id: string) => `/clients/${id}/value-segment`,
    contacts: (clientId: string) => `/clients/${clientId}/contacts`,
    contactDetail: (clientId: string, contactId: string) => `/clients/${clientId}/contacts/${contactId}`,
  },

  products: {
    categories: "/product-categories",
    categoryDetail: (id: string) => `/product-categories/${id}`,
    base: "/products",
    export: "/products/export",
    importTemplate: "/products/import-template",
    import: "/products/import",
    detail: (id: string) => `/products/${id}`,
    variants: (productId: string) => `/products/${productId}/variants`,
    variantDetail: (productId: string, variantId: string) => `/products/${productId}/variants/${variantId}`,
    variantSuppliers: (variantId: string) => `/product-variants/${variantId}/suppliers`,
    variantSupplierDetail: (variantId: string, linkId: string) => `/product-variants/${variantId}/suppliers/${linkId}`,
    variantPriceHistory: (variantId: string) => `/product-variants/${variantId}/price-history`,
  },

  suppliers: {
    base: "/suppliers",
    detail: (id: string) => `/suppliers/${id}`,
    verify: (id: string) => `/suppliers/${id}/verify`,
    blacklist: (id: string) => `/suppliers/${id}/blacklist`,
    contacts: (supplierId: string) => `/suppliers/${supplierId}/contacts`,
    contactDetail: (supplierId: string, contactId: string) => `/suppliers/${supplierId}/contacts/${contactId}`,
  },

  salesOrders: {
    base: "/sales-orders",
    detail: (id: string) => `/sales-orders/${id}`,
    status: (id: string) => `/sales-orders/${id}/status`,
    items: (id: string) => `/sales-orders/${id}/items`,
    itemDetail: (id: string, itemId: string) => `/sales-orders/${id}/items/${itemId}`,
    payments: (id: string) => `/sales-orders/${id}/payments`,
    voidPayment: (id: string, paymentId: string) => `/sales-orders/${id}/payments/${paymentId}/void`,
    statusHistory: (id: string) => `/sales-orders/${id}/status-history`,
    /** Doc/spec_pages_factures.md § 1 — historique unifié PROFORMA/FACTURE/AVOIR, remplace l'usage exclusif de `proformas`. */
    invoices: (id: string) => `/sales-orders/${id}/invoices`,
    proformas: (id: string) => `/sales-orders/${id}/proformas`,
    emitProforma: (id: string) => `/sales-orders/${id}/proforma`,
    previewProforma: (id: string) => `/sales-orders/${id}/proforma/preview`,
    /** Valeurs par défaut de la proforma comparative (arguments par variante + notes société). */
    proformaDefaults: (id: string) => `/sales-orders/${id}/proforma-defaults`,
  },

  /** Doc/design_system_maquette_complete.md § 6.2 — registre transverse des paiements, toutes commandes confondues. */
  salesOrderPayments: {
    base: "/sales-order-payments",
  },

  /** Doc/spec_pages_commandes.md § 3 — Paramètres → Commissions. */
  commissionRules: {
    base: "/commission-rules",
    detail: (id: string) => `/commission-rules/${id}`,
  },

  /** Doc/spec_pages_factures.md § 2 — Paramètres → Tarifs de transport. */
  shippingRates: {
    base: "/shipping-rates",
    detail: (id: string) => `/shipping-rates/${id}`,
  },

  /** Doc/spec_pages_factures.md § 1 — historique/émission de documents, rattaché à un document précis (pas à une commande). */
  invoices: {
    /** Registre transverse des documents, toutes commandes confondues (page « Factures »). */
    registry: "/invoices",
    detail: (id: string) => `/invoices/${id}`,
    pdf: (id: string) => `/invoices/${id}/pdf`,
    creditNotes: (id: string) => `/invoices/${id}/credit-notes`,
    payments: (id: string) => `/invoices/${id}/payments`,
    /** Doc/communication_whatsapp_manuelle.md § 6 — envoi manuel, jamais planifié. */
    sendWhatsapp: (id: string) => `/invoices/${id}/send-whatsapp`,
    relanceWhatsapp: (id: string) => `/invoices/${id}/relance-whatsapp`,
  },

  /** Doc/spec_pages_utilisateurs.md § 4/§7 — Gestion des utilisateurs (ADMIN/SUPER_ADMIN). Utilisé aussi en bootstrap minimal par le sélecteur « Auteur » du journal d'audit. */
  platform: {
    organizations: "/platform/organizations",
    organizationDetail: (id: string) => `/platform/organizations/${id}`,
    organizationOwners: (id: string) => `/platform/organizations/${id}/owners`,
    organizationOwnerAccess: (id: string) => `/platform/organizations/${id}/owners/resend`,
    overview: "/platform/overview",
    accounts: "/platform/accounts",
    admins: "/platform/admins",
    services: "/platform/services",
    accountStatus: (id: string) => `/platform/accounts/${id}/status`,
    currencies: "/platform/currencies",
    currencyDetail: (id: string) => `/platform/currencies/${id}`,
    auditLogs: "/platform/audit-logs",
    systemTraces: "/platform/system-traces",
  },
  users: {
    base: "/users",
    detail: (id: string) => `/users/${id}`,
    status: (id: string) => `/users/${id}/status`,
    invitations: "/invitations",
    invitationDetail: (id: string) => `/invitations/${id}`,
  },

  /** Doc/spec_pages_audit.md § 1 — journal d'activité transversal, lecture seule. */
  audit: {
    base: "/audit-logs",
    detail: (id: string) => `/audit-logs/${id}`,
  },

  /** Doc/spec_pages_notifications.md — ressource personnelle, aucune permission de rôle. */
  notifications: {
    base: "/notifications",
    unreadCount: "/notifications/unread-count",
    markRead: (id: string) => `/notifications/${id}/read`,
    markAllRead: "/notifications/read-all",
  },
  notificationPreferences: {
    base: "/notification-preferences",
  },
} as const;
