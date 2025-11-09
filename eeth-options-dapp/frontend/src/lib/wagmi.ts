import { getDefaultConfig } from '@rainbow-me/rainbowkit';
import { sepolia } from 'wagmi/chains';

export const config = getDefaultConfig({
  appName: 'E.V.O. - Ether.fi Vault Options',
  projectId: process.env.NEXT_PUBLIC_WALLETCONNECT_PROJECT_ID || '58099580dbc0cbef4cceeb3f07e524f2', // Demo ID - replace with your own
  chains: [sepolia],
  ssr: true,
});