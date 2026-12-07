import { CreateColumnRequest } from './create-column-request.model';

export interface CreateTableRequest {
    name: string;
    column: CreateColumnRequest;
}
