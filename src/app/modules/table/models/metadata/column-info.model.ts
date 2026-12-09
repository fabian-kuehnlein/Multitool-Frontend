import { CustomDataType } from '../enums/custom-data-type.enum';

// column metadata
export interface ColumnInfo {
    id: number;
    name: string;
    dataType: CustomDataType;
    colOrder: number;
}
