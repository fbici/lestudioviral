import type { Locale } from "../../lib/i18n";
type Section = { id: string; title: string; body: string };
type Document = { title: string; intro: string; sections: Section[] };
export type LegalKind = "legal" | "privacy" | "terms" | "cookies" | "purchases";
export const legalRoutes: Record<LegalKind, [string, string]> = {
  legal: ["/mentions-legales", "/en/legal"],
  privacy: ["/confidentialite", "/en/privacy"],
  terms: ["/conditions-utilisation", "/en/terms"],
  cookies: ["/cookies", "/en/cookies"],
  purchases: ["/informations-achats", "/en/purchases"],
};
const section = (id: string, title: string, body: string): Section => ({
  id,
  title,
  body,
});
const fr: Record<LegalKind, Document> = {
  legal: {
    title: "Mentions légales",
    intro:
      "L’identité de l’éditeur, les services techniques utilisés et les règles de publication, en toute transparence.",
    sections: [
      section(
        "editeur",
        "Éditeur & publication",
        "Le Studio Viral est le nom d’activité utilisé par SALAOU Souleyman Akorédé, qui exerce à titre individuel au Bénin. Il est responsable de la publication du site.\nContact professionnel : lestudioviral@gmail.com. Activités présentées : analyse et programmation, développement web et mobile, création de contenu et de produits numériques. Le site présente également l’univers Academi Digital.",
      ),
      section(
        "hebergement",
        "Hébergement & services techniques",
        "Le site et ses ressources sont hébergés via Cloudflare Workers et, pour les fichiers concernés, Cloudflare R2. Prestataire : Cloudflare, Inc., États-Unis ; informations et contact : https://www.cloudflare.com/. Les contenus et demandes de contact utilisent Supabase. Les notifications du formulaire sont transmises par Brevo vers la boîte professionnelle Gmail du studio. Ces prestataires peuvent traiter des données en dehors du Bénin ; voir la politique de confidentialité.",
      ),
      section(
        "propriete",
        "Créations & propriété intellectuelle",
        "Les textes, logiciels, éléments graphiques, visuels, identité du studio et autres créations sont protégés dans les limites des droits applicables et des licences des tiers. Leur publication ne transfère aucun droit d’exploitation. Une reproduction ou réutilisation au-delà des exceptions légales nécessite l’autorisation du titulaire concerné. Les marques, outils et projets de tiers restent la propriété de leurs titulaires ; leur mention ne signifie pas un partenariat. Les droits remis à un client sont ceux définis dans le contrat ou la licence applicable.",
      ),
      section(
        "liens",
        "Liens, signalements & actualisation",
        "Les boutiques Chariow, WhatsApp et les sites référencés sont des services distincts. Leurs contenus et conditions peuvent évoluer. Pour signaler un lien défectueux, une erreur, une atteinte à vos droits ou un contenu illicite, écrivez à lestudioviral@gmail.com en indiquant l’URL concernée et les éléments utiles. N’envoyez pas de document d’identité sans demande justifiée. Les informations du site peuvent être corrigées et mises à jour ; elles ne remplacent pas une proposition contractuelle.",
      ),
    ],
  },
  privacy: {
    title: "Confidentialité",
    intro:
      "Quelles informations sont utilisées, pourquoi elles le sont et comment exercer vos droits.",
    sections: [
      section(
        "responsable",
        "Qui est responsable ?",
        "SALAOU Souleyman Akorédé, exerçant à titre individuel au Bénin sous le nom Le Studio Viral, est responsable des traitements qu’il détermine pour ce site. Pour toute question ou demande relative à vos données : lestudioviral@gmail.com, avec l’objet « Données personnelles ». Le cadre applicable comprend notamment les règles béninoises de protection des données ; d’autres règles impératives peuvent s’appliquer selon la situation.",
      ),
      section(
        "collecte",
        "Les données concernées",
        "Le formulaire traite votre nom, votre e-mail, le type et l’objet de la demande, votre message, la langue, la date d’envoi et, si vous la renseignez, votre organisation. Les champs requis sont identifiés dans le formulaire ; sans eux, la demande ne peut pas être traitée par cet outil. Ne transmettez pas de mot de passe, de coordonnées bancaires ou de données sensibles inutiles.\nL’hébergeur et les outils de sécurité traitent aussi des informations techniques : adresse IP, navigateur, requêtes, événements et résultats du contrôle anti-spam. Les clés secrètes et jetons Turnstile ne sont pas publiés dans les journaux applicatifs du vérificateur ; cela n’exclut pas les journaux techniques propres aux prestataires.",
      ),
      section(
        "finalites",
        "Pourquoi ces données ?",
        "Les informations sont utilisées pour recevoir votre demande, y répondre, préparer un éventuel projet et suivre les échanges. Les traitements correspondent, selon le contexte, à votre démarche volontaire de contact, à des mesures précontractuelles demandées ou aux nécessités de sécurité du service, dans les conditions prévues par les règles applicables. La case du formulaire confirme votre accord pour l’utilisation des informations afin de répondre à votre demande ; elle n’est pas un abonnement commercial. Les données du formulaire ne sont pas destinées à être vendues ni à vous inscrire automatiquement à une liste marketing.",
      ),
      section(
        "destinataires",
        "Qui peut y accéder ?",
        "L’éditeur accède aux demandes pour leur suivi. Cloudflare assure l’hébergement, la diffusion, certains fichiers et le contrôle Turnstile ; Supabase héberge les contenus et les demandes ; Brevo transmet les notifications ; Google/Gmail permet leur réception et leur consultation. Les prestataires interviennent selon leurs services et documents contractuels. Les boutiques Chariow et WhatsApp traitent séparément les informations que vous leur fournissez lorsque vous quittez ce site. Aucune conformité ou certification particulière du studio n’est revendiquée du seul fait de leur utilisation.",
      ),
      section(
        "transferts",
        "Traitements internationaux",
        "Certains prestataires opèrent à l’international. La région Supabase, les lieux effectifs de traitement, les engagements contractuels et les formalités de transfert doivent être vérifiés dans les comptes du studio. L’utilisation du site ne vaut pas renonciation à vos droits et ne constitue pas, à elle seule, une garantie de conformité des transferts. Écrivez au studio pour obtenir les informations disponibles sur les prestataires et garanties applicables.",
      ),
      section(
        "conservation",
        "Conservation & suppression",
        "Les demandes sont enregistrées dans le CMS et une notification peut être conservée dans Gmail et dans les journaux du fournisseur d’envoi. Elles doivent être conservées pendant le temps nécessaire au suivi, puis triées et supprimées, sous réserve des obligations de preuve, d’un contrat ou d’une obligation légale applicable. La durée opérationnelle précise et le calendrier de purge restent à formaliser par l’éditeur ; aucune suppression automatique à date fixe n’est annoncée. Vous pouvez demander un examen de la conservation de votre demande. Les sauvegardes et journaux techniques suivent aussi les conditions des prestataires.",
      ),
      section(
        "droits",
        "Vos droits & vos recours",
        "Selon les conditions légales applicables, vous pouvez notamment demander l’accès, la rectification, la suppression, vous opposer à certains traitements ou demander les autres droits prévus par la réglementation, dont la portabilité lorsqu’elle s’applique. Écrivez à lestudioviral@gmail.com en précisant votre demande. Une information complémentaire raisonnable peut être demandée seulement pour vérifier votre identité ou préciser la demande. Si un traitement repose sur votre consentement, son retrait n’affecte pas la licéité du traitement antérieur. Vous pouvez saisir l’Autorité de Protection des Données à caractère Personnel (APDP) du Bénin : https://apdp.bj/. Les délais, exceptions et modalités restent ceux prévus par les textes applicables.",
      ),
      section(
        "securite",
        "Sécurité, mineurs & évolution",
        "Le site utilise HTTPS, une vérification anti-spam, des contrôles d’accès et une limitation des envois. Aucun système ne garantit un risque nul. Signalez une exposition ou un usage non autorisé à l’adresse de contact. Le site n’a pas vocation à collecter des données de mineurs à des fins commerciales ; un mineur doit demander l’assistance d’un représentant légal pour toute démarche engageante. La politique peut évoluer si les usages ou outils changent ; sa version en ligne présente les pratiques annoncées par le studio.",
      ),
    ],
  },
  terms: {
    title: "Conditions d’utilisation",
    intro:
      "Un cadre simple pour consulter les contenus, contacter le studio et utiliser les ressources de manière responsable.",
    sections: [
      section(
        "objet",
        "Objet & accès",
        "Le site présente Le Studio Viral, ses expertises, ses réalisations, ses publications et des liens vers ses ressources. Sa consultation n’engage pas à acheter. Une connexion et un équipement adaptés sont nécessaires ; leurs coûts restent à la charge du visiteur. Des interruptions peuvent survenir pour maintenance, sécurité ou incident technique. Les règles impératives applicables ne sont pas écartées par ces conditions.",
      ),
      section(
        "usage",
        "Utilisation responsable",
        "Vous vous engagez à ne pas compromettre la sécurité du site, tenter un accès non autorisé, envoyer du spam, usurper une identité ou transmettre des contenus illicites. Les outils de recherche et le formulaire doivent être utilisés conformément à leur finalité. Une demande manifestement abusive peut être filtrée ou ne pas donner lieu à réponse, sans préjudice des droits légaux des personnes.",
      ),
      section(
        "contenus",
        "Contenus & informations",
        "Les publications proposent une information générale, susceptible d’évoluer. Elles ne constituent pas un conseil juridique, financier ou une garantie de résultat. Les images illustratives ne représentent pas nécessairement un livrable contractuel. Les informations d’un projet précis, ses délais, son prix, ses droits d’utilisation et son suivi doivent être confirmés par un devis ou un accord adapté. Les conditions d’utilisation de ressources téléchargées dépendent de leur licence.",
      ),
      section(
        "contact",
        "Contact & engagements",
        "L’envoi d’un message ne forme pas automatiquement un contrat et ne garantit ni un délai de réponse précis ni l’acceptation d’un projet. N’adressez pas d’informations confidentielles indispensables avant d’avoir convenu de modalités adaptées. Une réponse du studio permet de clarifier le besoin et, le cas échéant, de définir une offre. Le traitement des coordonnées est expliqué dans la politique de confidentialité.",
      ),
      section(
        "services-tiers",
        "Services tiers & responsabilité",
        "Les liens externes vous conduisent vers des services régis par leurs propres conditions. Le studio ne contrôle pas leur disponibilité ou toutes leurs pratiques. Chaque partie demeure responsable dans les conditions du droit applicable ; aucune clause de ce site n’exclut une responsabilité ou un droit qui ne pourrait légalement être exclu. En cas de difficulté, un premier échange à lestudioviral@gmail.com est encouragé, sans limiter vos recours.",
      ),
      section(
        "droit",
        "Droit applicable & mises à jour",
        "L’activité de l’éditeur est établie au Bénin. Le droit applicable et la juridiction compétente sont déterminés par les règles en vigueur, y compris les dispositions impératives éventuellement applicables aux consommateurs. Aucun tribunal étranger ni renoncement général à vos recours n’est imposé ici. La version en ligne peut être actualisée ; les conditions d’un contrat déjà conclu restent celles convenues, sous réserve de la loi.",
      ),
    ],
  },
  cookies: {
    title: "Cookies & services externes",
    intro:
      "Comprendre les outils techniques du site, sans confondre sécurité et suivi publicitaire.",
    sections: [
      section(
        "technique",
        "Fonctionnement technique",
        "Des informations techniques sont échangées pour afficher les pages, transmettre vos requêtes et sécuriser le service. L’administration utilise un cookie de session réservé aux utilisateurs autorisés. La consultation publique ne nécessite pas de créer un compte. Le projet n’intègre pas de script d’analyse marketing ou de publicité ; un ajout futur nécessitera une réévaluation de cette information et, le cas échéant, un choix préalable adapté.",
      ),
      section(
        "turnstile",
        "Contrôle anti-spam Turnstile",
        "Le formulaire charge Cloudflare Turnstile, qui examine des signaux techniques pour distinguer les demandes légitimes des abus. Un jeton temporaire est envoyé à notre serveur pour vérification avant l’enregistrement de la demande. Les traitements et éventuels mécanismes de stockage du prestataire dépendent de sa configuration. Informations : https://www.cloudflare.com/privacypolicy/. Bloquer le script peut empêcher l’envoi du formulaire ; le contact direct par e-mail reste disponible.",
      ),
      section(
        "externes",
        "Boutiques, WhatsApp & médias",
        "Les liens Chariow et WhatsApp ouvrent des plateformes tierces avec leurs propres règles. Les médias hébergés sur ces plateformes peuvent aussi communiquer des informations techniques à leurs opérateurs lorsqu’ils sont chargés ou lus. Consultez leurs politiques avant de fournir des données ou d’acheter. Un lien vers un service ne signifie pas que les préférences que vous y avez choisies s’appliquent aux autres services.",
      ),
      section(
        "choix",
        "Vos choix",
        "Vous pouvez gérer les cookies et le stockage depuis votre navigateur, effacer les données du site et bloquer des services tiers. Certaines fonctions peuvent ne plus fonctionner si leurs éléments indispensables sont bloqués. Pour une question relative à ces outils ou pour signaler un traceur inattendu, contactez lestudioviral@gmail.com. Aucun bouton fictif de consentement n’est utilisé pour prétendre désactiver un service sans effet réel.",
      ),
    ],
  },
  purchases: {
    title: "Achats & prestations",
    intro:
      "Où se déroule un achat, quelles informations vérifier et comment préparer un projet avec le studio.",
    sections: [
      section(
        "boutiques",
        "Achats de produits numériques",
        "Ce site présente des ressources et redirige vers les boutiques Le Studio Viral et Academi Digital sur Chariow. Le paiement et la remise du produit ne sont pas réalisés par le formulaire de contact. Avant de payer, vérifiez l’identité du vendeur, la fiche produit, le prix et sa devise, les frais éventuels, les modalités d’accès, la compatibilité, la licence et les conditions présentées sur la page de commande.",
      ),
      section(
        "conditions",
        "Conditions de vente & droits",
        "Les conditions contractuelles applicables à un achat sont celles communiquées par le vendeur au moment de la commande, dans le respect de la loi. Les règles de rétractation, de remboursement, de garantie et leurs éventuelles exceptions pour un contenu numérique ne peuvent pas être présumées ou supprimées par ce site. Conservez la confirmation et contactez le vendeur à partir de ses coordonnées officielles en cas de difficulté. Cette page d’information ne remplace pas des CGV complètes propres à chaque vendeur et ne constitue pas une garantie de conformité de sa boutique.",
      ),
      section(
        "prestations",
        "Projets & prestations sur mesure",
        "Pour un site, une application, du contenu ou une réalisation créative, un échange permet d’étudier le besoin. Le périmètre, les livrables, les délais, le prix, les modalités de paiement, les droits remis et le suivi doivent figurer dans un devis ou un contrat accepté. Les éventuelles modifications de périmètre doivent être convenues. Aucun résultat chiffré, délai ou accompagnement illimité n’est promis par la seule présentation du site.",
      ),
      section(
        "assistance",
        "Assistance & réclamation",
        "Pour une demande liée au studio, écrivez à lestudioviral@gmail.com en indiquant le produit ou le projet concerné et une référence de commande si nécessaire, sans envoyer de données bancaires complètes ni de mot de passe. Pour un incident de paiement sur une plateforme, utilisez également son canal d’assistance officiel. Les droits et recours prévus par les règles applicables restent ouverts.",
      ),
    ],
  },
};
const en: Record<LegalKind, Document> = {
  legal: {
    title: "Legal notice",
    intro:
      "The publisher’s identity, technical providers and publication rules, explained transparently.",
    sections: [
      section(
        "editeur",
        "Publisher & publication",
        "Le Studio Viral is the trading name used by SALAOU Souleyman Akorédé, operating individually in Benin. He is responsible for publication.\nProfessional contact: lestudioviral@gmail.com. Activities presented: analysis and programming, web and mobile development, content creation and digital products. The site also introduces the Academi Digital universe.",
      ),
      section(
        "hebergement",
        "Hosting & technical services",
        "The site uses Cloudflare Workers and, for relevant files, Cloudflare R2. Provider: Cloudflare, Inc., United States; information and contact: https://www.cloudflare.com/. Supabase hosts content and contact enquiries. Brevo sends form notifications to the studio’s professional Gmail inbox. Providers may process data outside Benin; see the privacy policy.",
      ),
      section(
        "propriete",
        "Creations & intellectual property",
        "Texts, software, artwork, visuals, the studio identity and other creations are protected subject to applicable rights and third-party licences. Publication does not transfer exploitation rights. Reuse beyond legal exceptions requires the relevant rights holder’s permission. Third-party brands, tools and projects belong to their respective owners; a mention does not establish a partnership. Rights granted to a client are those set out in the applicable contract or licence.",
      ),
      section(
        "liens",
        "Links, reports & updates",
        "Chariow shops, WhatsApp and referenced websites are separate services with their own content and terms. To report a broken link, error, rights infringement or unlawful content, email lestudioviral@gmail.com with the relevant URL and useful details. Do not send identity documents without a justified request. Site information can be corrected or updated and does not replace a contractual proposal.",
      ),
    ],
  },
  privacy: {
    title: "Privacy policy",
    intro:
      "What information is used, why it is used and how to exercise your rights.",
    sections: [
      section(
        "responsable",
        "Who is responsible?",
        "SALAOU Souleyman Akorédé, operating individually in Benin as Le Studio Viral, is responsible for the processing purposes he determines for this site. Questions and requests: lestudioviral@gmail.com, subject “Personal data”. Applicable rules include Beninese personal data protection requirements; other mandatory rules may apply depending on the circumstances.",
      ),
      section(
        "collecte",
        "Information concerned",
        "The contact form processes your name, email, enquiry type and subject, message, language, submission date and optional organisation. Required fields are identified; without them the form cannot process the enquiry. Do not send passwords, payment card details or unnecessary sensitive information.\nHosting and security services also process technical information such as IP addresses, browsers, requests, events and anti-spam results. The verifier’s application logs do not publish secret keys or Turnstile tokens; providers may still maintain their own technical logs.",
      ),
      section(
        "finalites",
        "Why is it used?",
        "Information is used to receive and answer enquiries, prepare a possible project and follow up exchanges. Depending on context, processing relates to your voluntary contact, pre-contractual steps you request, or service security needs, subject to applicable legal conditions. The checkbox confirms your agreement to the use of your information to answer your enquiry; it is not a marketing subscription. Form information is not intended for sale or automatic addition to a marketing list.",
      ),
      section(
        "destinataires",
        "Who can access it?",
        "The publisher accesses enquiries to follow them up. Cloudflare supplies hosting, distribution, certain files and Turnstile; Supabase stores content and enquiries; Brevo transmits notifications; Google/Gmail receives and displays them. Each provider acts according to its services and contractual documents. Chariow shops and WhatsApp separately process information you provide after leaving this site. Their use is not presented as certification or proof of the studio’s compliance.",
      ),
      section(
        "transferts",
        "International processing",
        "Some providers operate internationally. The Supabase region, actual processing locations, contractual safeguards and transfer formalities must be checked in the studio’s provider accounts. Using the site does not waive your rights or by itself guarantee compliant international transfers. Contact the studio for available information about providers and applicable safeguards.",
      ),
      section(
        "conservation",
        "Retention & deletion",
        "Enquiries are stored in the CMS and notifications may also remain in Gmail and delivery-provider logs. They should be kept only as needed for follow-up and then reviewed and deleted, subject to evidence, contractual or legal obligations. The exact operational retention period and deletion schedule still need to be formalised by the publisher; no automatic deletion on a fixed date is claimed. You can request a review of the retention of your enquiry. Backups and technical logs also follow provider conditions.",
      ),
      section(
        "droits",
        "Your rights & remedies",
        "Subject to applicable legal conditions, you may request access, correction or deletion, object to certain processing and exercise other statutory rights, including portability where applicable. Email lestudioviral@gmail.com explaining your request. Reasonable additional information may be requested only to verify identity or clarify the request. Withdrawing consent, where it is the basis of processing, does not affect prior lawful processing. You may contact Benin’s personal data protection authority (APDP): https://apdp.bj/. Applicable laws determine deadlines, exceptions and procedures.",
      ),
      section(
        "securite",
        "Security, minors & changes",
        "The site uses HTTPS, anti-spam verification, access controls and submission rate limits. No system guarantees zero risk. Report exposure or unauthorised use to the contact email. The site is not intended to collect minors’ data for commercial purposes; a minor should seek a legal representative’s help before a binding step. This policy may change when practices or tools change; the online version describes the practices stated by the studio.",
      ),
    ],
  },
  terms: {
    title: "Terms of use",
    intro:
      "A clear framework for browsing content, contacting the studio and using resources responsibly.",
    sections: [
      section(
        "objet",
        "Purpose & access",
        "The site presents Le Studio Viral, its expertise, work, publications and links to resources. Browsing does not oblige you to buy. A suitable device and connection are required at your expense. Maintenance, security measures and technical incidents may interrupt access. These terms do not override mandatory legal rules.",
      ),
      section(
        "usage",
        "Responsible use",
        "Do not compromise security, attempt unauthorised access, send spam, impersonate others or submit unlawful content. Search tools and contact forms must be used for their intended purposes. Clearly abusive requests may be filtered or left unanswered, without prejudice to statutory rights.",
      ),
      section(
        "contenus",
        "Content & information",
        "Publications provide general information that may change. They are not legal or financial advice or a promise of results. Illustrations do not necessarily represent a contractual deliverable. A project’s scope, schedule, price, usage rights and support require an appropriate quotation or agreement. Downloaded resources are governed by their licences.",
      ),
      section(
        "contact",
        "Contact & commitments",
        "Sending a message does not automatically form a contract, guarantee a response time or secure project acceptance. Agree suitable arrangements before sending essential confidential information. The studio’s reply helps clarify your need and, where appropriate, define an offer. Personal contact information is covered by the privacy policy.",
      ),
      section(
        "services-tiers",
        "Third-party services & responsibility",
        "External links lead to services governed by their own terms. The studio does not control their availability or all their practices. Each party remains responsible as provided by applicable law; nothing here excludes a liability or right that cannot lawfully be excluded. Contacting lestudioviral@gmail.com first is encouraged when difficulties arise, without limiting legal remedies.",
      ),
      section(
        "droit",
        "Applicable rules & changes",
        "The publisher operates in Benin. Applicable law and jurisdiction are determined by the rules in force, including any mandatory consumer protections. These terms impose neither a foreign court nor a general waiver of remedies. The online version may be updated; existing contracts remain governed by their agreed terms, subject to law.",
      ),
    ],
  },
  cookies: {
    title: "Cookies & external services",
    intro:
      "Understanding technical tools without confusing security with advertising tracking.",
    sections: [
      section(
        "technique",
        "Technical operation",
        "Technical information is exchanged to display pages, deliver requests and secure the service. Administration uses a session cookie restricted to authorised users. Public browsing does not require an account. The project includes no marketing analytics or advertising script; adding one would require reassessing this information and, where needed, implementing an appropriate prior choice.",
      ),
      section(
        "turnstile",
        "Turnstile anti-spam verification",
        "The contact form loads Cloudflare Turnstile, which examines technical signals to distinguish legitimate requests from abuse. A temporary token is sent to our server for verification before storage. Provider processing and any storage mechanisms depend on configuration. Information: https://www.cloudflare.com/privacypolicy/. Blocking the script can prevent form submission; direct email contact remains available.",
      ),
      section(
        "externes",
        "Shops, WhatsApp & media",
        "Chariow and WhatsApp links open third-party platforms with their own rules. Media hosted on these services may also communicate technical information when loaded or played. Review their policies before submitting information or buying. Preferences set on one service do not necessarily apply to another.",
      ),
      section(
        "choix",
        "Your choices",
        "You can manage cookies and storage through your browser, clear site data and block third-party services. Blocking essential elements may disable related features. For questions or unexpected trackers, contact lestudioviral@gmail.com. No fictional consent control is used to claim a service has been disabled without actually changing its behaviour.",
      ),
    ],
  },
  purchases: {
    title: "Purchases & services",
    intro:
      "Where purchases happen, what to check and how to prepare a project with the studio.",
    sections: [
      section(
        "boutiques",
        "Digital product purchases",
        "This site presents resources and links to the Le Studio Viral and Academi Digital shops on Chariow. The contact form does not take payments or deliver purchased products. Before paying, check the seller’s identity, product description, price and currency, any fees, access arrangements, compatibility, licence and checkout conditions.",
      ),
      section(
        "conditions",
        "Sales conditions & rights",
        "An order is governed by the seller’s conditions disclosed at checkout, subject to law. Withdrawal, refund and warranty rules, including any digital-content exceptions, cannot be assumed or removed by this site. Keep your confirmation and contact the seller through official details if needed. This information page does not replace each seller’s complete terms of sale or certify that a shop is compliant.",
      ),
      section(
        "prestations",
        "Bespoke projects & services",
        "For a website, application, content or creative project, an initial conversation helps assess your need. Scope, deliverables, schedule, pricing, payment, granted rights and support must be defined in an accepted quotation or contract. Scope changes require agreement. The site’s presentation alone promises no quantified results, fixed deadline or unlimited support.",
      ),
      section(
        "assistance",
        "Support & complaints",
        "For studio enquiries, email lestudioviral@gmail.com with the relevant product or project and an order reference where necessary. Do not send complete payment card details or passwords. For a platform payment incident, also use its official support channel. Your rights and remedies under applicable rules remain available.",
      ),
    ],
  },
};
export function legalDocument(kind: LegalKind, locale: Locale) {
  return (locale === "en" ? en : fr)[kind];
}

export const legalCompletion: Record<Locale, string> = {
  en: "Information still to be completed by the publisher: professional address, any registration details required by the actual status and confirmed provider/transfer arrangements. The privacy retention schedule and any applicable APDP formalities also need operational verification. These pages are not a legal certification.",
  fr: "Informations restant à compléter par l’éditeur : adresse professionnelle, éventuelles références d’immatriculation requises par le statut réel et modalités confirmées des prestataires et transferts. Le calendrier de conservation et les formalités APDP applicables restent également à vérifier dans la pratique. Ces pages ne constituent pas une certification juridique.",
};
