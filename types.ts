export type Translation = {
  language: string;
  translation: string;
};

export type TranslationHistoryItem = {
  id: string;
  inputText: string;
  selectedLanguages: string[];
  translations: Translation[];
  timestamp: number;
};
