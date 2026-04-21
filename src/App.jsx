import { BrowserRouter, Routes, Route, useLocation } from 'react-router-dom';
import { useEffect } from 'react';
import { AnimatePresence } from 'framer-motion';
import AmbientBackground from './components/AmbientBackground.jsx';
import Navbar from './components/Navbar.jsx';
import Footer from './components/Footer.jsx';
import PageTransition from './components/PageTransition.jsx';
import Landing from './pages/Landing.jsx';
import Explore from './pages/Explore.jsx';
import Destination from './pages/Destination.jsx';
import TripDetails from './pages/TripDetails.jsx';
import Itinerary from './pages/Itinerary.jsx';
import MomentDetail from './pages/MomentDetail.jsx';

function ScrollToTop() {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' });
  }, [pathname]);
  return null;
}

function AnimatedRoutes() {
  const location = useLocation();
  
  return (
    <AnimatePresence mode="wait">
      <Routes location={location} key={location.pathname}>
        <Route path="/" element={<PageTransition><Landing /></PageTransition>} />
        <Route path="/explore" element={<PageTransition><Explore /></PageTransition>} />
        <Route path="/moment/:destinationId" element={<PageTransition><MomentDetail /></PageTransition>} />
        <Route path="/destination" element={<PageTransition><Destination /></PageTransition>} />
        <Route path="/trip-details/:id" element={<PageTransition><TripDetails /></PageTransition>} />
        <Route path="/itinerary/:id" element={<PageTransition><Itinerary /></PageTransition>} />
      </Routes>
    </AnimatePresence>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <AmbientBackground />
      <ScrollToTop />
      <Navbar />
      <main>
        <AnimatedRoutes />
      </main>
      <Footer />
    </BrowserRouter>
  );
}
