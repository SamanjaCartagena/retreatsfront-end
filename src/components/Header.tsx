
import { useState, useEffect} from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useNavigate } from "react-router-dom";
import { doc, getDoc, collection, query, where, getDocs } from "firebase/firestore";
import { db,auth  } from "../firebase.js";
import {Link} from 'react-router-dom';
import { signInWithEmailAndPassword, onAuthStateChanged, signOut, createUserWithEmailAndPassword, sendEmailVerification, sendPasswordResetEmail } from "firebase/auth";
import Modal from "./Modal";
import FacebookIcon from '@mui/icons-material/Facebook';
import InstagramIcon from '@mui/icons-material/Instagram';
import TwitterIcon from '@mui/icons-material/Twitter';
import YoutubeIcon from '@mui/icons-material/YouTube';
import { UserPen, ChevronDown, LogOut } from 'lucide-react';
import { Menu, MenuButton, MenuItem, MenuItems } from '@headlessui/react'

import logo from '../assets/logoretreat.png'
import {
  Sheet,
  SheetContent,
  SheetTrigger,
} from "@/components/ui/sheet";
import {  Twitter } from "lucide-react";
import { sign } from "crypto";

export function Header() {
const [id,setId]=useState('');
  useEffect(() => {
     onAuthStateChanged(auth, async (user) => {
  if (user)  {
    // User is signed in
    const uid = user.uid;
    setId(user.uid)
   const q =query(collection(db, "hosts"), where("hostId", "==", uid));
   
   const q2 =query(collection(db, "guides"), where("id", "==", uid));
   const querySnapshot2 = await getDocs(q2);
    const querySnapshot = await getDocs(q);
        querySnapshot.forEach((doc) => {
  // doc.data() is never undefined for query doc snapshots
  console.log(doc.id, " => ", doc.data().id);
 
});
 querySnapshot2.forEach((doc) => {
  // doc.data() is never undefined for query doc snapshots
  console.log(doc.id, " => ", doc.data().id);
  setId(doc.data().id);       
    setLogout(true);  
    console.log('User   is signed in with UID:', uid);
  });
}
  else {
    // User is signed out
    setLogout(false);
    console.log('No user is signed in.'); 
    
    } 
  }
  )

},[])
  const [isScrolled, setIsScrolled] = useState(false);
  const[logout,setLogout]=useState(true);
    const [isOpen, setIsOpen] = useState(false)
  const [firstName, setFirstName] = useState("")
  const [isModalOpen, setIsModalOpen]= useState(false);
  const [modalProfile, setModalProfile] = useState(false)
  const [email, setEmail] = useState('')
  const [password,setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [signInModal, setSignInModal] = useState(false)
  const [resetPassword, setResetPassword] = useState(false)
  const [noEmail, setNoEmail] = useState(false)
  const closeModal =() => {
    setIsModalOpen(false);
 }
  const navigate = useNavigate();
  const retreatcenter=()=>{
     navigate('/retreatcenters');
     setIsOpen(false)
     window.location.reload();


  }
  const homePage=()=> {
    navigate('/');
    setIsOpen(false)
  }
  const openSesame=()=>{
    setIsOpen(false)
    setModalProfile(true)
  }
  const forgot =()=>{
  sendPasswordResetEmail(auth, email)
  .then(() => {
    if(email){
            setSignInModal(false)
           setResetPassword(true)
            
    }else{
            setNoEmail(true)
    }
    
  })
  .catch((error) => {
    const errorCode = error.code;
    const errorMessage = error.message;
  });
  }
  const create=async()=>{
    if (password == confirmPassword){
     await createUserWithEmailAndPassword(auth, email, password)
    .then((userCredential)=>{
      const user = userCredential.user;

      sendEmailVerification(user)
                    
                  fetch('https://retreat-server-cc2646f08902.herokuapp.com/send-admin-email', {
                   method: 'POST',
                  headers: {
                  'Content-Type': 'application/json',

              },
               body:JSON.stringify({name: firstName, email: email, content: "Thank you for joining Retreats Around The World!" }), // Convert JS object to JSON string
              })
      .then(() => {
        console.log("Verification email sent successfully!");
      });
      signInWithEmailAndPassword(auth, email, password)
      .then(()=>{
        onAuthStateChanged(auth, async (user) => {
          if  (user) {
            console.log('User authstate is signed in with UID:', user.uid);
            navigate(`/adminpage/${user.uid}`)
            window.location.reload()
          }
      })
    })

    })
    
  }
}
  const host=() =>{
    navigate('/host');
  }
  const guest=() =>{
    navigate('/guest')
  }
  const home=() =>{
    navigate('/');
  }
  
  const signin=()=>{
    setSignInModal(true)
    setModalProfile(false)
   
  }
  const signinreal=()=>{
    signInWithEmailAndPassword(auth, email, password)
      .then(()=>{
        onAuthStateChanged(auth, async (user) => {
          if  (user) {
            console.log('User authstate is signed in with UID:', user.uid);
            navigate(`/adminpage/${user.uid}`)
            window.location.reload()
          }
        })
      })
  }
  const createProfile =() =>{
    setSignInModal(false)
    setModalProfile(true)
  }
  const guides=()=>{
    navigate('/guides');
  }
  const loggedout=()=>{
    signOut(auth).then(() => {
      // Sign-out successful. 
      setIsModalOpen(true);
      setLogout(false);
      window.location.reload()
      navigate('/');
    }).catch((error) => {
      // An error happened.
      setLogout(true);
    });
  }
  // Track scroll position once (instead of adding a new listener on every render).
  useEffect(() => {
    const onScroll = () => setIsScrolled(window.scrollY > 10);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);
  useEffect(()=>{
    onAuthStateChanged(auth, async (user) => {
          if  (user) {

               const hostQuery=  query(collection(db, "hosts"), where("hostId", "==", user.uid))
               const querySnapshot1 = await getDocs(hostQuery);
               const guideQuery=  query(collection(db, "guides"), where("guideId", "==", user.uid))
               const querySnapshot2 = await getDocs(guideQuery);
               const guestQuery=  query(collection(db, "guests"), where("guestId", "==", user.uid))
               const querySnapshot3 = await getDocs(guestQuery);
                             if(!querySnapshot1.empty){
                             querySnapshot1.forEach((doc) => {
                             setFirstName(doc.data().hostFirstName)

                             });
                             }
                             else if(!querySnapshot2.empty){
                              querySnapshot2.forEach((doc) =>{
                                setFirstName(doc.data().guideFirstName)
                              })
                             }
                             else if(!querySnapshot3.empty){
                              querySnapshot3.forEach((doc) =>{
                                setFirstName(doc.data().guestFirstName)
                              })
                             }

          }
        })

  },[])

  /* ------------------------------ Shared styles ------------------------------ */
  const menuItemCls =
    "block w-full px-4 py-2.5 text-left text-sm text-stone-700 data-focus:bg-lime-50 data-focus:text-lime-800 data-focus:outline-hidden";
  const sheetLinkCls =
    "w-full justify-start rounded-xl border border-stone-200 bg-white px-4 py-3 text-base font-medium text-stone-800 shadow-none hover:bg-lime-700 hover:text-white";
  const modalCardCls = "mt-20 w-96 max-w-full rounded-2xl bg-white p-6 text-left";
  const modalLabelCls = "mb-1.5 mt-4 block text-sm font-medium text-stone-700";
  const modalPrimaryCls = "flex-1 bg-lime-700 text-white hover:bg-lime-800";
  const modalSecondaryCls = "flex-1 border border-lime-700 bg-white text-lime-700 hover:bg-lime-50";
  const socialCls = `rounded-full p-1.5 transition-colors ${isScrolled ? "hover:bg-lime-50 hover:text-lime-700" : "hover:bg-white/20"}`;

  return (
    <div>
    <header
      className={`fixed top-0 z-50 w-full transition-all duration-300 ${
        isScrolled
          ? "bg-white/90 py-2 text-stone-800 shadow-sm backdrop-blur-md"
          : "bg-gradient-to-b from-black/60 to-transparent py-4 text-white"
      }`}
    >
      <div className="container mx-auto flex items-center justify-between gap-3 px-4">

        {/* Logo (always) + site name (tablet and up) */}
        <div
          className="flex shrink-0 cursor-pointer items-center gap-3"
          onClick={home}
          role="link"
          aria-label="Retreats Around The World – home"
        >
          <img
            src={logo}
            alt="Retreats Around The World"
            className={`rounded-full bg-white object-contain shadow-sm ring-1 ring-black/5 transition-all duration-300 ${
              isScrolled ? "h-10 w-10" : "h-12 w-12"
            }`}
          />
          <span className="hidden font-serif text-xl font-bold tracking-wide md:block">
            Retreats <span className="font-normal">Around The World</span>
          </span>
        </div>

        <div className="flex min-w-0 items-center gap-1 md:gap-3">
          {logout && (
            <Link
              to={`/adminpage/${id}`}
              className="max-w-[9rem] truncate text-sm font-medium underline-offset-4 hover:underline md:max-w-[14rem]"
            >
              Welcome {firstName}
            </Link>
          )}
          {logout && (
            <Button variant="ghost" size="sm" className="text-sm" onClick={loggedout} aria-label="Log out">
              <LogOut className="h-4 w-4" aria-hidden="true" />
              <span className="hidden sm:inline">Log Out</span>
            </Button>
          )}

          {/* Desktop navigation */}
          <div className="hidden items-center gap-1 md:flex">
            <Menu as="div" className="relative inline-block">
              <MenuButton
                className={`inline-flex items-center gap-2 rounded-full border px-4 py-2 text-sm font-semibold transition-colors ${
                  isScrolled
                    ? "border-lime-700 text-lime-700 hover:bg-lime-700 hover:text-white"
                    : "border-white/70 text-white hover:bg-white hover:text-lime-800"
                }`}
              >
                <UserPen className="h-4 w-4" aria-hidden="true" />
                Add a Venue, Retreat or Service
                <ChevronDown className="h-4 w-4" aria-hidden="true" />
              </MenuButton>

              <MenuItems
                transition
                className="absolute right-0 z-10 mt-2 w-60 origin-top-right overflow-hidden rounded-xl border border-stone-200 bg-white py-1 shadow-lg outline-hidden transition data-closed:scale-95 data-closed:transform data-closed:opacity-0 data-enter:duration-100 data-enter:ease-out data-leave:duration-75 data-leave:ease-in"
              >
                <MenuItem>
                  <button
                    type="button"
                    className={`${menuItemCls} border-b border-stone-100 font-semibold text-lime-800`}
                    onClick={()=>setModalProfile(true)}
                  >
                    Sign Up / Sign In
                  </button>
                </MenuItem>
                <MenuItem><Link to="/host" className={menuItemCls}>Hosts</Link></MenuItem>
                <MenuItem><Link to="/guides" className={menuItemCls}>Guides/Mentors/Healers</Link></MenuItem>
                <MenuItem><Link to="/guests" className={menuItemCls}>Guests</Link></MenuItem>
                <MenuItem><Link to="/" className={menuItemCls}>Blog</Link></MenuItem>
                <MenuItem><Link to="/events" className={menuItemCls}>Events</Link></MenuItem>
                <MenuItem><Link to="/ecotourism" className={menuItemCls}>Eco Tourism</Link></MenuItem>
                <MenuItem><Link to="/retreatcenters" className={menuItemCls}>Retreat Centers</Link></MenuItem>
              </MenuItems>
            </Menu>

            <div className="ml-1 flex items-center">
              <button type="button" aria-label="Facebook" className={socialCls} onClick={() => window.open('https://www.facebook.com/profile.php?id=61565593366494', '_blank')}>
                <FacebookIcon fontSize="small" />
              </button>
              <button type="button" aria-label="Instagram" className={socialCls} onClick={() => window.open('https://www.instagram.com/retreats_around_the_world/', '_blank')}>
                <InstagramIcon fontSize="small" />
              </button>
              <button type="button" aria-label="X (Twitter)" className={socialCls} onClick={() => window.open('https://x.com/Retreats_World', '_blank')}>
                <TwitterIcon fontSize="small" />
              </button>
              <button type="button" aria-label="YouTube" className={socialCls} onClick={() => window.open('https://www.youtube.com/@retreatsaroundtheworld', '_blank')}>
                <YoutubeIcon fontSize="small" />
              </button>
            </div>
          </div>

          {/* Mobile menu */}
          <Sheet open={isOpen} onOpenChange={setIsOpen}>
            <SheetTrigger asChild>
              <Button
                variant="outline"
                size="icon"
                className="shrink-0 rounded-full border-white/60 bg-white text-lime-700 shadow-sm md:hidden"
                onClick={() => setIsOpen(!isOpen)}
              >
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  width="18"
                  height="18"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <line x1="4" x2="20" y1="12" y2="12" />
                  <line x1="4" x2="20" y1="6" y2="6" />
                  <line x1="4" x2="20" y1="18" y2="18" />
                </svg>
                <span className="sr-only">Toggle menu</span>
              </Button>
            </SheetTrigger>
            <SheetContent side="right" className="bg-stone-50">
              <div className="py-4">
                <div className="mb-8 flex flex-col items-center gap-3 text-center">
                  <img
                    src={logo}
                    alt="Retreats Around The World"
                    className="h-20 w-20 cursor-pointer rounded-full bg-white object-contain shadow-sm ring-1 ring-black/5"
                    onClick={homePage}
                  />
                  <h2 className="font-serif text-lg font-semibold text-stone-900">Retreats Around The World</h2>
                </div>

                <div className="flex flex-col gap-3">
                  <Button className="w-full justify-center rounded-xl bg-lime-700 px-4 py-3 text-base font-semibold text-white hover:bg-lime-800" onClick={openSesame}>
                    Sign Up / Sign In
                  </Button>
                  <Link to='/host'>
                    <Button className={sheetLinkCls} onClick={()=>setIsOpen(false)}>Hosts</Button>
                  </Link>
                  <Link to='/guides'>
                    <Button className={sheetLinkCls} onClick={()=>setIsOpen(false)}>Guides</Button>
                  </Link>
                  <Link to='/guests'>
                    <Button className={sheetLinkCls} onClick={()=>setIsOpen(false)}>Guests</Button>
                  </Link>
                  <Button className={sheetLinkCls} onClick={retreatcenter}>Retreat Centers</Button>
                </div>

                <div className="mt-8 flex items-center justify-center gap-2 text-stone-600">
                  <button type="button" aria-label="Facebook" className="rounded-full p-2 hover:bg-lime-50 hover:text-lime-700" onClick={() => window.open('https://www.facebook.com/profile.php?id=61565593366494', '_blank')}>
                    <FacebookIcon />
                  </button>
                  <button type="button" aria-label="Instagram" className="rounded-full p-2 hover:bg-lime-50 hover:text-lime-700" onClick={() => window.open('https://www.instagram.com/retreats_around_the_world/', '_blank')}>
                    <InstagramIcon />
                  </button>
                  <button type="button" aria-label="X (Twitter)" className="rounded-full p-2 hover:bg-lime-50 hover:text-lime-700" onClick={() => window.open('https://x.com/Retreats_World', '_blank')}>
                    <TwitterIcon />
                  </button>
                  <button type="button" aria-label="YouTube" className="rounded-full p-2 hover:bg-lime-50 hover:text-lime-700" onClick={() => window.open('https://www.youtube.com/@retreatsaroundtheworld', '_blank')}>
                    <YoutubeIcon />
                  </button>
                </div>
              </div>
            </SheetContent>
          </Sheet>
        </div>
      </div>
    </header>

    {/* ------------------------------ Create profile ------------------------------ */}
    <Modal isOpen={modalProfile} onClose={()=>setModalProfile(false)} >
      <div className={modalCardCls}>
        <h1 className="font-serif text-2xl text-stone-900">Create a Profile</h1>
        <p className="mt-1 text-sm text-stone-500">Join Retreats Around The World.</p>
        <label className={modalLabelCls}>Email</label>
        <Input type="email" placeholder="Email" onChange={(e)=> setEmail(e.target.value)}/>
        <label className={modalLabelCls}>Password</label>
        <Input type="password" placeholder="***************" onChange={(e)=>setPassword(e.target.value)}/>
        <label className={modalLabelCls}>Confirm Password</label>
        <Input type="password" placeholder="***************" onChange={(e)=>setConfirmPassword(e.target.value)} />
        <div className="mt-6 flex gap-3">
          <Button className={modalPrimaryCls} onClick={create}>Create</Button>
          <Button className={modalSecondaryCls} onClick={signin}>Sign In</Button>
        </div>
      </div>
    </Modal>

    {/* ---------------------------------- Sign in --------------------------------- */}
    <Modal isOpen={signInModal} onClose={()=>setSignInModal(false)} >
      <div className={modalCardCls}>
        <h1 className="font-serif text-2xl text-stone-900">Sign In</h1>
        <p className="mt-1 text-sm text-stone-500">Welcome back.</p>
        <label className={modalLabelCls}>Email</label>
        <Input type="email" placeholder="Email" onChange={(e)=> setEmail(e.target.value)}/>
        <label className={modalLabelCls}>Password</label>
        <Input type="password" placeholder="***************" onChange={(e)=>setPassword(e.target.value)}/>
        <button type="button" className="mt-3 text-sm font-medium text-lime-700 hover:underline" onClick={forgot}>
          Forgot Password?
        </button>
        <div className="mt-6 flex gap-3">
          <Button className={modalPrimaryCls} onClick={signinreal}>Sign In</Button>
          <Button className={modalSecondaryCls} onClick={createProfile}>Create</Button>
        </div>
      </div>
    </Modal>

    {/* ------------------------------ Status messages ----------------------------- */}
    <Modal isOpen={isModalOpen} onClose={closeModal}>
      <div className={`${modalCardCls} text-center`}>
        <h1 className="font-serif text-xl text-stone-900">Sign out Successful!</h1>
      </div>
    </Modal>
    <Modal isOpen={resetPassword} onClose={()=>setResetPassword(false)}>
      <div className={`${modalCardCls} text-center`}>
        <h1 className="font-serif text-xl text-stone-900">
          We have sent you an email to reset your password! Please check your inbox and spam.
        </h1>
      </div>
    </Modal>
    <Modal isOpen={noEmail} onClose={()=>setNoEmail(false)}>
      <div className={`${modalCardCls} text-center`}>
        <h1 className="font-serif text-xl text-stone-900">Please type an email address!</h1>
      </div>
    </Modal>
    </div>
  );
}