import "./globals.css";

export const metadata = {
  title: "Convite Especial: Posse do Lula 2027 no Cataia | Para Gabriele",
  description: "Convocação oficial do Comitê Central do Amor para a posse do Presidente Lula em 2027 no Bar Cataia em Curitiba - PR.",
};

export default function RootLayout({ children }) {
  return (
    <html lang="pt-BR">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=Bebas+Neue&family=Montserrat:ital,wght@0,300;0,400;0,600;0,800;0,900;1,400&family=Playfair+Display:ital,wght@0,700;1,700&display=swap"
          rel="stylesheet"
        />
      </head>
      <body>{children}</body>
    </html>
  );
}
