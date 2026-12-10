import Nav from "@/components/Nav";
import Preloader from "@/components/Preloader";

export default function SiteLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <Preloader />
      <Nav />
      <div className="venom-veil" aria-hidden />
      {children}
    </>
  );
}
