import type {UserGroup} from '../../types';

export const buildUserList = (groups: UserGroup[], selectedId: string | undefined, selectUser: (id: string) => void) =>
    groups.map(({id, label, events}) => ({
        id,
        label,
        count: events.length,
        isSelected: id === selectedId,
        onSelect: () => selectUser(id),
    }));
