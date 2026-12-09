import { CustomDataType } from '../enums/custom-data-type.enum';

export interface CreateColumnRequest {
    name: string;
    dataType: CustomDataType;
    colOrder: number;
}
