import { inject, Injectable } from '@angular/core';
import { HttpClient, HttpContext } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../../environments/environment';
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

@Injectable({
    providedIn: 'root',
})
export class KanbanHttpService {
    private readonly http = inject(HttpClient);
    private readonly apiUrl = `${environment.MultitoolApi}/api/kanban`;
    private readonly jsonHeaders = { 'Content-Type': 'application/json' };

    getBoardsOverview(): Observable<BoardOverviewModel[]> {
        return this.http.get<BoardOverviewModel[]>(`${this.apiUrl}/boards`);
    }

    createBoard(dto: CreateBoardRequest, context?: HttpContext): Observable<number> {
        return this.http.post<number>(`${this.apiUrl}/boards`, dto, { context });
    }

    getBoard(boardId: number): Observable<BoardModel> {
        return this.http.get<BoardModel>(`${this.apiUrl}/boards/${boardId}`);
    }

    updateBoard(
        boardId: number,
        dto: UpdateBoardRequest,
        context?: HttpContext,
    ): Observable<void> {
        return this.http.put<void>(`${this.apiUrl}/boards/${boardId}`, dto, { context });
    }

    deleteBoard(boardId: number, context?: HttpContext): Observable<void> {
        return this.http.delete<void>(`${this.apiUrl}/boards/${boardId}`, { context });
    }

    createColumn(
        boardId: number,
        name: string,
        context?: HttpContext,
    ): Observable<void> {
        return this.http.post<void>(`${this.apiUrl}/boards/${boardId}/columns`,
            JSON.stringify(name),
            { headers: this.jsonHeaders, context },
        );
    }

    updateColumn(
        columnId: number,
        name: string,
        context?: HttpContext,
    ): Observable<void> {
        return this.http.put<void>(
            `${this.apiUrl}/columns/${columnId}`,
            JSON.stringify(name),
            { headers: this.jsonHeaders, context },
        );
    }

    updateColumnOrder(
        boardId: number,
        positions: Record<number, number>,
        context?: HttpContext,
    ): Observable<void> {
        return this.http.put<void>(
            `${this.apiUrl}/boards/${boardId}/columns/order`,
            positions,
            { context },
        );
    }

    deleteColumn(columnId: number, context?: HttpContext): Observable<void> {
        return this.http.delete<void>(`${this.apiUrl}/columns/${columnId}`, { context });
    }

    createCard(
        boardId: number,
        dto: CreateCardRequest,
        context?: HttpContext,
    ): Observable<number> {
        return this.http.post<number>(`${this.apiUrl}/boards/${boardId}/cards`, dto, { context },
        );
    }

    getCard(cardId: number): Observable<CardModel> {
        return this.http.get<CardModel>(`${this.apiUrl}/cards/${cardId}`);
    }

    updateCard(
        cardId: number,
        dto: UpdateCardRequest,
        context?: HttpContext,
    ): Observable<void> {
        return this.http.put<void>(`${this.apiUrl}/cards/${cardId}`, dto, { context });
    }

    deleteCard(cardId: number, context?: HttpContext): Observable<void> {
        return this.http.delete<void>(`${this.apiUrl}/cards/${cardId}`, { context });
    }

    moveCard(
        cardId: number,
        dto: MoveCardRequest,
        context?: HttpContext,
    ): Observable<void> {
        return this.http.patch<void>(`${this.apiUrl}/cards/${cardId}/move`, dto, { context });
    }

    setCardCategories(
        cardId: number,
        dto: SetCardCategoriesRequest,
        context?: HttpContext,
    ): Observable<void> {
        return this.http.put<void>(`${this.apiUrl}/cards/${cardId}/categories`, dto, { context });
    }

    addBoardCategory(
        boardId: number,
        categoryId: number,
        context?: HttpContext,
    ): Observable<void> {
        return this.http.post<void>(
            `${this.apiUrl}/boards/${boardId}/categories/${categoryId}`, null, { context });
    }

    removeBoardCategory(
        boardId: number,
        categoryId: number,
        context?: HttpContext,
    ): Observable<void> {
        return this.http.delete<void>(`${this.apiUrl}/boards/${boardId}/categories/${categoryId}`, { context });
    }

    getBoardMembers(boardId: number): Observable<BoardMemberModel[]> {
        return this.http.get<BoardMemberModel[]>(`${this.apiUrl}/boards/${boardId}/members`);
    }

    addBoardMember(
        boardId: number,
        username: string,
        context?: HttpContext,
    ): Observable<void> {
        return this.http.post<void>(
            `${this.apiUrl}/boards/${boardId}/members`,
            JSON.stringify(username),
            { headers: this.jsonHeaders, context },
        );
    }

    removeBoardMember(
        boardId: number,
        userId: number,
        context?: HttpContext,
    ): Observable<void> {
        return this.http.delete<void>(
            `${this.apiUrl}/boards/${boardId}/members/${userId}`, { context });
    }
}