import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { fetchTasks, fetchTask, rerunTask, approveTask, deleteTask, bulkDeleteTasks } from '../api/tasks.ts';
import type { TaskListParams } from '../types.ts';
import type { AgentRole } from '../../../types/index.ts';

export function useTaskList(params?: TaskListParams) {
  return useQuery({
    queryKey: ['tasks', params],
    queryFn: () => fetchTasks(params),
  });
}

export function useTaskDetail(taskId: string | undefined) {
  return useQuery({
    queryKey: ['task', taskId],
    queryFn: () => fetchTask(taskId!),
    enabled: !!taskId,
  });
}

export function useRerunTask(parentTaskId: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ type, description, additionalContext }: { type: AgentRole; description: string; additionalContext?: string }) =>
      rerunTask(type, description, parentTaskId, additionalContext),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['task', parentTaskId] });
      queryClient.invalidateQueries({ queryKey: ['tasks'] });
    },
  });
}

export function useApproveTask(taskId?: string, parentTaskId?: string | null) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: string) => approveTask(id),
    onSuccess: () => {
      if (taskId) queryClient.invalidateQueries({ queryKey: ['task', taskId] });
      if (parentTaskId) queryClient.invalidateQueries({ queryKey: ['task', parentTaskId] });
      queryClient.invalidateQueries({ queryKey: ['tasks'] });
    },
  });
}

export function useDeleteTask() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (taskId: string) => deleteTask(taskId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['tasks'] });
    },
  });
}

export function useBulkDeleteTasks() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (taskIds: string[]) => bulkDeleteTasks(taskIds),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['tasks'] });
    },
  });
}
