import { ChangeDetectionStrategy, Component, input, output, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { CdkDragDrop, DragDropModule } from '@angular/cdk/drag-drop';
import { IconButtonComponent } from '../../../../../../shared/ui/icon-button.component';
import { UI_MODULES } from '../../../../../../shared/utilities/material-ui';
import { canDropCard, ColumnInsertPlacement } from '../../../../logic/board-drag-drop.logic';
import { CardModel, CategoryModel, ColumnModel } from '../../../../models';
import { KANBAN_CONFIG } from '../../../../utilities/kanban.config';
import { KanbanCardComponent } from '../kanban-card/kanban-card.component';

export interface CardDropEvent {
    event: CdkDragDrop<CardModel[]>;
    column: ColumnModel;
}

export interface ColumnInsertEvent {
    column: ColumnModel;
    placement: ColumnInsertPlacement;
}

export interface ColumnRenameEvent {
    columnId: number;
    name: string;
}

@Component({
    selector: 'app-kanban-column',
    standalone: true,
    imports: [CommonModule, UI_MODULES, DragDropModule, IconButtonComponent, KanbanCardComponent],
    templateUrl: './kanban-column.component.html',
    styleUrl: './kanban-column.component.scss',
    changeDetection: ChangeDetectionStrategy.Eager,
})
export class KanbanColumnComponent {
    readonly column = input.required<ColumnModel>();
    readonly cardListIds = input.required<string[]>();
    readonly categories = input<CategoryModel[]>([]);
    readonly maxColumnsReached = input(false);

    readonly cardDropped = output<CardDropEvent>();
    readonly addCardRequested = output<ColumnModel>();
    readonly cardEditRequested = output<CardModel>();
    readonly insertColumnRequested = output<ColumnInsertEvent>();
    readonly renameRequested = output<ColumnRenameEvent>();
    readonly deleteRequested = output<ColumnModel>();

    protected readonly isRenaming = signal(false);
    protected readonly columnName = signal('');
    protected readonly maxColumnNameLength = KANBAN_CONFIG.maxColumnNameLength;
    protected readonly canDropCard = canDropCard;

    onCardDropped(event: CdkDragDrop<CardModel[]>): void {
        this.cardDropped.emit({ event, column: this.column() });
    }

    onAddCard(): void {
        this.addCardRequested.emit(this.column());
    }

    onInsertColumn(placement: ColumnInsertPlacement): void {
        this.insertColumnRequested.emit({ column: this.column(), placement });
    }

    startRename(): void {
        this.columnName.set(this.column().name);
        this.isRenaming.set(true);
    }

    cancelRename(): void {
        this.isRenaming.set(false);
    }

    saveRename(): void {
        const name = this.columnName().trim();
        if (name === '' || name.length > this.maxColumnNameLength) {
            return;
        }

        this.renameRequested.emit({ columnId: this.column().id, name });
        this.isRenaming.set(false);
    }

    onDelete(): void {
        this.deleteRequested.emit(this.column());
    }
}
