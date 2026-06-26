import { useSettingsStore } from "../store/useSettingsStore";
import { translations, TranslationKey } from "../i18n/translations";

export function useTranslation() {
  const { language } = useSettingsStore();

  const t = (key: TranslationKey): string => {
    return translations[language][key] || translations["en"][key] || key;
  };

  return { t, language };
}
