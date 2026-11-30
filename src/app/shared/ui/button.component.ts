import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatTooltipModule } from '@angular/material/tooltip';

export type ButtonVariant = 'primary' | 'secondary' | 'text' | 'tonal' | 'danger';

type MaterialButtonAppearance = '' | 'filled' | 'tonal' | 'outlined' | 'elevated';

// Usage:
// <app-button variant="primary" icon="add" tooltip="Neu" (click)="create()">Neue Aufgabe</app-button>
// <app-button variant="danger" [loading]="isDeleting()" [fullWidth]="isMobile()">Löschen</app-button>

@Component({
    selector: 'app-button',
    standalone: true,
    imports: [MatButtonModule, MatIconModule, MatProgressSpinnerModule, MatTooltipModule],
    host: {
        '[class.app-button-full-width]': 'fullWidth()',
    },
    template: `
        <button
            class="app-button"
            [class.full-width]="fullWidth()"
            [matButton]="materialAppearance()"
            [class.error-button]="variant() === 'danger'"
            [type]="type()"
            [disabled]="disabled() || loading()"
            [attr.aria-label]="ariaLabel()"
            [attr.aria-busy]="loading() ? 'true' : null"
            [matTooltip]="tooltip()"
        >
            @if (loading()) {
                <mat-spinner matButtonIcon [diameter]="18" />
            } @else if (icon()) {
                <mat-icon matButtonIcon>{{ icon() }}</mat-icon>
            }
            <ng-content />
        </button>
    `,
    styles: `
        :host {
            display: inline-flex;
            max-width: 100%;
        }

        :host(.app-button-full-width) {
            width: 100%;
        }

        .app-button {
            display: inline-flex;
            align-items: center;
            justify-content: center;
            gap: 8px;
            max-width: 100%;
            white-space: nowrap;
        }

        .app-button.full-width {
            width: 100%;
        }
    `,
    changeDetection: ChangeDetectionStrategy.Eager,
})
export class ButtonComponent {
    readonly variant = input<ButtonVariant>('primary');
    readonly icon = input<string | null>(null);
    readonly ariaLabel = input<string | undefined>(undefined);
    readonly tooltip = input<string | undefined>(undefined);
    readonly disabled = input(false);
    readonly loading = input(false);
    readonly type = input<'button' | 'submit' | 'reset'>('button');
    readonly fullWidth = input(false);

    protected readonly materialAppearance = computed<MaterialButtonAppearance>(() => {
        switch (this.variant()) {
            case 'secondary':
                return 'outlined';
            case 'text':
                return '';
            case 'tonal':
                return 'tonal';
            default:
                return 'filled';
        }
    });
}
