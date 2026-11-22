import { CommonModule } from '@angular/common';
import { ChangeDetectionStrategy, Component } from '@angular/core';

@Component({
    selector: 'app-kanban',
    standalone: true,
    imports: [CommonModule],
    templateUrl: './kanban.component.html',
    styleUrl: './kanban.component.scss',
    changeDetection: ChangeDetectionStrategy.Eager,
})
export class KanbanComponent {}
