import React, { createContext, useContext, useState, useEffect } from 'react';

const DICT = {
  ru: {
    tab_home: 'Главная',
    tab_reels: 'Рилсы',
    tab_chats: 'Чаты',
    tab_profile: 'Профиль',
    lang_title: 'Язык интерфейса',
    lang_ru: 'Русский',
    lang_en: 'English',
    settings_title: 'Настройки',
    settings_account: 'Аккаунт',
    settings_privacy: 'Приватность',
    settings_appearance: 'Оформление',
    settings_notifications: 'Уведомления',
    settings_blocked: 'Заблокированные',
    settings_reports: 'Жалобы',
    settings_help: 'Помощь',
    settings_language: 'Язык',
    settings_language_sub: 'Русский',
    settings_theme: 'Тема',
    settings_theme_dark: 'Тёмная',
    settings_theme_light: 'Светлая',
    settings_push: 'Push-уведомления',
    settings_push_on: 'Включены',
    settings_push_off: 'Выключены',
    settings_about: 'О приложении',
    settings_about_sub: 'Vest v1.0',
    settings_policy: 'Политика конфиденциальности',
    settings_policy_sub: 'Редакция от 1 декабря 2026 г.',
    settings_logout: 'Выйти из аккаунта',
    settings_back: 'Назад',
    settings_none_blocked: 'Нет заблокированных пользователей',
    settings_none_reports: 'Вы ещё не отправляли жалобы',
    settings_unblock: 'Разблокировать',
    settings_privacy_title: 'Приватность',
    settings_private_profile: 'Закрытый профиль',
    settings_private_profile_sub: 'Публикации видят только подписчики',
    settings_hide_following: 'Скрыть подписки',
    settings_hide_following_sub: 'Другие не смогут открыть список подписок',
    settings_hide_phone: 'Скрыть номер телефона',
    settings_hide_phone_sub: 'Номер не будет виден в профиле',
    settings_hide_online: 'Скрыть время захода',
    settings_hide_online_sub: 'Никто не увидит, когда вы в сети',
    settings_username_title: 'Юзернейм',
    settings_username_change: 'Сменить юзернейм',
    settings_username_placeholder: 'ваш_юзернейм',
    settings_save: 'Сохранить',
    settings_short_username_title: 'Короткий юз',
    settings_short_username_text: 'Юзернейм должен быть от 5 символов.',
    settings_done: 'Готово',
    settings_username_done: 'Ваш юзернейм: ',
    auth_sub: 'Вход по номеру телефона',
    auth_country: 'СТРАНА',
    auth_phone: 'НОМЕР ТЕЛЕФОНА',
    auth_phone_hint: 'Мы отправим SMS с кодом подтверждения',
    auth_code_title: 'Введите код',
    auth_code_sent: 'Код отправлен на номер',
    auth_code_demo: 'Демо-код: 1234',
    auth_change_number: 'Изменить номер',
    auth_next: 'Далее',
    auth_login: 'Войти',
    auth_error_phone: 'Введите корректный номер телефона',
    auth_error_code: 'Неверный код. Демо-код: 1234',
    auth_terms: 'Продолжая, вы соглашаетесь с условиями использования',
    auth_country_title: 'Выберите страну',
    auth_country_search: 'Поиск страны или кода',
    auth_country_empty: 'Ничего не найдено',
  },
  en: {
    tab_home: 'Home',
    tab_reels: 'Reels',
    tab_chats: 'Chats',
    tab_profile: 'Profile',
    lang_title: 'Interface language',
    lang_ru: 'Русский',
    lang_en: 'English',
    settings_title: 'Settings',
    settings_account: 'Account',
    settings_privacy: 'Privacy',
    settings_appearance: 'Appearance',
    settings_notifications: 'Notifications',
    settings_blocked: 'Blocked',
    settings_reports: 'Reports',
    settings_help: 'Help',
    settings_language: 'Language',
    settings_language_sub: 'English',
    settings_theme: 'Theme',
    settings_theme_dark: 'Dark',
    settings_theme_light: 'Light',
    settings_push: 'Push notifications',
    settings_push_on: 'On',
    settings_push_off: 'Off',
    settings_about: 'About',
    settings_about_sub: 'Vest v1.0',
    settings_policy: 'Privacy Policy',
    settings_policy_sub: 'Effective December 1, 2026',
    settings_logout: 'Log out',
    settings_back: 'Back',
    settings_none_blocked: 'No blocked users',
    settings_none_reports: 'You have not reported anything yet',
    settings_unblock: 'Unblock',
    settings_privacy_title: 'Privacy',
    settings_private_profile: 'Private profile',
    settings_private_profile_sub: 'Only followers can see your posts',
    settings_hide_following: 'Hide following',
    settings_hide_following_sub: 'Others cannot open your following list',
    settings_hide_phone: 'Hide phone number',
    settings_hide_phone_sub: 'Phone number will not be shown in profile',
    settings_hide_online: 'Hide last seen',
    settings_hide_online_sub: 'Nobody will see when you are online',
    settings_username_title: 'Username',
    settings_username_change: 'Change username',
    settings_username_placeholder: 'your_username',
    settings_save: 'Save',
    settings_short_username_title: 'Too short',
    settings_short_username_text: 'Username must be at least 5 characters.',
    settings_done: 'Done',
    settings_username_done: 'Your username: ',
    auth_sub: 'Sign in with your phone number',
    auth_country: 'COUNTRY',
    auth_phone: 'PHONE NUMBER',
    auth_phone_hint: 'We will send an SMS with a confirmation code',
    auth_code_title: 'Enter the code',
    auth_code_sent: 'Code sent to',
    auth_code_demo: 'Demo code: 1234',
    auth_change_number: 'Change number',
    auth_next: 'Next',
    auth_login: 'Sign in',
    auth_error_phone: 'Enter a valid phone number',
    auth_error_code: 'Wrong code. Demo code: 1234',
    auth_terms: 'By continuing, you agree to the terms of use',
    auth_country_title: 'Choose a country',
    auth_country_search: 'Search country or code',
    auth_country_empty: 'Nothing found',
  },
};

const LanguageContext = createContext({
  lang: 'ru',
  setLang: () => {},
  t: (k) => k,
});

export function LanguageProvider({ children, initialLang = 'ru', onChange }) {
  const [lang, setLangState] = useState(initialLang);

  useEffect(() => {
    setLangState(initialLang);
  }, [initialLang]);

  const setLang = (l) => {
    setLangState(l);
    if (onChange) onChange(l);
  };

  const t = (key) => {
    const dict = DICT[lang] || DICT.ru;
    return dict[key] ?? DICT.ru[key] ?? key;
  };

  return (
    <LanguageContext.Provider value={{ lang, setLang, t }}>
      {children}
    </LanguageContext.Provider>
  );
}

export function useT() {
  return useContext(LanguageContext);
}
