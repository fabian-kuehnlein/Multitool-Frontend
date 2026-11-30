import {
    ChangeDetectionStrategy,
    Component,
    inject,
    OnInit,
} from '@angular/core';
import { CommonModule } from '@angular/common';
import {
    MAT_DIALOG_DATA,
    MatDialogRef,
} from '@angular/material/dialog';
import { MediaService } from '../../../../../../core/services/media.service';
import { ButtonComponent } from '../../../../../../shared/ui/button.component';
import { UI_MODULES } from '../../../../../../shared/utilities/material-ui';
import { ColumnInsertPlacement } from '../../../../logic/board-drag-drop.logic';
import {
    CardModel,
    CreateCardRequest,
    UpdateCardRequest,
} from '../../../../models';
import { KANBAN_CONFIG } from '../../../../utilities/kanban.config';
import { BoardItemDialogFormService } from './board-item-dialog-form.service';

export interface CardItemDialogData {
    kind: 'card';
    columnId?: number;
    columnName?: string;
    card?: CardModel;
}

export interface ColumnItemDialogData {
    kind: 'column';
    referenceColumnId: number;
    placement: ColumnInsertPlacement;
}

export type BoardItemDialogData = CardItemDialogData | ColumnItemDialogData;

export type BoardItemDialogResult =
    | { kind: 'card'; mode: 'create'; request: CreateCardRequest }
    | { kind: 'card'; mode: 'update'; cardId: number; request: UpdateCardRequest }
    | { kind: 'card'; mode: 'delete'; cardId: number }
    | {
          kind: 'column';
          mode: 'create';
          name: string;
          referenceColumnId: number;
          placement: ColumnInsertPlacement;
      };

@Component({
    selector: 'app-board-item-dialog',
    standalone: true,
    imports: [CommonModule, UI_MODULES, ButtonComponent],
    providers: [BoardItemDialogFormService],
    templateUrl: './board-item-dialog.component.html',
    styleUrl: './board-item-dialog.component.scss',
    changeDetection: ChangeDetectionStrategy.Eager,
})
export class BoardItemDialogComponent implements OnInit {
    private readonly dialogRef = inject(MatDialogRef<BoardItemDialogComponent>);
    private readonly data = inject<BoardItemDialogData>(MAT_DIALOG_DATA);
    private readonly mediaService = inject(MediaService);
    protected readonly formService = inject(BoardItemDialogFormService);

    readonly form = this.formService.form;
    protected readonly isColumn = this.data.kind === 'column';
    protected readonly isCard = this.data.kind === 'card';
    protected readonly isEdit = this.data.kind === 'card' && this.data.card !== undefined;
    protected readonly columnName = this.data.kind === 'card' ? this.data.columnName : undefined;
    protected readonly isMobile = this.mediaService.isMobile;
    protected readonly maxTitleLength = this.isColumn
        ? KANBAN_CONFIG.maxColumnNameLength
        : KANBAN_CONFIG.maxCardTitleLength;
    protected readonly maxDescriptionLength = KANBAN_CONFIG.maxCardDescriptionLength;
    protected readonly titlePlaceholder = this.isColumn
        ? 'z. B. In Review'
        : 'z. B. Entwurf prüfen';

    ngOnInit(): void {
        this.formService.init(this.data);
    }

    onSubmit(): void {
        if (this.form.invalid) {
            return;
        }

        if (this.data.kind === 'column') {
            this.dialogRef.close({
                kind: 'column',
                mode: 'create',
                name: this.formService.getColumnName(),
                referenceColumnId: this.data.referenceColumnId,
                placement: this.data.placement,
            } satisfies BoardItemDialogResult);
            return;
        }

        if (this.data.card) {
            this.dialogRef.close({
                kind: 'card',
                mode: 'update',
                cardId: this.data.card.id,
                request: this.formService.getUpdateCardData(),
            } satisfies BoardItemDialogResult);
            return;
        }

        if (this.data.columnId === undefined) {
            return;
        }

        this.dialogRef.close({
            kind: 'card',
            mode: 'create',
            request: this.formService.getCreateCardData(this.data.columnId),
        } satisfies BoardItemDialogResult);
    }

    onDelete(): void {
        if (this.data.kind !== 'card' || !this.data.card) {
            return;
        }
        this.dialogRef.close({
            kind: 'card',
            mode: 'delete',
            cardId: this.data.card.id,
        } satisfies BoardItemDialogResult);
    }

    onCancel(): void {
        this.dialogRef.close();
    }
}
