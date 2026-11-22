import { Category } from '../../../shared/models/category.model';
import { ColumnModel } from './kanban.models';

// Backend calls this CategoryModel; reuse the existing shared shape.
export type CategoryModel = Category;

export interface BoardOverviewModel {
    id: number;
    name: string;
    description: string | null;
    createdAt: string;
    memberCount: number;
}

export interface BoardModel {
    id: number;
    name: string;
    description: string | null;
    isOwner: boolean;
    columns: ColumnModel[];
    members: BoardMemberModel[];
    categories: CategoryModel[];
}

export interface BoardMemberModel {
    userId: number;
    username: string;
}
