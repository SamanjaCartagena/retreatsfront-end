import React, { useState, useEffect } from 'react'
import {FeaturedProperties} from './PropertyDisplay'
import { Button } from "@/components/ui/button";
import { useNavigate } from "react-router-dom";
import Transformation from '../contact/Transformation'

/* Phrases the heading types out, one after another, in a loop. */
const SANCTUARY_PHRASES = [
  'Buy a Retreat Center...',
  'Book a Retreat Center...',
  'Move to Bali...',
  'Move to Thailand...',
  'Become a Nomad...',
  'Transform and Relocate...',
];
const TYPE_SPEED = 70;      // ms per letter while typing
const ERASE_SPEED = 35;     // ms per letter while erasing
const HOLD_FULL = 1600;     // pause once a phrase is fully typed
const HOLD_EMPTY = 400;     // pause before the next phrase starts

function Sanctuaries() {
  const navigate=useNavigate()
  const center =()=>{
    navigate('/retreatcenters')
  }

  /* Typewriter: type a phrase, hold, erase it, move to the next one. */
  const [phraseIndex, setPhraseIndex] = useState(0);
  const [typed, setTyped] = useState('');
  const [erasing, setErasing] = useState(false);

  useEffect(() => {
    const phrase = SANCTUARY_PHRASES[phraseIndex];
    let delay = erasing ? ERASE_SPEED : TYPE_SPEED;
    let step;

    if (!erasing && typed === phrase) {
      delay = HOLD_FULL;
      step = () => setErasing(true);
    } else if (erasing && typed === '') {
      delay = HOLD_EMPTY;
      step = () => {
        setErasing(false);
        setPhraseIndex((phraseIndex + 1) % SANCTUARY_PHRASES.length);
      };
    } else if (erasing) {
      step = () => setTyped(phrase.slice(0, typed.length - 1));
    } else {
      step = () => setTyped(phrase.slice(0, typed.length + 1));
    }

    const timer = setTimeout(step, delay);
    return () => clearTimeout(timer);
  }, [typed, erasing, phraseIndex]);

  const vid = "https://firebasestorage.googleapis.com/v0/b/retreats-fda52.firebasestorage.app/o/village.jpg?alt=media&token=fa2ff5a5-fdf6-44bf-a939-cc4e26f42a2c"
  return (
    <div>
    <div className="relative h-auto min-h-auto w-full overflow-hidden">

      <div className="flex flex-col w-full h-[500px] min-h-[500px] items-center justify-center">
         <div 
        className="absolute inset-0 bg-cover bg-center shadow-md shadow-white/4" 
        style={{ backgroundImage: `url(${vid})` }}
      >
        <div className="absolute inset-0 hero-gradient flex flex-col justify-center">
          <div className="container mx-auto max-w-3xl px-4 md:px-6">
            <div className="animate-fade-in">
              <center><h1 aria-label={SANCTUARY_PHRASES.join('. ')} className="min-h-[2.7em] text-2xl md:text-2xl sm:min-h-[1.35em] sm:text-2xl md:pt-6 lg:text-5xl font-serif  font-bold tracking-wide text-white justify-center m-2 ">
                <span aria-hidden="true">{typed}</span>
                <span aria-hidden="true" className="ml-1 inline-block h-[1em] w-[2px] translate-y-[0.12em] animate-pulse bg-white"></span>
              </h1></center>
               <div className="flex flex-col justify-center mt-6 sm:flex-row items-center gap-4">
                <Button className=" bg-transparent text-white w-60  justify-center border-white border-2 border-radius hover:bg-white hover:text-lime-700
                  font-medium text-base px-8 py-6" onClick={center}>
                Book a Retreat Center 
                </Button>
                </div>
               
            </div>
           
          </div>
        </div>
      </div>
    

    </div>
    </div>
    <FeaturedProperties/>
    <Transformation/>
    </div>
    
  )
}

export default Sanctuaries