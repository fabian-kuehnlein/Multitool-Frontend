import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatDialogRef } from '@angular/material/dialog';
import { MediaService } from '../../../../../../core/services/media.service';
import { ButtonComponent } from '../../../../../../shared/ui/button.component';
import { UI_MODULES } from '../../../../../../shared/utilities/material-ui';
import { KANBAN_CONFIG } from '../../../../utilities/kanban.config';
import { BoardDialogFormService } from './board-dialog-form.service';

@Component({
    selector: 'app-board-dialog',
    standalone: true,
    imports: [CommonModule, UI_MODULES, ButtonComponent],
    providers: [BoardDialogFormService],
    templateUrl: './board-dialog.component.html',
    styleUrl: './board-dialog.component.scss',
    changeDetection: ChangeDetectionStrategy.Eager,
})
export class BoardDialogComponent {
    private readonly dialogRef = inject(MatDialogRef<BoardDialogComponent>);
    private readonly mediaService = inject(MediaService);
    protected readonly formService = inject(BoardDialogFormService);

    readonly form = this.formService.form;
    protected readonly isMobile = this.mediaService.isMobile;
    protected readonly maxDescriptionLength = KANBAN_CONFIG.maxDescriptionLength;

    onSubmit(): void {
        if (this.form.invalid) {
            return;
        }
        this.dialogRef.close(this.formService.getCreateData());
    }

    onCancel(): void {
        this.dialogRef.close();
    }
}
