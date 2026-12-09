import {
    ChangeDetectionStrategy,
    Component,
    computed,
    inject,
    OnInit,
    signal,
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { HttpContext } from '@angular/common/http';
import { CdkDragDrop, DragDropModule } from '@angular/cdk/drag-drop';
import { ActivatedRoute, Router } from '@angular/router';
import { MatDialog } from '@angular/material/dialog';
import { switchMap } from 'rxjs';
import { SKIP_HTTP_ERROR_SNACKBAR } from '../../../../core/interceptors/http-error.interceptor';
import { MediaService } from '../../../../core/services/media.service';
import { SidenavComponent } from '../../../../core/layout/sidenav/sidenav.component';
import { SnackbarService } from '../../../../core/services/snackbar.service';
import { ConfirmDialogComponent } from '../../../../shared/components/confirm-dialog/confirm-dialog.component';
import { DialogService } from '../../../../shared/services/dialog.service';
import { ButtonComponent } from '../../../../shared/ui/button.component';
import { ToolbarComponent } from '../../../../shared/ui/toolbar.component';
import { UI_MODULES } from '../../../../shared/utilities/material-ui';
import { canDropColumn, ColumnInsertPlacement } from '../../logic/board-drag-drop.logic';
import { haveCategoryIdsChanged } from '../../logic/category-selection.logic';
import { KanbanService } from '../../services/kanban.service';
import {
    CardModel,
    ColumnModel,
    CreateCardRequest,
    UpdateCardRequest,
} from '../../models';
import { KANBAN_CONFIG } from '../../utilities/kanban.config';
import {
    BoardItemDialogComponent,
    BoardItemDialogData,
    BoardItemDialogResult,
} from './components/board-item-dialog/board-item-dialog.component';
import {
    CardDropEvent,
    ColumnInsertEvent,
    ColumnRenameEvent,
    KanbanColumnComponent,
} from './components/kanban-column/kanban-column.component';

@Component({
    selector: 'app-board',
    standalone: true,
    imports: [
        CommonModule,
        UI_MODULES,
        DragDropModule,
        ToolbarComponent,
        ButtonComponent,
        KanbanColumnComponent,
    ],
    templateUrl: './board.component.html',
    styleUrl: './board.component.scss',
    changeDetection: ChangeDetectionStrategy.Eager,
})
export class BoardComponent implements OnInit {
    protected readonly kanbanService = inject(KanbanService);
    protected readonly mediaService = inject(MediaService);
    private readonly route = inject(ActivatedRoute);
    private readonly router = inject(Router);
    private readonly dialog = inject(MatDialog);
    private readonly dialogService = inject(DialogService);
    private readonly snackbar = inject(SnackbarService);
    private readonly skipErrorSnackbarContext = new HttpContext().set(
        SKIP_HTTP_ERROR_SNACKBAR,
        true,
    );

    readonly boardId = signal<number | null>(null);
    readonly board = this.kanbanService.currentBoard;
    readonly isOwner = this.kanbanService.isCurrentBoardOwner;
    readonly columns = this.kanbanService.columns;
    readonly categories = this.kanbanService.categories;
    readonly members = this.kanbanService.members;
    readonly loading = this.kanbanService.loading;
    readonly cardListIds = computed(() =>
        this.columns().map((column) => `column-${column.id}`),
    );
    protected readonly minColumnSlots = KANBAN_CONFIG.minBoardColumns;
    protected readonly maxColumns = KANBAN_CONFIG.maxBoardColumns;
    protected readonly maxColumnsReached = computed(
        () => this.columns().length >= this.maxColumns,
    );
    protected readonly columnSlotCount = computed(() =>
        Math.min(this.maxColumns, Math.max(this.minColumnSlots, this.columns().length)),
    );

    protected readonly canDropColumn = canDropColumn;

    ngOnInit(): void {
        const idParam = this.route.snapshot.paramMap.get('boardId');
        if (idParam) {
            const id = Number(idParam);
            this.boardId.set(id);
            this.kanbanService.loadBoard(id);
        }
    }

    openSideNav(): void {
        this.dialog.open(SidenavComponent, {
            position: this.mediaService.isMobile()
                ? { bottom: '120px' }
                : { top: '90px', left: '30px' },
            width: this.mediaService.isMobile() ? '90vw' : 'auto',
            height: 'auto',
            hasBackdrop: true,
            backdropClass: 'transparent-backdrop',
            data: 'kanban',
        });
    }

    navigateBack(): void {
        this.router.navigate(['/kanban']);
    }

    navigateToConfig(): void {
        const id = this.boardId();
        if (id !== null) {
            this.router.navigate(['/kanban/board', id, 'config']);
        }
    }

    onColumnDropped(event: CdkDragDrop<ColumnModel[]>): void {
        this.kanbanService.moveColumn(event.previousIndex, event.currentIndex).subscribe();
    }

    onCardDropped({ event, column }: CardDropEvent): void {
        const card = event.item.data as CardModel | undefined;
        if (!card) {
            return;
        }
        this.kanbanService
            .moveCard(card.id, {
                targetColumnId: column.id,
                position: event.currentIndex,
            })
            .subscribe();
    }

    onAddCardRequested(column: ColumnModel): void {
        this.openBoardItemDialog({
            type: 'card',
            columnId: column.id,
            columnName: column.name,
            categories: this.categories(),
        });
    }

    onCardEditRequested(card: CardModel): void {
        this.openBoardItemDialog({ type: 'card', card, categories: this.categories() });
    }

    onInsertColumnRequested(event: ColumnInsertEvent): void {
        if (this.maxColumnsReached()) {
            this.snackbar.openError(
                `Ein Board kann maximal ${this.maxColumns} Spalten enthalten.`,
            );
            return;
        }
        this.openBoardItemDialog({
            type: 'column',
            referenceColumnId: event.column.id,
            placement: event.placement,
        });
    }

    onColumnRenameRequested(event: ColumnRenameEvent): void {
        this.kanbanService
            .updateColumn(event.columnId, event.name, this.skipErrorSnackbarContext)
            .subscribe({
                next: () => this.snackbar.openSuccess('Spalte umbenannt'),
                error: () => this.snackbar.openError('Spalte konnte nicht umbenannt werden.'),
            });
    }

    onColumnDeleteRequested(column: ColumnModel): void {
        const dialogRef = this.dialog.open(ConfirmDialogComponent, {
            data: {
                title: 'Spalte löschen',
                message: `Möchtest du die Spalte "${column.name}" wirklich löschen? Alle Karten in dieser Spalte werden dabei gelöscht.`,
                confirmText: 'Löschen',
                cancelText: 'Abbrechen',
                isDestructive: true,
            },
        });

        dialogRef.afterClosed().subscribe((confirmed) => {
            if (!confirmed) {
                return;
            }
            this.kanbanService
                .deleteColumn(column.id, this.skipErrorSnackbarContext)
                .subscribe({
                    next: () => this.snackbar.openSuccess('Spalte gelöscht'),
                    error: () => this.snackbar.openError('Spalte konnte nicht gelöscht werden.'),
                });
        });
    }

    private openBoardItemDialog(data: BoardItemDialogData): void {
        const dialogRef =
            data.type === 'card'
                ? this.dialogService.open<
                      BoardItemDialogComponent,
                      BoardItemDialogData,
                      BoardItemDialogResult
                  >(BoardItemDialogComponent, {
                      data,
                      layout: 'wide',
                      maxHeight: '90vh',
                  })
                : this.dialog.open<
                      BoardItemDialogComponent,
                      BoardItemDialogData,
                      BoardItemDialogResult
                  >(BoardItemDialogComponent, {
                      data,
                      width: this.mediaService.isMobile() ? '90vw' : '500px',
                      maxWidth: '90vw',
                  });

        dialogRef.afterClosed().subscribe((result) => {
            if (!result) {
                return;
            }

            if (result.type === 'column') {
                this.insertColumn(
                    result.name,
                    result.referenceColumnId,
                    result.placement,
                );
                return;
            }

            switch (result.mode) {
                case 'create':
                    this.createCard(result.request);
                    break;
                case 'update':
                    this.updateCard(result.cardId, result.request, result.categoryIds);
                    break;
                case 'delete':
                    this.confirmDeleteCardById(result.cardId);
                    break;
            }
        });
    }

    private insertColumn(
        name: string,
        referenceColumnId: number,
        placement: ColumnInsertPlacement,
    ): void {
        const boardId = this.boardId();
        if (boardId === null) {
            return;
        }

        if (this.maxColumnsReached()) {
            this.snackbar.openError(
                `Ein Board kann maximal ${this.maxColumns} Spalten enthalten.`,
            );
            return;
        }

        this.kanbanService
            .insertColumn(
                boardId,
                name,
                referenceColumnId,
                placement,
                this.skipErrorSnackbarContext,
            )
            .subscribe({
                next: () => this.snackbar.openSuccess('Spalte eingefügt'),
                error: () => this.snackbar.openError('Spalte konnte nicht eingefügt werden.'),
            });
    }

    private createCard(request: CreateCardRequest): void {
        const boardId = this.boardId();
        if (boardId === null) {
            return;
        }

        this.kanbanService
            .createCard(boardId, request, this.skipErrorSnackbarContext)
            .subscribe({
                next: () => this.snackbar.openSuccess('Karte erstellt'),
                error: () => this.snackbar.openError('Karte konnte nicht erstellt werden.'),
            });
    }

    private updateCard(
        cardId: number,
        request: UpdateCardRequest,
        categoryIds: number[],
    ): void {
        const currentIds =
            this.columns()
                .flatMap((column) => column.cards)
                .find((card) => card.id === cardId)?.categoryIds ?? [];
        const update$ = this.kanbanService.updateCard(
            cardId,
            request,
            this.skipErrorSnackbarContext,
        );
        const save$ = haveCategoryIdsChanged(currentIds, categoryIds, this.categories())
            ? update$.pipe(
                  switchMap(() =>
                      this.kanbanService.setCardCategories(
                          cardId,
                          { categoryIds },
                          this.skipErrorSnackbarContext,
                      ),
                  ),
              )
            : update$;

        save$.subscribe({
            next: () => this.snackbar.openSuccess('Karte aktualisiert'),
            error: () => this.snackbar.openError('Karte konnte nicht aktualisiert werden.'),
        });
    }

    private confirmDeleteCardById(cardId: number): void {
        const card = this.columns()
            .flatMap((column) => column.cards)
            .find((candidate) => candidate.id === cardId);
        if (card) {
            this.confirmDeleteCard(card.id, card.title);
        }
    }

    private confirmDeleteCard(cardId: number, title: string): void {
        const dialogRef = this.dialog.open(ConfirmDialogComponent, {
            data: {
                title: 'Karte löschen',
                message: `Möchtest du die Karte "${title}" wirklich löschen?`,
                confirmText: 'Löschen',
                cancelText: 'Abbrechen',
                isDestructive: true,
            },
        });

        dialogRef.afterClosed().subscribe((confirmed) => {
            if (!confirmed) {
                return;
            }
            this.kanbanService
                .deleteCard(cardId, this.skipErrorSnackbarContext)
                .subscribe({
                    next: () => this.snackbar.openSuccess('Karte gelöscht'),
                    error: () => this.snackbar.openError('Karte konnte nicht gelöscht werden.'),
                });
        });
    }
}
