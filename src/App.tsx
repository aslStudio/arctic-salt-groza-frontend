import { CartProvider } from './context/CartContext';
import { SaltStory } from './components/SaltStory/SaltStory';
import { About } from './components/sections/About';
import { Catalog } from './components/sections/Catalog';
import { Consult } from './components/sections/Consult';
import { Footer } from './components/sections/Footer';
import { Header } from './components/sections/Header';
import { Hero } from './components/sections/Hero';
import { Know } from './components/sections/Know';
import { Newsletter } from './components/sections/Newsletter';
import { Partners } from './components/sections/Partners';
import { Social } from './components/sections/Social';
import { Steps } from './components/sections/Steps';

export default function App() {
  return (
    <CartProvider>
      <Header />
      <main>
        <Hero />
        <SaltStory />
        <Catalog />
        <Steps />
        <About />
        <Know />
        <Consult />
        <Social />
        <Partners />
        <Newsletter />
      </main>
      <Footer />
    </CartProvider>
  );
}
