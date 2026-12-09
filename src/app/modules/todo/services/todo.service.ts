import { Injectable, inject, signal, computed } from '@angular/core';
import { concatMap, finalize, of } from 'rxjs';
import { DateUtil } from '../../../shared/utilities/date.util';
import { Todo, CreateTodoRequest, UpdateTodoRequest } from '../models/todo.model';
import { TodoHttpService } from './todo-http.service';

@Injectable({
    providedIn: 'root',
})
export class TodoService {
    private readonly httpService = inject(TodoHttpService);

    // State Signals
    private readonly _todos = signal<Todo[]>([]);
    private readonly _loading = signal<boolean>(false);

    // Public Read-only Signals
    readonly todos = this._todos.asReadonly();
    readonly loading = this._loading.asReadonly();

    // Derived Signals
    readonly stats = computed(() => {
        const all = this._todos();
        return {
            total: all.length,
            active: all.filter((t) => !t.isDone).length,
            completed: all.filter((t) => t.isDone).length,
        };
    });

    loadTodos(): void {
        this._loading.set(true);
        this.httpService
            .getTodos()
            .pipe(finalize(() => this._loading.set(false)))
            .subscribe({
                next: (todos) => this._todos.set(todos),
                error: () => this._loading.set(false),
            });
    }

    addTodo(request: CreateTodoRequest): void {
        this._loading.set(true);
        this.httpService
            .createTodo(request)
            .pipe(finalize(() => this._loading.set(false)))
            .subscribe({
                next: (id) => {
                    const newTodo: Todo = {
                        ...request,
                        id,
                        isDone: false,
                        creationDateTime:
                            DateUtil.getCurrentApiDateTime(),
                    };
                    this._todos.update((todos) => [...todos, newTodo]);
                },
            });
    }

    updateTodo(id: number, request: UpdateTodoRequest): void {
        this._loading.set(true);
        this.httpService
            .updateTodo(id, request)
            .pipe(finalize(() => this._loading.set(false)))
            .subscribe({
                next: () => {
                    this._todos.update((todos) => {
                        const index = todos.findIndex((t) => t.id === id);
                        if (index !== -1) {
                            const newTodos = [...todos];
                            newTodos[index] = {
                                ...newTodos[index],
                                ...request,
                            };
                            return newTodos;
                        }
                        return todos;
                    });
                },
            });
    }

    saveEdit(
        id: number,
        request: UpdateTodoRequest,
        isDoneChange?: { value: boolean; changed: boolean },
    ): void {
        this._loading.set(true);
        this.httpService
            .updateTodo(id, request)
            .pipe(
                concatMap(() =>
                    isDoneChange?.changed
                        ? this.httpService.setDone(id, isDoneChange.value)
                        : of(undefined),
                ),
                finalize(() => this._loading.set(false)),
            )
            .subscribe({
                next: () => {
                    this._todos.update((todos) => {
                        const index = todos.findIndex((t) => t.id === id);
                        if (index !== -1) {
                            const newTodos = [...todos];
                            newTodos[index] = {
                                ...newTodos[index],
                                ...request,
                                ...(isDoneChange?.changed
                                    ? { isDone: isDoneChange.value }
                                    : {}),
                            };
                            return newTodos;
                        }
                        return todos;
                    });
                },
            });
    }

    toggleDone(id: number, isDone: boolean): void {
        this.httpService.setDone(id, isDone).subscribe({
            next: () => {
                this._todos.update((todos) => {
                    const index = todos.findIndex((t) => t.id === id);
                    if (index !== -1) {
                        const newTodos = [...todos];
                        newTodos[index] = { ...newTodos[index], isDone };
                        return newTodos;
                    }
                    return todos;
                });
            },
        });
    }

    deleteTodo(id: number): void {
        this.httpService.deleteTodo(id).subscribe({
            next: () => {
                this._todos.update((todos) => todos.filter((t) => t.id !== id));
            },
        });
    }
}
