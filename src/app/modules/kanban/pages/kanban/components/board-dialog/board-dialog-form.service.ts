import { Injectable, inject } from '@angular/core';
import { FormBuilder, Validators } from '@angular/forms';
import { CreateBoardRequest } from '../../../../models';
import { normalizeBoardDescription } from '../../../../utilities/board-description.util';
import { KANBAN_CONFIG } from '../../../../utilities/kanban.config';

@Injectable()
export class BoardDialogFormService {
    private readonly fb = inject(FormBuilder);

    readonly form = this.fb.nonNullable.group({
        name: [
            '',
            [
                Validators.required,
                Validators.maxLength(KANBAN_CONFIG.maxBoardNameLength),
            ],
        ],
        description: [
            '',
            [Validators.maxLength(KANBAN_CONFIG.maxDescriptionLength)],
        ],
    });

    getCreateData(): CreateBoardRequest {
        return {
            name: this.form.controls.name.value.trim(),
            description: normalizeBoardDescription(
                this.form.controls.description.value,
            ),
        };
    }
}
