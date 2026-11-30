import { Injectable, inject } from '@angular/core';
import { FormBuilder, Validators } from '@angular/forms';
import { CardModel, CreateCardRequest, UpdateCardRequest } from '../../../../models';
import { KANBAN_CONFIG } from '../../../../utilities/kanban.config';
import type { BoardItemDialogData } from './board-item-dialog.component';

@Injectable()
export class BoardItemDialogFormService {
    private readonly fb = inject(FormBuilder);

    readonly form = this.fb.nonNullable.group({
        title: ['', [Validators.required]],
        description: ['', [Validators.maxLength(KANBAN_CONFIG.maxCardDescriptionLength)]],
    });

    init(data: BoardItemDialogData): void {
        const maxTitleLength =
            data.kind === 'column'
                ? KANBAN_CONFIG.maxColumnNameLength
                : KANBAN_CONFIG.maxCardTitleLength;

        this.form.controls.title.setValidators([
            Validators.required,
            Validators.maxLength(maxTitleLength),
        ]);
        this.form.controls.title.updateValueAndValidity();
        this.form.controls.description.updateValueAndValidity();

        const card = data.kind === 'card' ? data.card : undefined;
        this.form.reset({
            title: card?.title ?? '',
            description: card?.description ?? '',
        });
    }

    getCreateCardData(columnId: number): CreateCardRequest {
        const value = this.form.getRawValue();
        return {
            columnId,
            title: value.title.trim(),
            description: value.description.trim() || null,
            categoryIds: null,
        };
    }

    getUpdateCardData(): UpdateCardRequest {
        const value = this.form.getRawValue();
        return {
            title: value.title.trim(),
            description: value.description.trim() || null,
        };
    }

    getColumnName(): string {
        return this.form.controls.title.value.trim();
    }
}
