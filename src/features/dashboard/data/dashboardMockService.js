import { buildDashboard } from "./dashboardDemo";

const wait = (ms = 450) => new Promise((resolve) => setTimeout(resolve, ms));

export const dashboardMockService = {
  async getOverview(key) {
    await wait();
    const { range, workspace, workflow, country, service, status, emptyPreview } = JSON.parse(key);
    return buildDashboard({ range, workspace, workflow, country, service, status, emptyPreview });
  },
};
