// Mock onboarding service for the UI phase. Same async shape as the future API service.
const wait = (ms = 600) => new Promise((resolve) => setTimeout(resolve, ms));

export const onboardingMockService = {
  async saveSection(section, values) {
    await wait();
    return { section, values, savedAt: new Date().toISOString() };
  },
  async uploadFile(file) {
    await wait(500);
    return {
      id: `file_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
      name: file.name,
      size: file.size,
      type: file.type,
      uploadedAt: new Date().toISOString(),
    };
  },
  async submitRequest() {
    await wait(900);
    return { submittedAt: new Date().toISOString(), reference: `ONB-${String(Date.now()).slice(-6)}` };
  },
};
