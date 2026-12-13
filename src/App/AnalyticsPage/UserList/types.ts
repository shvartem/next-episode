export interface Props {
    users: {
        id: string;
        label: string;
        count: number;
        isSelected: boolean;
        onSelect: () => void;
    }[];
}
