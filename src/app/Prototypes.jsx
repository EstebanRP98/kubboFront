"use client";

import { gql, useQuery } from "@apollo/client";
import styles from "./store.module.css";

const DESIGNS = gql`
  query StoreDesigns {
    furnitureDesigns { id name thumbnailUrl available order }
  }
`;

export default function Prototypes() {
  const { data } = useQuery(DESIGNS);
  const designs = data?.furnitureDesigns
    ?.filter(d => d.available && d.thumbnailUrl)
    .sort((a, b) => a.order - b.order);
  if (!designs?.length) return null;

  return (
    <section className={styles.prototypes}>
      <h2>Prototipos en desarrollo</h2>
      <ul>
        {designs.map(d => (
          <li key={d.id}>
            <img src={d.thumbnailUrl} loading="lazy" alt="" />
            {d.name}
          </li>
        ))}
      </ul>
    </section>
  );
}
