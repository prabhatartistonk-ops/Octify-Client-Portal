// Mock service for the UI phase. Same async shape as the future verification API.
const wait = (ms = 500) => new Promise((resolve) => setTimeout(resolve, ms));
const randomId = (prefix) => `${prefix}_${Math.random().toString(16).slice(2, 8)}`;

export const verificationsMockService = {
  async list() {
    await wait(350);
    return true;
  },
  async createSession(payload) {
    await wait(700);
    const id = randomId("ses");
    return {
      id,
      url: `https://verify.octify.example/s/${id.slice(4)}`,
      createdAt: new Date().toISOString(),
      ...payload,
    };
  },
  async createLink(payload) {
    await wait(600);
    const id = randomId("lnk");
    return {
      id,
      url: `https://verify.octify.example/${payload.type === "reusable" ? "r" : "s"}/${id}`,
      createdAt: new Date().toISOString(),
      status: "Active",
      sessionsCreated: payload.type === "single" ? 1 : 0,
      ...payload,
    };
  },
  async cancelSession() {
    await wait(500);
    return true;
  },
  async requestExport(payload) {
    await wait(700);
    return { id: randomId("exp"), requestedAt: new Date().toISOString(), ...payload };
  },
};
