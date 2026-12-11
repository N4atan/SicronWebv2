/// <reference types="vite/client" />

// Permite importar SVGs como componentes React (vite-plugin-svgr): import Logo from './logo.svg?react'
declare module '*.svg?react' {
  import * as React from 'react';
  const ReactComponent: React.FunctionComponent<
    React.SVGProps<SVGSVGElement> & { title?: string }
  >;
  export default ReactComponent;
}

interface ImportMetaEnv {
  readonly VITE_CONTACT_WEBHOOK_URL?: string;
  readonly VITE_API_PROXY_TARGET?: string;
}
