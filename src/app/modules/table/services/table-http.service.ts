import { inject, Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../../environments/environment';
import {
    CellValue,
    CreateTableRequest,
    RowOrderUpdateRequest,
    TableDetail,
    TableOverviewModel,
    UpdateColumnOrderRequest,
    UpdateColumnRequest,
} from '../models';

@Injectable({
    providedIn: 'root',
})
export class TableHttpService {
    private readonly http = inject(HttpClient);
    private readonly apiUrl = `${environment.MultitoolApi}/api/Table`;

    getListOfTables(): Observable<TableOverviewModel[]> {
        return this.http.get<TableOverviewModel[]>(`${this.apiUrl}/tables`);
    }

    getTable(tableId: number): Observable<TableDetail> {
        return this.http.get<TableDetail>(`${this.apiUrl}/tables/${tableId}`);
    }

    createTable(dto: CreateTableRequest): Observable<number> {
        return this.http.post<number>(`${this.apiUrl}/tables`, dto);
    }

    updateTable(tableId: number, newName: string): Observable<void> {
        return this.http.put<void>(`${this.apiUrl}/tables/${tableId}`, {
            name: newName,
        });
    }

    deleteTable(tableId: number): Observable<void> {
        return this.http.delete<void>(`${this.apiUrl}/tables/${tableId}`);
    }

    createColumn(tableId: number): Observable<void> {
        return this.http.post<void>(
            `${this.apiUrl}/tables/${tableId}/columns`,
            null,
        );
    }

    updateColumn(columnId: number, dto: UpdateColumnRequest): Observable<void> {
        return this.http.put<void>(`${this.apiUrl}/columns/${columnId}`, dto);
    }

    updateColumnOrder(dto: UpdateColumnOrderRequest[]): Observable<void> {
        return this.http.put<void>(`${this.apiUrl}/columns/order`, dto);
    }

    deleteColumn(tableId: number, columnId: number): Observable<void> {
        return this.http.delete<void>(
            `${this.apiUrl}/tables/${tableId}/columns/${columnId}`,
        );
    }

    createRow(tableId: number): Observable<void> {
        return this.http.post<void>(
            `${this.apiUrl}/tables/${tableId}/rows`,
            null,
        );
    }

    updateRowOrder(rows: RowOrderUpdateRequest[]): Observable<void> {
        return this.http.put<void>(`${this.apiUrl}/rows/order`, rows);
    }

    deleteRows(tableId: number, rows: number[]): Observable<void> {
        return this.http.delete<void>(`${this.apiUrl}/tables/${tableId}/rows`, {
            body: rows,
        });
    }

    upsertCell(
        rowId: number,
        columnId: number,
        value: CellValue,
    ): Observable<void> {
        const headers = { 'Content-Type': 'application/json' };
        return this.http.put<void>(
            `${this.apiUrl}/rows/${rowId}/cells/${columnId}`,
            JSON.stringify(value),
            { headers },
        );
    }
}
