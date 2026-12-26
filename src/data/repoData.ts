export interface ClientVersion {
  id: '2.10' | '2.11';
  name: string;
  branch: string;
  branchUrl: string;
  architecture: string;
  hookLibrary: string;
  pageSize: string;
  cachePath: string;
  highlights: string[];
}

export interface CryptoMethod {
  id: string;
  label: string;
  network?: string;
  address: string;
}

export interface ContactLink {
  name: string;
  url: string;
  about: string;
}

export interface RepoFile {
  path: string;
  language: string;
  description: string;
  content: string;
}

export const REPO_NAME = 'gugfuhfdd55788-source/SA-MP-2.10';
export const UPSTREAM_REPO = 'kuzia15/SAMP-Mobile';
export const PROJECT_TITLE = 'SAMP Mobile';
export const PROJECT_TAGLINE =
  'Android SA-MP client sources for Grand Theft Auto: San Andreas.';

export const CLIENT_VERSIONS: ClientVersion[] = [
  {
    id: '2.10',
    name: 'SA-MP 2.10',
    branch: 'GTA-2.10',
    branchUrl: 'https://github.com/kuzia15/SAMP-Mobile/tree/GTA-2.10',
    architecture: 'ARM32 & ARM64',
    hookLibrary: 'ShadowHook',
    pageSize: 'Standard (4 KB)',
    cachePath: '/storage/emulated/0/GTA/',
    highlights: [
      'ARM32 and ARM64 support',
      'ShadowHook integration',
      'Cache path: /storage/emulated/0/GTA/',
    ],
  },
  {
    id: '2.11',
    name: 'SA-MP 2.11',
    branch: 'GTA-2.11',
    branchUrl: 'https://github.com/kuzia15/SAMP-Mobile/tree/GTA-2.11',
    architecture: 'ARM64 only',
    hookLibrary: 'Gloss',
    pageSize: '16 KB page size support',
    cachePath: '/storage/emulated/0/GTA/',
    highlights: [
      'ARM64 only',
      'Gloss integration',
      '16 KB page size support',
      'Cache path: /storage/emulated/0/GTA/',
    ],
  },
];

export const YOOMONEY_URL = 'https://yoomoney.ru/fundraise/1IUOSO0IU3A.260711';

export const CRYPTO_METHODS: CryptoMethod[] = [
  {
    id: 'ton',
    label: 'TON',
    address: 'UQDqAZNINriGCNzpBecGiMvfVUUQqoPyjW3FwAN4hvkZbnRR',
  },
  {
    id: 'usdt-trc20',
    label: 'USDT',
    network: 'TRC20',
    address: 'TMGnryhKZ8U6i6NcsHyqyXWKoqt7zKxHvz',
  },
  {
    id: 'usdt-bep20',
    label: 'USDT',
    network: 'BEP20',
    address: '0xD083Ded6B23D5c0d85183769B8e976ED337ffD48',
  },
  {
    id: 'usdt-erc20',
    label: 'USDT',
    network: 'ERC20',
    address: '0x1B0F69042688d8035Bdd52FA578C1E53a5a94513',
  },
  {
    id: 'sol',
    label: 'Solana',
    network: 'SPL',
    address: '2XHsAmD9UKKKE5mdmd9639mdKvjZ25WX6Xoaat6dpwUG',
  },
];

export const TELEGRAM_NEWS_URL = 'https://t.me/+ou4jTw2Cq8ZiZThi';

export const CONTACT_LINKS: ContactLink[] = [
  {
    name: 'Contact me | Связаться со мной',
    url: 'https://t.me/kuzia15',
    about: 'Send me a message with your question or suggestion | Напишите мне в личку с вопросом или предложением',
  },
  {
    name: 'Join the Telegram channel | Подписаться на Telegram-канал',
    url: 'https://t.me/+gbKnbDEf3oVmYzcy',
    about: 'Project news, updates | Новости проекта, обновления',
  },
];

export const DISCLAIMER_TEXT =
  'This project is provided for educational and research purposes only. Grand Theft Auto, Grand Theft Auto: San Andreas and SA-MP are trademarks of their respective owners. This project is not affiliated with or endorsed by Rockstar Games, Take-Two Interactive or the original SA-MP development team.';

export const IMPORTED_FILES: RepoFile[] = [
  {
    path: 'README.md',
    language: 'markdown',
    description: 'Main branch overview, version list, branch structure, disclaimer, and Telegram link.',
    content: `# SAMP Mobile

Android SA-MP client sources for **Grand Theft Auto: San Andreas**.

Choose the version you need:

## SA-MP 2.11

* ARM64 only
* Gloss integration
* 16 KB page size support
* Cache path: \`/storage/emulated/0/GTA/\`

[Open GTA-2.11 branch](https://github.com/kuzia15/SAMP-Mobile/tree/GTA-2.11)

## SA-MP 2.10

* ARM32 and ARM64 support
* ShadowHook integration
* Cache path: \`/storage/emulated/0/GTA/\`

[Open GTA-2.10 branch](https://github.com/kuzia15/SAMP-Mobile/tree/GTA-2.10)

## Repository Structure

The \`main\` branch contains general project information.

Source code is stored in version-specific branches:

* \`GTA-2.11\`
* \`GTA-2.10\`

## Disclaimer

This project is provided for educational and research purposes only.

Grand Theft Auto, Grand Theft Auto: San Andreas and SA-MP are trademarks of their respective owners. This project is not affiliated with or endorsed by Rockstar Games, Take-Two Interactive or the original SA-MP development team.



### News about project

[![Telegram](https://img.shields.io/badge/Join-Telegram-24A1DE?style=for-the-badge&logo=telegram&logoColor=white)](https://t.me/+ou4jTw2Cq8ZiZThi)`,
  },
  {
    path: 'DONATE.md',
    language: 'markdown',
    description: 'YooMoney and cryptocurrency donation methods.',
    content: `# Support SAMP-Mobile

If you enjoy this project and would like to support its development, you can donate using any of the following methods.

## YooMoney

https://yoomoney.ru/fundraise/1IUOSO0IU3A.260711

---

## Cryptocurrency

### TON

\`\`\`text
UQDqAZNINriGCNzpBecGiMvfVUUQqoPyjW3FwAN4hvkZbnRR
\`\`\`

### USDT (TRC20)

\`\`\`text
TMGnryhKZ8U6i6NcsHyqyXWKoqt7zKxHvz
\`\`\`

### USDT / BEP20

\`\`\`text
0xD083Ded6B23D5c0d85183769B8e976ED337ffD48
\`\`\`

### USDT / ERC20

\`\`\`text
0x1B0F69042688d8035Bdd52FA578C1E53a5a94513
\`\`\`

### Solana (SPL)

\`\`\`text
2XHsAmD9UKKKE5mdmd9639mdKvjZ25WX6Xoaat6dpwUG
\`\`\`

---

Thank you for supporting the development of **SAMP-Mobile**`,
  },
  {
    path: '.github/FUNDING.yml',
    language: 'yaml',
    description: 'GitHub Sponsors custom funding URLs.',
    content: `custom:
  - https://yoomoney.ru/fundraise/1IUOSO0IU3A.260711
  - https://github.com/kuzia15/SAMP-Mobile/blob/main/DONATE.md`,
  },
  {
    path: '.github/ISSUE_TEMPLATE/config.yml',
    language: 'yaml',
    description: 'Issue chooser contact links for Telegram support and updates.',
    content: `blank_issues_enabled: true

contact_links:
  - name: Contact me | Связаться со мной 
    url: https://t.me/kuzia15
    about: Send me a message with your question or suggestion | Напишите мне в личку с вопросом или предложением
    
  - name: Join the Telegram channel | Подписаться на Telegram-канал
    url: https://t.me/+gbKnbDEf3oVmYzcy
    about: Project news, updates | Новости проекта, обновления`,
  },
];
