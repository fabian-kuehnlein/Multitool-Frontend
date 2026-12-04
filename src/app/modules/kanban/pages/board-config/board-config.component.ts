import {
    ChangeDetectionStrategy,
    Component,
    computed,
    effect,
    inject,
    OnInit,
    signal,
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, Router } from '@angular/router';
import { FormBuilder, Validators } from '@angular/forms';
import { MatDialog } from '@angular/material/dialog';
import { UI_MODULES } from '../../../../shared/utilities/material-ui';
import { MediaService } from '../../../../core/services/media.service';
import { SidenavComponent } from '../../../../core/layout/sidenav/sidenav.component';
import { SnackbarService } from '../../../../core/services/snackbar.service';
import { CategoryService } from '../../../../shared/services/category.service';
import { AppModule } from '../../../../shared/models/app-module.enum';
import { ConfirmDialogComponent } from '../../../../shared/components/confirm-dialog/confirm-dialog.component';
import { ButtonComponent } from '../../../../shared/ui/button.component';
import { IconButtonComponent } from '../../../../shared/ui/icon-button.component';
import { ToolbarComponent } from '../../../../shared/ui/toolbar.component';
import { KanbanService } from '../../services/kanban.service';
import { BoardMemberModel, UpdateBoardRequest } from '../../models';
import { normalizeBoardDescription } from '../../utilities/board-description.util';
import { KANBAN_CONFIG } from '../../utilities/kanban.config';

@Component({
    selector: 'app-board-config',
    standalone: true,
    imports: [CommonModule, UI_MODULES, ToolbarComponent, ButtonComponent, IconButtonComponent],
    templateUrl: './board-config.component.html',
    styleUrl: './board-config.component.scss',
    changeDetection: ChangeDetectionStrategy.Eager,
})
export class BoardConfigComponent implements OnInit {
    protected readonly kanbanService = inject(KanbanService);
    protected readonly categoryService = inject(CategoryService);
    protected readonly mediaService = inject(MediaService);
    private readonly route = inject(ActivatedRoute);
    private readonly router = inject(Router);
    private readonly dialog = inject(MatDialog);
    private readonly snackbar = inject(SnackbarService);
    private readonly fb = inject(FormBuilder);

    readonly boardId = signal<number | null>(null);
    readonly board = this.kanbanService.currentBoard;
    readonly categories = this.kanbanService.categories;
    readonly members = this.kanbanService.members;
    readonly loading = this.kanbanService.loading;

    readonly pageTitle = computed(
        () => `Board-Konfiguration: ${this.board()?.name ?? 'Board'}`,
    );

    readonly selectedCategoryIds = signal<number[]>([]);
    private readonly hasPendingCategorySelectionChange = signal(false);
    protected readonly maxDescriptionLength = KANBAN_CONFIG.maxDescriptionLength;

    readonly boardForm = this.fb.nonNullable.group({
        name: ['', [Validators.required, Validators.maxLength(KANBAN_CONFIG.maxBoardNameLength)]],
        description: ['', [Validators.maxLength(KANBAN_CONFIG.maxDescriptionLength)]],
    });

    readonly memberForm = this.fb.nonNullable.group({
        username: ['', [Validators.required, Validators.maxLength(KANBAN_CONFIG.maxUsernameLength)]],
    });

    protected readonly kanbanCategories = this.categoryService.categoriesForModule(AppModule.KANBAN);

    constructor() {
        effect(() => {
            const current = this.board();
            const id = this.boardId();
            if (!current || current.id !== id) {
                return;
            }

            if (!current.isOwner) {
                this.snackbar.openError(
                    'Nur der Besitzer darf dieses Board konfigurieren',
                );
                this.navigateToBoard();
                return;
            }

            if (this.boardForm.pristine) {
                this.boardForm.patchValue({
                    name: current.name,
                    description: current.description ?? '',
                });
            }

            if (!this.hasPendingCategorySelectionChange()) {
                this.selectedCategoryIds.set(
                    current.categories.map((category) => category.id),
                );
            }
        });
    }

    ngOnInit(): void {
        const idParam = this.route.snapshot.paramMap.get('boardId');
        if (idParam) {
            const id = Number(idParam);
            this.boardId.set(id);
            this.kanbanService.loadBoard(id);
        }
        this.categoryService.loadCategories();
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

    navigateToBoard(): void {
        const id = this.boardId();
        if (id !== null) {
            this.router.navigate(['/kanban/board', id]);
        } else {
            this.router.navigate(['/kanban']);
        }
    }

    navigateToCategorySettings(): void {
        this.router.navigate(['/settings'], {
            queryParams: { tab: 'categories' },
        });
    }

    onSaveBoardDetails(): void {
        if (this.boardForm.invalid) {
            return;
        }

        const id = this.boardId();
        if (id === null) {
            return;
        }

        const formVal = this.boardForm.getRawValue();
        const dto: UpdateBoardRequest = {
            name: formVal.name.trim(),
            description: normalizeBoardDescription(formVal.description),
        };

        this.kanbanService.updateBoard(id, dto).subscribe({
            next: () => {
                this.boardForm.markAsPristine();
                this.snackbar.openSuccess('Board erfolgreich aktualisiert');
            },
        });
    }

    onDeleteBoard(): void {
        const id = this.boardId();
        const current = this.board();
        if (id === null || !current) {
            return;
        }

        const dialogRef = this.dialog.open(ConfirmDialogComponent, {
            data: {
                title: 'Board löschen',
                message: `Möchtest du das Board "${current.name}" wirklich unwiderruflich löschen? Alle Spalten und Aufgaben gehen dabei verloren.`,
                confirmText: 'Löschen',
                cancelText: 'Abbrechen',
                isDestructive: true,
            },
        });

        dialogRef.afterClosed().subscribe((confirmed) => {
            if (!confirmed) {
                return;
            }

            this.kanbanService.deleteBoard(id).subscribe({
                next: () => {
                    this.snackbar.openSuccess('Board gelöscht');
                    this.router.navigate(['/kanban']);
                },
            });
        });
    }

    onCategorySelectionChange(categoryIds: number[]): void {
        this.selectedCategoryIds.set(categoryIds);
        this.hasPendingCategorySelectionChange.set(true);
    }

    onCategorySelectionClosed(): void {
        if (!this.hasPendingCategorySelectionChange()) {
            return;
        }

        const id = this.boardId();
        if (id === null) {
            this.hasPendingCategorySelectionChange.set(false);
            return;
        }

        const currentIds = this.categories().map((category) => category.id);
        const selectedIds = this.selectedCategoryIds();
        const hasChanges =
            currentIds.length !== selectedIds.length ||
            selectedIds.some((categoryId) => !currentIds.includes(categoryId));

        this.hasPendingCategorySelectionChange.set(false);
        if (!hasChanges) {
            return;
        }

        this.kanbanService
            .setBoardCategories(id, { categoryIds: selectedIds })
            .subscribe({
                next: () => this.snackbar.openSuccess('Kategorien aktualisiert'),
                error: () => this.kanbanService.loadBoard(id),
            });
    }

    onRemoveCategory(categoryId: number): void {
        const id = this.boardId();
        if (id === null) {
            return;
        }

        const selectedIds = this.selectedCategoryIds().filter((idValue) => idValue !== categoryId);
        this.selectedCategoryIds.set(selectedIds);
        this.hasPendingCategorySelectionChange.set(false);

        this.kanbanService
            .setBoardCategories(id, { categoryIds: selectedIds })
            .subscribe({
                next: () => this.snackbar.openSuccess('Kategorie entfernt'),
                error: () => this.kanbanService.loadBoard(id),
            });
    }

    onAddMember(): void {
        if (this.memberForm.invalid) {
            return;
        }

        const id = this.boardId();
        if (id === null) {
            return;
        }

        const username = this.memberForm.controls.username.value.trim();
        this.kanbanService.addBoardMember(id, username).subscribe({
            next: () => {
                this.memberForm.reset();
                this.snackbar.openSuccess('Mitglied erfolgreich hinzugefügt');
            },
        });
    }

    onRemoveMember(member: BoardMemberModel): void {
        const id = this.boardId();
        if (id === null) {
            return;
        }

        const dialogRef = this.dialog.open(ConfirmDialogComponent, {
            data: {
                title: 'Mitglied entfernen',
                message: `Möchtest du "${member.username}" wirklich als Mitglied von diesem Board entfernen?`,
                confirmText: 'Entfernen',
                cancelText: 'Abbrechen',
                isDestructive: true,
            },
        });

        dialogRef.afterClosed().subscribe((confirmed) => {
            if (!confirmed) {
                return;
            }

            this.kanbanService.removeBoardMember(id, member.userId).subscribe({
                next: () => {
                    this.snackbar.openSuccess('Mitglied entfernt');
                },
            });
        });
    }
}
