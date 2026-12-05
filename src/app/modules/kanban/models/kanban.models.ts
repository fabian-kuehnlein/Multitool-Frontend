export interface ColumnModel {
    id: number;
    name: string;
    position: number;
    cards: CardModel[];
}

export interface CardModel {
    id: number;
    columnId: number;
    title: string;
    description: string | null;
    position: number;
    createdByUserId: number;
    createdAt: string;
    categoryIds: number[];
}
