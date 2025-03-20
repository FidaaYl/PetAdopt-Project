import * as Localization from 'expo-localization';
import { I18n } from 'i18n-js';
import en from '../locales/en.json';
import fr from '../locales/fr.json';
import ar from '../locales/ar.json';

const i18n = new I18n({
    en,
    fr,
    ar
});

i18n.locale = Localization.locale;
i18n.fallbacks = true;

export default i18n;