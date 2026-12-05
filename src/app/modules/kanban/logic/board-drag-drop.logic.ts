import type { CdkDrag, CdkDropList } from '@angular/cdk/drag-drop';
import { CardModel, ColumnModel } from '../models';

export type ColumnInsertPlacement = 'before' | 'after';

export function moveCardBetweenColumns(
    columns: ColumnModel[],
    cardId: number,
    targetColumnId: number,
    targetIndex: number,
): ColumnModel[] {
    const sourceColumn = columns.find((column) =>
        column.cards.some((card) => card.id === cardId),
    );
    const targetColumn = columns.find((column) => column.id === targetColumnId);

    if (!sourceColumn || !targetColumn) {
        return columns;
    }

    const sourceIndex = sourceColumn.cards.findIndex((card) => card.id === cardId);
    const movedCard: CardModel = {
        ...sourceColumn.cards[sourceIndex],
        columnId: targetColumnId,
    };
    const sourceCards = sourceColumn.cards.filter((card) => card.id !== cardId);
    const targetCards =
        sourceColumn.id === targetColumnId ? [...sourceCards] : [...targetColumn.cards];
    const insertIndex = Math.max(0, Math.min(targetIndex, targetCards.length));
    targetCards.splice(insertIndex, 0, movedCard);

    return columns.map((column) => {
        if (column.id === sourceColumn.id && column.id !== targetColumnId) {
            return { ...column, cards: withPositions(sourceCards) };
        }
        if (column.id === targetColumnId) {
            return { ...column, cards: withPositions(targetCards) };
        }
        return column;
    });
}

export function reorderColumns(
    columns: ColumnModel[],
    previousIndex: number,
    currentIndex: number,
): ColumnModel[] {
    if (
        previousIndex === currentIndex ||
        previousIndex < 0 ||
        currentIndex < 0 ||
        previousIndex >= columns.length ||
        currentIndex >= columns.length
    ) {
        return columns;
    }

    const reordered = [...columns];
    const [movedColumn] = reordered.splice(previousIndex, 1);
    reordered.splice(currentIndex, 0, movedColumn);

    return reordered.map((column, index) => ({ ...column, position: index }));
}

export function insertColumnRelative(
    columns: ColumnModel[],
    newColumnId: number,
    referenceColumnId: number,
    placement: ColumnInsertPlacement,
): ColumnModel[] {
    const referenceIndex = columns.findIndex((column) => column.id === referenceColumnId);
    const newIndex = columns.findIndex((column) => column.id === newColumnId);
    if (referenceIndex < 0 || newIndex < 0) {
        return columns;
    }

    let insertAt = placement === 'before' ? referenceIndex : referenceIndex + 1;
    if (newIndex < insertAt) {
        insertAt -= 1;
    }

    const reordered = [...columns];
    const [newColumn] = reordered.splice(newIndex, 1);
    reordered.splice(insertAt, 0, newColumn);

    return reordered.map((column, index) => ({ ...column, position: index }));
}

export function applyColumnPositions(
    columns: ColumnModel[],
    positions: Record<number, number>,
): ColumnModel[] {
    return columns
        .map((column) => {
            const position = positions[column.id];
            return position === undefined ? column : { ...column, position };
        })
        .sort((left, right) => left.position - right.position);
}

export function canDropColumn(drag: CdkDrag, drop: CdkDropList): boolean {
    return isColumnDragPayload(drag.data) && Array.isArray(drop.data);
}

export function canDropCard(drag: CdkDrag, drop: CdkDropList): boolean {
    return isCardDragPayload(drag.data) && Array.isArray(drop.data);
}

function withPositions(cards: CardModel[]): CardModel[] {
    return cards.map((card, index) => ({ ...card, position: index }));
}

function isColumnDragPayload(data: unknown): data is ColumnModel {
    return typeof data === 'object' && data !== null && 'cards' in data && 'name' in data;
}

function isCardDragPayload(data: unknown): data is CardModel {
    return typeof data === 'object' && data !== null && 'columnId' in data && 'title' in data;
}
