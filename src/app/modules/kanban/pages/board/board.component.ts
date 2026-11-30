import {
    ChangeDetectionStrategy,
    Component,
    inject,
    OnInit,
    signal,
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, Router } from '@angular/router';
import { MatDialog } from '@angular/material/dialog';
import { UI_MODULES } from '../../../../shared/utilities/material-ui';
import { MediaService } from '../../../../core/services/media.service';
import { SidenavComponent } from '../../../../core/layout/sidenav/sidenav.component';
import { ButtonComponent } from '../../../../shared/ui/button.component';
import { ToolbarComponent } from '../../../../shared/ui/toolbar.component';
import { KanbanService } from '../../services/kanban.service';

@Component({
    selector: 'app-board',
    standalone: true,
    imports: [CommonModule, UI_MODULES, ToolbarComponent, ButtonComponent],
    templateUrl: './board.component.html',
    styleUrl: './board.component.scss',
    changeDetection: ChangeDetectionStrategy.Eager,
})
export class BoardComponent implements OnInit {
    protected readonly kanbanService = inject(KanbanService);
    protected readonly mediaService = inject(MediaService);
    private readonly route = inject(ActivatedRoute);
    private readonly router = inject(Router);
    private readonly dialog = inject(MatDialog);

    readonly boardId = signal<number | null>(null);
    readonly board = this.kanbanService.currentBoard;
    readonly isOwner = this.kanbanService.isCurrentBoardOwner;
    readonly columns = this.kanbanService.columns;
    readonly members = this.kanbanService.members;
    readonly loading = this.kanbanService.loading;

    ngOnInit(): void {
        const idParam = this.route.snapshot.paramMap.get('boardId');
        if (idParam) {
            const id = Number(idParam);
            this.boardId.set(id);
            this.kanbanService.loadBoard(id);
        }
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

    navigateBack(): void {
        this.router.navigate(['/kanban']);
    }

    navigateToConfig(): void {
        const id = this.boardId();
        if (id !== null) {
            this.router.navigate(['/kanban/board', id, 'config']);
        }
    }
}
