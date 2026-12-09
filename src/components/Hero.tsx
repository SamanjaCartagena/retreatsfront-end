
import { Button } from "@/components/ui/button";
import {useState, useEffect, useRef} from 'react';
import { ChevronUp } from 'lucide-react';
import Modal from "./Modal";
import logo from '../assets/logoretreat.png'
import { useNavigate } from "react-router-dom";
import poster from '../assets/poster.png'
import retreats from '../assets/retreats.png'
import vid from '../assets/waves.mp4'

import './Hero.css'

/* Phrases the hero headline types out, one after another, in a loop. */
const HERO_PHRASES = [
  'Transform your life...',
  'Transformational Event Management...',
  'Book a Retreat Center...',
  'Relocate for Spiritual Reasons...',
  'Transformational Travel Experiences...',
  'Break the Patterns...'
];
const TYPE_SPEED = 70;      // ms per letter while typing
const ERASE_SPEED = 35;     // ms per letter while erasing
const HOLD_FULL = 1600;     // pause once a phrase is fully typed
const HOLD_EMPTY = 400;     // pause before the next phrase starts

/* Links in the bar at the bottom of the hero. `to` is a page on this site, `href` an outside link,
   and `children` turns the nav into a menu that opens when it is clicked. */
const HERO_NAV = [
  { label: 'Sanctuaries', to: '/sanctuaries' },
  { label: 'Shop', href: 'https://zv3wng-ei.myshopify.com/' },
  { label: 'Courses', to: '/mentor' },
  { label: 'Events', to: '/spas' },
  { label: 'Sports', to: '/hiking' },
  {
    label: 'Workout',
    children: [
      { label: 'Martial Arts', to: '/martial-arts' },
      { label: 'Yoga', to: '/yoga' },
      { label: 'Pilates', to: '/pilates' },
      { label: 'Aqua Pilates', to: '/aqua-pilates' },
    ],
  },
];

export function Hero() {
  const [isAIOpen, setIsAIOpen]= useState(false);
  const [loadingAI, setLoadingAI]= useState(false);
  const [isHomeOpen, setIsHomeOpen]= useState(false);
  const [isShopOpen, setIsShopOpen]= useState(false);
  const navigate=useNavigate()

  /* Which nav menu (e.g. Workout) is open. Clicking outside or pressing Escape closes it. */
  const [openMenu, setOpenMenu] = useState(null);
  const navRef = useRef(null);

  useEffect(() => {
    if (!openMenu) return;
    const onPointerDown = (e) => {
      if (navRef.current && !navRef.current.contains(e.target)) setOpenMenu(null);
    };
    const onKeyDown = (e) => {
      if (e.key === 'Escape') setOpenMenu(null);
    };
    document.addEventListener('mousedown', onPointerDown);
    document.addEventListener('touchstart', onPointerDown);
    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('mousedown', onPointerDown);
      document.removeEventListener('touchstart', onPointerDown);
      document.removeEventListener('keydown', onKeyDown);
    };
  }, [openMenu]);

  /* Typewriter: type a phrase, hold, erase it, move to the next one. */
  const [phraseIndex, setPhraseIndex] = useState(0);
  const [typed, setTyped] = useState('');
  const [erasing, setErasing] = useState(false);

  useEffect(() => {
    const phrase = HERO_PHRASES[phraseIndex];
    let delay = erasing ? ERASE_SPEED : TYPE_SPEED;
    let step;

    if (!erasing && typed === phrase) {
      delay = HOLD_FULL;
      step = () => setErasing(true);
    } else if (erasing && typed === '') {
      delay = HOLD_EMPTY;
      step = () => {
        setErasing(false);
        setPhraseIndex((phraseIndex + 1) % HERO_PHRASES.length);
      };
    } else if (erasing) {
      step = () => setTyped(phrase.slice(0, typed.length - 1));
    } else {
      step = () => setTyped(phrase.slice(0, typed.length + 1));
    }

    const timer = setTimeout(step, delay);
    return () => clearTimeout(timer);
  }, [typed, erasing, phraseIndex]);
  const jobs =() => {
    navigate('jobs')
    
  }

  const askai =()=>{
    setIsAIOpen(true);
  }
  const homes =()=>{
    navigate('/sanctuaries')
  }
 const closeAI =() => {
    setIsAIOpen(false);
    setLoadingAI (false);
 }
 const closeHomes =() => {
    setIsHomeOpen(false);
 }
 const shop =()=>{
  setIsShopOpen(true);
 }
 const mentor =() =>{
  navigate('/mentor')
 }
const submitAI =() => {
  // Handle AI submission logic here
  setLoadingAI(true);
  // Simulate loading time
  
}
  return (
    <div className="relative h-[90vh] min-h-[600px] w-full overflow-hidden md:min-h-[800px]">
      <Modal isOpen={isAIOpen} onClose={closeAI} >
        <div className="flex flex-col w-120 max-w-[90vw] h-100 max-h-[70vh] items-center justify-center px-4">
          <center>
            <h3 className="text-xl font-bold mb-4">Coming Soon! Our AI Retreat Match is in development and will be available shortly.</h3>
          </center>
          </div>
        </Modal> 
        <Modal isOpen={isHomeOpen} onClose={closeHomes} >
        <div className="flex flex-col w-120 max-w-[90vw] h-100 max-h-[70vh] items-center justify-center px-4">
          <center>
            <h3 className="text-xl font-bold mb-4">Coming Soon!</h3>
          </center>
          </div>
        </Modal> 
        <Modal isOpen={isShopOpen} onClose={() => setIsShopOpen(false)} >
        <div className="flex flex-col w-120 max-w-[90vw] h-100 max-h-[70vh] items-center justify-center px-4">
          <center>
            <h3 className="text-xl font-bold mb-4">Coming Soon!</h3>
          </center>
          </div>
        </Modal> 

      <video autoPlay loop muted playsInline className="absolute inset-0 w-full h-full object-cover" poster={poster}>
        <source src={vid} type="video/mp4" />
        Your browser does not support the video tag.
      </video>
      <div 
        className="absolute inset-0 bg-cover bg-center shadow-md shadow-white/4" 
        style={{ backgroundImage: `url(${vid})` }}
      >
      
        <div className="absolute inset-0 hero-gradient flex flex-col justify-center pb-44 sm:pb-32 lg:pb-24">
          <div className="container mx-auto max-w-3xl px-4 md:px-6">
            <div className="animate-fade-in">
              <center><img id="logoImage" src={logo} alt="Retreats Around The World" className="h-28 w-28 justify-center object-contain sm:h-[150px] sm:w-[150px]"/></center>
              <center><h1 id="msg3" aria-label={HERO_PHRASES.join('. ')} className="text-xl sm:text-2xl md:pt-6 lg:text-5xl font-serif  font-bold tracking-tight text-white justify-center mb-6">
                <span aria-hidden="true">{typed}</span><span className="typing-caret" aria-hidden="true"></span>
              </h1></center>
            </div>
          </div>
        </div>
      </div>

      {/* Nav bar pinned to the bottom of the hero. Sizes and colors are in Hero.css */}
      <nav aria-label="Explore" className="hero-nav" ref={navRef}>
        <ul className="hero-nav-list">
          {HERO_NAV.map((item) => (
            <li key={item.label}>
              {item.children ? (
                <>
                  <button
                    type="button"
                    className={`hero-nav-link ${openMenu === item.label ? 'hero-nav-link-open' : ''}`}
                    aria-haspopup="true"
                    aria-expanded={openMenu === item.label}
                    onClick={() => setOpenMenu(openMenu === item.label ? null : item.label)}
                  >
                    {item.label}
                    <ChevronUp
                      className={`hero-nav-chevron ${openMenu === item.label ? '' : 'hero-nav-chevron-closed'}`}
                      aria-hidden="true"
                    />
                  </button>
                  {openMenu === item.label && (
                    <ul className="hero-nav-menu">
                      {item.children.map((child) => (
                        <li key={child.label}>
                          <button
                            type="button"
                            className="hero-nav-menu-link"
                            onClick={() => { setOpenMenu(null); navigate(child.to); }}
                          >
                            {child.label}
                          </button>
                        </li>
                      ))}
                    </ul>
                  )}
                </>
              ) : item.href ? (
                <a href={item.href} target="_blank" rel="noopener noreferrer" className="hero-nav-link">
                  {item.label}
                </a>
              ) : (
                <button type="button" onClick={() => navigate(item.to)} className="hero-nav-link">
                  {item.label}
                </button>
              )}
            </li>
          ))}
        </ul>
      </nav>
    </div>
  );
}