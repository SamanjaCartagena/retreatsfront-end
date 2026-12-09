import React,{useState, useEffect} from 'react'
import { useNavigate } from 'react-router-dom'
import {auth} from '../../firebase.js';
import { getAuth, signInWithEmailAndPassword } from "firebase/auth";
import Centers from './Centers.js'
import { query } from 'firebase/firestore';


export function RetreatCenters() {
  useEffect(()=>{
      window.scrollTo(0,0)
        
  },[])
 const pic="https://firebasestorage.googleapis.com/v0/b/retreats-fda52.firebasestorage.app/o/Untitled%20design%20-%202026-03-26T004709.439.png?alt=media&token=99499b8e-8a93-42ed-a374-c01c5baf1900"
  const navigate=useNavigate();
  const [email, setEmail]=useState('');
  const [password, setPassword]=useState('');

  const signUpHost=()=>{
    navigate('/signUpAsHost');
  }
  const signIn=()=>{
    signInWithEmailAndPassword(auth, email, password)
  .then((userCredential) => {
    // Signed in 
    const user = userCredential.user;
    alert('Sign In Successful'+user.email);
    navigate(`/`);
    window.location.reload()

    // ...
  })
  .catch((error) => {
    const errorCode = error.code;
    const errorMessage = error.message;
  });
  }
   

  return (
    <div className="min-h-screen w-full bg-stone-50 text-stone-800">

      {/* Banner image, with a soft fade into the page at the bottom */}
      <div className="relative h-[40vh] min-h-[280px] w-full overflow-hidden md:min-h-[400px]">
        <div
          className="absolute inset-0 bg-cover bg-center"
          style={{ backgroundImage: `url(${pic})` }}
          role="img"
          aria-label="Retreat centers around the world"
        />
        <div className="absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t from-stone-50 to-transparent" />
      </div>

      {/* Page heading */}
      <header className="mx-auto max-w-3xl px-4 pb-10 pt-8 text-center sm:px-6">
        <p className="mb-3 text-xs font-semibold uppercase tracking-widest text-lime-700">Venues</p>
        <h1 className="font-serif text-4xl leading-tight text-stone-900 sm:text-5xl">Retreat Centers</h1>
        <p className="mx-auto mt-4 max-w-xl text-stone-600">
          Browse retreat centers around the world and find the right place to host or attend your next retreat.
        </p>
        <div className="mx-auto mt-6 h-px w-24 bg-lime-700" />
      </header>

      {/* The list of centers (unchanged) */}
      <div className="pb-16">
        <Centers/>
      </div>
    </div>
  )
  }

export default RetreatCenters;