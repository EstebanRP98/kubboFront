import Link from "next/link";
import { AboutOne } from "@/components/about/AboutOne";
import { BannerOne } from "@/components/banner/BannerOne";
import { MarqueeOne } from "@/components/marquee/MarqueeOne";
import { ServiceOne } from "@/components/service/ServiceOne";
import { TeamOne } from "@/components/teams/TeamOne";
import { WhyWeAreOne } from "@/components/why_we_are/WhyWeAreOne";
import { Layout } from "@/layouts/Layout";

export default function Home() {
  return (
    <Layout header={1} footer={1}>
      {/* banner one */}
      <BannerOne />

      {/* dos botones: Charms y Muebles */}
      <section className="py-5">
        <div className="container">
          <div className="d-flex flex-wrap justify-content-center gap-3">
            <Link href="/charms" className="btn">
              Charms
              <img src="/icon/right_arrow.svg" alt="" className="injectable" />
            </Link>
            <Link href="/muebles" className="btn">
              Muebles
              <img src="/icon/right_arrow.svg" alt="" className="injectable" />
            </Link>
            {/* configurador 3D Arma tu Mueble */}
            <Link href="/mueble" className="btn">
              Arma tu espacio
              <img src="/icon/right_arrow.svg" alt="" className="injectable" />
            </Link>
          </div>
        </div>
      </section>

      {/* service one */}
      <ServiceOne />

      {/* about one */}
      <AboutOne />

      {/* marquee one */}
      <MarqueeOne />

      {/* why we are */}
      <WhyWeAreOne />


      {/* team */}
      <TeamOne />
    </Layout>
  );
}
