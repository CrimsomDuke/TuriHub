class Environtment{
    get apiBaseUrl(): string {
    return import.meta.env.VITE_API_BASE_URL;
  }

  get stripePublishableKey(): string {
    return import.meta.env.VITE_STRIPE_PUBLISHABLE_KEY;
  }

  get googleMapsApiKey(): string {
    return import.meta.env.VITE_GOOGLE_MAPS_API_KEY;
  }

  get appName(): string {
    return import.meta.env.VITE_APP_NAME || 'TuriHub';
  }

  get environment(): string {
    return import.meta.env.VITE_ENVIRONMENT || 'development';
  }

  get isProduction(): boolean {
    return this.environment === 'production';
  }

  get isDevelopment(): boolean {
    return this.environment === 'development';
  }

  // Validation
  validate(): void {
    const required = ['VITE_API_BASE_URL'] as const;
    
    required.forEach(key => {
      if (!import.meta.env[key]) {
        console.warn(`Missing environment variable: ${key}`);
      }
    });
  }
}

export const env = new Environtment();
if(typeof window != 'undefined'){
    env.validate()
}