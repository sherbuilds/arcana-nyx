import type {
  CardOrientation,
  DeckScope,
  MinorArcanaSuit,
  SupportedLanguage,
  TarotCardContextualMeanings,
  TarotCardReadingAspects,
} from "@cometpisces/tarot-kit";

/**
 * All UI text lives here. Chinese text is Traditional Chinese to match the
 * card data in @cometpisces/tarot-kit.
 */

export type CardsFilterValue = "all" | "major" | MinorArcanaSuit;

/**
 * Card groups in the order the Library shows its filter chips. The "All" view
 * lists cards in this order too.
 */
export const CARD_GROUP_ORDER = [
  "major",
  "wands",
  "cups",
  "swords",
  "pentacles",
] as const satisfies readonly Exclude<CardsFilterValue, "all">[];

export interface DeckScopeOption {
  value: DeckScope;
  label: string;
}

/** A tab label with a decorative icon kept apart, so it is not read aloud. */
export interface SectionTab {
  icon: string;
  label: string;
}

export interface UiText {
  common: {
    appName: string;
    tagline: string;
    upright: string;
    reversed: string;
    languageSwitch: string;
    homeLink: string;
  };
  nav: {
    label: string;
    daily: string;
    library: string;
  };
  home: {
    subtitle: string;
    stats: (counts: { total: number; major: number; minor: number }) => string;
    daily: string;
    library: string;
  };
  cards: {
    title: string;
    cardCount: (count: number) => string;
    filterLabel: string;
    filters: Record<CardsFilterValue, string>;
  };
  daily: {
    title: string;
    subtitle: string;
    scopes: Record<DeckScope, string>;
    shuffle: string;
    deckHint: string;
    cardsAvailable: (count: number) => string;
    faceDownCard: (position: number, total: number) => string;
    historyTitle: string;
    historyEmpty: string;
    viewDetails: string;
    reset: string;
    deckLabel: string;
    choosePrompt: string;
    chosen: (position: number, total: number) => string;
    reveal: string;
    revealing: string;
    clearSelection: string;
    resetNote: string;
    notices: {
      drawnElsewhere: string;
      newDay: string;
      notSaved: string;
      newerVersion: string;
    };
  };
  details: {
    close: string;
    orientationTabsLabel: string;
    sectionTabsLabel: string;
    sectionTabs: [SectionTab, SectionTab, SectionTab];
    yourDraw: string;
    keyword: string;
    description: string;
    meaning: string;
    aspectsTitle: string;
    aspects: Record<keyof TarotCardReadingAspects, string>;
    contextsTitle: string;
    contexts: Record<keyof TarotCardContextualMeanings, string>;
  };
  notFound: {
    title: string;
    body: string;
    backHome: string;
  };
}

const UI_TEXT: Record<SupportedLanguage, UiText> = {
  en: {
    common: {
      appName: "Arcana Nyx",
      tagline: "Daily tarot card readings",
      upright: "Upright",
      reversed: "Reversed",
      languageSwitch: "Use Chinese",
      homeLink: "Arcana Nyx home",
    },
    nav: { label: "Main navigation", daily: "Daily", library: "Library" },
    home: {
      subtitle: "A tarot reading and learning companion.",
      stats: ({ total, major, minor }) =>
        `${total} cards loaded - ${major} major arcana, ${minor} minor arcana`,
      daily: "Daily Draw",
      library: "Card Library",
    },
    cards: {
      title: "Card Library",
      cardCount: (count) => `${count} cards`,
      filterLabel: "Filter cards by arcana or suit",
      filters: {
        all: "All",
        major: "Major Arcana",
        wands: "Wands",
        cups: "Cups",
        swords: "Swords",
        pentacles: "Pentacles",
      },
    },
    daily: {
      title: "Daily Draw",
      subtitle: "Let the cards whisper what today may hold.",
      scopes: {
        full: "Full Deck",
        major: "Major Arcana",
        minor: "Minor Arcana",
      },
      shuffle: "Shuffle",
      deckHint: "Choose a card and let it become today’s message.",
      cardsAvailable: (count) => `${count} cards available`,
      faceDownCard: (position, total) =>
        `Face-down card ${position} of ${total}`,
      historyTitle: "Daily Draw History",
      historyEmpty: "Your past draws will appear here.",
      viewDetails: "View details",
      reset: "Reset (dev only)",
      deckLabel: "Face-down cards",
      choosePrompt: "Choose a face-down card.",
      chosen: (position, total) => `Card ${position} of ${total} chosen.`,
      reveal: "Reveal my card",
      revealing: "Revealing…",
      clearSelection: "Clear",
      resetNote:
        "Your daily draw resets at midnight, local time on this device.",
      notices: {
        drawnElsewhere:
          "Today’s card was already drawn in another tab, so it is shown here.",
        newDay: "A new day has begun. You can draw again.",
        notSaved:
          "This draw can’t be saved on this device, so it will be gone when you leave.",
        newerVersion:
          "Your saved draws come from a newer version of Arcana Nyx. Reload the page to update. Until then, draws aren’t saved.",
      },
    },
    details: {
      close: "Close card details",
      orientationTabsLabel: "Card orientation",
      sectionTabsLabel: "Card insight sections",
      sectionTabs: [
        { icon: "🌙", label: "Meaning" },
        { icon: "✨", label: "Aspects" },
        { icon: "🌟", label: "Contexts" },
      ],
      yourDraw: "your draw",
      keyword: "Keyword",
      description: "Description",
      meaning: "Meaning",
      aspectsTitle: "Reading Aspects",
      aspects: {
        currentSituation: "Current Situation",
        innerState: "Inner State",
        rootCause: "Root Cause",
        development: "Development",
        advice: "Advice",
      },
      contextsTitle: "Contextual Meanings",
      contexts: {
        love: "Love & Relationships",
        work: "Work & Career",
        interpersonal: "Interpersonal",
        others: "Others",
      },
    },
    notFound: {
      title: "Page not found",
      body: "The cards could not find this page.",
      backHome: "Back to home",
    },
  },
  zh: {
    common: {
      appName: "夜祇司",
      tagline: "每日塔羅抽牌",
      upright: "正位",
      reversed: "逆位",
      languageSwitch: "使用中文",
      homeLink: "夜祇司首頁",
    },
    nav: { label: "主要導覽", daily: "每日", library: "牌庫" },
    home: {
      subtitle: "塔羅占卜與學習夥伴。",
      stats: ({ total, major, minor }) =>
        `已載入 ${total} 張牌 - ${major} 張大阿卡納，${minor} 張小阿卡納`,
      daily: "每日抽牌",
      library: "牌庫",
    },
    cards: {
      title: "牌庫",
      cardCount: (count) => `${count} 張牌`,
      filterLabel: "依大阿卡納或牌組篩選",
      filters: {
        all: "全部",
        major: "大阿卡納",
        wands: "權杖",
        cups: "聖杯",
        swords: "寶劍",
        pentacles: "錢幣",
      },
    },
    daily: {
      title: "每日抽牌",
      subtitle: "讓牌面輕聲告訴你今天將發生什麼。",
      scopes: { full: "整副牌", major: "大阿卡納", minor: "小阿卡納" },
      shuffle: "洗牌",
      deckHint: "選擇一張牌，讓它成為今日的啟示。",
      cardsAvailable: (count) => `${count} 張牌可選`,
      faceDownCard: (position, total) =>
        `背面朝上的牌，第 ${position} 張，共 ${total} 張`,
      historyTitle: "抽牌紀錄",
      historyEmpty: "過去抽到的牌會顯示在這裡。",
      viewDetails: "查看詳情",
      reset: "重新開始（僅限開發）",
      deckLabel: "背面朝上的牌",
      choosePrompt: "選擇一張背面朝上的牌。",
      chosen: (position, total) => `已選擇第 ${position} 張，共 ${total} 張。`,
      reveal: "揭示我的牌",
      revealing: "揭示中…",
      clearSelection: "清除",
      resetNote: "每日抽牌於此裝置的當地時間午夜重置。",
      notices: {
        drawnElsewhere: "今天的牌已在另一個分頁抽出，在此顯示。",
        newDay: "新的一天開始了，你可以再次抽牌。",
        notSaved: "此裝置無法儲存這次抽牌，離開後將不會保留。",
        newerVersion:
          "你的抽牌紀錄來自較新版本的 Arcana Nyx。請重新載入頁面以更新；在此之前，抽牌不會被儲存。",
      },
    },
    details: {
      close: "關閉卡牌詳情",
      orientationTabsLabel: "牌位方向",
      sectionTabsLabel: "卡牌內容分頁",
      sectionTabs: [
        { icon: "🌙", label: "牌義" },
        { icon: "✨", label: "面向" },
        { icon: "🌟", label: "情境" },
      ],
      yourDraw: "你抽到的牌位",
      keyword: "關鍵字",
      description: "描述",
      meaning: "含義",
      aspectsTitle: "解讀面向",
      aspects: {
        currentSituation: "目前狀況",
        innerState: "內在狀態",
        rootCause: "根本原因",
        development: "發展",
        advice: "建議",
      },
      contextsTitle: "情境意義",
      contexts: {
        love: "愛情",
        work: "工作",
        interpersonal: "人際關係",
        others: "其他",
      },
    },
    notFound: {
      title: "找不到頁面",
      body: "牌面找不到這個頁面。",
      backHome: "回到首頁",
    },
  },
};

export function getUiText(language: SupportedLanguage): UiText {
  return UI_TEXT[language];
}

export function getDeckScopeOptions(
  language: SupportedLanguage,
): DeckScopeOption[] {
  const { scopes } = UI_TEXT[language].daily;
  return (["full", "major", "minor"] as const).map((value) => ({
    value,
    label: scopes[value],
  }));
}

export function getOrientationLabel(
  orientation: CardOrientation,
  language: SupportedLanguage,
): string {
  return UI_TEXT[language].common[orientation];
}
