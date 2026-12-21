import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import Footer from '../components/Footer';
import TopNav from '../components/TopNav';
import CtaBand from '../sections/home/CtaBand';
import Hero from '../sections/home/Hero';
import Products from '../sections/home/Products';
import Protocol from '../sections/home/Protocol';

export default function Home() {
  const { hash } = useLocation();
  useEffect(() => {
    document.body.classList.remove('in-app', 'in-docs', 'dnav-open');
    document.title = 'AFTERQ';
  }, []);
  // Landing anchors (#products, #qday …) scroll after render.
  useEffect(() => {
    if (!hash) return;
    const t = setTimeout(() => document.querySelector(hash)?.scrollIntoView({ behavior: 'smooth' }), 40);
    return () => clearTimeout(t);
  }, [hash]);
  return (
    <div id="home">
      <TopNav />
      <Hero />
      <main className="container">
        <Products />
        <Protocol />
        <CtaBand />
      </main>
      <Footer />
    </div>
  );
}
