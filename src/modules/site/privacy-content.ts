import type { Locale } from "@/i18n/locale";

/** Un texte est un paragraphe ; une liste contient des lignes, ou des couples « intitulé, détail ». */
export type PrivacyBlock = string | (string | [string, string])[];
type PrivacyContent = { lead: string; updated: string; sections: { title: string; blocks: PrivacyBlock[] }[] };

export const PRIVACY: Record<Locale, PrivacyContent> = {
  fr: {
    lead: "Quelles données la plateforme NJ Global Trade utilise, pourquoi, et quels sont vos droits.",
    updated: "Dernière mise à jour : 22 décembre 2026",
    sections: [
      {
        title: "1. Responsable du traitement",
        blocks: [
          "NJ Global Trade Co., Ltd. est responsable du traitement des données collectées via la plateforme NJ Global Trade.",
          "Adresse de contact : contact@njglobaltrade.com.",
          "La plateforme est un logiciel en ligne destiné aux agences de sourcing, pour gérer leurs activités commerciales, leurs achats, leurs ventes et leurs opérations administratives.",
        ],
      },
      {
        title: "2. Données collectées",
        blocks: [
          "Selon votre utilisation de la plateforme, nous pouvons traiter :",
          [
            ["Compte utilisateur", "nom, adresse email, rôle, permissions, statut du compte et méthode de connexion."],
            ["Authentification", "identifiants techniques, jetons de session, historique de connexion et informations fournies par Google lorsque vous utilisez Google OAuth."],
            ["Données commerciales", "clients, fournisseurs, contacts, produits, variantes, demandes de prix, commandes, factures, paiements, devises et tarifs de transport."],
            ["Documents et fichiers", "pièces jointes, logos, documents commerciaux et informations figurant dans les fichiers téléversés."],
            ["Notifications et activité", "notifications internes, préférences de notification, traces d'audit et événements nécessaires à la sécurité."],
            ["Données techniques", "informations nécessaires au fonctionnement, à la sécurité, au diagnostic et à la prévention des abus."],
          ],
          "Nous ne demandons pas de données sensibles pour utiliser les fonctions normales de la plateforme. Évitez d'insérer de telles données dans les champs libres ou les pièces jointes.",
        ],
      },
      {
        title: "3. Finalités et bases d'utilisation",
        blocks: [
          "Les données sont utilisées pour :",
          [
            "créer, administrer et sécuriser les comptes utilisateurs ;",
            "fournir les fonctions de gestion commerciale et documentaire ;",
            "générer les devis, proformas, factures, avoirs, reçus et rapports ;",
            "envoyer les invitations, liens de réinitialisation et notifications demandées ;",
            "gérer les permissions, les préférences et les sessions ;",
            "détecter les erreurs, les connexions anormales et les abus ;",
            "conserver les preuves nécessaires à la traçabilité des opérations et au respect des obligations applicables.",
          ],
          "Les traitements reposent selon les cas sur l'exécution du service demandé, la gestion de la relation professionnelle, les obligations légales, la sécurité du service ou votre consentement lorsqu'il est requis.",
        ],
      },
      {
        title: "4. Partage et prestataires",
        blocks: [
          "Chaque organisation n'accède qu'à ses propres données, et ses membres selon leur rôle et leurs permissions. Les données peuvent être traitées par les prestataires techniques nécessaires au fonctionnement de la plateforme :",
          [
            ["Neon", "hébergement de la base de données PostgreSQL ;"],
            ["Render", "hébergement et exécution de l'API backend ;"],
            ["Vercel", "hébergement de l'interface frontend ;"],
            ["Brevo", "envoi des emails transactionnels et, lorsque configuré, des communications prévues par l'application ;"],
            ["Google", "authentification Google OAuth lorsque vous choisissez cette méthode de connexion."],
          ],
          "Ces prestataires agissent dans le cadre de leurs services et peuvent traiter certaines données depuis des pays différents de votre pays de résidence. Nous ne vendons pas les données personnelles.",
        ],
      },
      {
        title: "5. Conservation",
        blocks: [
          "Les données de compte et les données commerciales sont conservées pendant la durée nécessaire à la gestion de la relation professionnelle, puis pendant les durées imposées ou permises par les obligations légales et la défense des droits.",
          "Les liens de réinitialisation expirent après 60 minutes. Une session est prolongée à chaque utilisation et expire après 30 jours sans activité.",
          "Les journaux d'audit et de sécurité peuvent être conservés plus longtemps lorsque cela est nécessaire pour établir, exercer ou défendre un droit.",
        ],
      },
      {
        title: "6. Sécurité",
        blocks: [
          "Nous mettons en œuvre des mesures techniques et organisationnelles adaptées : contrôle d'accès par rôles et permissions, limitation des tentatives de connexion, verrouillage temporaire après plusieurs échecs, chiffrement des communications via HTTPS, hachage des mots de passe, expiration des jetons et journalisation des opérations sensibles.",
          "Aucun service en ligne ne peut toutefois garantir une sécurité absolue. En cas de suspicion d'accès non autorisé, contactez immédiatement l'administrateur de votre organisation.",
        ],
      },
      {
        title: "7. Cookies et stockage local",
        blocks: [
          "L'interface utilise le stockage local du navigateur pour conserver la session d'authentification, les préférences de thème et la langue. Ces éléments sont nécessaires au fonctionnement de l'application.",
          "Vous pouvez les supprimer depuis les réglages de votre navigateur, mais cela vous déconnectera et réinitialisera certaines préférences. La plateforme n'utilise pas de cookies publicitaires pour suivre votre activité à des fins commerciales.",
        ],
      },
      {
        title: "8. Vos droits",
        blocks: [
          "Selon la réglementation applicable, vous pouvez demander l'accès, la rectification, la suppression, la limitation ou la portabilité de vos données, ainsi que vous opposer à certains traitements ou retirer un consentement lorsque le traitement repose sur celui-ci.",
          "Pour exercer vos droits, écrivez à contact@njglobaltrade.com en indiquant votre identité, votre organisation et l'objet de la demande. Nous pouvons demander une vérification d'identité avant de traiter la demande.",
          "Vous pouvez également introduire une réclamation auprès de l'autorité de protection des données compétente dans votre pays.",
        ],
      },
      {
        title: "9. Mineurs",
        blocks: ["La plateforme est un outil professionnel et n'est pas destinée aux personnes qui n'ont pas l'âge légal requis pour utiliser ce type de service."],
      },
      {
        title: "10. Modifications",
        blocks: [
          "Cette politique peut être mise à jour pour refléter l'évolution de la plateforme, des prestataires ou des obligations applicables. La date de dernière mise à jour est indiquée en haut de cette page. En cas de changement important, une information pourra être affichée dans l'application ou envoyée aux administrateurs.",
        ],
      },
    ],
  },
  en: {
    lead: "What data the NJ Global Trade platform uses, why, and what your rights are.",
    updated: "Last updated: 22 December 2026",
    sections: [
      {
        title: "1. Data controller",
        blocks: [
          "NJ Global Trade Co., Ltd. is the controller of the data collected through the NJ Global Trade platform.",
          "Contact address: contact@njglobaltrade.com.",
          "The platform is online software for sourcing agencies to manage their commercial activity, purchases, sales and administrative operations.",
        ],
      },
      {
        title: "2. Data collected",
        blocks: [
          "Depending on how you use the platform, we may process:",
          [
            ["User account", "name, email address, role, permissions, account status and sign-in method."],
            ["Authentication", "technical identifiers, session tokens, sign-in history and information provided by Google when you use Google OAuth."],
            ["Business data", "clients, suppliers, contacts, products, variants, price requests, orders, invoices, payments, currencies and shipping rates."],
            ["Documents and files", "attachments, logos, business documents and information contained in uploaded files."],
            ["Notifications and activity", "internal notifications, notification preferences, audit trails and events needed for security."],
            ["Technical data", "information needed for operation, security, diagnosis and abuse prevention."],
          ],
          "We do not ask for sensitive data to use the platform's normal features. Avoid entering such data in free-text fields or attachments.",
        ],
      },
      {
        title: "3. Purposes and legal bases",
        blocks: [
          "The data is used to:",
          [
            "create, administer and secure user accounts;",
            "provide the business and document management features;",
            "generate quotes, proformas, invoices, credit notes, receipts and reports;",
            "send invitations, reset links and requested notifications;",
            "manage permissions, preferences and sessions;",
            "detect errors, unusual sign-ins and abuse;",
            "keep the evidence needed to trace operations and meet applicable obligations.",
          ],
          "Depending on the case, processing relies on performance of the requested service, management of the professional relationship, legal obligations, security of the service, or your consent where required.",
        ],
      },
      {
        title: "4. Sharing and providers",
        blocks: [
          "Each organisation can access only its own data, and its members according to their role and permissions. Data may be processed by the technical providers needed to run the platform:",
          [
            ["Neon", "hosting of the PostgreSQL database;"],
            ["Render", "hosting and running of the backend API;"],
            ["Vercel", "hosting of the frontend interface;"],
            ["Brevo", "sending of transactional emails and, where configured, of the communications the application provides for;"],
            ["Google", "Google OAuth authentication when you choose this sign-in method."],
          ],
          "These providers act within the scope of their services and may process some data from countries other than your country of residence. We do not sell personal data.",
        ],
      },
      {
        title: "5. Retention",
        blocks: [
          "Account data and business data are kept for as long as needed to manage the professional relationship, then for the periods required or allowed by legal obligations and the defence of rights.",
          "Reset links expire after 60 minutes. A session is extended each time it is used and expires after 30 days without activity.",
          "Audit and security logs may be kept longer where needed to establish, exercise or defend a right.",
        ],
      },
      {
        title: "6. Security",
        blocks: [
          "We apply appropriate technical and organisational measures: access control by roles and permissions, limits on sign-in attempts, temporary lockout after several failures, encryption of communications over HTTPS, password hashing, token expiry and logging of sensitive operations.",
          "No online service can, however, guarantee absolute security. If you suspect unauthorised access, contact your organisation's administrator immediately.",
        ],
      },
      {
        title: "7. Cookies and local storage",
        blocks: [
          "The interface uses the browser's local storage to keep the authentication session, theme preferences and language. These items are necessary for the application to work.",
          "You can delete them from your browser settings, but this will sign you out and reset some preferences. The platform does not use advertising cookies to track your activity for commercial purposes.",
        ],
      },
      {
        title: "8. Your rights",
        blocks: [
          "Depending on applicable regulations, you may request access to, correction, deletion, restriction or portability of your data, object to certain processing, or withdraw consent where processing relies on it.",
          "To exercise your rights, write to contact@njglobaltrade.com stating your identity, your organisation and the subject of your request. We may ask for identity verification before handling the request.",
          "You may also lodge a complaint with the competent data protection authority in your country.",
        ],
      },
      {
        title: "9. Minors",
        blocks: ["The platform is a professional tool and is not intended for people who are below the legal age required to use this type of service."],
      },
      {
        title: "10. Changes",
        blocks: [
          "This policy may be updated to reflect changes in the platform, its providers or applicable obligations. The date of the last update is shown at the top of this page. In the event of a significant change, a notice may be displayed in the application or sent to administrators.",
        ],
      },
    ],
  },
};
