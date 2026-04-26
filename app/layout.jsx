import "./globals.css";
import Providers from "./providers";

export const metadata = {
  title: "Edeler Kuruyemiş",
  description: "Kuruyemiş e-ticaret sitesi",
};

export default function RootLayout({ children }) {
  return (
    <html lang="tr">
      <body>
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}