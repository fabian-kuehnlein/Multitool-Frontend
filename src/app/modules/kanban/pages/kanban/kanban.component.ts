import {
    ChangeDetectionStrategy,
    Component,
    inject,
    OnInit,
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { MatDialog } from '@angular/material/dialog';
import { UI_MODULES } from '../../../../shared/utilities/material-ui';
import { SidenavComponent } from '../../../../core/layout/sidenav/sidenav.component';
import { MediaService } from '../../../../core/services/media.service';
import { SnackbarService } from '../../../../core/services/snackbar.service';
import { KanbanService } from '../../services/kanban.service';
import { CreateBoardRequest } from '../../models';
import { ButtonComponent } from '../../../../shared/ui/button.component';
import { ToolbarComponent } from '../../../../shared/ui/toolbar.component';
import { BoardCardComponent } from './components/board-card/board-card.component';
import { BoardDialogComponent } from './components/board-dialog/board-dialog.component';

@Component({
    selector: 'app-kanban',
    standalone: true,
    imports: [CommonModule, UI_MODULES, ToolbarComponent, ButtonComponent, BoardCardComponent],
    templateUrl: './kanban.component.html',
    styleUrl: './kanban.component.scss',
    changeDetection: ChangeDetectionStrategy.Eager,
})
export class KanbanComponent implements OnInit {
    protected readonly kanbanService = inject(KanbanService);
    protected readonly mediaService = inject(MediaService);
    private readonly dialog = inject(MatDialog);
    private readonly router = inject(Router);
    private readonly snackbar = inject(SnackbarService);

    ngOnInit(): void {
        this.kanbanService.loadBoardsOverview();
    }

    openSideNav(): void {
        this.dialog.open(SidenavComponent, {
            position: this.mediaService.isMobile()
                ? { bottom: '120px' }
                : { top: '90px', left: '30px' },
            width: this.mediaService.isMobile() ? '90vw' : 'auto',
            height: 'auto',
            hasBackdrop: true,
            backdropClass: 'transparent-backdrop',
            data: 'kanban',
        });
    }

    openCreateBoardDialog(): void {
        const dialogRef = this.dialog.open(BoardDialogComponent, {
            width: this.mediaService.isMobile() ? '90vw' : '450px',
        });

        dialogRef
            .afterClosed()
            .subscribe((result: CreateBoardRequest | undefined) => {
                if (!result) {
                    return;
                }
                this.kanbanService.createBoard(result).subscribe({
                    next: (boardId) => {
                        this.snackbar.openSuccess('Board erfolgreich erstellt');
                        this.router.navigate(['/kanban/board', boardId]);
                    },
                });
            });
    }

    openBoard(boardId: number): void {
        this.router.navigate(['/kanban/board', boardId]);
    }
}
