import type { ClinicalNotificationDto } from "../../mock/data/clinicalSeedData";
import { sleep, state, persistState } from "../../mock/store";

export const notificationsDomainService = {
  async getNotifications(): Promise<ClinicalNotificationDto[]> {
    await sleep(100);
    return [...state.notifications];
  },

  async markNotificationRead(id: string): Promise<void> {
    state.notifications = state.notifications.map((n) =>
      n.id === id ? { ...n, read: true } : n,
    );
    persistState();
  },

  async markAllNotificationsRead(): Promise<void> {
    state.notifications = state.notifications.map((n) => ({
      ...n,
      read: true,
    }));
    persistState();
  }
};
