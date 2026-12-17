import { Store } from "../Store";
import { CharmsCatalog } from "@/components/charms/CharmsCatalog";
import styles from "../store.module.css";

export const metadata = { title: "Charms para perros y gatos | MyKubbo" };

export default function CharmsPage() {
  return (
    <Store>
      <section className={styles.charms}>
        <h1>Charms</h1>
        <p>Un detalle para su collar. Explora los diseños para perros y gatos.</p>
      </section>
      <CharmsCatalog />
    </Store>
  );
}
