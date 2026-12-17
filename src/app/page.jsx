import StoreIcon from "@/components/StoreIcon";
import Prototypes from "@/app/Prototypes";
import Link from "next/link";
import { Store, Room } from "./Store";
import styles from "./store.module.css";

export const metadata = { title: "MyKubbo | Muebles y charms para perros y gatos" };

export default function Home() {
  return (
    <Store footer={<CompanyFooter />}>
      <Room title="Tu casa, también su lugar favorito">
        Muebles para gatos y charms para perros y gatos.
      </Room>
      <section aria-label="Colecciones" className={styles.collections}>
        <Link href="/muebles">
          <StoreIcon name="armchair" />
          <h2>Muebles <StoreIcon name="arrow-circle-right" /></h2>
          Repisas y rascadores en desarrollo
        </Link>
        <Link href="/charms">
          <StoreIcon name="star" />
          <h2>Charms <StoreIcon name="arrow-circle-right" /></h2>
          Adornos para su collar
        </Link>
      </section>
      <Prototypes />
    </Store>
  );
}

function CompanyFooter() {
  return (
    <footer className={styles.footer}>
      <div>
        <h2>Sobre MyKubbo</h2>
        <p>Conectamos a quienes viven con mascotas con marcas y comercios que ofrecen productos y servicios para su cuidado y bienestar.</p>
      </div>
      <address>
        <strong>Contacto</strong>
        <span>Gonzalo Gallo y Gonzalo Benítez, Quito</span>
        <a href="mailto:mykubboec@gmail.com">mykubboec@gmail.com</a>
        <a href="tel:+593985739898">+593 98 573 9898</a>
      </address>
      <div className={styles.social}>
        <a href="https://www.instagram.com/mykubbo?igsh=MWJ6cnN5bHpsaXhpag%3D%3D&utm_source=qr" target="_blank" rel="noopener noreferrer">
          <img src="/icon/instagram.webp" alt="" width="25" height="25" /> Instagram
        </a>
        <a href="https://api.whatsapp.com/send?phone=593985739898&text=Quiero%20saber%20mas%20de%20MyKubbo" target="_blank" rel="noopener noreferrer">
          <img src="/icon/whatsapp.svg" alt="" width="25" height="25" /> WhatsApp
        </a>
      </div>
    </footer>
  );
}
