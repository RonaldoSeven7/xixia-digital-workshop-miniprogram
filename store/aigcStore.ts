import { observable, action } from "mobx-miniprogram";
import type { AigcState, StableDiffusionTask } from "../typings/store";

export const aigcStore = observable<AigcState>({
  tasks: [],
  selectedTaskId: undefined,
  cacheSizeKB: 0
});

export const aigcActions = {
  addTask: action((task: StableDiffusionTask) => {
    aigcStore.tasks.unshift(task);
  }),
  updateTaskStatus: action(
    (id: string, status: StableDiffusionTask["status"], result?: { imageUrl?: string; error?: string; provider?: string }) => {
      const target = aigcStore.tasks.find((task) => task.id === id);
      if (target) {
        target.status = status;
        if (result?.imageUrl) target.imageUrl = result.imageUrl;
        if (result?.error) target.error = result.error;
        if (result?.provider) target.provider = result.provider;
        if (status === 'success' || status === 'failed') {
          target.finishedAt = Date.now();
        }
      }
    }
  ),
  setSelected: action((taskId: string | undefined) => {
    aigcStore.selectedTaskId = taskId;
  }),
  setCacheSize: action((sizeKB: number) => {
    aigcStore.cacheSizeKB = sizeKB;
  })
};
