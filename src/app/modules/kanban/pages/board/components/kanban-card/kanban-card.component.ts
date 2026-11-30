import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';
import { CommonModule } from '@angular/common';
import { UI_MODULES } from '../../../../../../shared/utilities/material-ui';
import { CardModel } from '../../../../models';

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
    readonly editRequested = output<CardModel>();

    onEdit(): void {
        this.editRequested.emit(this.card());
    }
}
