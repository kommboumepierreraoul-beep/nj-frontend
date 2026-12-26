import localFont from "next/font/local";

// L'axe de largeur donne aux titres leur allure de marquage de conteneur.
export const archivo = localFont({
  src: "../../fonts/archivo-latin.woff2",
  weight: "100 900",
  variable: "--font-archivo",
  declarations: [{ prop: "font-stretch", value: "62% 125%" }],
});
