import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';
import LanguageDetector from 'i18next-browser-languagedetector';
import ar from './locales/ar.json';
import en from './locales/en.json';

export function applyDir(lng) {
  const l = (lng || 'en').startsWith('ar') ? 'ar' : 'en';
  document.documentElement.lang = l;
  document.documentElement.dir = l === 'ar' ? 'rtl' : 'ltr';
}
i18n.use(LanguageDetector).use(initReactI18next).init({
  resources: { ar: { translation: ar }, en: { translation: en } },
  fallbackLng: 'en',
  supportedLngs: ['ar', 'en'],
  nonExplicitSupportedLngs: true,
  load: 'languageOnly',
  interpolation: { escapeValue: false },
  detection: { order: ['localStorage', 'navigator'], caches: ['localStorage'], lookupLocalStorage: 'lang' },
});
applyDir(i18n.language);
i18n.on('languageChanged', applyDir);
export default i18n;
