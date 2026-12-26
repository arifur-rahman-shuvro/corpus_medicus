import { withBase } from '../core/urls';

export const GET = () =>
  new Response(
    JSON.stringify({
      name: 'Corpus Medicus',
      short_name: 'Corpus',
      description: 'A visual, offline-first medical learning platform.',
      start_url: withBase(''),
      scope: withBase(''),
      id: withBase(''),
      display: 'standalone',
      lang: 'en-GB',
      background_color: '#ffffff',
      theme_color: '#0B6170',
      icons: [
        { src: withBase('icons/192.png'), sizes: '192x192', type: 'image/png' },
        { src: withBase('icons/512.png'), sizes: '512x512', type: 'image/png' },
        { src: withBase('icons/maskable-512.png'), sizes: '512x512', type: 'image/png', purpose: 'maskable' },
      ],
    }),
  );
