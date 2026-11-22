import { CommonModule } from '@angular/common';
import { ChangeDetectionStrategy, Component } from '@angular/core';

@Component({
    selector: 'app-board-config',
    standalone: true,
    imports: [CommonModule],
    templateUrl: './board-config.component.html',
    styleUrl: './board-config.component.scss',
    changeDetection: ChangeDetectionStrategy.Eager,
})
export class BoardConfigComponent {}
