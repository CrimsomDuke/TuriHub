interface ImportMetaEnv{
    readonly VITE_API_BASE_URL : string;
    readonly VITE_STRIPE_PUBLIC_KEY : string;
    readonly VITE_GOOGLE_MAPS_API_KEY : string; 
    readonly NODE_ENV : string;
    readonly VITE_ENVIRONMENT: string;
    readonly VITE_TS_NODE : string;
    readonly NODE_ENV : string;
}

interface ImportMeta{
    readonly env: ImportMetaEnv;
}