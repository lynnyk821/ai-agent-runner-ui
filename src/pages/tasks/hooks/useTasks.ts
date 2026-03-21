import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { fetchTasks, fetchTask, rerunTask } from '../api/tasks.ts';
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
    mutationFn: ({ type, description }: { type: AgentRole; description: string }) =>
      rerunTask(type, description, parentTaskId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['task', parentTaskId] });
      queryClient.invalidateQueries({ queryKey: ['tasks'] });
    },
  });
}
