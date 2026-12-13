import type {AnalyticsEvent} from '../../../../../../shared/analytics';

const titles: Record<AnalyticsEvent['name'], string> = {
    page_viewed: 'Просмотр страницы',
    input_edited: 'Изменение поля ввода',
    search_started: 'Начало поиска',
    search_completed: 'Завершение поиска',
    search_failed: 'Ошибка поиска',
    genre_changed: 'Смена жанра',
    pagination_changed: 'Переход на другую страницу результатов',
    show_link_clicked: 'Нажатие на ссылку сериала',
    favorite_clicked: 'Нажатие кнопки «Избранное»',
    favorite_updated: 'Обновление избранного',
    favorite_update_failed: 'Ошибка обновления избранного',
    login_submitted: 'Отправка формы входа',
    login_succeeded: 'Успешный вход',
    login_failed: 'Ошибка входа',
    logout_clicked: 'Нажатие кнопки «Выйти»',
    logout_succeeded: 'Выход из аккаунта',
    logout_failed: 'Ошибка выхода из аккаунта',
    settings_opened: 'Открытие настроек',
    settings_closed: 'Закрытие настроек',
    card_design_changed: 'Смена дизайна карточек',
    card_design_failed: 'Ошибка смены дизайна карточек',
};

function formatProperty(key: string, value: unknown) {
    const label = key.replace(/[A-Z]/g, letter => ' ' + letter.toLowerCase());

    return `${label[0].toUpperCase()}${label.slice(1)}: ${value ?? 'All genres'}`;
}

export function formatEvent(event: AnalyticsEvent) {
    const details = Object.entries(event.properties)
        .map(([key, value]) => formatProperty(key, value))
        .join(' · ');

    return {title: titles[event.name], details};
}
