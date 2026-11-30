import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatTooltipModule } from '@angular/material/tooltip';

// Usage:
// <app-icon-button icon="home" ariaLabel="Navigation öffnen" tooltip="Tool wechseln" (click)="openSideNav()" />

@Component({
    selector: 'app-icon-button',
    standalone: true,
    imports: [MatButtonModule, MatIconModule, MatTooltipModule],
    template: `
        <button
            matIconButton
            class="app-icon-button"
            [class.error-icon-button]="variant() === 'danger'"
            [type]="type()"
            [disabled]="disabled()"
            [attr.aria-label]="ariaLabel()"
            [matTooltip]="tooltip()"
        >
            <mat-icon>{{ icon() }}</mat-icon>
        </button>
    `,
    styles: `
        :host {
            display: inline-flex;
        }

        .app-icon-button {
            display: inline-flex;
            align-items: center;
            justify-content: center;
        }
    `,
    changeDetection: ChangeDetectionStrategy.Eager,
})
export class IconButtonComponent {
    readonly icon = input.required<string>();
    readonly ariaLabel = input.required<string>();
    readonly tooltip = input<string | undefined>(undefined);
    readonly variant = input<'default' | 'danger'>('default');
    readonly disabled = input(false);
    readonly type = input<'button' | 'submit' | 'reset'>('button');
}
