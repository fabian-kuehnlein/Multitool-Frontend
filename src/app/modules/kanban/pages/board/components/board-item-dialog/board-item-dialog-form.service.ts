import { Injectable, inject } from '@angular/core';
import { FormBuilder, Validators } from '@angular/forms';
import { filterCategoriesByIds } from '../../../../logic/category-selection.logic';
import { CreateCardRequest, UpdateCardRequest } from '../../../../models';
import { KANBAN_CONFIG } from '../../../../utilities/kanban.config';
import type { BoardItemDialogData } from './board-item-dialog.component';

@Injectable()
export class BoardItemDialogFormService {
    private readonly fb = inject(FormBuilder);

    readonly form = this.fb.nonNullable.group({
        title: ['', [Validators.required]],
        description: ['', [Validators.maxLength(KANBAN_CONFIG.maxCardDescriptionLength)]],
        categoryIds: [[] as number[]],
    });

    initializeForm(data: BoardItemDialogData): void {
        const maxTitleLength =
            data.type === 'column'
                ? KANBAN_CONFIG.maxColumnNameLength
                : KANBAN_CONFIG.maxCardTitleLength;

        this.form.controls.title.setValidators([
            Validators.required,
            Validators.maxLength(maxTitleLength),
        ]);
        this.form.controls.title.updateValueAndValidity();
        this.form.controls.description.updateValueAndValidity();

        let selectedCategoryIds: number[] = [];
        if (data.type === 'card' && data.card) {
            selectedCategoryIds = filterCategoriesByIds(
                data.categories,
                data.card.categoryIds,
            ).map((category) => category.id);
        }

        this.form.reset({
            title: data.type === 'card' ? (data.card?.title ?? '') : '',
            description: data.type === 'card' ? (data.card?.description ?? '') : '',
            categoryIds: selectedCategoryIds,
        });
    }

    getCreateCardRequest(columnId: number): CreateCardRequest {
        const value = this.form.getRawValue();
        return {
            columnId,
            title: value.title.trim(),
            description: value.description.trim() || null,
            categoryIds: this.getSelectedCategoryIds(),
        };
    }

    getUpdateCardRequest(): UpdateCardRequest {
        const value = this.form.getRawValue();
        return {
            title: value.title.trim(),
            description: value.description.trim() || null,
        };
    }

    getSelectedCategoryIds(): number[] {
        return [...this.form.controls.categoryIds.value];
    }

    getColumnName(): string {
        return this.form.controls.title.value.trim();
    }
}
