export interface CreateCardRequest {
    columnId: number;
    title: string;
    description: string | null;
    categoryIds: number[] | null;
}
