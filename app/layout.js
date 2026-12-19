import './globals.css';

export const metadata = {
  title: 'Indovina la classifica · Micolani Tennis',
  description: 'Metti in ordine le 4 coppie del torneo di inaugurazione e vinci i premi.',
};

export const viewport = { width: 'device-width', initialScale: 1, themeColor: '#0a2340' };

export default function RootLayout({ children }) {
  return (
    <html lang="it">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="" />
        <link
          href="https://fonts.googleapis.com/css2?family=Archivo:wdth,wght@62..125,500..900&display=swap"
          rel="stylesheet"
        />
      </head>
      <body>{children}</body>
    </html>
  );
}
