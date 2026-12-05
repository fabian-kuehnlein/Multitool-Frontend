import { ChangeDetectionStrategy, Component, inject, input, output } from '@angular/core';
import { MatToolbarModule } from '@angular/material/toolbar';
import { MediaService } from '../../core/services/media.service';
import { ButtonComponent } from './button.component';
import { IconButtonComponent } from './icon-button.component';

// Usage:
// <app-toolbar title="Kanban" backLabel="Zum Board" backIcon="arrow_back" (navigation)="openSideNav()" (back)="goBack()">
//     <span appToolbarBadge>3 Mitglieder</span>
//     <div appToolbarActions>
//         <app-button variant="primary" icon="add" (click)="createBoard()">Board erstellen</app-button>
//     </div>
// </app-toolbar>

@Component({
    selector: 'app-toolbar',
    standalone: true,
    imports: [MatToolbarModule, ButtonComponent, IconButtonComponent],
    template: `
        <mat-toolbar class="app-toolbar" [class.mobile-toolbar]="isMobile()">
            <div class="toolbar-left">
                @if (showHome()) {
                    <app-icon-button
                        icon="home"
                        ariaLabel="Navigation öffnen"
                        [tooltip]="homeTooltip()"
                        (click)="openNavigation()"
                    />
                }
                @if (backLabel()) {
                    <app-button
                        variant="primary"
                        [icon]="backIcon()"
                        [tooltip]="backTooltip()"
                        (click)="navigateBack()"
                    >
                        {{ backLabel() }}
                    </app-button>
                }
                <ng-content select="[appToolbarStart]" />
            </div>

            <div class="toolbar-center">
                @if (title()) {
                    <h1 class="toolbar-title">{{ title() }}</h1>
                }
                <ng-content select="[appToolbarTitle]" />
                <ng-content select="[appToolbarBadge]" />
            </div>

            <div class="toolbar-right">
                <ng-content select="[appToolbarActions]" />
            </div>
        </mat-toolbar>
    `,
    styles: `
        :host {
            display: block;
            flex-shrink: 0;
        }

        .app-toolbar {
            display: flex;
            align-items: center;
            justify-content: space-between;
            box-sizing: border-box;
            height: var(--app-toolbar-height, 80px);
            padding: var(--app-toolbar-padding, 10px 25px);
            background: var(--bg-surface);
            border-bottom: 1px solid var(--border-default);

            &.mobile-toolbar {
                height: var(--app-toolbar-mobile-height, 64px);
                padding: var(--app-toolbar-mobile-padding, 0 16px);
            }
        }

        .toolbar-left,
        .toolbar-right {
            display: flex;
            align-items: center;
            gap: 8px;
            flex: 1;
            min-width: 0;
        }

        .toolbar-right {
            justify-content: flex-end;
        }

        .toolbar-center {
            display: flex;
            align-items: center;
            justify-content: center;
            gap: 8px;
            min-width: 0;
        }

        .toolbar-title {
            margin: 0;
            overflow: hidden;
            font-size: 1.6rem;
            font-weight: 500;
            color: var(--text-primary);
            text-overflow: ellipsis;
            white-space: nowrap;
        }

        .mobile-toolbar {
            .toolbar-left,
            .toolbar-right {
                flex: 0 0 auto;
            }

            .toolbar-center {
                flex: 1;
            }

            .toolbar-title {
                font-size: 1.2rem;
            }
        }
    `,
    changeDetection: ChangeDetectionStrategy.Eager,
})
export class ToolbarComponent {
    private readonly mediaService = inject(MediaService);

    readonly title = input<string | null>(null);
    readonly backLabel = input<string | null>(null);
    readonly backIcon = input<string | null>(null);
    readonly showHome = input(true);
    readonly homeTooltip = input('Tool wechseln');
    readonly backTooltip = input<string | undefined>(undefined);
    readonly navigation = output<void>();
    readonly back = output<void>();

    protected readonly isMobile = this.mediaService.isMobile;

    openNavigation(): void {
        this.navigation.emit();
    }

    navigateBack(): void {
        this.back.emit();
    }
}
