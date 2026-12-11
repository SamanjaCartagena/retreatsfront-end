
import React,{useState} from 'react';
import { Link } from 'react-router-dom';
import ModalCancellation from './ModalCancellation';
import { Newsletter } from './Newsletter';
import Modal from './Modal';
import { GoogleGenAI } from "@google/genai";
import { Button } from './ui/button';
import { Input } from './ui/input';
import visa from '../assets/VISA-logo.png'
import mastercard from '../assets/mastercard.png'
import discover from '../assets/discover.png'
import amex from '../assets/amex.png'

// WARNING: this key ships to every visitor's browser, where anyone can copy
// it and use it at your expense. Restrict it to your domain in Google Cloud,
// or better, move the Gemini call to your server. (Same key as before; it
// used to be repeated three times.)
const GEMINI_API_KEY = "AIzaSyAMMNnVEv4RLa3S9SE5UVmub1Dfx5gS6ZY";

const CANCELLATION_POLICY_URL =
  'https://firebasestorage.googleapis.com/v0/b/retreats-fda52.firebasestorage.app/o/Cancellation_Policy_Retreats_Around_The_World.pdf?alt=media&token=68caf53d-b471-4bd2-acaa-3bf620a37f63';

// The three safety questions. The prompts are the ones the page already used.
const SAFETY_QUESTIONS = [
  { label: "Women's safety", prompt: "Explain in a few sentences if the following place is safe for women: " },
  { label: "Travel safety", prompt: "Explain in a few sentences if the following place is safe for traveling with family and kids: " },
  { label: "Food safety", prompt: "Explain in a few sentences if the following place have good food safety and hygiene practices: " },
];

// ---------------------------------------------------------------------------
// Shared styles
// ---------------------------------------------------------------------------
const footerLink =
  "text-left text-sm text-lime-100/75 underline-offset-4 transition-colors hover:text-white hover:underline focus:outline-none focus-visible:text-white focus-visible:underline";
const columnHeading = "mb-4 text-sm font-semibold text-white";
const modalPanel = "mt-20 w-[32rem] max-w-full rounded-2xl bg-white p-6 text-left text-stone-900 sm:p-8";
const modalHeading = "font-serif text-2xl font-semibold text-lime-900";
const modalButton =
  "rounded-full bg-lime-700 px-6 font-semibold text-white hover:bg-lime-800";

export function Footer() {
  const [openCancellationModal, setOpenCancellationModal] = useState(false);
  const [openTypesModal, setOpenTypesModal] = useState(false);
  const [openSafetyModal, setOpenSafetyModal] = useState(false);
  const [safetyInfo, setSafetyInfo] = useState('');
  const [inputSafety, setInputSafety] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [safetyError, setSafetyError] = useState('');

  const closeSafetyModal = () => {
    setOpenSafetyModal(false);
    setSafetyInfo('');
    setIsLoading(false);
    setInputSafety('');
    setSafetyError('');
  }

  // One function for all three safety buttons (it used to be three copies).
  const askSafety = async (prompt: string) => {
    if (!inputSafety.trim()) {
      setSafetyError("Enter a location first.");
      return;
    }
    setIsLoading(true);
    setSafetyError('');
    setSafetyInfo('');
    try {
      const ai = new GoogleGenAI({ apiKey: GEMINI_API_KEY });
      const response = await ai.models.generateContent({
        model: "gemini-2.5-flash",
        contents: `${prompt}${inputSafety}`,
      });
      setSafetyInfo(response.text || '');
    } catch (error) {
      console.error("Error getting safety information: ", error);
      setSafetyError("The safety summary couldn't be loaded. Try again in a moment.");
    } finally {
      setIsLoading(false);
    }
  }

  const openCancel = () => {
    setOpenCancellationModal(true);
  };
  const openTypes = () => {
    setOpenTypesModal(true);
  };

  return (
    <div>
      <Newsletter/>

      <footer className="bg-lime-950 text-lime-50">
        <div className="container py-14">

          {/* Brand and link columns */}
          <div className="grid gap-10 sm:grid-cols-2 lg:grid-cols-5">
            <div className="sm:col-span-2">
              <p className="font-serif text-2xl font-semibold text-white">Retreats Around The World</p>
              <p className="mt-3 max-w-sm leading-relaxed text-lime-100/75">
                Discover transformative retreat experiences in the world's most inspiring locations.
              </p>
            </div>

            <nav aria-label="Explore">
              <h2 className={columnHeading}>Explore</h2>
              <ul className="space-y-3">
                <li><button type="button" className={footerLink} onClick={openTypes}>Retreat Types</button></li>
                <li><a href="#" className={footerLink}>Destinations</a></li>
                <li><Link to='/' className={footerLink}>Featured Retreats</Link></li>
                <li><a href="#" className={footerLink}>Last Minute</a></li>
              </ul>
            </nav>

            <nav aria-label="Host">
              <h2 className={columnHeading}>Host</h2>
              <ul className="space-y-3">
                <li><Link to='/host' className={footerLink}>List Your Retreat</Link></li>
                <li><a href="#" className={footerLink}>Host Resources</a></li>
                <li><a href="#" className={footerLink}>Community</a></li>
                <li>
                  <a href="https://www.allianztravelinsurance.com/" target="_blank" rel="noopener noreferrer" className={footerLink}>
                    Host Insurance
                  </a>
                </li>
              </ul>
            </nav>

            <nav aria-label="Support">
              <h2 className={columnHeading}>Support</h2>
              <ul className="space-y-3">
                <li><a href="#" className={footerLink}>Help Center</a></li>
                <li><button type="button" className={footerLink} onClick={()=> setOpenSafetyModal(true)}>Safety Information</button></li>
                <li><button type="button" className={footerLink} onClick={openCancel}>Cancellation Options</button></li>
                <li><a href="#" className={footerLink}>Contact Us</a></li>
              </ul>
            </nav>
          </div>

          {/* Payment methods */}
          <div className="mt-12 flex flex-col items-center gap-4 border-t border-white/10 pt-8 sm:flex-row sm:justify-between">
            <p className="text-sm text-lime-100/75">We accept all major credit cards. Payments are powered by Stripe.</p>
            <ul className="flex items-center gap-2">
              {[
                [visa, "Visa"],
                [amex, "American Express"],
                [mastercard, "Mastercard"],
                [discover, "Discover"],
              ].map(([logo, name]) => (
                <li key={name} className="flex h-9 w-14 items-center justify-center rounded-md bg-white px-2">
                  <img src={logo} alt={name} className="max-h-6 w-auto" />
                </li>
              ))}
            </ul>
          </div>

          {/* Copyright and legal */}
          <div className="mt-8 flex flex-col items-center gap-4 border-t border-white/10 pt-8 text-sm text-lime-100/60 sm:flex-row sm:justify-between">
            <p>© 2026 Retreats Around The World. All rights reserved.</p>
            <div className="flex gap-6">
              <a href="#" className={footerLink}>Privacy</a>
              <a href="#" className={footerLink}>Terms</a>
              <a href="#" className={footerLink}>Sitemap</a>
            </div>
          </div>
        </div>
      </footer>

      {/* Safety information */}
      <Modal isOpen={openSafetyModal} onClose={closeSafetyModal}>
        <div className={modalPanel}>
          <h2 className={modalHeading}>Safety Information</h2>
          <p className="mt-2 text-stone-600">
            We prioritize your safety and well-being during your retreat experience.
            Enter a place, then choose what you'd like to know about it.
          </p>

          <label htmlFor="safety-location" className="mb-1 mt-5 block text-sm font-medium text-stone-700">Location</label>
          <Input
            id="safety-location"
            placeholder="A city or country, such as Bali"
            className="w-full"
            value={inputSafety}
            onChange={(e) => setInputSafety(e.target.value)}
          />

          <div className="mt-4 flex flex-wrap gap-2">
            {SAFETY_QUESTIONS.map((question) => (
              <Button
                key={question.label}
                className={modalButton}
                disabled={isLoading}
                onClick={() => askSafety(question.prompt)}
              >
                {question.label}
              </Button>
            ))}
          </div>

          <div className="mt-5 min-h-[3rem]" aria-live="polite">
            {isLoading && <p className="text-sm text-stone-600">Checking {inputSafety}…</p>}
            {safetyError && <p role="alert" className="text-sm text-red-700">{safetyError}</p>}
            {safetyInfo && (
              <div className="rounded-xl bg-stone-100 p-4">
                <p className="whitespace-pre-line leading-relaxed text-stone-800">{safetyInfo}</p>
                <p className="mt-3 text-xs text-stone-500">
                  This summary is written by AI and can be wrong or out of date. Check your
                  government's travel advice before you book.
                </p>
              </div>
            )}
          </div>
        </div>
      </Modal>

      {/* Cancellation policy */}
      <ModalCancellation isOpen={openCancellationModal} onClose={() => {
        setOpenCancellationModal(false);
      }}>
        <div className={modalPanel}>
          <h2 className={modalHeading}>Cancellation Policy</h2>
          <p className="mt-2 font-medium text-stone-800">
            We understand that plans can change at the last minute. But we have to comply with our partners' policies.
          </p>
          <dl className="mt-5 space-y-4 text-sm leading-relaxed text-stone-600">
            <div>
              <dt className="font-semibold text-stone-900">Third-Party Alignment</dt>
              <dd>Explicitly states that funds are held and managed according to the specific policies of the partnered hosts or retreat centers.</dd>
            </div>
            <div>
              <dt className="font-semibold text-stone-900">Guest Responsibility</dt>
              <dd>Clarifies that guests are responsible for reviewing individual host terms before booking.</dd>
            </div>
            <div>
              <dt className="font-semibold text-stone-900">Financial Protection</dt>
              <dd>Includes a strong recommendation for travel insurance to cover potential losses due to partner-specific cancellation windows.</dd>
            </div>
          </dl>
          <Button className={`${modalButton} mt-6`} onClick={()=> window.open(CANCELLATION_POLICY_URL, '_blank')}>
            Open Policies
          </Button>
        </div>
      </ModalCancellation>

      {/* Retreat types */}
      <Modal isOpen={openTypesModal} onClose={() => {
        setOpenTypesModal(false);
      }}>
        <div className={modalPanel}>
          <h2 className={modalHeading}>Retreat Types</h2>
          <p className="mt-2 font-medium text-stone-800">
            Explore different types of retreats to find the perfect fit for your needs.
          </p>
          <dl className="mt-5 space-y-4 text-sm leading-relaxed text-stone-600">
            <div>
              <dt className="font-semibold text-stone-900">Wellness Retreats</dt>
              <dd>Focus on physical and mental well-being through yoga, meditation, and healthy living.</dd>
            </div>
            <div>
              <dt className="font-semibold text-stone-900">Guest Responsibility</dt>
              <dd>Clarifies that guests are responsible for reviewing individual host terms before booking.</dd>
            </div>
            <div>
              <dt className="font-semibold text-stone-900">Financial Protection</dt>
              <dd>Includes a strong recommendation for travel insurance to cover potential losses due to partner-specific cancellation windows.</dd>
            </div>
          </dl>
          <Button className={`${modalButton} mt-6`} onClick={()=> window.open(CANCELLATION_POLICY_URL, '_blank')}>
            Open Policies
          </Button>
        </div>
      </Modal>
    </div>
  );
}