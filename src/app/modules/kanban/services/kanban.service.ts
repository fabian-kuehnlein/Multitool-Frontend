import { computed, inject, Injectable, signal } from '@angular/core';
import { HttpContext } from '@angular/common/http';
import { finalize, Observable, tap } from 'rxjs';
import { DateUtil } from '../../../shared/utilities/date.util';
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
        return this.httpService
            .updateColumnOrder(boardId, positions, context)
            .pipe(tap(() => this.loadBoard(boardId)));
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
        return this.httpService
            .moveCard(cardId, dto, context)
            .pipe(tap(() => this.reloadCurrentBoard()));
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
