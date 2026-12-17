import Prototypes from "@/app/Prototypes";
import { Store, Room } from "../Store";

export const metadata = { title: "Muebles para gatos | MyKubbo" };

export default function MueblesPage() {
  return (
    <Store>
      <Room title="Muebles para gatos">
        Repisas para trepar y rascadores para estirarse. Son prototipos en desarrollo, sin venta por ahora.
        Prueba la distribución con las medidas de tu espacio.
      </Room>
      <Prototypes />
    </Store>
  );
}
