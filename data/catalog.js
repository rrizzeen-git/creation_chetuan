/* =============================================================================
   CHETUAN CRÉATION : LE CATALOGUE
   Le seul fichier à ouvrir pour faire vivre le site. Rien d'autre à toucher.
   =============================================================================

   MODIFIER LE FICHIER      Sur github.com : ouvrir data/catalog.js, cliquer sur le crayon (Edit),
                            changer la ligne, puis « Commit changes ». Une minute après,
                            recharger le site pour vérifier.
                            S'il affiche « La collection se met à jour », il manque un guillemet
                            ou une virgule : remettre la ligne comme avant.

   METTRE UN PRIX           price: null,          devient   price: 650,
   FAIRE UNE PROMOTION      promoPrice: null,     devient   promoPrice: 520,
                            (price doit être rempli, et plus haut)
                            L'ancien prix barré, le -20%, la mention « Offre Spéciale »
                            et l'onglet « Promotions » apparaissent tout seuls.
                            Pour l'arrêter : promoPrice: null,
   PRÉCISER UN TISSU        fabric_fr: TISSU.fr,  devient   fabric_fr: "Crêpe fluide",
                            fabric_ar: TISSU.ar,  devient   fabric_ar: "كريب انسيابي",
                            Ce qui est entre parenthèses ne s'affiche que dans la fiche.
   LANCER LE RAMADAN        category: "ramadan",  et l'onglet « Ramadan » apparaît tout seul.
                            Une pièce peut être dans deux onglets :
                            category: ["abayas", "ramadan"],
                            Les mots possibles : abayas, manteaux, robes, ensembles, ramadan
                            La bannière annonce encore « Bientôt » : quand les pièces sont en
                            ligne, la cacher (ligne suivante).
   CACHER LA BANNIÈRE       seasonalDrop, plus bas : enabled: true devient enabled: false
   AJOUTER UNE PIÈCE        1. mettre sa photo dans assets/images, avec un nom simple, sans
                               espace, accent ni majuscule : caftan-ivoire.jpg
                            2. copier le bloc MODÈLE (fin de la partie 4), virgule comprise
                            3. le coller en haut de la partie 4, sous les flèches ↓↓↓
                            4. y remplacer nom-de-la-piece (deux fois) par le nom de la photo,
                               puis changer les textes, le prix et la catégorie
   REMPLACER UNE PHOTO      garder le même nom de fichier, et webp: true devient webp: false
   PHOTOS DE DÉTAIL         images: [ … ] : la photo principale d'abord, puis les détails (dossier
                            assets/images/details). La deuxième apparaît au survol de la carte.
                            Facultatif : sans cette liste, la fiche montre la seule photo principale.

   QUATRE RÈGLES
   1. Garder la virgule en fin de ligne et les guillemets droits " " autour des textes,
      jamais « » ni “ ”.
   2. Écrire les prix en chiffres collés, sans espace, sans point, sans DH :
      price: 650,   ou   price: 1200,
   3. Chaque texte existe en français (_fr) et en arabe (_ar) : changer les deux.
   4. Dès 800 DH, l'avance de 50% s'affiche toute seule.
   ============================================================================= */


/* -----------------------------------------------------------------------------
   1. RÉGLAGES DE LA MAISON
   -------------------------------------------------------------------------- */
const SITE_CONFIG = {

  whatsappNumber: "212612268868",          // sans + ni espaces
  whatsappDisplay: "+212 6 12 26 88 68",
  instagram: "https://instagram.com/chetuan_creation",
  instagramHandle: "@chetuan_creation",
  tiktok: "https://tiktok.com/@Chetuancreation",
  tiktokHandle: "@Chetuancreation",
  facebook: "Chetuan Creation",            // nom de la page, ou son lien complet https://…
  email: "",                               // vide = caché. Une adresse ici = affichée partout.

  leadTimeDays: { fr: "5 à 7 jours ouvrés", ar: "من 5 إلى 7 أيام عمل" },     // changer les deux langues, par exemple "10 à 15 jours ouvrés" et "من 10 إلى 15 يوم عمل"
  deliveryFee: {
    fr: "30 à 50 DH (Tanger & tout le Maroc)",
    ar: "30 إلى 50 درهم (طنجة وجميع مدن المغرب)"
  },

  advanceThresholdMAD: 800,                // avance demandée à partir de ce montant
  advancePercent: 50,

  sizes: ["S", "M", "L", "XL", "XXL"],

  defaultLang: "fr",                       // langue de la première visite : "fr" ou "ar"

  // Les deux pièces montrées en haut de page (mettre l'id d'une pièce de la liste)
  hero: { main: "abaya-blanche-strass", side: "manteau-noir-fourrure" },

  // La bannière de saison : Ramadan, soldes, ventes privées…
  seasonalDrop: {
    enabled: true,
    badge_fr: "Bientôt · Collection Ramadan",
    badge_ar: "قريباً · تشكيلة رمضان",
    title_fr: "Collection Ramadan & Offres Privées",
    title_ar: "تشكيلة رمضان والعروض الخاصة",
    text_fr: "Les pièces de la saison et les offres privées sont d'abord annoncées sur WhatsApp. Un message suffit pour les voir avant leur mise en ligne.",
    text_ar: "قطع الموسم والعروض الخاصة نعلن عنها أولاً عبر واتساب. رسالة واحدة تكفي لتكتشفيها قبل نشرها هنا.",
    cta_fr: "Être avertie en avant-première",
    cta_ar: "كوني أول من يكتشف التشكيلة"
  }
};


/* -----------------------------------------------------------------------------
   2. LES ONGLETS DE LA COLLECTION
   Un onglet sans pièce reste caché. « Tout » et « Promotions » sont automatiques.
   -------------------------------------------------------------------------- */
const COLLECTION_TABS = [
  { id: "abayas",   categories: ["abayas"],             fr: "Abayas & Cérémonie",  ar: "عبايات ومناسبات" },
  { id: "manteaux", categories: ["manteaux"],           fr: "Manteaux & Vestes",   ar: "معاطف وجاكيتات" },
  { id: "robes",    categories: ["robes", "ensembles"], fr: "Robes & Ensembles",   ar: "فساتين وأطقم" },
  { id: "ramadan",  categories: ["ramadan"],            fr: "Ramadan",             ar: "رمضان" }
];


/* -----------------------------------------------------------------------------
   3. TEXTES PAR DÉFAUT
   Utilisés tant que le tissu ou la couleur exacte n'est pas précisé, pièce par pièce.
   -------------------------------------------------------------------------- */
const TISSU = {
  fr: "Tissu sélectionné par l'atelier (détails sur demande)",
  ar: "قماش مختار بعناية من الأتيليه (التفاصيل عند الطلب)"
};
const AU_CHOIX = { fr: "Au choix sur commande", ar: "لون آخر حسب الطلب" };


/* -----------------------------------------------------------------------------
   4. LES PIÈCES
   L'ordre de la liste est l'ordre d'affichage ; featured: true passe devant.
   webp: true = les versions légères de la photo existent déjà. Pour une photo remplacée,
   écrire webp: false. Une image .jpg portrait (1200 x 1600) suffit.
   -------------------------------------------------------------------------- */
const PRODUCTS = [

  /* ↓↓↓ Coller une nouvelle pièce juste en dessous ↓↓↓ */

  {
    id: "kimono-floral-olive",
    image: "assets/images/kimono-floral-olive.jpg", webp: true,
    images: [
      "assets/images/kimono-floral-olive.jpg",
      "assets/images/details/kimono-floral-detail-1.jpg",
      "assets/images/details/kimono-floral-detail-2.jpg",
      "assets/images/details/kimono-floral-detail-3.jpg"
    ],
    category: "abayas",
    title_fr: "Le Kimono Fleuri",
    title_ar: "الكيمونو المزهّر",
    subtitle_fr: "Fleurs claires, robe olive et foulard assorti.",
    subtitle_ar: "أزهار فاتحة، فستان زيتوني ووشاح متناسق.",
    fabric_fr: TISSU.fr,
    fabric_ar: TISSU.ar,
    price: null,
    promoPrice: null,
    badge_fr: "", badge_ar: "",
    colors_fr: ["Bleu fleuri & olive", AU_CHOIX.fr],
    colors_ar: ["أزرق مزهّر وزيتوني", AU_CHOIX.ar],
    featured: true
  },

  {
    id: "abaya-noire-strass",
    image: "assets/images/abaya-noire-strass.jpg", webp: true,
    images: [
      "assets/images/abaya-noire-strass.jpg",
      "assets/images/details/abaya-noire-detail-1.jpg",
      "assets/images/details/abaya-noire-detail-2.jpg",
      "assets/images/details/abaya-noire-detail-3.jpg"
    ],
    category: "abayas",
    title_fr: "L'Abaya Noire",
    title_ar: "العباية السوداء",
    subtitle_fr: "Ouverte, semée de strass, sur une robe unie.",
    subtitle_ar: "مفتوحة ومرصّعة بالستراس، فوق فستان سادة.",
    fabric_fr: TISSU.fr,
    fabric_ar: TISSU.ar,
    price: null,
    promoPrice: null,
    badge_fr: "Pièce Signature", badge_ar: "قطعة مميّزة",
    colors_fr: ["Noir", AU_CHOIX.fr],
    colors_ar: ["أسود", AU_CHOIX.ar],
    featured: true
  },

  {
    id: "ensemble-pistache",
    image: "assets/images/ensemble-pistache.jpg", webp: true,
    images: [
      "assets/images/ensemble-pistache.jpg",
      "assets/images/details/ensemble-pistache-detail-1.jpg",
      "assets/images/details/ensemble-pistache-detail-2.jpg"
    ],
    category: "ensembles",
    title_fr: "L'Ensemble Pistache",
    title_ar: "الطقم الفستقي",
    subtitle_fr: "Ivoire et pistache, un fil de strass entre les deux.",
    subtitle_ar: "عاجي وفستقي، وبينهما خيط من الستراس.",
    fabric_fr: TISSU.fr,
    fabric_ar: TISSU.ar,
    price: null,
    promoPrice: null,
    badge_fr: "", badge_ar: "",
    colors_fr: ["Ivoire & pistache", AU_CHOIX.fr],
    colors_ar: ["عاجي وفستقي", AU_CHOIX.ar],
    featured: true
  },

  {
    id: "robe-vichy",
    image: "assets/images/robe-vichy.jpg", webp: true,
    images: [
      "assets/images/robe-vichy.jpg",
      "assets/images/details/robe-vichy-detail-1.jpg",
      "assets/images/details/robe-vichy-detail-2.jpg",
      "assets/images/details/robe-vichy-detail-3.jpg"
    ],
    category: "robes",
    title_fr: "La Robe Vichy",
    title_ar: "فستان الفيشي",
    subtitle_fr: "Petits carreaux et col de dentelle au crochet.",
    subtitle_ar: "مربعات صغيرة وياقة من دانتيل الكروشيه.",
    fabric_fr: TISSU.fr,
    fabric_ar: TISSU.ar,
    price: null,
    promoPrice: null,
    badge_fr: "", badge_ar: "",
    colors_fr: ["Vichy noir & blanc", AU_CHOIX.fr],
    colors_ar: ["مربعات سوداء وبيضاء", AU_CHOIX.ar],
    featured: false
  },

  {
    id: "abaya-rose-strass",
    image: "assets/images/abaya-rose-strass.jpg", webp: true,
    images: [
      "assets/images/abaya-rose-strass.jpg",
      "assets/images/details/abaya-rose-detail-1.jpg",
      "assets/images/details/abaya-rose-detail-2.jpg"
    ],
    category: "abayas",
    title_fr: "L'Abaya Rose",
    title_ar: "العباية الوردية",
    subtitle_fr: "Taille basse froncée, deux arcs de strass.",
    subtitle_ar: "خصر منخفض بكشكشة ناعمة وقوسان من الستراس.",
    fabric_fr: TISSU.fr,
    fabric_ar: TISSU.ar,
    price: null,
    promoPrice: null,
    badge_fr: "", badge_ar: "",
    colors_fr: ["Rose poudré", AU_CHOIX.fr],
    colors_ar: ["وردي هادئ", AU_CHOIX.ar],
    featured: false
  },

  {
    id: "cape-grise",
    image: "assets/images/cape-grise.jpg", webp: true,
    images: [
      "assets/images/cape-grise.jpg",
      "assets/images/details/cape-grise-detail-1.jpg",
      "assets/images/details/cape-grise-detail-2.jpg",
      "assets/images/details/cape-grise-detail-3.jpg"
    ],
    category: "manteaux",
    title_fr: "La Cape Grise",
    title_ar: "الكاب الرمادي",
    subtitle_fr: "Col montant, bouton bijou et ceinture fine.",
    subtitle_ar: "ياقة عالية، زر مرصّع وحزام رفيع.",
    fabric_fr: TISSU.fr,
    fabric_ar: TISSU.ar,
    price: null,
    promoPrice: null,
    badge_fr: "Hiver Couture", badge_ar: "تشكيلة الشتاء",
    colors_fr: ["Gris chiné", AU_CHOIX.fr],
    colors_ar: ["رمادي", AU_CHOIX.ar],
    featured: false
  },

  {
    id: "kimono-leopard",
    image: "assets/images/kimono-leopard.jpg", webp: true,
    images: [
      "assets/images/kimono-leopard.jpg",
      "assets/images/details/kimono-leopard-detail-1.jpg",
      "assets/images/details/kimono-leopard-detail-2.jpg",
      "assets/images/details/kimono-leopard-detail-3.jpg"
    ],
    category: "abayas",
    title_fr: "Le Kimono Léopard",
    title_ar: "كيمونو بنقشة النمر",
    subtitle_fr: "Ouvert et léger, porté sur une robe nude.",
    subtitle_ar: "مفتوح وخفيف، فوق فستان بيج وردي.",
    fabric_fr: TISSU.fr,
    fabric_ar: TISSU.ar,
    price: null,
    promoPrice: null,
    badge_fr: "", badge_ar: "",
    colors_fr: ["Léopard & nude", AU_CHOIX.fr],
    colors_ar: ["نقشة النمر وبيج وردي", AU_CHOIX.ar],
    featured: false
  },

  {
    id: "abaya-blanche-strass",
    image: "assets/images/abaya-blanche-strass.jpg", webp: true,
    images: [
      "assets/images/abaya-blanche-strass.jpg",
      "assets/images/details/abaya-blanche-detail-1.jpg",
      "assets/images/details/abaya-blanche-detail-2.jpg"
    ],
    category: "abayas",
    title_fr: "L'Abaya Blanche",
    title_ar: "العباية البيضاء",
    subtitle_fr: "Un fil de strass à la taille et aux manches.",
    subtitle_ar: "خيط من الستراس عند الخصر وعلى الأكمام.",
    fabric_fr: TISSU.fr,
    fabric_ar: TISSU.ar,
    price: null,
    promoPrice: null,
    badge_fr: "Cérémonie & Omra", badge_ar: "للمناسبات والعمرة",
    colors_fr: ["Blanc", AU_CHOIX.fr],
    colors_ar: ["أبيض", AU_CHOIX.ar],
    featured: false
  },

  {
    id: "veste-rose",
    image: "assets/images/veste-rose.jpg", webp: true,
    images: [
      "assets/images/veste-rose.jpg",
      "assets/images/details/veste-rose-detail-1.jpg",
      "assets/images/details/veste-rose-detail-2.jpg"
    ],
    category: "manteaux",
    title_fr: "La Veste Rose",
    title_ar: "الجاكيت الوردي",
    subtitle_fr: "Sans col, un devant arrondi, un seul bouton.",
    subtitle_ar: "بدون ياقة، بقصة أمامية مستديرة وزر واحد.",
    fabric_fr: TISSU.fr,
    fabric_ar: TISSU.ar,
    price: null,
    promoPrice: null,
    badge_fr: "", badge_ar: "",
    colors_fr: ["Rose", AU_CHOIX.fr],
    colors_ar: ["وردي", AU_CHOIX.ar],
    featured: false
  },

  {
    id: "manteau-noir-fourrure",
    image: "assets/images/manteau-noir-fourrure.jpg", webp: true,
    images: [
      "assets/images/manteau-noir-fourrure.jpg",
      "assets/images/details/manteau-noir-detail-1.jpg",
      "assets/images/details/manteau-noir-detail-2.jpg",
      "assets/images/details/manteau-noir-detail-3.jpg"
    ],
    category: "manteaux",
    title_fr: "Le Manteau Noir",
    title_ar: "المعطف الأسود",
    subtitle_fr: "Boutons fleur et poignets de fourrure.",
    subtitle_ar: "أزرار على شكل وردة وأكمام بحواف من الفرو.",
    fabric_fr: TISSU.fr,
    fabric_ar: TISSU.ar,
    price: null,
    promoPrice: null,
    badge_fr: "Hiver Couture", badge_ar: "تشكيلة الشتاء",
    colors_fr: ["Noir", AU_CHOIX.fr],
    colors_ar: ["أسود", AU_CHOIX.ar],
    featured: false
  },

  {
    id: "capsule-jupe-vichy",
    image: "assets/images/capsule-jupe-vichy.jpg", webp: true,
    category: "ensembles",
    title_fr: "La Capsule Vichy",
    title_ar: "طقم الفيشي",
    subtitle_fr: "Une jupe ample, trois mailles à associer.",
    subtitle_ar: "تنورة واسعة وثلاث كنزات للتنسيق.",
    fabric_fr: TISSU.fr,
    fabric_ar: TISSU.ar,
    price: null,
    promoPrice: null,
    badge_fr: "", badge_ar: "",
    colors_fr: ["Maille écrue", "Maille rose", "Maille olive", AU_CHOIX.fr],
    colors_ar: ["كنزة بيج فاتح", "كنزة وردية", "كنزة زيتونية", AU_CHOIX.ar],
    featured: false
  }

  /* --- MODÈLE : copier les lignes ci-dessous, de { jusqu'à }, virgule finale comprise,
         puis les coller en haut de la liste, sous les flèches ↓↓↓

  {
    id: "nom-de-la-piece",
    image: "assets/images/nom-de-la-piece.jpg",
    category: "ramadan",
    title_fr: "Le Caftan Ivoire",
    title_ar: "القفطان العاجي",
    subtitle_fr: "Une ligne courte et vraie.",
    subtitle_ar: "سطر قصير وصادق.",
    fabric_fr: TISSU.fr,
    fabric_ar: TISSU.ar,
    price: null,
    promoPrice: null,
    badge_fr: "Nouveau", badge_ar: "جديد",
    colors_fr: ["Ivoire", AU_CHOIX.fr],
    colors_ar: ["عاجي", AU_CHOIX.ar],
    featured: true
  },

  --- FIN DU MODÈLE --- */
];


/* -----------------------------------------------------------------------------
   5. LES MESSAGES DE CLIENTES
   Uniquement de vrais messages reçus, recopiés tels quels. Jamais de nom.
   lang = la langue du message ; note_fr / note_ar = sa traduction dans l'autre langue.
   -------------------------------------------------------------------------- */
const REVIEWS = [
  {
    text: "أهلا أختي، راه وصلاتني العباية، ماشاء الله كتحمق الله يحفظك… غزال ماشاء الله، الثوب رائع.",
    lang: "ar",
    from_fr: "Cliente vérifiée · Abaya sur-commande",
    from_ar: "زبونة موثّقة · عباية حسب الطلب",
    note_fr: "Bonjour ma sœur, l'abaya est bien arrivée. Machallah, elle est à tomber, que Dieu te garde… Superbe, machallah, et le tissu est magnifique.",
    note_ar: ""
  },
  {
    text: "السلام وعليكم حبيبتي، وصلتني العباءة فنّنة تبارك الله عليك وشكراً بزاف. حتى يقرب رمضان وتدخلي كولكشن الشتاء ناخذ من عندك.",
    lang: "ar",
    from_fr: "Cliente vérifiée · Collection Abaya",
    from_ar: "زبونة موثّقة · تشكيلة العبايات",
    note_fr: "Salam alaykoum ma chérie, j'ai reçu l'abaya, une merveille. Bravo, tabarkallah, et merci beaucoup. Quand le Ramadan approchera et que tu auras la collection d'hiver, je commanderai chez toi.",
    note_ar: ""
  },
  {
    text: "Hbiba wsltni fena lah ytik saha ❤️",
    lang: "ary-Latn",
    from_fr: "Cliente vérifiée · Création sur-mesure",
    from_ar: "زبونة موثّقة · قطعة على المقاس",
    note_fr: "Ma chérie, je l'ai reçue, elle est superbe, bravo à toi.",
    note_ar: "حبيبة، وصلتني فنّة، الله يعطيك الصحة."
  },
  {
    text: "Merci beaucoup elle est juste magnifique 😍",
    lang: "fr",
    from_fr: "Cliente vérifiée · Instagram",
    from_ar: "زبونة موثّقة · إنستغرام",
    note_fr: "",
    note_ar: "شكراً جزيلاً، إنها رائعة بكل بساطة."
  }
];
