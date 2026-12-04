import { CategoryModel } from '../models';

// Intersects a card's stored category ids with the board whitelist.
export function filterCategoriesByIds(
    categories: CategoryModel[],
    ids: readonly number[],
): CategoryModel[] {
    const selectedIds = new Set(ids);
    return categories.filter((category) => selectedIds.has(category.id));
}

// Compares the visible categories of a card with the ids chosen in the dialog.
export function haveCategoryIdsChanged(
    currentIds: readonly number[],
    selectedIds: readonly number[],
    allowedCategories: CategoryModel[],
): boolean {
    const current = new Set(
        filterCategoriesByIds(allowedCategories, currentIds).map((category) => category.id),
    );
    return (
        current.size !== selectedIds.length ||
        selectedIds.some((categoryId) => !current.has(categoryId))
    );
}
