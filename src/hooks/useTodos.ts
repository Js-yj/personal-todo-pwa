import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import type { SectionInput, SectionUpdate, TodoInput, TodoUpdate } from "../types";
import type { TodoRepository } from "../data/todoRepository";

const sectionsKey = (scope: string) => ["sections", scope] as const;
const todosKey = (scope: string) => ["todos", scope] as const;
const todosWithDeletedKey = (scope: string) => ["todos", scope, "with-deleted"] as const;

export function useTodos(repository: TodoRepository, scope: string) {
  const queryClient = useQueryClient();

  const sectionsQuery = useQuery({
    queryKey: sectionsKey(scope),
    queryFn: async () => {
      await repository.bootstrap?.();
      return repository.listSections();
    }
  });

  const todosQuery = useQuery({
    queryKey: todosKey(scope),
    queryFn: () => repository.listTodos()
  });

  const allTodosQuery = useQuery({
    queryKey: todosWithDeletedKey(scope),
    queryFn: () => repository.listTodos({ includeDeleted: true })
  });

  const invalidate = () => {
    void queryClient.invalidateQueries({ queryKey: sectionsKey(scope) });
    void queryClient.invalidateQueries({ queryKey: todosKey(scope) });
    void queryClient.invalidateQueries({ queryKey: todosWithDeletedKey(scope) });
  };

  return {
    sections: sectionsQuery.data ?? [],
    todos: todosQuery.data ?? [],
    allTodos: allTodosQuery.data ?? [],
    isLoading: sectionsQuery.isLoading || todosQuery.isLoading || allTodosQuery.isLoading,
    error: sectionsQuery.error ?? todosQuery.error ?? allTodosQuery.error,
    createTodo: useMutation({
      mutationFn: (input: TodoInput) => repository.createTodo(input),
      onSuccess: invalidate
    }),
    updateTodo: useMutation({
      mutationFn: ({ id, patch }: { id: string; patch: TodoUpdate }) => repository.updateTodo(id, patch),
      onSuccess: invalidate
    }),
    deleteTodo: useMutation({
      mutationFn: (id: string) => repository.deleteTodo(id),
      onSuccess: invalidate
    }),
    restoreTodo: useMutation({
      mutationFn: (id: string) => repository.restoreTodo(id),
      onSuccess: invalidate
    }),
    createSection: useMutation({
      mutationFn: (input: SectionInput) => repository.createSection(input),
      onSuccess: invalidate
    }),
    updateSection: useMutation({
      mutationFn: ({ id, patch }: { id: string; patch: SectionUpdate }) => repository.updateSection(id, patch),
      onSuccess: invalidate
    }),
    deleteSection: useMutation({
      mutationFn: (id: string) => repository.deleteSection(id),
      onSuccess: invalidate
    })
  };
}
