import "bootstrap/dist/css/bootstrap.min.css";
import "../assets/css/flaticon_pet_care.css";
import "../assets/css/fontawesome-all.min.css";
import "../assets/css/jquery-ui.css";
import "../assets/css/default.css";
import "../assets/css/animate.min.css";
import "../assets/css/responsive.css";
import "../assets/css/main.css"
import "../assets/css/charms.css"
import "../assets/css/muebles.css";
import "../assets/css/collar.css";
import "../assets/css/mueble.css";
import "../assets/css/inspirate.css";
import "../assets/css/admin.css";
import ApolloWrapper from '@/lib/apollo-provider'
import { ProviderComponent } from "@/components/provider/Provider";
import { Baloo_Bhaina_2, Plus_Jakarta_Sans } from "next/font/google";

// Font configurations
const balooBhaina2 = Baloo_Bhaina_2({
  weight: ["400", "500", "600", "700", "800"],
  subsets: ["latin"],
  display: "swap",
});

const plusJakartaSans = Plus_Jakarta_Sans({
  weight: ["300", "400", "500", "600", "700"],
  style: ["normal", "italic"],
  subsets: ["latin"],
  display: "swap",
});

export const metadata = {
  title: "My Kubbo - Explora el universo Pet",
};

export default function RootLayout({ children }) {
  const fontVariables = `
    :root {
      --tg-body-font-family: ${plusJakartaSans.style.fontFamily};
      --tg-heading-font-family: ${balooBhaina2.style.fontFamily};
    }
  `;

  return (
    <html lang="es" suppressHydrationWarning={true}>
      <head>
        <style dangerouslySetInnerHTML={{ __html: fontVariables }} />
      </head>
      <ApolloWrapper>
        <body>
          <ProviderComponent>{children}</ProviderComponent>
        </body>
      </ApolloWrapper>
    </html>
  );
}
