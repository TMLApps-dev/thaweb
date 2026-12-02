import type { UiLang } from '../config/urls';

export function isRtl(lang: UiLang): boolean {
  return lang === 'ar';
}

export function detectBrowserLang(): UiLang {
  if (typeof navigator === 'undefined') return 'fr';
  const langs = navigator.languages?.length ? navigator.languages : [navigator.language];
  for (const raw of langs) {
    const code = raw?.toLowerCase().slice(0, 2);
    if (code === 'ar') return 'ar';
    if (code === 'en') return 'en';
    if (code === 'fr') return 'fr';
  }
  return 'fr';
}

export const BRAND_NAME: Record<UiLang, string> = {
  fr: 'Thaweb',
  en: 'Thaweb',
  ar: 'ثواب',
};

export interface Translations {
  meta: {
    title: string;
    description: string;
    appTitle: string;
    ogLocale: string;
    ogImageAlt: string;
    subpages: Record<
      'sources' | 'privacy' | 'terms' | 'support' | 'contact',
      { title: string; description: string }
    >;
  };
  nav: {
    features: string;
    commitment: string;
    install: string;
    support: string;
    sources: string;
    openApp: string;
    backHome: string;
    menu: string;
  };
  hero: {
    title: string;
    subtitle: string;
    primaryCta: string;
    secondaryCta: string;
    reassurance: string;
  };
  features: {
    heading: string;
    subheading: string;
    items: Array<{ title: string; desc: string }>;
  };
  commitment: {
    heading: string;
    items: Array<{ title: string; desc: string }>;
  };
  faq: {
    heading: string;
    items: Array<{ q: string; a: string }>;
  };
  install: {
    heading: string;
    subheading: string;
    steps: Array<{ platform: string; steps: [string, string, string] }>;
    ctaButton: string;
  };
  support: {
    title: string;
    heading: string;
    intro: string;
    localNote: string;
    ctaLabel: string;
    noPressure: string;
  };
  sources: {
    title: string;
    heading: string;
    intro: string;
    items: Array<{ name: string; role: string; license: string; url: string }>;
  };
  privacy: {
    title: string;
    heading: string;
    updated: string;
    paragraphs: string[];
  };
  terms: {
    title: string;
    heading: string;
    paragraphs: string[];
  };
  contact: {
    title: string;
    heading: string;
    intro: string;
    emailLabel: string;
  };
  footer: {
    tagline: string;
    privacy: string;
    terms: string;
    sources: string;
    support: string;
    contact: string;
    copyright: string;
  };
  app: {
    loading: string;
    integrityErrorTitle: string;
    integrityErrorDesc: string;
    retry: string;
    surahLabel: string;
    pageLabel: string;
    juzLabel: string;
    khatmaLine: string;
    khatmaCompleted: string;
    play: string;
    pause: string;
    pausedState: string;
    followRecitation: string;
    fixedSpeed: string;
    speedLabel: string;
    reciterLabel: string;
    more: string;
    less: string;
    close: string;
    mushafView: string;
    verseView: string;
    search: string;
    bookmarks: string;
    settings: string;
    hideArabic: string;
    showArabic: string;
    hideTranslation: string;
    showTranslation: string;
    downloadSurahOffline: string;
    surahDownloaded: string;
    downloadingSurah: string;
    offlineBadge: string;
    audioError: string;
    networkError: string;
    updateAvailable: string;
    reloadApp: string;
    installApp: string;
    iosInstallTitle: string;
    iosInstallSteps: string;
    hints: {
      centerTap: string;
      swipePage: string;
      longPressVerse: string;
      gotIt: string;
    };
    wordSheet: {
      title: string;
      listenWord: string;
      grammarTitle: string;
      grammarUnavailable: string;
      sourceLangNote: string;
      actions: {
        tafsir: string;
        readFromHere: string;
        bookmark: string;
        bookmarked: string;
        shareImage: string;
      };
    };
    audioControls: {
      singleVerse: string;
      loopVerse: string;
      rangeMode: string;
      continuous: string;
      fromAyah: string;
      toAyah: string;
    };
    tafsirModal: {
      title: string;
      choosePrompt: string;
      languageFilter: string;
      noFrenchNote: string;
      loading: string;
      error: string;
      changeEdition: string;
    };
    bookmarksModal: {
      title: string;
      empty: string;
      remove: string;
      open: string;
    };
    searchModal: {
      title: string;
      placeholder: string;
      noResults: string;
      surahsSection: string;
      versesSection: string;
      searchTranslationHint: string;
    };
    shareModal: {
      title: string;
      downloadPng: string;
      copyText: string;
      copied: string;
    };
    settingsModal: {
      title: string;
      uiLanguage: string;
      translationSection: string;
      translationLanguage: string;
      translator: string;
      showTranslation: string;
      tafsirEdition: string;
      noneSelected: string;
      reciter: string;
      appearance: string;
      theme: string;
      themes: { auto: string; light: string; dark: string; sepia: string };
      arabicSize: string;
      translationSize: string;
      digitStyle: string;
      digits: { auto: string; western: string; arabic: string };
      khatmaPlan: string;
      khatmaToggle: string;
      dailyReminder: string;
      reminderTime: string;
      backupTitle: string;
      exportJson: string;
      importJson: string;
      importSuccess: string;
      importError: string;
      aboutSources: string;
      privacyLink: string;
      supportLink: string;
      fontCheckLink: string;
    };
    fontTest: {
      title: string;
      desc: string;
      checksumLabel: string;
    };
  };
}

export const TRANSLATIONS: Record<UiLang, Translations> = {
  fr: {
    meta: {
      title: 'Thaweb — Lire et méditer le Coran dans un sanctuaire calme',
      description:
        'Lisez le Coran verset par verset ou en page mushaf plein écran, avec traduction, audio et défilement automatique. Gratuit, sans pub, sans compte et hors ligne.',
      appTitle: 'Thaweb — Lecteur du Coran',
      ogLocale: 'fr_FR',
      ogImageAlt: 'Thaweb — Lire et méditer le Coran dans un sanctuaire calme, gratuit et hors ligne',
      subpages: {
        sources: {
          title: 'Sources vérifiées et licences — Thaweb',
          description:
            'Origine vérifiée du texte coranique Uthmani, pagination du mushaf Médinois, traductions, tafsirs, récitations audio et polices libres utilisés par Thaweb.',
        },
        privacy: {
          title: 'Politique de confidentialité — Thaweb',
          description:
            'Thaweb fonctionne sans compte, sans publicité et sans suivi. Signets, progression de lecture et réglages restent stockés localement sur votre appareil.',
        },
        terms: {
          title: 'Conditions d’utilisation — Thaweb',
          description:
            'Conditions simples d’utilisation de Thaweb, lecteur du Coran gratuit, vérifié, sans publicité et respectueux des sources religieuses reconnues.',
        },
        support: {
          title: 'Soutenir Thaweb — Projet libre sans pub',
          description:
            'Toutes les fonctions de Thaweb sont gratuites et ouvertes à tous. Découvrez comment soutenir bénévolement l’hébergement et le développement.',
        },
        contact: {
          title: 'Contacter l’équipe — Thaweb',
          description:
            'Une question, une suggestion ou un signalement d’affichage sur Thaweb ? Contactez directement l’équipe par courriel pour toute remarque.',
        },
      },
    },
    nav: {
      features: 'Fonctionnalités',
      commitment: 'Engagement',
      install: 'Installer',
      sources: 'Sources',
      support: 'Soutenir',
      openApp: "Ouvrir l'application",
      backHome: 'Accueil',
      menu: 'Menu',
    },
    hero: {
      title: 'Lire et méditer le Coran dans un sanctuaire calme, sans distraction.',
      subtitle:
        'Lisez le Coran verset par verset, avec traduction, audio et défilement automatique. Gratuit, sans pub, sans compte.',
      primaryCta: "Ouvrir l'application",
      secondaryCta: 'Voir les fonctionnalités',
      reassurance: 'Gratuit · Sans pub · Sans compte · Fonctionne hors ligne',
    },
    features: {
      heading: 'Pensé pour la lecture sereine sur téléphone',
      subheading:
        'Chaque geste reste simple : la page du Coran occupe tout l’écran, les commandes apparaissent uniquement quand vous en avez besoin.',
      items: [
        {
          title: 'Page mushaf plein écran',
          desc: 'Les 604 pages du mushaf Médinois en Uthmani vérifié, sans barre permanente ni distraction visuelle.',
        },
        {
          title: 'Verset par verset avec traduction',
          desc: 'Basculez en un geste vers une lecture verset par verset avec traduction fidèle et option d’auto-test.',
        },
        {
          title: 'Audio avec boucle et plage',
          desc: 'Écoutez un verset, une plage de versets ou en continu avec choix du récitateur et vitesse de 0,75× à 1,5×.',
        },
        {
          title: 'Défilement automatique apaisé',
          desc: 'Suivez la récitation verset après verset ou activez un défilement à vitesse fixe, mis en pause d’un simple toucher.',
        },
        {
          title: 'Mot à mot et morphologie',
          desc: 'Touchez n’importe quel mot pour afficher sa glose vérifiée, sa translittération, son audio et son analyse.',
        },
        {
          title: 'Tafsir au choix',
          desc: 'Choisissez librement votre édition de tafsir parmi les langues disponibles, chargée à la demande et hors ligne.',
        },
      ],
    },
    commitment: {
      heading: 'Notre engagement',
      items: [
        {
          title: 'Zéro publicité, à jamais',
          desc: 'Aucune bannière, aucun traceur publicitaire, aucune interruption pendant la lecture.',
        },
        {
          title: 'Aucun compte exigé',
          desc: 'Ouvrez l’application et lisez immédiatement, sans inscription ni mot de passe.',
        },
        {
          title: 'Vos données restent chez vous',
          desc: 'Signets, dernière page et préférences sont enregistrés localement sur votre appareil.',
        },
        {
          title: 'Sauvegarde libre en JSON',
          desc: 'Exportez et importez vos signets et réglages à tout moment en un fichier ouvert.',
        },
      ],
    },
    faq: {
      heading: 'Questions fréquentes',
      items: [
        {
          q: 'Thaweb fonctionne-t-il sans connexion internet ?',
          a: 'Oui. Dès le premier chargement, le texte complet du Coran (604 pages) et vos sourates, traductions et audios consultés sont mis en cache pour être lus hors ligne.',
        },
        {
          q: 'D’où provient le texte arabe du Coran ?',
          a: 'Le texte Uthmani est embarqué statiquement depuis les éditions vérifiées du Complexe du Roi Fahd (Quran.com / Tanzil) et contrôlé automatiquement (114 sourates, 6 236 versets, somme de contrôle SHA-256).',
        },
        {
          q: 'Pourquoi aucun tafsir n’est-il sélectionné par défaut ?',
          a: 'Pour rester fidèle à votre préférence linguistique et de lecture, Thaweb vous laisse choisir votre édition de tafsir lors de la première ouverture.',
        },
        {
          q: 'Puis-je sauvegarder ma progression sur un autre téléphone ?',
          a: 'Oui. Dans Réglages, exportez un fichier .json contenant votre position, vos signets et vos préférences, puis importez-le sur votre nouvel appareil.',
        },
      ],
    },
    install: {
      heading: 'Installer Thaweb sur votre appareil',
      subheading: 'Une application web progressive légère qui s’installe en quelques secondes, sans passer par un store.',
      steps: [
        {
          platform: 'Android (Chrome)',
          steps: [
            'Ouvrez Thaweb dans Chrome.',
            'Touchez le menu ⋮ en haut à droite.',
            'Sélectionnez « Installer l’application ».',
          ],
        },
        {
          platform: 'iPhone et iPad (Safari)',
          steps: [
            'Ouvrez Thaweb dans Safari.',
            'Touchez le bouton Partager en bas.',
            'Choisissez « Sur l’écran d’accueil ».',
          ],
        },
        {
          platform: 'Ordinateur (Chrome / Edge)',
          steps: [
            'Ouvrez Thaweb dans votre navigateur.',
            'Cliquez sur l’icône d’installation dans la barre d’adresse.',
            'Confirmez pour ouvrir Thaweb dans sa propre fenêtre.',
          ],
        },
      ],
      ctaButton: "Lancer et installer l'application",
    },
    support: {
      title: 'Soutenir Thaweb',
      heading: 'Soutenir un projet libre et sans publicité',
      intro:
        'Thaweb est entièrement gratuit pour toutes ses fonctions et sans aucune publicité. Votre soutien aide à couvrir l’hébergement du relais et le développement indépendant.',
      localNote:
        'Les moyens de contribution locale adaptés à l’Algérie (BaridiMob / CCP et virement) sont affichés de manière transparente avant toute activation de paiement en ligne.',
      ctaLabel: 'Nous contacter pour soutenir',
      noPressure: 'Aucune fonction n’est verrouillée : tout reste libre et accessible à tous.',
    },
    sources: {
      title: 'Sources et crédits',
      heading: 'Sources vérifiées et licences',
      intro:
        'Thaweb n’invente ni ne génère jamais de texte religieux. Chaque source est vérifiée, attribuée et respecte ses conditions d’utilisation.',
      items: [
        {
          name: 'Texte coranique Uthmani (Complexe du Roi Fahd)',
          role: 'Texte arabe intégral (114 sourates, 6 236 versets)',
          license: 'Source : Quran.com API v4 / Tanzil',
          url: 'https://quran.com',
        },
        {
          name: 'Pagination du Mushaf Médinois (604 pages)',
          role: 'Correspondance pages, juz et hizb',
          license: 'Source : AlQuran.cloud & Quran.com v4',
          url: 'https://alquran.cloud',
        },
        {
          name: 'Traductions et mot à mot',
          role: 'Traductions (Hamidullah, Abdel Haleem…) et gloses mot à mot',
          license: 'API Quran.com v4 (attribution affichée par édition)',
          url: 'https://api-docs.quran.com',
        },
        {
          name: 'Tafsirs et audio verset par verset',
          role: 'Éditions de tafsir assainies et récitations audio CDN',
          license: 'Quran.com CDN & EveryAyah / spa5k/tafsir_api (MIT)',
          url: 'https://everyayah.com',
        },
        {
          name: 'Polices Amiri Quran & Scheherazade New',
          role: 'Typographie coranique OpenType avec placement complet des diacritiques',
          license: 'SIL Open Font License (OFL)',
          url: 'https://fonts.google.com/specimen/Amiri+Quran',
        },
      ],
    },
    privacy: {
      title: 'Politique de confidentialité',
      heading: 'Respect total de votre vie privée',
      updated: 'Mise à jour : décembre 2026',
      paragraphs: [
        'Thaweb ne collecte aucune donnée personnelle nominative, ne demande aucun compte et ne dépose aucun cookie publicitaire ou de suivi.',
        'Votre dernière page lue, vos signets, votre suivi de khatma et vos préférences d’affichage sont stockés exclusivement en local sur votre appareil (IndexedDB et localStorage).',
        'Lorsque vous chargez une traduction, un tafsir, un mot à mot ou un fichier audio, seule la requête technique nécessaire est transmise à l’API de données ou au relais de cache, sans profil utilisateur ni conservation d’historique individuel.',
        'Vous pouvez exporter ou effacer l’intégralité de vos données locales à tout moment depuis les réglages de l’application.',
      ],
    },
    terms: {
      title: 'Conditions d’utilisation',
      heading: 'Conditions simples d’utilisation',
      paragraphs: [
        'Thaweb est mis à disposition gratuitement pour faciliter la lecture, l’écoute et la méditation du Saint Coran.',
        'Thaweb aide à lire et à consulter des traductions et commentaires reconnus, mais ne remplace en aucun cas un enseignant qualifié ni un avis savant pour l’apprentissage du tajwid ou l’interprétation juridique.',
        'Malgré les contrôles d’intégrité automatisés (somme de contrôle et vérification des 6 236 versets), si vous observez la moindre anomalie d’affichage, merci de nous la signaler par courriel.',
      ],
    },
    contact: {
      title: 'Contact',
      heading: 'Écrire à l’équipe Thaweb',
      intro: 'Une question, une suggestion ou un signalement d’affichage ? Écrivez-nous directement.',
      emailLabel: 'Envoyer un courriel',
    },
    footer: {
      tagline: 'Sanctuaire de lecture coranique gratuit, sans publicité et hors ligne.',
      privacy: 'Confidentialité',
      terms: 'Conditions',
      sources: 'Sources et crédits',
      support: 'Soutenir',
      contact: 'Contact',
      copyright: 'Thaweb — Libre, sobre et respectueux.',
    },
    app: {
      loading: 'Vérification du texte sacré…',
      integrityErrorTitle: 'Vérification du texte interrompue',
      integrityErrorDesc:
        'Par respect pour l’intégrité du Coran, le texte n’est pas affiché car la vérification des 114 sourates et 6 236 versets a échoué.',
      retry: 'Réessayer',
      surahLabel: 'Sourate',
      pageLabel: 'Page',
      juzLabel: 'Juz',
      khatmaLine: 'Page {page} / 604 · {percent}%',
      khatmaCompleted: 'Khatma achevée — Qu’Allah accepte votre lecture',
      play: 'Écouter',
      pause: 'Pause',
      pausedState: 'En pause',
      followRecitation: 'Suivre l’audio',
      fixedSpeed: 'Vitesse fixe',
      speedLabel: 'Vitesse',
      reciterLabel: 'Récitateur',
      more: 'Plus',
      less: 'Moins',
      close: 'Fermer',
      mushafView: 'Page mushaf',
      verseView: 'Verset par verset',
      search: 'Rechercher',
      bookmarks: 'Signets',
      settings: 'Réglages',
      hideArabic: 'Masquer l’arabe',
      showArabic: 'Afficher l’arabe',
      hideTranslation: 'Masquer traduction',
      showTranslation: 'Afficher traduction',
      downloadSurahOffline: 'Télécharger cette sourate pour l’usage hors ligne',
      surahDownloaded: 'Sourate disponible hors ligne',
      downloadingSurah: 'Téléchargement hors ligne…',
      offlineBadge: 'Mode hors ligne — textes et audios en cache',
      audioError: 'Impossible de charger la récitation. Vérifiez votre connexion ; le texte reste lisible.',
      networkError: 'Connexion indisponible. Seules les données en cache sont affichées.',
      updateAvailable: 'Une mise à jour discrète est prête.',
      reloadApp: 'Actualiser',
      installApp: 'Installer',
      iosInstallTitle: 'Installer Thaweb sur iPhone / iPad',
      iosInstallSteps: 'Touchez Partager dans Safari, puis « Sur l’écran d’accueil ».',
      hints: {
        centerTap: 'Touchez au centre pour afficher le menu',
        swipePage: 'Balayez horizontalement pour tourner la page',
        longPressVerse: 'Touchez un verset ou un mot pour ses options',
        gotIt: 'Compris',
      },
      wordSheet: {
        title: 'Mot à mot',
        listenWord: 'Écouter le mot',
        grammarTitle: 'Analyse grammaticale et morphologique',
        grammarUnavailable: 'Détail grammatical non fourni pour cette entrée.',
        sourceLangNote: 'Source mot à mot disponible en anglais',
        actions: {
          tafsir: 'Tafsir',
          readFromHere: 'Lire d’ici',
          bookmark: 'Signet',
          bookmarked: 'Enregistré',
          shareImage: 'Partager',
        },
      },
      audioControls: {
        singleVerse: '1 verset',
        loopVerse: 'Boucle',
        rangeMode: 'Plage',
        continuous: 'Continu',
        fromAyah: 'Du verset',
        toAyah: 'Au verset',
      },
      tafsirModal: {
        title: 'Tafsir du verset',
        choosePrompt: 'Choisissez une édition de tafsir selon la langue qui vous convient :',
        languageFilter: 'Langues disponibles',
        noFrenchNote: 'Aucune édition de tafsir en français n’est confirmée dans la source actuelle.',
        loading: 'Chargement du tafsir…',
        error: 'Impossible de charger ce tafsir hors ligne sans mise en cache préalable.',
        changeEdition: 'Changer d’édition',
      },
      bookmarksModal: {
        title: 'Signets enregistrés',
        empty: 'Aucun signet pour le moment. Touchez un verset pour l’enregistrer.',
        remove: 'Supprimer',
        open: 'Ouvrir',
      },
      searchModal: {
        title: 'Rechercher dans le Coran',
        placeholder: 'Nom de sourate, numéro (ex. 2:255) ou mot arabe…',
        noResults: 'Aucun résultat trouvé.',
        surahsSection: 'Sourates',
        versesSection: 'Versets',
        searchTranslationHint: 'La recherche couvre les 114 sourates, les 6 236 versets arabes et les traductions en cache.',
      },
      shareModal: {
        title: 'Partager le verset en image',
        downloadPng: 'Télécharger l’image',
        copyText: 'Copier le texte',
        copied: 'Copié',
      },
      settingsModal: {
        title: 'Réglages',
        uiLanguage: 'Langue de l’interface',
        translationSection: 'Traduction',
        translationLanguage: 'Langue de traduction',
        translator: 'Traducteur',
        showTranslation: 'Afficher la traduction en vue verset',
        tafsirEdition: 'Tafsir préféré',
        noneSelected: 'Aucun (choisir à l’ouverture)',
        reciter: 'Récitateur',
        appearance: 'Apparence et lecture',
        theme: 'Thème',
        themes: { auto: 'Automatique', light: 'Clair', dark: 'Sombre', sepia: 'Sépia' },
        arabicSize: 'Taille du texte arabe',
        translationSize: 'Taille de la traduction',
        digitStyle: 'Style des chiffres',
        digits: { auto: 'Selon la langue', western: '1 2 3', arabic: '١ ٢ ٣' },
        khatmaPlan: 'Khatma douce (30 jours)',
        khatmaToggle: 'Afficher la progression sur une ligne',
        dailyReminder: 'Rappel quotidien discret',
        reminderTime: 'Heure du rappel',
        backupTitle: 'Sauvegarde locale (.json)',
        exportJson: 'Exporter (.json)',
        importJson: 'Importer (.json)',
        importSuccess: 'Sauvegarde restaurée avec succès.',
        importError: 'Fichier de sauvegarde invalide.',
        aboutSources: 'À propos et sources',
        privacyLink: 'Confidentialité',
        supportLink: 'Soutenir Thaweb',
        fontCheckLink: 'Vérification typographique (20 versets)',
      },
      fontTest: {
        title: 'Contrôle interne des 20 versets Uthmani',
        desc: 'Vérification visuelle du positionnement des diacritiques (harakat, maddah, waqf) avec la police Amiri Quran.',
        checksumLabel: 'Somme de contrôle SHA-256',
      },
    },
  },
  en: {
    meta: {
      title: 'Thaweb — Read and reflect on the Quran in a calm sanctuary',
      description:
        'Read the Quran in fullscreen mushaf or verse-by-verse with translation, audio recitation, and auto-scroll. Free, ad-free, no account, offline-ready.',
      appTitle: 'Thaweb — Quran Reader',
      ogLocale: 'en_US',
      ogImageAlt: 'Thaweb — Read and reflect on the Quran in a calm, ad-free offline sanctuary',
      subpages: {
        sources: {
          title: 'Verified Sources & Credits — Thaweb',
          description:
            'Verified origin of the Uthmani Quran text, 604-page Madani pagination, translations, tafsirs, audio recitations, and open fonts used in Thaweb.',
        },
        privacy: {
          title: 'Privacy Policy — Thaweb',
          description:
            'Thaweb works without accounts, advertisements, or tracking cookies. Bookmarks, reading progress, and preferences stay strictly local on your device.',
        },
        terms: {
          title: 'Terms of Use — Thaweb',
          description:
            'Simple terms of use for Thaweb, a free, ad-free, integrity-checked Quran reader built with respect for verified scholarly sources.',
        },
        support: {
          title: 'Support Thaweb — Ad-free Quran reader',
          description:
            'Every feature in Thaweb is free and unlocked for all. Learn how voluntary support helps maintain hosting and independent development.',
        },
        contact: {
          title: 'Contact the Team — Thaweb',
          description:
            'Have a question, suggestion, or display report regarding Thaweb? Reach out directly to our team by email.',
        },
      },
    },
    nav: {
      features: 'Features',
      commitment: 'Commitment',
      install: 'Install',
      sources: 'Sources',
      support: 'Support',
      openApp: 'Open the app',
      backHome: 'Home',
      menu: 'Menu',
    },
    hero: {
      title: 'Read and reflect on the Quran in a calm, distraction-free sanctuary.',
      subtitle:
        'Read the Quran verse by verse with translation, audio recitation, and gentle auto-scroll. Free, ad-free, no account required.',
      primaryCta: 'Open the app',
      secondaryCta: 'See features',
      reassurance: 'Free · Ad-free · No account · Works offline',
    },
    features: {
      heading: 'Crafted for serene reading on mobile',
      subheading:
        'Every detail stays out of your way: the Quran page fills the screen, and controls appear only when you tap.',
      items: [
        {
          title: 'Fullscreen mushaf page',
          desc: 'All 604 Madani mushaf pages in verified Uthmani script with zero permanent bars or clutter.',
        },
        {
          title: 'Verse by verse with translation',
          desc: 'Switch in one tap to verse-by-verse mode with verified translations and self-testing toggles.',
        },
        {
          title: 'Audio with loop & verse range',
          desc: 'Listen to one verse, a loop, a custom range, or continuously with reciter choice and 0.75×–1.5× speed.',
        },
        {
          title: 'Calm auto-scroll',
          desc: 'Follow the recitation verse by verse or scroll at a steady pace; tap anywhere to pause or resume.',
        },
        {
          title: 'Word-by-word & morphology',
          desc: 'Tap any word to view its verified gloss, transliteration, audio pronunciation, and grammatical note.',
        },
        {
          title: 'Your choice of tafsir',
          desc: 'Pick your preferred tafsir edition from available languages, loaded on demand and cached offline.',
        },
      ],
    },
    commitment: {
      heading: 'Our commitment',
      items: [
        {
          title: 'Zero ads, forever',
          desc: 'No banners, no ad trackers, no interruptions during your reading.',
        },
        {
          title: 'No account required',
          desc: 'Open the app and start reading immediately—no sign-up, no password.',
        },
        {
          title: 'Data stays on your device',
          desc: 'Bookmarks, reading position, and preferences are stored locally on your phone.',
        },
        {
          title: 'Exportable JSON backup',
          desc: 'Export and import your bookmarks and settings anytime in an open JSON file.',
        },
      ],
    },
    faq: {
      heading: 'Frequently asked questions',
      items: [
        {
          q: 'Does Thaweb work offline?',
          a: 'Yes. After first load, the complete Arabic Quran (604 pages) plus any surahs, translations, and audio you opened or saved are cached for offline reading.',
        },
        {
          q: 'Where does the Arabic Quran text come from?',
          a: 'The Uthmani text is statically embedded from verified King Fahd Complex editions (Quran.com / Tanzil) and automatically checked at startup (114 surahs, 6,236 verses, SHA-256 checksum).',
        },
        {
          q: 'Why is no tafsir chosen by default?',
          a: 'So you choose the commentary edition and language that best fits your study on first open.',
        },
        {
          q: 'Can I transfer my bookmarks to another phone?',
          a: 'Yes. Open Settings, export a .json backup file, and import it on your new device.',
        },
      ],
    },
    install: {
      heading: 'Install Thaweb on your device',
      subheading: 'A lightweight Progressive Web App that installs directly from your browser in seconds.',
      steps: [
        {
          platform: 'Android (Chrome)',
          steps: [
            'Open Thaweb in Chrome.',
            'Tap the ⋮ menu at the top right.',
            'Tap "Install app".',
          ],
        },
        {
          platform: 'iPhone & iPad (Safari)',
          steps: [
            'Open Thaweb in Safari.',
            'Tap the Share icon at the bottom.',
            'Tap "Add to Home Screen".',
          ],
        },
        {
          platform: 'Desktop (Chrome / Edge)',
          steps: [
            'Open Thaweb in your browser.',
            'Click the install icon in the address bar.',
            'Confirm to launch Thaweb in its own window.',
          ],
        },
      ],
      ctaButton: 'Open & install the app',
    },
    support: {
      title: 'Support Thaweb',
      heading: 'Support an ad-free, open Quran reader',
      intro:
        'Thaweb is completely free with every feature unlocked and zero advertisements. Voluntary support helps maintain hosting and development.',
      localNote:
        'Local support methods suited for Algeria (BaridiMob / CCP and local transfer) will be listed transparently once verified.',
      ctaLabel: 'Contact us to support',
      noPressure: 'No features are ever locked behind payment.',
    },
    sources: {
      title: 'Sources & Credits',
      heading: 'Verified sources and licenses',
      intro:
        'Thaweb never generates or alters sacred text. Every dataset, translation, tafsir, font, and recitation is verified and credited.',
      items: [
        {
          name: 'Uthmani Quran Text (King Fahd Complex)',
          role: 'Complete Arabic text (114 surahs, 6,236 verses)',
          license: 'Source: Quran.com API v4 / Tanzil',
          url: 'https://quran.com',
        },
        {
          name: 'Madani Mushaf Pagination (604 pages)',
          role: 'Page, juz, and hizb alignment',
          license: 'Source: AlQuran.cloud & Quran.com v4',
          url: 'https://alquran.cloud',
        },
        {
          name: 'Translations & Word-by-Word',
          role: 'Verified translations and word glosses',
          license: 'Quran.com API v4 (attributed per edition)',
          url: 'https://api-docs.quran.com',
        },
        {
          name: 'Tafsirs & Verse-by-Verse Audio',
          role: 'Sanitized commentaries and audio recitations',
          license: 'Quran.com CDN & EveryAyah / spa5k/tafsir_api (MIT)',
          url: 'https://everyayah.com',
        },
        {
          name: 'Amiri Quran & Scheherazade New',
          role: 'OpenType Quranic typography with accurate diacritics',
          license: 'SIL Open Font License (OFL)',
          url: 'https://fonts.google.com/specimen/Amiri+Quran',
        },
      ],
    },
    privacy: {
      title: 'Privacy Policy',
      heading: 'Complete respect for your privacy',
      updated: 'Updated: December 2026',
      paragraphs: [
        'Thaweb collects zero personal information, requires no account, and sets no advertising or tracking cookies.',
        'Your reading position, bookmarks, gentle khatma progress, and display preferences are stored strictly locally on your device (IndexedDB and localStorage).',
        'When you request a translation, tafsir, word gloss, or audio file, only the standard content request is sent to the data API or cache relay without user profiling.',
        'You can export or clear all local data at any time from Settings.',
      ],
    },
    terms: {
      title: 'Terms of Use',
      heading: 'Simple terms of use',
      paragraphs: [
        'Thaweb is provided free of charge to facilitate reading, listening to, and reflecting upon the Holy Quran.',
        'Thaweb helps you read and consult verified translations and commentaries, and does not replace a qualified teacher or scholar.',
        'Despite automated integrity verification (SHA-256 checksum and 6,236-verse validation), please report any display issue by email.',
      ],
    },
    contact: {
      title: 'Contact',
      heading: 'Write to the Thaweb team',
      intro: 'Questions, feedback, or display reports? Reach out directly.',
      emailLabel: 'Send email',
    },
    footer: {
      tagline: 'Calm, free, ad-free, offline-ready Quran reading sanctuary.',
      privacy: 'Privacy',
      terms: 'Terms',
      sources: 'Sources & Credits',
      support: 'Support',
      contact: 'Contact',
      copyright: 'Thaweb — Free, calm, respectful.',
    },
    app: {
      loading: 'Verifying sacred text…',
      integrityErrorTitle: 'Text integrity check halted',
      integrityErrorDesc:
        'Out of respect for the integrity of the Quran, the text is hidden because the 114-surah / 6,236-verse check failed.',
      retry: 'Retry',
      surahLabel: 'Surah',
      pageLabel: 'Page',
      juzLabel: 'Juz',
      khatmaLine: 'Page {page} / 604 · {percent}%',
      khatmaCompleted: 'Khatma complete — May Allah accept your reading',
      play: 'Play',
      pause: 'Pause',
      pausedState: 'Paused',
      followRecitation: 'Follow audio',
      fixedSpeed: 'Fixed speed',
      speedLabel: 'Speed',
      reciterLabel: 'Reciter',
      more: 'More',
      less: 'Less',
      close: 'Close',
      mushafView: 'Mushaf page',
      verseView: 'Verse by verse',
      search: 'Search',
      bookmarks: 'Bookmarks',
      settings: 'Settings',
      hideArabic: 'Hide Arabic',
      showArabic: 'Show Arabic',
      hideTranslation: 'Hide translation',
      showTranslation: 'Show translation',
      downloadSurahOffline: 'Download this surah for offline use',
      surahDownloaded: 'Surah available offline',
      downloadingSurah: 'Downloading offline…',
      offlineBadge: 'Offline mode — using cached data',
      audioError: 'Could not load recitation audio. Check your connection; reading text remains available.',
      networkError: 'Connection unavailable. Showing cached content only.',
      updateAvailable: 'A quiet update is ready.',
      reloadApp: 'Refresh',
      installApp: 'Install',
      iosInstallTitle: 'Install Thaweb on iPhone / iPad',
      iosInstallSteps: 'Tap Share in Safari, then choose "Add to Home Screen".',
      hints: {
        centerTap: 'Tap the center of the page to open controls',
        swipePage: 'Swipe horizontally to turn pages',
        longPressVerse: 'Tap a verse or word for study actions',
        gotIt: 'Got it',
      },
      wordSheet: {
        title: 'Word by word',
        listenWord: 'Listen to word',
        grammarTitle: 'Grammatical analysis',
        grammarUnavailable: 'Detailed grammar note not provided for this token.',
        sourceLangNote: 'Word-by-word gloss provided in English by verified source',
        actions: {
          tafsir: 'Tafsir',
          readFromHere: 'Read from here',
          bookmark: 'Bookmark',
          bookmarked: 'Saved',
          shareImage: 'Share',
        },
      },
      audioControls: {
        singleVerse: '1 verse',
        loopVerse: 'Loop',
        rangeMode: 'Range',
        continuous: 'Continuous',
        fromAyah: 'From verse',
        toAyah: 'To verse',
      },
      tafsirModal: {
        title: 'Verse Tafsir',
        choosePrompt: 'Select a tafsir edition from the languages available below:',
        languageFilter: 'Available languages',
        noFrenchNote: 'No French tafsir edition is confirmed in the verified source.',
        loading: 'Loading tafsir…',
        error: 'Could not load this tafsir while offline without prior caching.',
        changeEdition: 'Change edition',
      },
      bookmarksModal: {
        title: 'Bookmarks',
        empty: 'No bookmarks yet. Tap any verse to save it here.',
        remove: 'Remove',
        open: 'Open',
      },
      searchModal: {
        title: 'Search the Quran',
        placeholder: 'Surah name, verse key (e.g. 2:255), or Arabic word…',
        noResults: 'No matching results found.',
        surahsSection: 'Surahs',
        versesSection: 'Verses',
        searchTranslationHint: 'Searches all 114 surahs, 6,236 Arabic verses, and cached translations.',
      },
      shareModal: {
        title: 'Share verse as image',
        downloadPng: 'Download image',
        copyText: 'Copy text',
        copied: 'Copied',
      },
      settingsModal: {
        title: 'Settings',
        uiLanguage: 'Interface language',
        translationSection: 'Translation',
        translationLanguage: 'Translation language',
        translator: 'Translator',
        showTranslation: 'Show translation in verse mode',
        tafsirEdition: 'Preferred tafsir',
        noneSelected: 'None (choose on open)',
        reciter: 'Reciter',
        appearance: 'Appearance & Reading',
        theme: 'Theme',
        themes: { auto: 'Automatic', light: 'Light', dark: 'Dark', sepia: 'Sepia' },
        arabicSize: 'Arabic text size',
        translationSize: 'Translation text size',
        digitStyle: 'Numeral style',
        digits: { auto: 'Match language', western: '1 2 3', arabic: '١ ٢ ٣' },
        khatmaPlan: 'Gentle Khatma (30 days)',
        khatmaToggle: 'Show one-line reading progress',
        dailyReminder: 'Gentle daily reminder',
        reminderTime: 'Reminder time',
        backupTitle: 'Local backup (.json)',
        exportJson: 'Export (.json)',
        importJson: 'Import (.json)',
        importSuccess: 'Backup restored successfully.',
        importError: 'Invalid backup file.',
        aboutSources: 'About & sources',
        privacyLink: 'Privacy',
        supportLink: 'Support Thaweb',
        fontCheckLink: '20-verse font verification',
      },
      fontTest: {
        title: 'Internal 20-verse Uthmani verification',
        desc: 'Visual check of diacritic placement (harakat, maddah, waqf marks) using Amiri Quran.',
        checksumLabel: 'SHA-256 Checksum',
      },
    },
  },
  ar: {
    meta: {
      title: 'ثواب — قراءة القرآن الكريم وتدبره في سكينة',
      description:
        'اقرأ القرآن الكريم صفحةً كاملةً أو آيةً بآية مع الترجمة والتلاوة الصوتية والتمرير التلقائي. مجاني، بلا إعلانات، بلا حساب، ويعمل دون اتصال.',
      appTitle: 'ثواب — مصحف القراءة',
      ogLocale: 'ar',
      ogImageAlt: 'ثواب — قراءة القرآن الكريم وتدبره في سكينة، مجاني وبلا إعلانات ويعمل دون اتصال',
      subpages: {
        sources: {
          title: 'المصادر والتراخيص الموثّقة — ثواب',
          description:
            'مصادر النص القرآني العثماني، ترقيم صفحات المصحف الشريف، الترجمات والتفاسير والتلاوات الصوتية والخطوط المفتوحة المعتمدة في ثواب.',
        },
        privacy: {
          title: 'سياسة الخصوصية — ثواب',
          description:
            'يعمل ثواب بلا حساب ولا إعلانات ولا ملفات تتبع؛ تبقى الإشارات المرجعية وموضع القراءة وتفضيلاتك محفوظة محلياً على جهازك فقط.',
        },
        terms: {
          title: 'شروط الاستخدام — ثواب',
          description:
            'شروط استخدام واضحة لتطبيق ثواب المجاني لقراءة القرآن الكريم وتدبره، مع التحقق الآلي من سلامة النص واحترام المصادر المعتمدة.',
        },
        support: {
          title: 'دعم ثواب — مشروع مجاني بلا إعلانات',
          description:
            'جميع مزايا ثواب متاحة مجاناً للجميع بلا إعلانات أو قيود. تعرّف على سبل الدعم الاختياري للمساعدة في الاستضافة والتطوير المستقل.',
        },
        contact: {
          title: 'اتصل بفريق ثواب — ثواب',
          description:
            'هل لديك سؤال أو اقتراح أو ملاحظة حول العرض في تطبيق ثواب؟ تواصل مباشرة مع فريق ثواب عبر البريد الإلكتروني.',
        },
      },
    },
    nav: {
      features: 'المزايا',
      commitment: 'التزامنا',
      install: 'التثبيت',
      sources: 'المصادر',
      support: 'الدعم',
      openApp: 'افتح التطبيق',
      backHome: 'الرئيسية',
      menu: 'القائمة',
    },
    hero: {
      title: 'اقرأ وتدبّر القرآن الكريم في سكينةٍ وصفاءٍ، بلا أيّ تشتيت.',
      subtitle:
        'اقرأ القرآن آيةً بآية أو بصفحة المصحف الكاملة مع التفسير والتلاوة والتمرير التلقائي. مجاني، بلا إعلانات، وبلا حساب.',
      primaryCta: 'افتح التطبيق',
      secondaryCta: 'اكتشف المزايا',
      reassurance: 'مجاني · بلا إعلانات · بلا حساب · يعمل دون اتصال',
    },
    features: {
      heading: 'مصمم لقراءة هادئة على الهاتف',
      subheading:
        'صفحة المصحف تتصدّر الشاشة كاملة، وتظهر أدوات التحكّم فقط عند حاجتك إليها.',
      items: [
        {
          title: 'صفحة مصحف بملء الشاشة',
          desc: 'صفحات المصحف الشريف الـ ٦٠٤ بالرسم العثماني الموثّق دون أشرطة دائمة أو تشويش.',
        },
        {
          title: 'آية بآية مع الترجمة',
          desc: 'بدّل بلمسة واحدة إلى عرض الآيات مع الترجمة المعتمدة وخيار إخفاء النص للمراجعة.',
        },
        {
          title: 'تلاوة صوتية بتكرار ومدى',
          desc: 'استمع لآية أو كرّرها أو اختر مدى من الآيات مع اختيار القارئ وسرعة التلاوة من ٠٫٧٥× إلى ١٫٥×.',
        },
        {
          title: 'تمرير تلقائي هادئ',
          desc: 'تتبّع التلاوة آيةً بآية أو اختر سرعة تمرير ثابتة مع الإيقاف والاستئناف بلمسة.',
        },
        {
          title: 'كلمة بكلمة وصرف الكلمة',
          desc: 'المس أي كلمة لعرض معناها الموثّق ونطقها الصوتي وإعرابها المختصر.',
        },
        {
          title: 'تفسير باختيارك',
          desc: 'اختر التفسير الذي تفضّله من اللغات المتوفرة مع الحفظ الموضعي للقراءة دون اتصال.',
        },
      ],
    },
    commitment: {
      heading: 'التزامنا',
      items: [
        {
          title: 'بلا إعلانات، للأبد',
          desc: 'لا لافتات ولا تتبع إعلاني ولا أي مقاطعة أثناء القراءة.',
        },
        {
          title: 'دون إنشاء حساب',
          desc: 'افتح التطبيق وابدأ القراءة فوراً بلا تسجيل أو كلمات مرور.',
        },
        {
          title: 'بياناتك على جهازك',
          desc: 'الإشارات المرجعية وموضع القراءة والتفضيلات محفوظة محلياً على هاتفك.',
        },
        {
          title: 'نسخة احتياطية بصيغة JSON',
          desc: 'صدّر واستورد إشاراتك وإعداداتك في أي وقت بملف مفتوح.',
        },
      ],
    },
    faq: {
      heading: 'أسئلة شائعة',
      items: [
        {
          q: 'هل يعمل تطبيق ثواب دون اتصال بالإنترنت؟',
          a: 'نعم. بعد التحميل الأول يُحفظ نص القرآن كاملاً (٦٠٤ صفحات) مع السور والتفاسير والتلاوات التي حمّلتها للعمل دون اتصال.',
        },
        {
          q: 'ما مصدر النص القرآني؟',
          a: 'النص العثماني مأخوذ من مصحف مجمع الملك فهد الموثّق (Quran.com / Tanzil) ويُتحقّق تلقائياً عند التشغيل من ١١٤ سورة و٦٬٢٣٦ آية وبصمة SHA-256.',
        },
        {
          q: 'لماذا لا يُفرض تفسير افتراضي؟',
          a: 'ليبقى لك كامل الاختيار في تحديد كتاب التفسير واللغة التي تناسبك عند أول فتح.',
        },
        {
          q: 'هل يمكنني نقل علاماتي إلى هاتف جديد؟',
          a: 'نعم. من الإعدادات يمكنك تصدير ملف .json ثم استيراده في جهازك الجديد.',
        },
      ],
    },
    install: {
      heading: 'تثبيت ثواب على جهازك',
      subheading: 'تطبيق ويب تقدّمي خفيف يُثبّت مباشرة من المتصفح خلال ثوانٍ.',
      steps: [
        {
          platform: 'أندرويد (كروم)',
          steps: [
            'افتح ثواب في متصفح كروم.',
            'المس القائمة ⋮ أعلى الشاشة.',
            'اختر «تثبيت التطبيق».',
          ],
        },
        {
          platform: 'آيفون وآيباد (سفاري)',
          steps: [
            'افتح ثواب في متصفح سفاري.',
            'المس زر المشاركة أسفل الشاشة.',
            'اختر «إضافة إلى الشاشة الرئيسية».',
          ],
        },
        {
          platform: 'الحاسوب (كروم / إيدج)',
          steps: [
            'افتح ثواب في المتصفح.',
            'انقر على أيقونة التثبيت في شريط العنوان.',
            'أكّد الفتح في نافذة مستقلة.',
          ],
        },
      ],
      ctaButton: 'فتح التطبيق وتثبيته',
    },
    support: {
      title: 'دعم ثواب',
      heading: 'ادعم مشروعاً مجانياً وخالياً من الإعلانات',
      intro:
        'تطبيق ثواب مجاني بالكامل بجميع مزاياه ودون أي إعلانات. دعمك الاختياري يساعد على تغطية الاستضافة والتطوير المستقل.',
      localNote:
        'تُعرض وسائل الدعم المحلية المناسبة في الجزائر (بريدي موب / CCP والتحويل المحلي) بوضوح قبل تفعيل أي بوابة دفع.',
      ctaLabel: 'تواصل معنا للدعم',
      noPressure: 'لا توجد أي ميزة مقفلة؛ كل شيء متاح مجاناً للجميع.',
    },
    sources: {
      title: 'المصادر والاعتمادات',
      heading: 'مصادر موثّقة وتراخيص واضحة',
      intro:
        'لا يولّد ثواب أي نص ديني آلياً؛ كل مصدر موثّق ومعتمد ويُذكر مع ترخيصه.',
      items: [
        {
          name: 'النص القرآني العثماني (مجمع الملك فهد)',
          role: 'النص العربي الكامل (١١٤ سورة، ٦٬٢٣٦ آية)',
          license: 'المصدر: Quran.com API v4 / Tanzil',
          url: 'https://quran.com',
        },
        {
          name: 'ترقيم صفحات المصحف الشريف (٦٠٤ صفحات)',
          role: 'تطابق الصفحات والأجزاء والأحزاب',
          license: 'المصدر: AlQuran.cloud & Quran.com v4',
          url: 'https://alquran.cloud',
        },
        {
          name: 'الترجمات ومعاني الكلمات',
          role: 'ترجمات معتمدة وشرح كلمة بكلمة',
          license: 'Quran.com API v4',
          url: 'https://api-docs.quran.com',
        },
        {
          name: 'التفاسير والتلاوة الصوتية',
          role: 'تفاسير منقّاة وتلاوات صوتية',
          license: 'Quran.com CDN & EveryAyah / spa5k/tafsir_api (MIT)',
          url: 'https://everyayah.com',
        },
        {
          name: 'خط أميري قرآن وشهرزاد',
          role: 'ضبط كامل للحركات وعلامات الوقف',
          license: 'رخصة الخطوط المفتوحة SIL OFL',
          url: 'https://fonts.google.com/specimen/Amiri+Quran',
        },
      ],
    },
    privacy: {
      title: 'سياسة الخصوصية',
      heading: 'احترام كامل لخصوصيتك',
      updated: 'آخر تحديث: ديسمبر ٢٠٢٦',
      paragraphs: [
        'لا يجمع ثواب أي بيانات شخصية، ولا يطلب إنشاء حساب، ولا يستخدم ملفات تعريف ارتباط إعلانية أو تتبعية.',
        'موضع القراءة والإشارات المرجعية وخطة الختمة وإعدادات المظهر تُحفظ محلياً على جهازك فقط (IndexedDB و localStorage).',
        'عند طلب ترجمة أو تفسير أو تلاوة، يُرسل طلب المحتوى القياسي فقط دون إنشاء ملف للمستخدم.',
        'يمكنك تصدير بياناتك أو مسحها في أي وقت من الإعدادات.',
      ],
    },
    terms: {
      title: 'شروط الاستخدام',
      heading: 'شروط استخدام واضحة',
      paragraphs: [
        'يُقدّم ثواب مجاناً لتيسير قراءة القرآن الكريم والاستماع إليه وتدبّره.',
        'يساعد التطبيق على القراءة ومراجعة التفاسير والترجمات المعتمدة، ولا يُغني عن التلقّي على يد معلم متقن أو الرجوع إلى أهل العلم.',
        'على الرغم من الفحص الآلي لسلامة النص (٦٬٢٣٦ آية وبصمة SHA-256)، يُرجى مراسلتنا فوراً عند ملاحظة أي خلل في العرض.',
      ],
    },
    contact: {
      title: 'اتصل بنا',
      heading: 'راسل فريق ثواب',
      intro: 'لأي استفسار أو اقتراح أو تنبيه حول العرض، تواصل معنا مباشرة.',
      emailLabel: 'إرسال بريد إلكتروني',
    },
    footer: {
      tagline: 'مصحف هادئ، مجاني، بلا إعلانات، ويعمل دون اتصال.',
      privacy: 'الخصوصية',
      terms: 'الشروط',
      sources: 'المصادر',
      support: 'الدعم',
      contact: 'اتصل بنا',
      copyright: 'ثواب — قراءة هادئة ومحترمة.',
    },
    app: {
      loading: 'جارٍ التحقّق من سلامة النص…',
      integrityErrorTitle: 'توقّف عرض النص احترازاً',
      integrityErrorDesc:
        'حرصاً على سلامة النص القرآني، لم يُعرض النص لعدم مطابقة فحص الـ ١١٤ سورة و٦٬٢٣٦ آية.',
      retry: 'إعادة المحاولة',
      surahLabel: 'سورة',
      pageLabel: 'صفحة',
      juzLabel: 'الجزء',
      khatmaLine: 'صفحة {page} / ٦٠٤ · {percent}٪',
      khatmaCompleted: 'تمّت الختمة — تقبّل الله منك',
      play: 'تشغيل',
      pause: 'إيقاف مؤقت',
      pausedState: 'متوقف مؤقتاً',
      followRecitation: 'تتبّع التلاوة',
      fixedSpeed: 'سرعة ثابتة',
      speedLabel: 'السرعة',
      reciterLabel: 'القارئ',
      more: 'المزيد',
      less: 'أقل',
      close: 'إغلاق',
      mushafView: 'صفحة المصحف',
      verseView: 'آية بآية',
      search: 'بحث',
      bookmarks: 'العلامات',
      settings: 'الإعدادات',
      hideArabic: 'إخفاء العربية',
      showArabic: 'إظهار العربية',
      hideTranslation: 'إخفاء الترجمة',
      showTranslation: 'إظهار الترجمة',
      downloadSurahOffline: 'حفظ هذه السورة دون اتصال',
      surahDownloaded: 'السورة متاحة دون اتصال',
      downloadingSurah: 'جارٍ الحفظ دون اتصال…',
      offlineBadge: 'وضع عدم الاتصال — استخدام البيانات المحفوظة',
      audioError: 'تعذّر تحميل التلاوة الصوتية. تحقّق من الاتصال؛ النص القرآني متاح دائماً.',
      networkError: 'لا يوجد اتصال. تُعرض البيانات المحفوظة فقط.',
      updateAvailable: 'يتوفّر تحديث خفيف للتطبيق.',
      reloadApp: 'تحديث',
      installApp: 'تثبيت',
      iosInstallTitle: 'تثبيت ثواب على آيفون / آيباد',
      iosInstallSteps: 'المس زر المشاركة في سفاري ثم اختر «إضافة إلى الشاشة الرئيسية».',
      hints: {
        centerTap: 'المس وسط الصفحة لإظهار القائمة',
        swipePage: 'اسحب أفقياً لتقليب الصفحات',
        longPressVerse: 'المس آية أو كلمة لخيارات الدراسة',
        gotIt: 'فهمت',
      },
      wordSheet: {
        title: 'كلمة بكلمة',
        listenWord: 'استمع للكلمة',
        grammarTitle: 'التحليل النحوي والصرفي',
        grammarUnavailable: 'لا يتوفر تفصيل صرفي إضافي لهذه الكلمة.',
        sourceLangNote: 'معنى الكلمة من المصدر الموثّق باللغة الإنجليزية',
        actions: {
          tafsir: 'التفسير',
          readFromHere: 'اقرأ من هنا',
          bookmark: 'إشارة',
          bookmarked: 'محفوظة',
          shareImage: 'مشاركة',
        },
      },
      audioControls: {
        singleVerse: 'آية واحدة',
        loopVerse: 'تكرار',
        rangeMode: 'مدى',
        continuous: 'متواصل',
        fromAyah: 'من الآية',
        toAyah: 'إلى الآية',
      },
      tafsirModal: {
        title: 'تفسير الآية',
        choosePrompt: 'اختر كتاب التفسير من اللغات المتوفرة أدناه:',
        languageFilter: 'اللغات المتوفرة',
        noFrenchNote: 'لا تتوفر نسخة تفسير بالفرنسية في المصدر المعتمد حالياً.',
        loading: 'جارٍ تحميل التفسير…',
        error: 'تعذّر تحميل التفسير دون اتصال إذا لم يُحفظ مسبقاً.',
        changeEdition: 'تغيير التفسير',
      },
      bookmarksModal: {
        title: 'الإشارات المرجعية',
        empty: 'لا توجد إشارات بعد. المس أي آية لحفظها هنا.',
        remove: 'حذف',
        open: 'فتح',
      },
      searchModal: {
        title: 'البحث في القرآن',
        placeholder: 'اسم السورة، رقم الآية (مثال 2:255) أو كلمة عربية…',
        noResults: 'لم يُعثر على نتائج مطابقة.',
        surahsSection: 'السور',
        versesSection: 'الآيات',
        searchTranslationHint: 'يشمل البحث السور الـ ١١٤ والآيات الـ ٦٬٢٣٦ والترجمات المحفوظة.',
      },
      shareModal: {
        title: 'مشاركة الآية كصورة',
        downloadPng: 'تنزيل الصورة',
        copyText: 'نسخ النص',
        copied: 'تم النسخ',
      },
      settingsModal: {
        title: 'الإعدادات',
        uiLanguage: 'لغة الواجهة',
        translationSection: 'الترجمة',
        translationLanguage: 'لغة الترجمة',
        translator: 'المترجم',
        showTranslation: 'إظهار الترجمة في عرض الآيات',
        tafsirEdition: 'التفسير المفضّل',
        noneSelected: 'غير محدد (الاختيار عند الفتح)',
        reciter: 'القارئ',
        appearance: 'المظهر والقراءة',
        theme: 'السمة',
        themes: { auto: 'تلقائي', light: 'فاتح', dark: 'داكن', sepia: 'ورقي' },
        arabicSize: 'حجم الخط القرآني',
        translationSize: 'حجم خط الترجمة',
        digitStyle: 'نمط الأرقام',
        digits: { auto: 'حسب اللغة', western: '1 2 3', arabic: '١ ٢ ٣' },
        khatmaPlan: 'خطة الختمة الهادئة (٣٠ يوماً)',
        khatmaToggle: 'إظهار التقدّم في سطر واحد',
        dailyReminder: 'تذكير يومي لطيف',
        reminderTime: 'وقت التذكير',
        backupTitle: 'نسخة احتياطية محلية (.json)',
        exportJson: 'تصدير (.json)',
        importJson: 'استيراد (.json)',
        importSuccess: 'تمت استعادة النسخة بنجاح.',
        importError: 'ملف النسخة غير صالح.',
        aboutSources: 'حول التطبيق والمصادر',
        privacyLink: 'الخصوصية',
        supportLink: 'دعم ثواب',
        fontCheckLink: 'فحص الخط العثماني (٢٠ آية)',
      },
      fontTest: {
        title: 'فحص داخلي لـ ٢٠ آية بالرسم العثماني',
        desc: 'التحقّق البصري من مواضع الحركات وعلامات الوقف بخط أميري قرآن.',
        checksumLabel: 'بصمة التحقّق SHA-256',
      },
    },
  },
};
