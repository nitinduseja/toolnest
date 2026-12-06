import { usePwa } from './pwaManager';

export function usePwaInstall(): {
  canInstall: boolean;
  isInstalled: boolean;
  installApp: () => Promise<boolean>;
} {
  const { isInstallable, isInstalled, promptInstall } = usePwa();

  return {
    canInstall: isInstallable,
    isInstalled,
    installApp: promptInstall,
  };
}
