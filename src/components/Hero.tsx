
import { Button } from "@/components/ui/button";
import {useState, useEffect} from 'react';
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

export function Hero() {
  const [isAIOpen, setIsAIOpen]= useState(false);
  const [loadingAI, setLoadingAI]= useState(false);
  const [isHomeOpen, setIsHomeOpen]= useState(false);
  const [isShopOpen, setIsShopOpen]= useState(false);
  const navigate=useNavigate()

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
    <div className="relative h-[90vh] min-h-[800px] w-full overflow-hidden">
      <Modal isOpen={isAIOpen} onClose={closeAI} >
        <div className="flex flex-col w-120 h-100 items-center justify-center">
          <center>
            <h3 className="text-xl font-bold mb-4">Coming Soon! Our AI Retreat Match is in development and will be available shortly.</h3>
          </center>
          </div>
        </Modal> 
        <Modal isOpen={isHomeOpen} onClose={closeHomes} >
        <div className="flex flex-col w-120 h-100 items-center justify-center">
          <center>
            <h3 className="text-xl font-bold mb-4">Coming Soon!</h3>
          </center>
          </div>
        </Modal> 
        <Modal isOpen={isShopOpen} onClose={() => setIsShopOpen(false)} >
        <div className="flex flex-col w-120 h-100 items-center justify-center">
          <center>
            <h3 className="text-xl font-bold mb-4">Coming Soon!</h3>
          </center>
          </div>
        </Modal> 

      <video autoPlay loop muted className="absolute inset-0 w-full h-full object-cover" poster={poster}>
        <source src={vid} type="video/mp4" />
        Your browser does not support the video tag.
      </video>
      <div 
        className="absolute inset-0 bg-cover bg-center shadow-md shadow-white/4" 
        style={{ backgroundImage: `url(${vid})` }}
      >
      
        <div className="absolute inset-0 hero-gradient flex flex-col justify-center">
          <div className="container mx-auto max-w-3xl px-4 md:px-6">
            <div className="animate-fade-in">
              <center><img id="logoImage" src={logo} className="justify-center" style={{width:'150px', height:'150px'}}/></center>
              <center><h1 id="msg3" aria-label={HERO_PHRASES.join('. ')} className="text-2xl md:text-2xl sm:text-2xl md:pt-6 lg:text-5xl font-serif  font-bold tracking-tight text-white justify-center mb-6">
                <span aria-hidden="true">{typed}</span><span className="typing-caret" aria-hidden="true"></span>
              </h1></center>
                <center>
              <div className="flex flex-col justify-center mt-6 sm:flex-row items-center gap-4">
                <Button className=" bg-transparent text-white w-60  justify-center border-white border-2 border-radius hover:bg-white hover:text-lime-700
                  font-medium text-base px-8 py-6" onClick={homes}>
                Sanctuaries
                </Button>
                <a href="https://zv3wng-ei.myshopify.com/" target="_blank" rel="noopener noreferrer">
                  <Button className=" bg-transparent text-white w-60 justify-center border-white border-2 border-radius hover:bg-white hover:text-lime-700
                     font-medium text-base px-8 py-6" >
                    Shop
                  </Button>
                </a>
                
                <Button  className="bg-transparent text-white w-60 justify-center border-white border-2 border-radius
                  hover:bg-white hover:text-lime-700  font-medium text-base px-8 py-6" onClick={mentor}>
                 Courses
                </Button>
               
              </div>
              </center>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}