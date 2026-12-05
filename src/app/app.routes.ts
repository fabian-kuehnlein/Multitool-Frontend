import { Routes } from '@angular/router';
import { authGuard } from './core/auth/guards/auth.guard';

export const routes: Routes = [
    {
        path: '',
        redirectTo: 'login',
        pathMatch: 'full',
    },
    {
        path: 'login',
        loadComponent: () =>
            import('./core/auth/pages/login/login.component').then(
                (m) => m.LoginComponent,
            ),
    },
    {
        path: 'calendar',
        canActivate: [authGuard],
        loadComponent: () =>
            import('./modules/calendar/pages/calendar.component').then(
                (m) => m.CalendarComponent,
            ),
    },
    {
        path: 'custom-table',
        canActivate: [authGuard],
        loadComponent: () =>
            import('./modules/custom-table/pages/custom-table.component').then(
                (m) => m.CustomTableComponent,
            ),
    },
    {
        path: 'todo',
        canActivate: [authGuard],
        loadComponent: () =>
            import('./modules/todo/pages/todo.component').then(
                (m) => m.TodoComponent,
            ),
    },
    {
        path: 'work-time-planner',
        canActivate: [authGuard],
        loadComponent: () =>
            import('./modules/work-time-planner/pages/work-time-planner.component').then(
                (m) => m.WorkTimePlannerComponent,
            ),
    },
    {
        path: 'kanban',
        canActivate: [authGuard],
        loadComponent: () =>
            import('./modules/kanban/pages/kanban/kanban.component').then(
                (m) => m.KanbanComponent,
            ),
    },
    {
        path: 'kanban/board/:boardId/config',
        canActivate: [authGuard],
        loadComponent: () =>
            import('./modules/kanban/pages/board-config/board-config.component').then(
                (m) => m.BoardConfigComponent,
            ),
    },
    {
        path: 'kanban/board/:boardId',
        canActivate: [authGuard],
        loadComponent: () =>
            import('./modules/kanban/pages/board/board.component').then(
                (m) => m.BoardComponent,
            ),
    },
    {
        path: 'settings',
        canActivate: [authGuard],
        loadComponent: () =>
            import('./modules/settings/pages/settings.component').then(
                (m) => m.SettingsComponent,
            ),
    },
];
