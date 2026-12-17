import { Store } from "../Store";
import MuebleConfigurator from "@/components/mueble/MuebleConfigurator";

export const metadata = { title: "Diseña tu espacio en 3D | MyKubbo" };

export default function MueblePage() {
  return (
    <Store>
      <h1 className="visually-hidden">Diseña tu espacio en 3D con prototipos</h1>
      <MuebleConfigurator />
    </Store>
  );
}
