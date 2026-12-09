import { CustomDataType } from '../enums/custom-data-type.enum';

export interface UpdateColumnRequest {
    name: string;
    dataType: CustomDataType;
    colOrder: number;
}
