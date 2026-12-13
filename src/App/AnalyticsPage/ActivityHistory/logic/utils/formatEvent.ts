import type {AnalyticsEvent} from '../../../../../../shared/analytics';

const screens = {
    search: 'Поиск',
    favorites: 'Избранное',
    login: 'Вход',
    not_found: 'Страница не найдена',
};

const pagination = {
    previous: 'Кнопка «Назад»',
    next: 'Кнопка «Вперёд»',
    number: 'Выбор номера страницы',
};

function formatDesign(design: 'legacy' | 'new') {
    return design === 'new' ? 'Новый дизайн карточек' : 'Классический дизайн карточек';
}

export function formatEvent({name, properties}: AnalyticsEvent): {title: string; details?: string} {
    switch (name) {
        case 'page_viewed':
            return {title: `Открыл страницу «${screens[properties.screen]}»`};
        case 'input_edited': {
            const field = properties.field === 'search' ? 'поисковый запрос' : 'адрес электронной почты';

            return {title: `${properties.empty ? 'Очистил' : 'Изменил'} ${field}`};
        }
        case 'search_started':
            return {title: 'Начал поиск сериалов', details: `Страница ${properties.page}`};
        case 'search_completed':
            return {
                title: 'Поиск завершён',
                details: `Найдено сериалов: ${properties.totalCount} · Страница ${properties.page}`,
            };
        case 'search_failed': {
            const reason = properties.reason === 'network' ? 'Ошибка сети' : 'Ошибка запроса';

            return {title: 'Не удалось выполнить поиск', details: `${reason} · Страница ${properties.page}`};
        }
        case 'genre_changed':
            return {
                title: 'Изменил жанр',
                details: `${properties.from ?? 'Все жанры'} → ${properties.to ?? 'Все жанры'}`,
            };
        case 'pagination_changed':
            return {
                title: `Перешёл со страницы ${properties.from} на страницу ${properties.to}`,
                details: pagination[properties.via],
            };
        case 'show_link_clicked':
            return {
                title: `Нажал на ссылку сериала №${properties.showId}`,
                details: `${screens[properties.screen]} · ${formatDesign(properties.design)}`,
            };
        case 'favorite_clicked': {
            const button = properties.action === 'add' ? 'Добавить в избранное' : 'Удалить из избранного';
            const login = properties.requiresLogin ? ' · Требуется вход' : '';

            return {
                title: `Нажал «${button}»`,
                details: `Сериал №${properties.showId} · ${screens[properties.screen]}${login}`,
            };
        }
        case 'favorite_updated':
            return {
                title: properties.action === 'add' ? 'Добавил сериал в избранное' : 'Удалил сериал из избранного',
                details: `Сериал №${properties.showId}`,
            };
        case 'favorite_update_failed':
            return {
                title: properties.action === 'add'
                    ? 'Не удалось добавить сериал в избранное'
                    : 'Не удалось удалить сериал из избранного',
                details: `Сериал №${properties.showId}`,
            };
        case 'login_submitted':
            return {title: 'Отправил форму входа'};
        case 'login_succeeded':
            return {title: 'Вошёл в аккаунт'};
        case 'login_failed':
            return {title: 'Не удалось войти в аккаунт'};
        case 'logout_clicked':
            return {title: 'Нажал «Выйти»'};
        case 'logout_succeeded':
            return {title: 'Вышел из аккаунта'};
        case 'logout_failed':
            return {title: 'Не удалось выйти из аккаунта'};
        case 'settings_opened':
            return {title: 'Открыл настройки'};
        case 'settings_closed':
            return {title: 'Закрыл настройки'};
        case 'card_design_changed':
            return {title: 'Изменил дизайн карточек', details: formatDesign(properties.design)};
        case 'card_design_failed':
            return {title: 'Не удалось изменить дизайн карточек', details: formatDesign(properties.design)};
    }
}
