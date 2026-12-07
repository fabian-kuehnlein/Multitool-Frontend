// cell value as stored/transmitted for any custom data type
export type CellValue = string | number | boolean | null;

// row metadata
export interface RowInfo {
    id: number;
    cells: Record<number, CellValue>;
    rowOrder: number;
}
