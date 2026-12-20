import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';
import en from './locales/en.json';
import ar from './locales/ar.json';
import ru from './locales/ru.json';
import ja from './locales/ja.json';

i18n.use(initReactI18next).init({
  resources: {
    en: { translation: en },
    ar: { translation: ar },
    ru: { translation: ru },
    ja: { translation: ja },
  },
  lng: localStorage.getItem('lang') || 'en',
  fallbackLng: 'en',
  supportedLngs: ['en', 'ar', 'ru', 'ja'],
  interpolation: {
    escapeValue: false,
  },
});

const syncDocumentLanguage = (lng: string) => {
  document.documentElement.dir = lng === 'ar' ? 'rtl' : 'ltr';
  document.documentElement.lang = lng;
  localStorage.setItem('lang', lng);
};

i18n.on('languageChanged', syncDocumentLanguage);

// Apply direction/lang for the initial language too.
syncDocumentLanguage(i18n.language);

export default i18n;
