import {
    ChangeDetectionStrategy,
    Component,
    computed,
    input,
    output,
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { UI_MODULES } from '../../../../../../shared/utilities/material-ui';
import { DateUtil } from '../../../../../../shared/utilities/date.util';
import { BoardOverviewModel } from '../../../../models';

@Component({
    selector: 'app-board-card',
    standalone: true,
    imports: [CommonModule, UI_MODULES],
    templateUrl: './board-card.component.html',
    styleUrl: './board-card.component.scss',
    changeDetection: ChangeDetectionStrategy.Eager,
})
export class BoardCardComponent {
    readonly board = input.required<BoardOverviewModel>();
    readonly cardClick = output<number>();

    protected readonly formattedCreatedAt = computed(() =>
        DateUtil.formatDisplayDate(this.board().createdAt),
    );
    protected readonly isShared = computed(() => this.board().memberCount > 1);

    onCardClick(): void {
        this.cardClick.emit(this.board().id);
    }
}
