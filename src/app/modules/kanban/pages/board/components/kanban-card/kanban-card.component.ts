import { ChangeDetectionStrategy, Component, computed, input, output } from '@angular/core';
import { CommonModule } from '@angular/common';
import { UI_MODULES } from '../../../../../../shared/utilities/material-ui';
import { filterCategoriesByIds } from '../../../../logic/category-selection.logic';
import { CardModel, CategoryModel } from '../../../../models';

@Component({
    selector: 'app-kanban-card',
    standalone: true,
    imports: [CommonModule, UI_MODULES],
    templateUrl: './kanban-card.component.html',
    styleUrl: './kanban-card.component.scss',
    changeDetection: ChangeDetectionStrategy.Eager,
})
export class KanbanCardComponent {
    readonly card = input.required<CardModel>();
    readonly categories = input<CategoryModel[]>([]);
    readonly editRequested = output<CardModel>();

    protected readonly visibleCategories = computed(() =>
        filterCategoriesByIds(this.categories(), this.card().categoryIds),
    );

    onEdit(): void {
        this.editRequested.emit(this.card());
    }
}
