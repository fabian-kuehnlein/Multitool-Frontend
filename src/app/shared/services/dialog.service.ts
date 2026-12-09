import type { ComponentType } from '@angular/cdk/portal';
import { Injectable, inject } from '@angular/core';
import {
    MatDialog,
    MatDialogConfig,
    MatDialogRef,
} from '@angular/material/dialog';
import { MediaService } from '../../core/services/media.service';

// Usage:
// private readonly dialogService = inject(DialogService);
// this.dialogService.open(TodoDialogComponent, {
//     layout: 'wide',
//     data: { todo },
// });

export type DialogLayout = 'compact' | 'fullScreen' | 'wide';

export type DialogServiceConfig<D = unknown> = Omit<
    MatDialogConfig<D>,
    'width' | 'height' | 'minWidth' | 'maxWidth'
> & {
    layout: DialogLayout;
    desktopWidth?: string;
};

@Injectable({
    providedIn: 'root',
})
export class DialogService {
    private readonly matDialog = inject(MatDialog);
    private readonly mediaService = inject(MediaService);

    open<T, D = unknown, R = unknown>(
        component: ComponentType<T>,
        config: DialogServiceConfig<D>,
    ): MatDialogRef<T, R> {
        const { layout, desktopWidth, panelClass, ...dialogConfig } = config;
        const isMobile = this.mediaService.isMobile();

        return this.matDialog.open<T, D, R>(component, {
            ...dialogConfig,
            ...this.getSizingConfig(layout, isMobile, desktopWidth),
            panelClass: this.getPanelClass(layout, isMobile, panelClass),
        });
    }

    private getSizingConfig(
        layout: DialogLayout,
        isMobile: boolean,
        desktopWidth?: string,
    ): Pick<
        MatDialogConfig<unknown>,
        'width' | 'height' | 'minWidth' | 'maxWidth'
    > {
        if (isMobile) {
            if (layout === 'compact') {
                return {
                    width: '90vw',
                    maxWidth: '90vw',
                };
            }

            return {
                width: '100vw',
                height: '100vh',
                minWidth: '100vw',
                maxWidth: '100vw',
            };
        }

        const defaultDesktopWidth =
            layout === 'compact'
                ? '500px'
                : layout === 'wide'
                  ? '1000px'
                  : '600px';

        return {
            width: desktopWidth ?? defaultDesktopWidth,
            maxWidth: '95vw',
        };
    }

    private getPanelClass(
        layout: DialogLayout,
        isMobile: boolean,
        panelClass: string | string[] | undefined,
    ): string[] | undefined {
        const panelClasses = new Set(
            typeof panelClass === 'string' ? [panelClass] : (panelClass ?? []),
        );

        if (isMobile && layout !== 'compact') {
            panelClasses.add('full-screen-dialog');
        }

        return panelClasses.size > 0 ? [...panelClasses] : undefined;
    }
}
