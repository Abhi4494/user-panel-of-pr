/// <reference types="vite/client" />

interface ImportMetaEnv {
  readonly VITE_API_BASE_URL?: string;
  readonly VITE_USE_MOCK?: string;
  readonly VITE_API_AUTH_TOKEN?: string;
  readonly VITE_OLD_UI_URL?: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}
