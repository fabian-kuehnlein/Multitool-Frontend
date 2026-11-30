import { computed, inject, Injectable, signal } from '@angular/core';
import { HttpContext } from '@angular/common/http';
import { catchError, EMPTY, finalize, Observable, switchMap, tap } from 'rxjs';
import { SKIP_HTTP_ERROR_SNACKBAR } from '../../../core/interceptors/http-error.interceptor';
import { SnackbarService } from '../../../core/services/snackbar.service';
import { DateUtil } from '../../../shared/utilities/date.util';
import {
    applyColumnPositions,
    ColumnInsertPlacement,
    insertColumnRelative,
    moveCardBetweenColumns,
    reorderColumns,
} from '../logic/board-drag-drop.logic';
import {
    BoardMemberModel,
    BoardModel,
    BoardOverviewModel,
    CardModel,
    CreateBoardRequest,
    CreateCardRequest,
    MoveCardRequest,
    SetCardCategoriesRequest,
    UpdateBoardRequest,
    UpdateCardRequest,
} from '../models';
import { KanbanHttpService } from './kanban-http.service';

@Injectable({
    providedIn: 'root',
})
export class KanbanService {
    private readonly httpService = inject(KanbanHttpService);
    private readonly snackbar = inject(SnackbarService);
    private readonly skipErrorSnackbarContext = new HttpContext().set(
        SKIP_HTTP_ERROR_SNACKBAR,
        true,
    );

    // State Signals
    private readonly _boards = signal<BoardOverviewModel[]>([]);
    private readonly _currentBoard = signal<BoardModel | null>(null);
    private readonly _loading = signal(false);

    // Public Read-only Signals
    readonly boards = this._boards.asReadonly();
    readonly currentBoard = this._currentBoard.asReadonly();
    readonly loading = this._loading.asReadonly();

    // Derived Signals
    readonly columns = computed(() => this._currentBoard()?.columns ?? []);
    readonly categories = computed(() => this._currentBoard()?.categories ?? []);
    readonly members = computed(() => this._currentBoard()?.members ?? []);
    readonly isCurrentBoardOwner = computed(
        () => this._currentBoard()?.isOwner ?? false,
    );

    loadBoardsOverview(): void {
        this._loading.set(true);
        this.httpService
            .getBoardsOverview()
            .pipe(finalize(() => this._loading.set(false)))
            .subscribe({
                next: (boards) => this._boards.set(boards),
            });
    }

    createBoard(dto: CreateBoardRequest, context?: HttpContext): Observable<number> {
        return this.httpService.createBoard(dto, context).pipe(
            tap((id) => {
                const board: BoardOverviewModel = {
                    id,
                    name: dto.name,
                    description: dto.description,
                    createdAt: DateUtil.getCurrentApiDateTime(),
                    memberCount: 1,
                };
                this._boards.update((boards) => [...boards, board]);
            }),
        );
    }

    loadBoard(boardId: number): void {
        this._loading.set(true);
        this.httpService
            .getBoard(boardId)
            .pipe(finalize(() => this._loading.set(false)))
            .subscribe({
                next: (board) => this._currentBoard.set(board),
            });
    }

    updateBoard(
        boardId: number,
        dto: UpdateBoardRequest,
        context?: HttpContext,
    ): Observable<void> {
        return this.httpService.updateBoard(boardId, dto, context).pipe(
            tap(() => {
                this._currentBoard.update((board) =>
                    board?.id === boardId ? { ...board, ...dto } : board,
                );
                this._boards.update((boards) =>
                    boards.map((board) =>
                        board.id === boardId
                            ? {
                                  ...board,
                                  name: dto.name,
                                  description: dto.description,
                              }
                            : board,
                    ),
                );
            }),
        );
    }

    deleteBoard(boardId: number, context?: HttpContext): Observable<void> {
        return this.httpService.deleteBoard(boardId, context).pipe(
            tap(() => {
                this._boards.update((boards) =>
                    boards.filter((board) => board.id !== boardId),
                );
                this._currentBoard.update((board) =>
                    board?.id === boardId ? null : board,
                );
            }),
        );
    }

    createColumn(
        boardId: number,
        name: string,
        context?: HttpContext,
    ): Observable<void> {
        return this.httpService
            .createColumn(boardId, name, context)
            .pipe(tap(() => this.loadBoard(boardId)));
    }

    insertColumn(
        boardId: number,
        name: string,
        referenceColumnId: number,
        placement: ColumnInsertPlacement,
        context?: HttpContext,
    ): Observable<void> {
        return this.httpService.createColumn(boardId, name, context).pipe(
            switchMap(() => this.httpService.getBoard(boardId)),
            switchMap((board) => {
                this._currentBoard.set(board);
                if (board.columns.length === 0) {
                    return EMPTY;
                }

                const newColumn = board.columns.reduce((latest, column) =>
                    column.position > latest.position ? column : latest,
                );
                const ordered = insertColumnRelative(
                    board.columns,
                    newColumn.id,
                    referenceColumnId,
                    placement,
                );
                const positions: Record<number, number> = {};
                for (const column of ordered) {
                    positions[column.id] = column.position;
                }

                return this.updateColumnOrder(boardId, positions, context);
            }),
        );
    }

    updateColumn(
        columnId: number,
        name: string,
        context?: HttpContext,
    ): Observable<void> {
        return this.httpService
            .updateColumn(columnId, name, context)
            .pipe(tap(() => this.reloadCurrentBoard()));
    }

    updateColumnOrder(
        boardId: number,
        positions: Record<number, number>,
        context?: HttpContext,
    ): Observable<void> {
        const board = this._currentBoard();
        if (board?.id === boardId) {
            this._currentBoard.set({
                ...board,
                columns: applyColumnPositions(board.columns, positions),
            });
        }

        return this.httpService
            .updateColumnOrder(boardId, positions, context ?? this.skipErrorSnackbarContext)
            .pipe(
                tap(() => this.loadBoard(boardId)),
                catchError(() => {
                    this.loadBoard(boardId);
                    this.snackbar.openError(
                        'Die Spaltenreihenfolge konnte nicht gespeichert werden. Das Board wurde neu geladen.',
                    );
                    return EMPTY;
                }),
            );
    }

    moveColumn(
        previousIndex: number,
        currentIndex: number,
        context?: HttpContext,
    ): Observable<void> {
        const board = this._currentBoard();
        if (!board) {
            return EMPTY;
        }

        const columns = reorderColumns(board.columns, previousIndex, currentIndex);
        const positions: Record<number, number> = {};
        for (const column of columns) {
            positions[column.id] = column.position;
        }
        return this.updateColumnOrder(board.id, positions, context);
    }

    deleteColumn(columnId: number, context?: HttpContext): Observable<void> {
        return this.httpService
            .deleteColumn(columnId, context)
            .pipe(tap(() => this.reloadCurrentBoard()));
    }

    createCard(
        boardId: number,
        dto: CreateCardRequest,
        context?: HttpContext,
    ): Observable<number> {
        return this.httpService
            .createCard(boardId, dto, context)
            .pipe(tap(() => this.loadBoard(boardId)));
    }

    getCard(cardId: number): Observable<CardModel> {
        return this.httpService.getCard(cardId);
    }

    updateCard(
        cardId: number,
        dto: UpdateCardRequest,
        context?: HttpContext,
    ): Observable<void> {
        return this.httpService
            .updateCard(cardId, dto, context)
            .pipe(tap(() => this.reloadCurrentBoard()));
    }

    deleteCard(cardId: number, context?: HttpContext): Observable<void> {
        return this.httpService
            .deleteCard(cardId, context)
            .pipe(tap(() => this.reloadCurrentBoard()));
    }

    moveCard(
        cardId: number,
        dto: MoveCardRequest,
        context?: HttpContext,
    ): Observable<void> {
        const board = this._currentBoard();
        if (board) {
            const sourceColumn = board.columns.find((column) =>
                column.cards.some((card) => card.id === cardId),
            );
            const sourceIndex = sourceColumn?.cards.findIndex((card) => card.id === cardId);
            if (
                sourceColumn?.id === dto.targetColumnId &&
                sourceIndex === dto.position
            ) {
                return EMPTY;
            }

            this._currentBoard.set({
                ...board,
                columns: moveCardBetweenColumns(
                    board.columns,
                    cardId,
                    dto.targetColumnId,
                    dto.position,
                ),
            });
        }

        return this.httpService
            .moveCard(cardId, dto, context ?? this.skipErrorSnackbarContext)
            .pipe(
                tap(() => this.reloadCurrentBoard()),
                catchError(() => {
                    this.reloadCurrentBoard();
                    this.snackbar.openError(
                        'Die Karte konnte nicht verschoben werden. Das Board wurde neu geladen.',
                    );
                    return EMPTY;
                }),
            );
    }

    setCardCategories(
        cardId: number,
        dto: SetCardCategoriesRequest,
        context?: HttpContext,
    ): Observable<void> {
        return this.httpService
            .setCardCategories(cardId, dto, context)
            .pipe(tap(() => this.reloadCurrentBoard()));
    }

    addBoardCategory(
        boardId: number,
        categoryId: number,
        context?: HttpContext,
    ): Observable<void> {
        return this.httpService
            .addBoardCategory(boardId, categoryId, context)
            .pipe(tap(() => this.loadBoard(boardId)));
    }

    removeBoardCategory(
        boardId: number,
        categoryId: number,
        context?: HttpContext,
    ): Observable<void> {
        return this.httpService
            .removeBoardCategory(boardId, categoryId, context)
            .pipe(tap(() => this.loadBoard(boardId)));
    }

    getBoardMembers(boardId: number): Observable<BoardMemberModel[]> {
        return this.httpService.getBoardMembers(boardId).pipe(
            tap((members) => {
                this._currentBoard.update((board) =>
                    board?.id === boardId ? { ...board, members } : board,
                );
            }),
        );
    }

    addBoardMember(
        boardId: number,
        username: string,
        context?: HttpContext,
    ): Observable<void> {
        return this.httpService.addBoardMember(boardId, username, context).pipe(
            tap(() => {
                this._boards.update((boards) =>
                    boards.map((board) =>
                        board.id === boardId
                            ? { ...board, memberCount: board.memberCount + 1 }
                            : board,
                    ),
                );
                this.loadBoard(boardId);
            }),
        );
    }

    removeBoardMember(
        boardId: number,
        userId: number,
        context?: HttpContext,
    ): Observable<void> {
        return this.httpService
            .removeBoardMember(boardId, userId, context)
            .pipe(
                tap(() => {
                    this._boards.update((boards) =>
                        boards.map((board) =>
                            board.id === boardId
                                ? {
                                      ...board,
                                      memberCount: Math.max(
                                          0,
                                          board.memberCount - 1,
                                      ),
                                  }
                                : board,
                        ),
                    );
                    this.loadBoard(boardId);
                }),
            );
    }

    private reloadCurrentBoard(): void {
        const boardId = this._currentBoard()?.id;
        if (boardId !== undefined) {
            this.loadBoard(boardId);
        }
    }
}
