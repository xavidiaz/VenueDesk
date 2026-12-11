/// <reference types="vite/client" />

interface ImportMetaEnv {
  readonly VITE_OBOP_URL: string;
  readonly VITE_OBOP_TOKEN: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}
