

class RuntimeConfig {
  private config: Record<string, string> = {};

  constructor() {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    this.config = (window as any).__APP_CONFIG__ || {};
  }

  get apiBaseUrl(): string {
    return this.config.VITE_API_BASE_URL || import.meta.env.VITE_API_BASE_URL;
  }
}

export const runtimeConfig = new RuntimeConfig();