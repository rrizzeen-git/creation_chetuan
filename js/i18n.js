/* =============================================================================
   CHETUAN CRÉATION : textes français et arabes
   -----------------------------------------------------------------------------
   Prices, fabrics, seasonal banner and pieces live in data/catalog.js.
   This file only holds the wording of the page itself.

   {lead} {days} {unit} {range} {delivery} {fee} {threshold} {percent} {sizeMin}
   {sizeMax} {wa} {ig} {tt} are filled from SITE_CONFIG, so a change there updates both
   languages everywhere.

   index.html carries the same French text for search engines and link previews.
   What is written here always wins once the page is open.
   ============================================================================= */

/* What data/catalog.js holds. Each part is read on its own: one that has been removed never
   takes the others with it. */
const CATALOG = (() => {
  const part = (get) => { try { return get(); } catch (e) { return undefined; } };
  const read = {
    site: part(() => SITE_CONFIG), tabs: part(() => COLLECTION_TABS), choice: part(() => AU_CHOIX),
    pieces: part(() => PRODUCTS), messages: part(() => REVIEWS)
  };
  if (read.pieces) return read;

  /* A typing mistake makes the browser refuse the whole file. The usual slips are put right
     here, so that one missing comma does not empty the collection. */
  try {
    const file = new XMLHttpRequest();
    file.open("GET", "data/catalog.js", false);
    file.send();
    const mended = file.responseText
      .replace(/([:,[]\s*)[“”„«]\s*/g, '$1"').replace(/\s*[“”»](?=\s*[,\]\n])/g, '"')      // “ ” « » around a text
      .replace(/^(\s*\w+_(?:fr|ar):)(?! *(?:TISSU|AU_CHOIX|\[)) *"?([^"\n]*?)"?(\s*,?\s*)$/gm, '$1 "$2"$3')    // a quote left out
      .replace(/^(\s*(?:price|promoPrice): *)(\d[^,"\n]*)/gm, '$1"$2"')                    // 650 DH, 1 200
      .replace(/(["\]}\d]|\b(?:null|true|false)|\.(?:fr|ar))(?=\s+\w+: )/g, "$1,")         // a comma left out between two lines,
      .replace(/\}(?=\s*\{)/g, "},")                                                       // or between two pieces,
      .replace(/,(?:\s*,)+/g, ",");                                                        // or one too many
    return new Function(`${mended}
      return { site: SITE_CONFIG, tabs: COLLECTION_TABS, choice: AU_CHOIX, pieces: PRODUCTS, messages: REVIEWS };`)();
  } catch (e) { return read; }
})();

/* The settings, with a safe value for each: the page works even without catalog.js */
const SITE = Object.assign({
  whatsappNumber: "212612268868",
  whatsappDisplay: "+212 6 12 26 88 68",
  instagram: "https://instagram.com/chetuan_creation",
  instagramHandle: "@chetuan_creation",
  tiktok: "https://tiktok.com/@Chetuancreation",
  tiktokHandle: "@Chetuancreation",
  facebook: "Chetuan Creation",
  email: "",
  leadTimeDays: { fr: "5 à 7 jours ouvrés", ar: "من 5 إلى 7 أيام عمل" },
  deliveryFee: { fr: "30 à 50 DH (Tanger & tout le Maroc)", ar: "30 إلى 50 درهم (طنجة وجميع مدن المغرب)" },
  advanceThresholdMAD: 800,
  advancePercent: 50,
  sizes: ["S", "M", "L", "XL", "XXL"],
  defaultLang: "fr",
  hero: {},
  seasonalDrop: { enabled: false }
}, CATALOG.site);


const TEXTS = {

  /* ------------------------------------------------------------------ FRANÇAIS */
  fr: {
    "meta.title": "Chetuan Création | Abayas, manteaux et robes sur-mesure à Tanger",
    "meta.description": "Atelier de couture de Fatima Zahra à Tanger. Abayas, capes, robes et manteaux coupés à la commande, en taille standard ou sur-mesure. Livraison partout au Maroc.",

    "a11y.skip": "Aller à la collection",
    "a11y.home": "Chetuan Création, retour en haut de page",
    "a11y.menuOpen": "Ouvrir le menu",
    "a11y.menuClose": "Fermer le menu",
    "a11y.lang": "Langue du site",
    "a11y.nav": "Navigation principale",
    "a11y.filters": "Filtrer la collection",
    "a11y.reviews": "Messages de clientes",
    "a11y.close": "Fermer la fiche",
    "a11y.newTab": "(ouvre WhatsApp)",
    "a11y.photo": "Photo {n} sur {total}",
    "a11y.photoPrev": "Photo précédente",
    "a11y.photoNext": "Photo suivante",

    "strip.1": "Confection sur-mesure à Tanger ({days} jours)",
    "strip.2": "Livraison partout au Maroc",
    "strip.3": "-10% en partageant votre look en Story",

    "nav.collection": "Collections",
    "nav.bespoke": "Sur-Mesure",
    "nav.atelier": "L'Atelier",
    "nav.reviews": "Avis",
    "nav.story": "-10%",
    "nav.order": "Commander",

    "hero.eyebrow": "Atelier de couture · Tanger",
    "hero.line1": "L'Élégance Modeste,",
    "hero.line2": "Façonnée Pour Vous.",
    "hero.sub": "À Tanger, chaque pièce est coupée à la commande, dans un tissu que Fatima Zahra choisit elle-même, puis livrée chez vous, partout au Maroc.",
    "hero.cta1": "Découvrir la Collection",
    "hero.cta2": "Créer Ma Pièce Sur-Mesure",

    "trust.1.t": "Tissus Choisis par l'Atelier",
    "trust.1.d": "Nous les fournissons, rien à apporter.",
    "trust.2.t": "Toutes Tailles & Sur-Mesure",
    "trust.2.d": "Du {sizeMin} au {sizeMax}, ou à vos mesures.",
    "trust.3.t": "Confection Soignée {days} Jours",
    "trust.3.d": "Coupée et finie à Tanger.",
    "trust.4.t": "Livraison Partout au Maroc <bdi>({fee})</bdi>",
    "trust.4.d": "À Tanger comme dans les autres villes.",

    "col.title": "La Collection, <em>pièce par pièce</em>",
    "col.intro": "Chaque modèle est coupé après votre commande, dans votre taille ou à vos mesures.",
    "col.all": "Tout",
    "col.promos": "Promotions",
    "col.count": { one: "{n} pièce", other: "{n} pièces" },
    "col.error": "La collection se met à jour. En attendant, Fatima Zahra vous répond sur WhatsApp.",

    "card.cta": "Personnaliser & Commander",
    "card.onOrder": "Sur commande · Prix sur demande",
    "card.offer": "Offre Spéciale",
    "card.was": "Ancien prix",
    "card.now": "Prix",

    "tile.title": "Une autre idée <em>en tête ?</em>",
    "tile.text": "Une couleur, une longueur, un modèle que vous ne voyez pas ici : parlons-en.",
    "tile.cta": "Créer ma pièce",

    "steps.title": "Comment Ça Marche <em>Votre Pièce Sur-Mesure</em>",
    "steps.1.t": "Choisissez votre modèle",
    "steps.1.d": "Le tissu premium est sélectionné et fourni directement par l'atelier. Vous n'avez rien à acheter, rien à apporter.",
    "steps.2.t": "Vos mesures en 1 minute",
    "steps.2.d": "Une taille standard, du {sizeMin} au {sizeMax}, ou vos mesures exactes. Si vous hésitez, nous vous guidons par message.",
    "steps.3.t": "Confection {days} jours & Livraison",
    "steps.3.d": "Les finitions sont contrôlées à la main à Tanger, puis la pièce part chez vous. Paiement à la livraison, ou avance de {percent} pour toute commande dès {threshold}.",
    "steps.cta": "Créer Ma Pièce Sur-Mesure",

    "pattern.label": "Patron d'une abaya : les trois mesures qui comptent sont la longueur, la poitrine et la manche.",
    "pattern.front": "Devant",
    "pattern.sleeve": "Manche",
    "pattern.band": "Bande d'encolure",
    "pattern.grain": "Droit fil",
    "pattern.a": "Longueur",
    "pattern.b": "Poitrine",
    "pattern.c": "Manche",

    "policy.title": "Nos conditions, <em>en clair</em>",
    "policy.lead.t": "Confection",
    "policy.lead.d": "{lead}",
    "policy.delivery.t": "Livraison",
    "policy.delivery.d": "{delivery}",
    "policy.cod.t": "Moins de {threshold}",
    "policy.cod.d": "Paiement à la livraison",
    "policy.advance.t": "Dès {threshold}",
    "policy.advance.d": "Avance de {percent} à la commande",

    "atelier.title": "L'Atelier, <em>à Tanger</em>",
    "atelier.p1": "Fatima Zahra est styliste et modéliste. Elle dessine ses patrons, choisit ses tissus et finit chaque pièce dans son atelier privé, à Tanger.",
    "atelier.p2": "Ici, pas d'usine ni de grandes séries. On prend le temps d'ajuster une épaule, de reprendre une longueur, de refaire un ourlet tant qu'il ne tombe pas droit.",
    "atelier.quote": "Chaque pièce Chetuan Création est imaginée et confectionnée avec soin à Tanger. Nous espérons qu'elle vous apportera élégance et confort au quotidien.",
    "atelier.sign": "Fatima Zahra",
    "atelier.role": "Styliste-modéliste, Tanger",
    "atelier.cta": "Écrire à l'atelier",
    "atelier.alt": "L'atelier de couture Chetuan Création à Tanger : table de coupe, mannequin, machines à coudre et lustre en laiton aux globes d'albâtre.",

    "reviews.title": "Elles Portent <em>Chetuan Création</em>",
    "reviews.sub": "Des messages reçus après livraison, publiés tels quels.",
    "reviews.note": "Traduction",

    "story.title": "Partagez Votre Look",
    "story.title2": "-10% Sur Votre Prochaine Commande",
    "story.text": "Quand vous recevez votre création, identifiez <bdi>{ig}</bdi> en Story Instagram ou <bdi>{tt}</bdi> sur TikTok et bénéficiez de -10% sur votre prochaine commande.",

    "foot.positioning": "Confection sur-mesure et prêt-à-porter",
    "foot.city": "Tanger, Maroc",
    "foot.contact": "Nous écrire",
    "foot.follow": "Suivre l'atelier",
    "foot.practical": "Livraison & paiement",
    "foot.practical.1": "Livraison : {delivery}",
    "foot.practical.2": "Confection : {lead}",
    "foot.practical.3": "Paiement à la livraison, avance de {percent} dès {threshold}",
    "foot.care": "Conseils d'entretien",
    "foot.credit": "Réalisé par",

    "care.title": "Entretien",
    "care.wash": "Lavage délicat 30°C",
    "care.dry": "Séchage à l'ombre",
    "care.iron": "Repassage doux sur l'envers",

    "sheet.bespoke.title": "Votre Pièce Sur-Mesure",
    "sheet.bespoke.sub": "Décrivez-la en quelques mots. Fatima Zahra vous répond et dessine le patron.",
    "sheet.fabric": "Tissu",
    "sheet.mode": "Choisir la taille",
    "sheet.mode.standard": "Taille Standard",
    "sheet.mode.custom": "Sur-Mesure",
    "sheet.size": "Votre taille",
    "sheet.size.hint": "Vous hésitez entre deux tailles ? Laissez vide, nous choisirons ensemble.",
    "sheet.height": "Votre taille / hauteur",
    "sheet.height.ph": "ex : 165 cm",
    "sheet.measures": "Longueur souhaitée ou mensurations",
    "sheet.measures.ph": "Longueur, poitrine, manche…",
    "sheet.optional": "optionnel",
    "sheet.guided": "Je préfère être guidée sur WhatsApp pour mes mesures",
    "sheet.color": "Couleur",
    "sheet.city": "Ville de livraison",
    "sheet.city.ph": "Tanger, Casablanca, Rabat…",
    "sheet.note": "Une précision",
    "sheet.note.ph": "Une couleur, une date…",
    "sheet.idea": "Décrivez votre pièce",
    "sheet.idea.ph": "Une abaya fluide, manches longues, vert sauge…",
    "sheet.summary": "Votre commande",
    "sheet.sum.piece": "Pièce",
    "sheet.sum.size": "Taille",
    "sheet.sum.color": "Couleur",
    "sheet.sum.city": "Ville",
    "sheet.sum.lead": "Confection",
    "sheet.sum.delivery": "Livraison",
    "sheet.sum.payment": "Paiement",
    "sheet.sum.tbd": "À choisir ensemble",
    "sheet.sum.custom": "Sur-mesure",
    "sheet.sum.guided": "guidée sur WhatsApp",
    "sheet.pay.cod": "À la livraison",
    "sheet.pay.advance": "Avance de {percent}, soit {amount}, à la commande",
    "sheet.pay.unknown": "À la livraison. Avance de {percent} dès {threshold}.",
    "sheet.cta": "Commander sur WhatsApp",
    "sheet.cta.hint": "Message déjà rédigé : vous relisez, vous envoyez.",

    "concierge.label": "Une question ? Écrivez-nous",

    "wa.hello": "Bonjour Fatima Zahra,",
    "wa.order": "Je souhaite commander cette pièce :",
    "wa.bespoke": "Je souhaite créer une pièce sur-mesure.",
    "wa.idea": "Mon idée",
    "wa.price": "Prix",
    "wa.insteadOf": "au lieu de {price}",
    "wa.priceAsk": "Pouvez-vous m'indiquer le prix ?",
    "wa.size": "Taille",
    "wa.together": "à choisir ensemble",
    "wa.custom": "Sur-mesure",
    "wa.height": "Je mesure",
    "wa.measures": "Mes mesures",
    "wa.guided": "Je préfère être guidée ici pour mes mesures.",
    "wa.check": "J'aimerais vérifier mes mesures avec vous.",
    "wa.color": "Couleur",
    "wa.city": "Ville",
    "wa.note": "Précision",
    "wa.thanks": "Merci !",
    "wa.general": "Bonjour Fatima Zahra, j'aimerais avoir un renseignement sur vos créations.",
    "wa.start": "Bonjour Fatima Zahra, je souhaite passer une commande. Pouvez-vous me conseiller ?",
    "wa.drop": "Bonjour Fatima Zahra, je souhaite être avertie en avant-première : {title}. Merci !",

    "cities": ["Tanger", "Tétouan", "Casablanca", "Rabat", "Salé", "Kénitra", "Fès", "Meknès", "Marrakech", "Agadir", "Oujda", "Nador", "Al Hoceïma", "Larache", "Chefchaouen", "Asilah", "El Jadida", "Safi", "Béni Mellal", "Laâyoune"]
  },


  /* -------------------------------------------------------------------- العربية */
  ar: {
    "meta.title": "Chetuan Création | عبايات ومعاطف وفساتين تُفصَّل في طنجة",
    "meta.description": "أتيليه فاطمة الزهراء للخياطة في طنجة. عبايات وكابات ومعاطف وفساتين تُفصَّل عند الطلب، بمقاس قياسي أو على قياساتكِ. التوصيل لجميع مدن المغرب.",

    "a11y.skip": "انتقلي إلى التشكيلة",
    "a11y.home": "Chetuan Création، العودة إلى أعلى الصفحة",
    "a11y.menuOpen": "فتح القائمة",
    "a11y.menuClose": "إغلاق القائمة",
    "a11y.lang": "لغة الموقع",
    "a11y.nav": "القائمة الرئيسية",
    "a11y.filters": "تصفية التشكيلة",
    "a11y.reviews": "رسائل الزبونات",
    "a11y.close": "إغلاق البطاقة",
    "a11y.newTab": "(يفتح واتساب)",
    "a11y.photo": "الصورة {n} من {total}",
    "a11y.photoPrev": "الصورة السابقة",
    "a11y.photoNext": "الصورة التالية",

    "strip.1": "تفصيل حسب الطلب في طنجة ({range} {unit})",
    "strip.2": "التوصيل لجميع مدن المغرب",
    "strip.3": "خصم 10% عند مشاركة إطلالتك في ستوري",

    "nav.collection": "التشكيلة",
    "nav.bespoke": "تفصيل خاص",
    "nav.atelier": "الأتيليه",
    "nav.reviews": "آراء الزبونات",
    "nav.story": "خصم 10%",
    "nav.order": "اطلبي الآن",

    "hero.eyebrow": "أتيليه الخياطة الراقية · طنجة",
    "hero.line1": "أناقة راقية،",
    "hero.line2": "تُفصَّل على مقاسكِ.",
    "hero.sub": "كل قطعة تُفصَّل عند الطلب في الأتيليه بطنجة، من قماش تختاره فاطمة الزهراء بنفسها، ثم تصلكِ أينما كنتِ في المغرب.",
    "hero.cta1": "اكتشفي التشكيلة",
    "hero.cta2": "فصّلي قطعتكِ الخاصة",

    "trust.1.t": "أقمشة يختارها الأتيليه",
    "trust.1.d": "نوفّرها نحن، ولا داعي لإحضار القماش.",
    "trust.2.t": "جميع المقاسات وتفصيل خاص",
    "trust.2.d": "من {sizeMin} إلى {sizeMax}، أو على قياساتكِ.",
    "trust.3.t": "خياطة متقنة {days} {unit}",
    "trust.3.d": "تُقصّ وتُنجز في طنجة.",
    "trust.4.t": "التوصيل لجميع مدن المغرب <bdi>({fee})</bdi>",
    "trust.4.d": "في طنجة وباقي المدن.",

    "col.title": "التشكيلة، <em>قطعة قطعة</em>",
    "col.intro": "كل موديل يُقصّ بعد طلبكِ، بمقاسكِ المعتاد أو على قياساتكِ.",
    "col.all": "الكل",
    "col.promos": "عروض خاصة",
    "col.count": { one: "قطعة واحدة", two: "قطعتان", few: "{n} قطع", many: "{n} قطعة", other: "{n} قطعة" },
    "col.error": "التشكيلة قيد التحديث. في هذه الأثناء، تجيبكِ فاطمة الزهراء عبر واتساب.",

    "card.cta": "اختاري مقاسكِ واطلبي",
    "card.onOrder": "تفصيل حسب الطلب · السعر عبر واتساب",
    "card.offer": "عرض خاص",
    "card.was": "السعر السابق",
    "card.now": "السعر",

    "tile.title": "في بالكِ <em>فكرة أخرى؟</em>",
    "tile.text": "لون أو طول أو موديل لا ترينه هنا: صِفيه لنا ونتحدث عنه.",
    "tile.cta": "فصّلي قطعتكِ",

    "steps.title": "كيف نفصّل <em>قطعتكِ على المقاس</em>",
    "steps.1.t": "اختاري الموديل",
    "steps.1.d": "القماش الراقي نختاره ونوفّره مباشرة من الأتيليه. ليس عليكِ شراء أي شيء ولا إحضاره.",
    "steps.2.t": "قياساتكِ في دقيقة واحدة",
    "steps.2.d": "مقاس قياسي من {sizeMin} إلى {sizeMax}، أو قياساتكِ الدقيقة. وإن احترتِ، نرشدكِ برسالة.",
    "steps.3.t": "الخياطة {days} {unit} ثم التوصيل",
    "steps.3.d": "نتفقّد اللمسات الأخيرة يدوياً في طنجة، ثم نرسل القطعة إليكِ. الدفع عند الاستلام، أو تسبيق {percent} لكل طلب ابتداءً من {threshold}.",
    "steps.cta": "فصّلي قطعتكِ الخاصة",

    "pattern.label": "باترون عباية: القياسات الثلاثة الأهم هي الطول والصدر والكم.",
    "pattern.front": "الأمام",
    "pattern.sleeve": "الكم",
    "pattern.band": "شريط فتحة العنق",
    "pattern.grain": "اتجاه الخيط",
    "pattern.a": "الطول",
    "pattern.b": "الصدر",
    "pattern.c": "الكم",

    "policy.title": "شروطنا <em>بكل وضوح</em>",
    "policy.lead.t": "مدة الخياطة",
    "policy.lead.d": "{lead}",
    "policy.delivery.t": "التوصيل",
    "policy.delivery.d": "{delivery}",
    "policy.cod.t": "أقل من {threshold}",
    "policy.cod.d": "الدفع عند الاستلام",
    "policy.advance.t": "ابتداءً من {threshold}",
    "policy.advance.d": "تسبيق {percent} عند الطلب",

    "atelier.title": "الأتيليه، <em>في طنجة</em>",
    "atelier.p1": "فاطمة الزهراء مصممة أزياء وباترونات. ترسم الباترون بنفسها، وتختار الأقمشة، وتُنهي خياطة كل قطعة في الأتيليه الخاص بها بطنجة.",
    "atelier.p2": "هنا لا مصنع ولا إنتاج بالجملة. نأخذ وقتنا في ضبط الكتف، وتعديل الطول، وإعادة الحاشية حتى تستقيم.",
    "atelier.quote": "كل قطعة صُممت بعناية لتمنحكِ الأناقة والراحة في كل يوم.",
    "atelier.sign": "فاطمة الزهراء",
    "atelier.role": "مصممة أزياء وباترونات، طنجة",
    "atelier.cta": "راسلي الأتيليه",
    "atelier.alt": "أتيليه الخياطة Chetuan Création في طنجة: طاولة القص، ومانيكان، وآلات الخياطة، وثريا نحاسية بكرات من المرمر.",

    "reviews.title": "زبوناتنا يرتدين <em><bdi>Chetuan Création</bdi></em>",
    "reviews.sub": "رسائل وصلتنا بعد التسليم، ننشرها كما كُتبت.",
    "reviews.note": "بالعربية",

    "story.title": "شاركي إطلالتكِ",
    "story.title2": "خصم 10% على طلبكِ القادم",
    "story.text": "عند استلام قطعتكِ، أشيري إلى <bdi>{ig}</bdi> في ستوري إنستغرام أو <bdi>{tt}</bdi> على تيك توك، لتستفيدي من خصم 10% على طلبكِ القادم.",

    "foot.positioning": "تفصيل على المقاس وملابس جاهزة",
    "foot.city": "طنجة، المغرب",
    "foot.contact": "راسلينا",
    "foot.follow": "تابعي الأتيليه",
    "foot.practical": "التوصيل والدفع",
    "foot.practical.1": "التوصيل: {delivery}",
    "foot.practical.2": "مدة الخياطة: {lead}",
    "foot.practical.3": "الدفع عند الاستلام، وتسبيق {percent} ابتداءً من {threshold}",
    "foot.care": "نصائح العناية",
    "foot.credit": "إنجاز",

    "care.title": "العناية بالقطعة",
    "care.wash": "غسل لطيف 30°",
    "care.dry": "تجفيف في الظل",
    "care.iron": "كي خفيف من الداخل",

    "sheet.bespoke.title": "قطعتكِ على المقاس",
    "sheet.bespoke.sub": "صِفيها ببضع كلمات. فاطمة الزهراء تجيبكِ وترسم الباترون.",
    "sheet.fabric": "القماش",
    "sheet.mode": "اختيار المقاس",
    "sheet.mode.standard": "مقاس قياسي",
    "sheet.mode.custom": "تفصيل خاص",
    "sheet.size": "مقاسكِ",
    "sheet.size.hint": "مترددة بين مقاسين؟ اتركيه فارغاً ونختاره معاً.",
    "sheet.height": "طولكِ",
    "sheet.height.ph": "مثال: 165 سم",
    "sheet.measures": "الطول المطلوب أو القياسات",
    "sheet.measures.ph": "الطول، الصدر، الكم…",
    "sheet.optional": "اختياري",
    "sheet.guided": "أفضّل أن ترشدوني عبر واتساب لأخذ قياساتي",
    "sheet.color": "اللون",
    "sheet.city": "مدينة التوصيل",
    "sheet.city.ph": "طنجة، الدار البيضاء، الرباط…",
    "sheet.note": "ملاحظة",
    "sheet.note.ph": "تاريخ، لون، تعديل ترغبين فيه…",
    "sheet.idea": "صِفي قطعتكِ",
    "sheet.idea.ph": "عباية فضفاضة بأكمام طويلة ولون أخضر هادئ…",
    "sheet.summary": "طلبكِ",
    "sheet.sum.piece": "القطعة",
    "sheet.sum.size": "المقاس",
    "sheet.sum.color": "اللون",
    "sheet.sum.city": "المدينة",
    "sheet.sum.lead": "الخياطة",
    "sheet.sum.delivery": "التوصيل",
    "sheet.sum.payment": "الدفع",
    "sheet.sum.tbd": "نختاره معاً",
    "sheet.sum.custom": "تفصيل خاص",
    "sheet.sum.guided": "نرشدكِ عبر واتساب",
    "sheet.pay.cod": "عند الاستلام",
    "sheet.pay.advance": "تسبيق {percent}، أي {amount}، عند الطلب",
    "sheet.pay.unknown": "عند الاستلام. تسبيق {percent} ابتداءً من {threshold}.",
    "sheet.cta": "اطلبي عبر واتساب",
    "sheet.cta.hint": "يفتح واتساب ورسالتكِ جاهزة. راجعيها ثم أرسليها.",

    "concierge.label": "لديكِ سؤال؟ راسلينا",

    "wa.hello": "السلام عليكم فاطمة الزهراء،",
    "wa.order": "أرغب في طلب هذه القطعة:",
    "wa.bespoke": "أرغب في تفصيل قطعة خاصة على مقاسي.",
    "wa.idea": "فكرتي",
    "wa.price": "السعر",
    "wa.insteadOf": "بدلاً من {price}",
    "wa.priceAsk": "هل يمكنكِ إخباري بالسعر؟",
    "wa.size": "المقاس",
    "wa.together": "نختاره معاً",
    "wa.custom": "تفصيل خاص",
    "wa.height": "طولي",
    "wa.measures": "قياساتي",
    "wa.guided": "أفضّل أن ترشديني هنا لأخذ قياساتي.",
    "wa.check": "أودّ مراجعة قياساتي معكِ.",
    "wa.color": "اللون",
    "wa.city": "المدينة",
    "wa.note": "ملاحظة",
    "wa.thanks": "شكراً جزيلاً",
    "wa.general": "السلام عليكم فاطمة الزهراء، أود الاستفسار عن تصاميمكِ.",
    "wa.start": "السلام عليكم فاطمة الزهراء، أرغب في طلب قطعة. هل يمكنكِ مساعدتي في الاختيار؟",
    "wa.drop": "السلام عليكم فاطمة الزهراء، أود أن أكون أول من يكتشف {title}. شكراً!",

    "cities": ["طنجة", "تطوان", "الدار البيضاء", "الرباط", "سلا", "القنيطرة", "فاس", "مكناس", "مراكش", "أكادير", "وجدة", "الناظور", "الحسيمة", "العرائش", "شفشاون", "أصيلة", "الجديدة", "آسفي", "بني ملال", "العيون"]
  }
};


/* =============================================================================
   Translation engine
   ============================================================================= */
const I18n = (() => {
  const STORE = "chetuan-lang";
  let lang = "fr";

  const store = {
    get() { try { return localStorage.getItem(STORE); } catch (e) { return null; } },
    set(v) { try { localStorage.setItem(STORE, v); } catch (e) { /* private mode */ } }
  };

  /* "30 à 50 DH (Tanger & tout le Maroc)" becomes "30 à 50 DH" */
  const bare = (s) => String(s == null ? "" : s).replace(/\s*\([^)]*\)/g, "").trim();
  const escapeHTML = (s) => String(s == null ? "" : s)
    .replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

  /* Typesetting: a line never breaks before ? ! ; : », between a number and its word, inside
     "5–7" or just after an & (in Arabic, just after على). French apostrophes are curled. */
  const typeset = (s) => lang !== "fr"
    ? String(s).replace(/خصم (?=\d)/g, "خصم\u00A0").replace(/(^|\s)على /g, "$1على\u00A0")
    : String(s)
      .replace(/'/g, "\u2019")
      .replace(/ (?=[?!;»])/g, "\u202F")
      .replace(/« /g, "«\u202F")
      .replace(/ (?=:)/g, "\u00A0")
      .replace(/(\d) (?=(?:DH|cm|jours)\b)/gi, "$1\u00A0")
      .replace(/(\d)–(?=\d)/g, "$1\u2060–\u2060")
      .replace(/(&(?:amp;)?) /g, "$1\u00A0");

  const group = (n) => String(Math.round(n * 100) / 100).replace(".", ",").replace(/\B(?=(\d{3})+(?!\d))/g, "\u00A0");
  const money = (n, l = lang) => group(n) + "\u00A0" + (l === "ar" ? "درهم" : "DH");

  function variables(l) {
    const sizes = SITE.sizes && SITE.sizes.length ? SITE.sizes : ["S", "XXL"];
    /* The short mentions are in days: "2 à 3 semaines" becomes 14–21 */
    const weeks = /semaine/i.test(SITE.leadTimeDays.fr);
    const [from, to] = (String(SITE.leadTimeDays.fr).match(/\d+/g) || [weeks ? 1 : 7]).map((n) => String(weeks ? n * 7 : n));
    const [, low, high] = String(SITE.deliveryFee.fr).match(/(\d+)\s*(?:à|-|–)\s*(\d+)/) || [];
    return {
      lead: SITE.leadTimeDays[l] || SITE.leadTimeDays.fr,
      days: !to ? from : l === "ar" ? `من ${from} إلى ${to}` : `${from}–${to}`,
      unit: Number(to || from) > 10 ? "يوماً" : "أيام",         // Arabic counts 3 to 10 in the plural, then in the singular
      range: !to ? from : `\u2066${from}-${to}\u2069`,          // "5-7" keeps its order inside an Arabic line
      delivery: SITE.deliveryFee[l] || SITE.deliveryFee.fr,
      fee: high && l === "fr" ? `${low}–${high}\u00A0DH` : bare(SITE.deliveryFee[l] || SITE.deliveryFee.fr),
      threshold: money(SITE.advanceThresholdMAD, l),
      percent: SITE.advancePercent + "%",
      sizeMin: sizes[0],
      sizeMax: sizes[sizes.length - 1],
      wa: SITE.whatsappDisplay,
      ig: SITE.instagramHandle,
      tt: SITE.tiktokHandle
    };
  }

  /* say() is the plain text, as typed: used for WhatsApp messages.
     t() is the same text, typeset for the page. */
  function say(key, extra, html) {
    let raw = TEXTS[lang][key] !== undefined ? TEXTS[lang][key] : TEXTS.fr[key];
    if (raw === undefined) return key;
    if (Array.isArray(raw)) return raw;
    if (typeof raw === "object") {
      const form = new Intl.PluralRules(lang).select(extra && extra.n);
      raw = raw[form] || raw.other;
    }
    const vars = Object.assign(variables(lang), extra);
    return raw.replace(/\{(\w+)\}/g, (m, name) => {
      if (vars[name] === undefined) return m;
      return html ? escapeHTML(vars[name]) : vars[name];
    });
  }
  function t(key, extra, html) {
    const text = say(key, extra, html);
    return typeof text === "string" ? typeset(text) : text;
  }

  /* data-i18n="key"            plain text
     data-i18n-html="key"       our own markup (em, bdi)
     data-i18n-attr="attr:key; attr:key"                                   */
  function apply(root = document) {
    root.querySelectorAll("[data-i18n]").forEach((el) => { el.textContent = t(el.dataset.i18n); });
    root.querySelectorAll("[data-i18n-html]").forEach((el) => { el.innerHTML = t(el.dataset.i18nHtml, null, true); });
    root.querySelectorAll("[data-i18n-attr]").forEach((el) => {
      el.dataset.i18nAttr.split(";").forEach((pair) => {
        const i = pair.indexOf(":");
        if (i > 0) el.setAttribute(pair.slice(0, i).trim(), t(pair.slice(i + 1).trim()));
      });
    });
  }

  function set(next, persist = true) {
    lang = next === "ar" ? "ar" : "fr";
    const html = document.documentElement;
    html.lang = lang;
    html.dir = lang === "ar" ? "rtl" : "ltr";
    if (persist) store.set(lang);
    document.title = t("meta.title");
    const d = document.querySelector('meta[name="description"]');
    if (d) d.setAttribute("content", t("meta.description"));
    apply();
  }

  /* Order: ?lang=ar in a shared link, then the visitor's last choice, then the default. */
  function detect() {
    let q = null;
    try { q = new URLSearchParams(location.search).get("lang"); } catch (e) { /* old browser */ }
    const pick = [q, store.get(), SITE.defaultLang].find((l) => l === "fr" || l === "ar");
    return pick || "fr";
  }

  return {
    get lang() { return lang; },
    get rtl() { return lang === "ar"; },
    t, say, typeset, set, apply, detect, money, bare, escapeHTML
  };
})();
