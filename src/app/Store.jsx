import StoreIcon from "@/components/StoreIcon";
import Link from "next/link";
import styles from "./store.module.css";

export function DesignerLink() {
  return (
    // Carga completa intencional (como hasta ahora); la regla de Next 15 ahora revisa también app/.
    // eslint-disable-next-line @next/next/no-html-link-for-pages
    <a className={styles.design} href="/mueble">
      Diseña tu sala o habitación en 3D <StoreIcon name="arrow-circle-up-right" />
    </a>
  );
}

export function Store({ children, footer }) {
  return (
    <div className={styles.store}>
      <nav aria-label="Principal">
        <Link className={styles.brand} href="/">MyKubbo</Link>
        <Link href="/muebles">Muebles</Link>
        <Link href="/charms">Charms</Link>
        {/* eslint-disable-next-line @next/next/no-html-link-for-pages */}
        <a className={styles.navDesign} href="/mueble" aria-label="Diseña tu sala o habitación en 3D">
          <span>Diseña tu sala o habitación en 3D</span>
          <strong>3D</strong> <StoreIcon name="arrow-circle-up-right" size={22} />
        </a>
      </nav>
      <main>{children}</main>
      {footer}
    </div>
  );
}

export function Room({ title, children }) {
  return (
    <section className={styles.room}>
      <div>
        <h1>{title}</h1>
        <p>{children}</p>
        <DesignerLink />
      </div>
      <img width="1448" height="1086" src="/gatitos.png"
        alt="Un gatito naranja con collar azul invita a jugar a un gatito gris." />
    </section>
  );
}
