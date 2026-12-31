import "./globals.css";
import { Outfit } from "next/font/google";
import Menu from "./Menu";

// tipo de letra usado em todo o site
const letra = Outfit({ subsets: ["latin"] });

// o nome que aparece no separador do browser
export const metadata = {
  title: "Sentela",
  description: "Filmes conforme o teu humor",
};

export default function RootLayout({ children }) {
  return (
    <html lang="pt-PT">
      <body className={letra.className} style={{ margin: 0, background: "#0f1222" }}>
        <Menu />
        {children}
      </body>
    </html>
  );
}