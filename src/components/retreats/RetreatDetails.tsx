import React,{useEffect, useState, useRef} from 'react'
import { useParams, useNavigate } from 'react-router-dom';
import { collection, query, getDocs, orderBy, limit, startAfter,  where, and, or, endBefore, limitToLast, doc, documentId, updateDoc, serverTimestamp, Timestamp } from 'firebase/firestore';
import ImageModal from '../ImageModal.js';
import '../ImageModal.css';
import {db,storage, } from '../../firebase.js';
import { Button } from '../ui/button.js';
import Modal from '../Modal.js'
import ImageSlider from '../ImageSlider.js';
import { getAuth, onAuthStateChanged } from 'firebase/auth';
import {v4} from 'uuid';
import { getDownloadURL, listAll, ref, StorageReference, deleteObject, uploadBytes } from 'firebase/storage';
import { Card } from '../ui/card.js';
import emailjs from '@emailjs/browser';
import { useToast } from "@/hooks/use-toast";
import { AdapterDayjs } from '@mui/x-date-pickers/AdapterDayjs';
import { LocalizationProvider } from '@mui/x-date-pickers/LocalizationProvider';
import { DatePicker } from '@mui/x-date-pickers/DatePicker';
import dayjs, { Dayjs } from 'dayjs';
import stripe from 'stripe';
import StripeCheckout from 'react-stripe-checkout';
import { MapPin, Building2, CalendarDays, Camera, Pencil, Plane, Mail, ShieldCheck, Sparkles, Users, Leaf, ListChecks, Utensils, Check, X, BedDouble, ChevronDown, Coffee, Wifi, ExternalLink, Trash2, Upload, Package as PackageIcon } from 'lucide-react';
import { Input } from '../ui/input.js';
import cards from '../../assets/cards.png'
import visa from '../../assets/VISA-logo.png'
import amex from '../../assets/amex.png'
import mastercard from '../../assets/mastercard.png'
import discover from '../../assets/discover.png'
import Itinerary from './Itinerary.js';

/* -------------------------------------------------------------------------- */
/*  Presentation helpers (styling only – no data or payment logic lives here)  */
/* -------------------------------------------------------------------------- */

const STRIPE_KEY = 'pk_live_51UKjoV7aU9DNgnpHlTFTW847Ns2CVVSrOZ8XXVx5sgXrkZyaMIZdSw9jp3NmCDMWbNK9RMRogwH7lRLAKmHbSgaB009220tPJm';

const btnPrimary =
  'bg-lime-700 text-white hover:bg-lime-800 shadow-sm transition-colors';
const btnOutline =
  'border border-lime-700 bg-white text-lime-700 hover:bg-lime-50 transition-colors';
const inputCls =
  'w-full rounded-lg border border-stone-300 bg-white px-3 py-2 text-sm text-stone-900 shadow-sm focus:border-lime-700 focus:outline-none focus:ring-2 focus:ring-lime-700/20';
const labelCls = 'mb-1.5 block text-sm font-medium text-stone-700';
const fileCls =
  'block w-full text-sm text-stone-600 file:mr-3 file:cursor-pointer file:rounded-lg file:border-0 file:bg-lime-700 file:px-4 file:py-2 file:text-sm file:font-semibold file:text-white hover:file:bg-lime-800';

const RETREAT_TYPES: [string, string][] = [
  ['Adventure', 'Adventure'],
  ['Art', 'Art'],
  ['Ayurveda', 'Ayurveda'],
  ['Breathwork', 'Breathwork'],
  ['Chakras', 'Chakras'],
  ['Detox', 'Detox'],
  ['Energy', 'Energy Healing'],
  ['Horse', 'Horse Retreat'],
  ['Men', "Men's Retreat"],
  ['Meditation', 'Meditation'],
  ['Mens Retreat', 'Mens Retreat'],
  ['Martial Arts', 'Martial Arts'],
  ['Plant Medicine', 'Plant Medicine'],
  ['Shamanic Journey', 'Shamanic Journey'],
  ['Sound Healing', 'Sound Healing'],
  ['Spiritual', 'Spiritual'],
  ['Surfing', 'Surfing'],
  ['Views', 'Views'],
  ['Vegan', 'Vegan'],
  ['Yoga', 'Yoga'],
  ['Womens Retreat', "Women's Retreat"],
  ['Writing', 'Writing'],
];

const noContextMenu = (e: any) => e.preventDefault();

/* Cuts long text down to a short teaser, ending on a whole word. */
const shortText = (text: any, max = 60) => {
  const clean = String(text ?? '').replace(/\s+/g, ' ').trim();
  if (clean.length <= max) return clean;
  const cut = clean.slice(0, max);
  const lastSpace = cut.lastIndexOf(' ');
  return (lastSpace > max * 0.6 ? cut.slice(0, lastSpace) : cut).replace(/[\s.,;:–-]+$/, '') + '…';
};

const fmt = (v: any) => {
  const n = Number(v);
  return v !== '' && v != null && !isNaN(n) ? n.toLocaleString('en-US') : v ?? '';
};

function Section({ title, icon: Icon, children, className = '' }: any) {
  return (
    <section className={`rounded-2xl border border-stone-200 bg-white p-6 shadow-sm sm:p-8 ${className}`}>
      {title && (
        <h2 className="mb-5 flex items-center gap-2.5 font-serif text-2xl text-stone-900">
          {Icon && <Icon className="h-5 w-5 shrink-0 text-lime-700" aria-hidden="true" />}
          {title}
        </h2>
      )}
      {children}
    </section>
  );
}

/* Clamps long text and only shows the toggle when there is actually more to read. */
function ExpandableText({ children, lines = 3, className = '' }: any) {
  const [open, setOpen] = useState(false);
  const [overflowing, setOverflowing] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (el && !open) setOverflowing(el.scrollHeight > el.clientHeight + 1);
  }, [children, open]);

  const clamp = lines === 6 ? 'line-clamp-6' : 'line-clamp-3';

  return (
    <div className={className}>
      <div ref={ref} className={`whitespace-pre-line leading-relaxed text-stone-700 ${open ? '' : clamp}`}>
        {children}
      </div>
      {(overflowing || open) && (
        <button
          type="button"
          onClick={() => setOpen(!open)}
          aria-expanded={open}
          className="mt-2 inline-flex items-center gap-1 text-sm font-semibold text-lime-700 hover:text-lime-800"
        >
          {open ? 'Read less' : 'Read more'}
          <ChevronDown className={`h-4 w-4 transition-transform ${open ? 'rotate-180' : ''}`} aria-hidden="true" />
        </button>
      )}
    </div>
  );
}

function PersonCard({ role, name, about, image, children }: any) {
  return (
    <div className="flex flex-col items-center rounded-2xl border border-stone-200 bg-stone-50 p-6 text-center">
      {image ? (
        <img
          src={image}
          alt="Retreats Around The World"
          className="h-28 w-28 rounded-full object-cover shadow-md ring-4 ring-white"
          onContextMenu={noContextMenu}
        />
      ) : (
        <div className="flex h-28 w-28 items-center justify-center rounded-full bg-lime-100 font-serif text-3xl text-lime-800 ring-4 ring-white">
          {(name || '?').trim().charAt(0).toUpperCase()}
        </div>
      )}
      <p className="mt-4 text-xs font-semibold uppercase tracking-widest text-lime-700">{role}</p>
      <h3 className="mt-1 font-serif text-xl text-stone-900">{name}</h3>
      {about && <ExpandableText className="mt-3 text-sm">{about}</ExpandableText>}
      {children && <div className="mt-5 flex w-full flex-col gap-2">{children}</div>}
    </div>
  );
}

function Amenity({ icon: Icon, value, yes, no }: any) {
  const isYes = value === true || value === 'Yes';
  const isNo = value === false || value === 'No';
  if (!isYes && !isNo) return null;
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-medium ${
        isYes ? 'bg-lime-50 text-lime-800 ring-1 ring-lime-200' : 'bg-stone-100 text-stone-500'
      }`}
    >
      <Icon className="h-3.5 w-3.5" aria-hidden="true" />
      {isYes ? yes : no}
    </span>
  );
}

function RoomCard({ n, images, onImageClick, showPerNight, perNight, total, currency, description, breakfast, wifi, link, children }: any) {
  const shown = images.slice(0, 2);
  const extra = images.length - shown.length;
  return (
    <article className="overflow-hidden rounded-2xl border border-stone-200 bg-white shadow-sm">
      {shown.length > 0 && (
        <div className={`grid gap-1 ${shown.length > 1 ? 'grid-cols-2' : 'grid-cols-1'}`}>
          {shown.map((url: string, i: number) => (
            <button
              type="button"
              key={i}
              onClick={() => onImageClick(i)}
              className={`group relative overflow-hidden bg-stone-200 ${shown.length > 1 ? 'aspect-[4/3]' : 'aspect-[16/9]'}`}
            >
              <img
                src={url}
                alt="Retreats Around The World"
                className="absolute inset-0 h-full w-full object-cover transition duration-500 group-hover:scale-105"
                onContextMenu={noContextMenu}
              />
              {extra > 0 && i === shown.length - 1 && (
                <span className="absolute bottom-3 right-3 inline-flex items-center gap-1.5 rounded-full bg-black/60 px-3 py-1 text-xs font-medium text-white">
                  <Camera className="h-3.5 w-3.5" aria-hidden="true" />+{extra} more
                </span>
              )}
            </button>
          ))}
        </div>
      )}
      <div className="p-6">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-widest text-lime-700">Accommodation / Package {n}</p>
            <div className="mt-3 flex flex-wrap gap-2">
              <Amenity icon={Coffee} value={breakfast} yes="Breakfast included" no="No breakfast" />
              <Amenity icon={Wifi} value={wifi} yes="Wi-Fi" no="No Wi-Fi" />
            </div>
          </div>
          <div className="text-right">
            <p className="font-serif text-3xl text-stone-900">
              ${fmt(total)} <span className="font-sans text-sm text-stone-500">{currency}</span>
            </p>
            <p className="text-xs text-stone-500">total for this option</p>
            {showPerNight && (
              <p className="mt-1 text-sm text-stone-600">
                ${fmt(perNight)} {currency} / night
              </p>
            )}
          </div>
        </div>
        {description && <ExpandableText className="mt-4">{description}</ExpandableText>}
        <div className="mt-5 flex flex-wrap items-center gap-4">
          {children}
          {link && (
            <a
              href={link}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-lime-700 hover:text-lime-800 hover:underline"
            >
              View this room <ExternalLink className="h-4 w-4" aria-hidden="true" />
            </a>
          )}
        </div>
      </div>
    </article>
  );
}

function PackageCard({ name, price, currency, description, children }: any) {
  const hasPrice = Number(price) > 0;
  return (
    <article className="rounded-2xl border border-stone-200 bg-white p-6 shadow-sm">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <h3 className="min-w-0 break-words font-serif text-2xl text-stone-900">{name}</h3>
        <div className="text-right">
          {hasPrice ? (
            <>
              <p className="font-serif text-3xl text-stone-900">
                ${fmt(price)} <span className="font-sans text-sm text-stone-500">{currency}</span>
              </p>
              <p className="text-xs text-stone-500">for this package</p>
            </>
          ) : (
            <p className="text-sm text-stone-500">Inquire for pricing</p>
          )}
        </div>
      </div>
      {description && <ExpandableText className="mt-4">{description}</ExpandableText>}
      {children && <div className="mt-5 flex flex-wrap items-center gap-4">{children}</div>}
    </article>
  );
}

/* ----------------------------- Edit-form helpers ---------------------------- */

function Field({ label, hint, children }: any) {
  return (
    <div>
      <label className={labelCls}>{label}</label>
      {children}
      {hint && <p className="mt-1 text-xs text-stone-500">{hint}</p>}
    </div>
  );
}

function EditGroup({ title, children }: any) {
  return (
    <fieldset className="min-w-0 space-y-4 rounded-xl border border-stone-200 bg-stone-50 p-5">
      {title && <legend className="px-2 font-serif text-lg text-stone-900">{title}</legend>}
      {children}
    </fieldset>
  );
}

function YesNoSelect({ value, onChange, placeholder = true }: any) {
  return (
    <select className={inputCls} value={value} onChange={onChange}>
      {placeholder && <option value="">Select value</option>}
      <option value="No">No</option>
      <option value="Yes">Yes</option>
    </select>
  );
}

function EditableImages({ images, onDelete }: any) {
  if (!images || images.length === 0) return null;
  return (
    <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
      {images.map((url: string, i: number) => (
        <div key={i} className="group relative aspect-[4/3] overflow-hidden rounded-lg border border-stone-200 bg-stone-200">
          <img
            src={url}
            alt="Retreats Around The World"
            className="absolute inset-0 h-full w-full object-cover"
            onContextMenu={noContextMenu}
          />
          <button
            type="button"
            onClick={() => onDelete(url)}
            className="absolute right-2 top-2 inline-flex items-center gap-1 rounded-full bg-white/95 px-2.5 py-1 text-xs font-semibold text-red-700 shadow hover:bg-red-50"
          >
            <Trash2 className="h-3.5 w-3.5" aria-hidden="true" /> Delete
          </button>
        </div>
      ))}
    </div>
  );
}

function ImageUploader({ label, onPick, onUpload }: any) {
  return (
    <Field label={label}>
      <div className="flex flex-wrap items-center gap-3">
        <input type="file" className={`${fileCls} max-w-xs`} onChange={onPick} />
        <Button type="button" onClick={onUpload} className={btnPrimary}>
          <Upload className="mr-1.5 h-4 w-4" aria-hidden="true" /> Upload
        </Button>
      </div>
    </Field>
  );
}

function PersonEditor({ title, question, exists, onToggle, firstName, onFirstName, lastName, onLastName, about, onAbout, images, onDelete, onPick, onUpload }: any) {
  return (
    <EditGroup title={title}>
      <Field label={question}>
        <YesNoSelect value={exists ? 'Yes' : 'No'} onChange={onToggle} placeholder={false} />
      </Field>
      {exists && (
        <>
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="First name">
              <input type="text" className={inputCls} value={firstName ?? ''} onChange={onFirstName} />
            </Field>
            <Field label="Last name">
              <input type="text" className={inputCls} value={lastName ?? ''} onChange={onLastName} />
            </Field>
          </div>
          <Field label={`About ${title.toLowerCase()}`}>
            <textarea rows={4} className={inputCls} placeholder="Write a short bio..." value={about ?? ''} onChange={onAbout} />
          </Field>
          <EditableImages images={images.slice(0, 1)} onDelete={onDelete} />
          <ImageUploader label={`Upload a new photo for ${title.toLowerCase()}`} onPick={onPick} onUpload={onUpload} />
        </>
      )}
    </EditGroup>
  );
}

function RoomEditor({ n, description, onDescription, perNight, onPerNight, total, onTotal, breakfast, onBreakfast, images, onDelete, onPick, onUpload }: any) {
  return (
    <EditGroup title={`Accommodation ${n} / Package ${n}`}>
      <Field label="Description">
        <textarea
          rows={4}
          className={inputCls}
          placeholder={`Write about accommodation ${n} / package ${n}`}
          value={description ?? ''}
          onChange={onDescription}
        />
      </Field>
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Price per night" hint="Numbers only – no $ or £ sign.">
          <input type="text" className={inputCls} value={perNight} onChange={onPerNight} />
        </Field>
        <Field label="Total retreat price for this option" hint="Numbers only – no $ or £ sign.">
          <input type="text" className={inputCls} value={total} onChange={onTotal} />
        </Field>
      </div>
      <Field label="Breakfast included">
        <YesNoSelect value={breakfast ?? ''} onChange={onBreakfast} />
      </Field>
      <EditableImages images={images} onDelete={onDelete} />
      <ImageUploader label={`Add photos for accommodation ${n} / package ${n}`} onPick={onPick} onUpload={onUpload} />
    </EditGroup>
  );
}



function RetreatDetails() {
     const params = useParams()
     const slug= params.slug
    const auth=getAuth()
     const [formData, setFormData] = useState({
      user_name:"",
      user_email:"",
      user_message:""
     })
      const [message, setMessage] = useState("");
      const [expanded, setExpanded] = useState(false);
      const [expanded1, setExpanded1] = useState(false);
      const [expandedHost2, setExpandedHost2] = useState(false);
      const [expandedItinerary, setExpandedItinerary] = useState(false);
      const [expandedHost3, setExpandedHost3] = useState(false);
      const [expandedKind, setExpandedKind] = useState(false);
    const [inquiryModal, setInquiryModal] = useState(false);
    const [openSomething, setOpenSomething] = useState(false);
    const [openSomething1, setOpenSomething1] = useState(false);
    const [openSomething2, setOpenSomething2] = useState(false);
    const [openSomething3, setOpenSomething3] = useState(false);
    const [openSomething4, setOpenSomething4] = useState(false)
    const [isChecked, setIsChecked] = useState(false);
    const [changingDate, setChangingDate] =useState(false)
    const [host3Exists, setHost3Exists] = useState(false)
    const [host4Exists, setHost4Exists] = useState(false)
    const [host4FirstName, setHost4FirstName] = useState("")
    const [host4LastName, setHost4LastName] = useState("")
    const [host5Exists, setHost5Exists] = useState(false)
    const [host5FirstName, setHost5FirstName] = useState("")
    const [host5LastName, setHost5LastName] = useState("")
    const [aboutHost5, setAboutHost5] = useState("")
    const [chefExists, setChefExists] = useState(false)
    const [chefFirstName, setChefFirstName] = useState("")
    const [chefLastName, setChefLastName] = useState("")
    const [aboutChef, setAboutChef] = useState("")
    const [aboutHost4, setAboutHost4] = useState("")
    const [readMoreChef, setReadMoreChef] = useState(false)
    const [retreatName, setRetreatName] = useState("");
    const [messageToHost, setMessageToHost] = useState("");
    const [imageFirst, setFirstImage] = useState("")
    const [flightIncluded, setFlightIncluded] = useState("")
    const [airportPickup, setAirportPickup] = useState("")
    const [imageList, setImageList] = useState([]);
    const [currentUser, setCurrentUser] = useState("")
    const [centerName, setCenterName] = useState("")
    const [hostIsUser, setHostIsUser] = useState(false)
    const [host2Exists, setHost2Exists] = useState(false)
    const [hostId, setHostId] = useState("");
    const [currency, setCurrency] = useState("")
    const [imageUpload, setImageUpload] = useState(null);
    const [startDate, setStartDate] = useState(null)
    const [endDate, setEndDate] = useState(null)
    const [message1, setMessage1] = useState("");
    const [message2, setMessage2] = useState("");
    const [message3, setMessage3] = useState("");
    const [retreatAddress, setRetreatAddress] = useState("");
    const [hostLastName, setHostLastName] = useState("");
    const [hostFirstName, setHostFirstName] = useState("");
    const [host2FirstName, setHost2FirstName] = useState("")
    const [host2LastName, setHost2LastName] = useState("")
    const [host3FirstName, setHost3FirstName] = useState("")
    const [host3LastName, setHost3LastName] = useState("")
    const [readMoreKind, setReadMoreKind] = useState(false)
    const [included, setIncluded] = useState("")
    const [notIncluded, setNotIncluded] = useState("")
    
    const [aboutHost2, setAboutHost2] = useState("")
    const [readMoreHost2, setReadMoreHost2] = useState(false)
    const [aboutHost3, setAboutHost3] = useState("")
    const [nameOfCity, setNameOfCity] = useState("");
    const [imageListHost2, setImageListHost2] = useState([])
    const [month, setMonth] = useState("");
    const [editModal, setEditModal] = useState(false);
    const [country, setCountry] = useState("");
    const [aboutFood, setAboutFood] = useState("")
    const [foodPic, setFoodPic] = useState("")
    const [year,setYear] = useState("")
    const [readMoreFood, setReadMoreFood] = useState(false)
    const [city, setCity] = useState("");
  const [value, setValue] = React.useState<Dayjs | null>();

  const [yearRound,setYearRound]= useState(false)

  /**Type of Retreat */
     const [type1, setType1] = useState("")
     const [type2, setType2] = useState("")
     const [type3, setType3] = useState("")
     const [extraType, setExtraType] = useState("")
     const [readMoreCity, setReadMoreCity] = useState(false)

  /**Welcome Message */
  const [welcomeMessage, setWelcomeMessage] = useState("")
     
    
    const [hostPic, setHostPic] = useState(""); 
    const [openImageModal, setOpenImageModal] = useState(false);
    const [price, setPrice] = useState(0);
    const [guestEmail, setGuestEmail] = useState("");
    const [startAt, setStartAt] = useState(null);
    const [endAt, setEndAt] = useState(null);
    const [kind, setKind] = useState("");
    const [nearestAirport, setNearestAirport] = useState("")
    const [allRetreats, setAllRetreats] = useState([]);
    const [imageListHost3, setImageListHost3]= useState([])
    const [imageListHost4, setImageListHost4] = useState([])
    const [imageListHost5, setImageListHost5] = useState([])
    const [imageListHost6, setImageListHost6] = useState([])
    const [documentId, setDocumentId] = useState("");
    const [retreatType, setRetreatType] = useState(""); 
    const [hostEmail, setHostEmail] = useState("");
    const [cityPic, setCityPic] = useState("");
    const [imageListChef, setImageListChef] = useState([])
    const [currentIndex, setCurrentIndex] = useState(0)

    const [linkRoom1, setLinkRoom1] = useState("")

    const [deposit,setDeposit] = useState(0.0)
    const [policies, setPolicies] = useState("")
  
                 /**Accomodations */

                 /**Room 1 */
    const [imageListRoom1, setImageListRoom1] = useState([])
    const [accommodation1,setAccommodation1] = useState("")
    const [priceRoom1, setPriceRoom1] = useState(0.0)
    const [totalPriceRoom1, setTotalPriceRoom1] = useState(0.0)
    const [room1Exists, setRoom1Exists] = useState(false)
    const [includesRoom1Breakfast, setIncludesRoom1Breakfast] = useState("")
    const [includesWifiRoom1, setIncludesWifiRoom1] = useState(false)


    /**Room 2 */
      const [totalPriceRoom2, setTotalPriceRoom2] = useState(0.0)
      const [room2Exists, setRoom2Exists]= useState(false)
      const [imageListRoom2, setImageListRoom2] = useState([])
      const [accommodation2,setAccommodation2] = useState("")
      const [priceRoom2, setPriceRoom2] = useState(0.0)
      const [includesRoom2Breakfast, setIncludesRoom2Breakfast] = useState("")
      const [includesWifiRoom2, setIncludesWifiRoom2] = useState(false)



 const [pricePerNightRoom1, setPricePerNightRoom1] = useState(false)
  const [pricePerNightRoom2, setPricePerNightRoom2] = useState(false)
  const [pricePerNightRoom3, setPricePerNightRoom3] = useState(false)
  const [pricePerNightRoom4, setPricePerNightRoom4] = useState(false)
  const [pricePerNightRoom5, setPricePerNightRoom5] = useState(false)

   
  /**Room 3 */
     const [totalPriceRoom3, setTotalPriceRoom3] = useState(0.0)
     const [room3Exists, setRoom3Exists] = useState(false)
     const [includesWifiRoom3, setIncludesWifiRoom3] = useState(false)
    const [priceRoom3, setPriceRoom3] = useState(0.0)
    const [imageListRoom3, setImageListRoom3] = useState([])
    const [accommodation3,setAccommodation3] = useState("")
    const [includesRoom3Breakfast, setIncludesRoom3Breakfast] = useState("")






  /**Room4 */
    const [totalPriceRoom4, setTotalPriceRoom4] = useState(0.0)
    const [room4Exists, setRoom4Exists] = useState(false)
    const [includesWifiRoom4, setIncludesWifiRoom4] = useState(false)
    const [priceRoom4, setPriceRoom4] = useState(0.0)
    const [imageListRoom4, setImageListRoom4] = useState([])
    const [accommodation4, setAccommodation4] = useState("")
    const [includesRoom4Breakfast, setIncludesRoom4Breakfast] = useState("")


   /**Host 6 */
   const [host6Exists, setHost6Exists] = useState(false)
   const [host6FirstName, setHost6FirstName] = useState("")
    const [host6LastName, setHost6LastName] = useState("")
    const [aboutHost6, setAboutHost6] = useState("")




  /***Room5 */
    const [imageListRoom5, setImageListRoom5] = useState([])
    const [priceRoom5, setPriceRoom5] = useState(0.0)
    const [room5Exists, setRoom5Exists] = useState(false)
    const [totalPriceRoom5, setTotalPriceRoom5] = useState(0.0)
    const [includesRoom5Breakfast, setIncludesRoom5Breakfast] = useState("")
     const [accommodation5, setAccommodation5] = useState("")
    const [includesWifiRoom5, setIncludesWifiRoom5] = useState(false)

  const[itinerary, setItinerary] = useState("")

   const [openSomething5, setOpenSomething5] = useState(false)

  /***Room6 */
    const [imageListRoom6, setImageListRoom6] = useState([])
    const [priceRoom6, setPriceRoom6] = useState(0.0)
    const [room6Exists, setRoom6Exists] = useState(false)
    const [totalPriceRoom6, setTotalPriceRoom6] = useState(0.0)
    const [includesRoom6Breakfast, setIncludesRoom6Breakfast] = useState("")
    const [accommodation6, setAccommodation6] = useState("")
    const [includesWifiRoom6, setIncludesWifiRoom6] = useState(false)
    const [pricePerNightRoom6, setPricePerNightRoom6] = useState(false)
    const [openSomething6, setOpenSomething6] = useState(false)

  /***Packages 1-6: only the ones the host switched on */
    const [packages, setPackages] = useState<any[]>([])

    const [read, setRead] = useState(false)
    const [imageIndex, setImageIndex] = useState(0)
   
    const handleReadMoreClick = () => {
    setReadMoreFood(!readMoreFood);
    }
   const handleReadMoreChefClick = () => {
    setReadMoreChef(!readMoreChef);
  }
   const Message = ({ message }) => (
  <section>
    <p>{message}</p>
  </section>
);
 const makePayment=(token, option?: any)=>{
  // `option` is the package (or deposit) the client picked. Its amount replaces
  // the default retreat price so the server charges what the Stripe popup showed.
  const body ={
    token, 
    bookRetreat: option
      ? {
          ...bookRetreat,
          email: bookRetreat.email || token?.email || guestEmail,
          price: option.amount,
          packageNumber: option.packageNumber,
          roomNumber: option.roomNumber ?? null,
          optionType: option.optionType,
          packageName: option.label,
          isDeposit: option.isDeposit,
          currency: currency,
        }
      : bookRetreat
  }
  const headers ={
    "Content-Type": "application/json",
    
  }
  return fetch(`https://retreat-server-cc2646f08902.herokuapp.com/book-retreat`,{
    method:"POST",
    headers: {
    'Content-Type': 'application/json',
  },
    body:JSON.stringify(body)
  }).then(response =>{
    console.log("RESPONSE", response)
    const {status} = response;
    console.log('STATUS', status)
  }).catch(error => console.log())

 }
    const [bookRetreat, setBookRetreat] = useState({
            name:"Retreat Name",
            email:"Customer Email",
            price:0,
           productBy:"Host Name",
             retreatId:0,
             hostId:0,    
           })

    const [emailHostModal, setEmailHostModal] = useState(false);
 const toDateOnlyTimestamp=(e)=>{
     return Timestamp.fromDate(new Date(Date.UTC(e.year(), e.month(), e.date(), 12)));
  }

  const startAtDate=(e)=>{
     const timestamp = toDateOnlyTimestamp(e);
     setMonth(e.format('MMMM'))
     setYear(e.format('YYYY'))
     setStartDate(timestamp)
  }

  const startRetreatDate=(e)=>{
     const timestamp = toDateOnlyTimestamp(e);
     setMonth(e.format('MMMM'))
     setYear(e.format('YYYY'))
     setStartDate(timestamp)
  }
   const endAtDate=(e)=>{
     setEndDate(toDateOnlyTimestamp(e))
  }

  const endRetreatDate=(e)=>{
     setEndDate(toDateOnlyTimestamp(e))
  }
 const MS_PER_DAY = 1000 * 60 * 60 * 24;

const nights =
  startAt && endAt
    ? Math.round((endAt.toDate().getTime() - startAt.toDate().getTime()) / MS_PER_DAY)
    : 0;
const days = nights + 1;

 const checkDate=(event)=>{
     if(event.target.checked){
       setIsChecked(event.target.checked);
       setChangingDate(true)
     }
     else{
      setIsChecked(false)
      setChangingDate(false)
     }

 }
   const doesHost2Exist=(e)=>{
    if(e.target.value=="Yes"){
    setHost2Exists(true)
  }
  else if(e.target.value =="No"){
    setHost2Exists(false)
  }
  else{
    setHost2Exists(false)
  }
}
const doesHost3Exist=(e)=>{
    if(e.target.value=="Yes"){
    setHost3Exists(true)
  }
  else if(e.target.value =="No"){
    setHost3Exists(false)
  }
  else{
    setHost3Exists(false)
  }
}
const doesHost4Exist=(e)=>{
    if(e.target.value=="Yes"){
    setHost4Exists(true)
  }
  else if(e.target.value =="No"){
    setHost4Exists(false)
  }
  else{
    setHost4Exists(false)
  }
}
const doesChefExist =(e) =>{
  if(e.target.value=="Yes"){
    setChefExists(true)
  }
  else if(e.target.value =="No"){
    setChefExists(false)
  }
  else{
    setChefExists(false)
  }
}
const handleReadMoreKindClick = () => {
    setReadMoreKind(!readMoreKind);
  }
 const deleteImageHost2=(url)=>{
         event.preventDefault()
         const imageRef2 = ref(storage, url);
         deleteObject(imageRef2).then(() => {
           setImageListHost2((prev)=>prev.filter((imageUrl)=>imageUrl!==url));
         }).catch((error) => {

           console.error("Error deleting image: ", error);
         });
      }
       const deleteImageHost3=(url)=>{
         event.preventDefault()
         const imageRef2 = ref(storage, url);
         deleteObject(imageRef2).then(() => {
           setImageListHost3((prev)=>prev.filter((imageUrl)=>imageUrl!==url));
         }).catch((error) => {

           console.error("Error deleting image: ", error);
         });
      }
       const deleteImageHost4=(url)=>{
         event.preventDefault()
         const imageRef2 = ref(storage, url);
         deleteObject(imageRef2).then(() => {
           setImageListHost4((prev)=>prev.filter((imageUrl)=>imageUrl!==url));
         }).catch((error) => {

           console.error("Error deleting image: ", error);
         });
      }
      const deleteImageChef=(url)=>{
         event.preventDefault()
         const imageRef2 = ref(storage, url);
         deleteObject(imageRef2).then(() => {
           setImageListChef((prev)=>prev.filter((imageUrl)=>imageUrl!==url));
         }).catch((error) => {

           console.error("Error deleting image: ", error);
         });
      }

 const pricing1 =(event)=>{
    const doubleValueFloat = parseFloat(event.target.value);
    setPriceRoom1(doubleValueFloat)

   }
    const pricing2 =(event)=>{
    const doubleValueFloat = parseFloat(event.target.value);
    setPriceRoom2(doubleValueFloat)

   }
      const pricing3 =(event)=>{
    const doubleValueFloat = parseFloat(event.target.value);
    setPriceRoom3(doubleValueFloat)

   }
    const pricing4 =(event)=>{
    const doubleValueFloat = parseFloat(event.target.value);
    setPriceRoom4(doubleValueFloat)

   }
   const pricing5= (event) =>{
    const doubleValueFloat = parseFloat(event.target.value);
    setPriceRoom5(doubleValueFloat)
   }
 const newPrice =(event)=>{
    const doubleValueFloat = parseFloat(event.target.value);
    setPrice(doubleValueFloat)

   }
   const airport=(event) =>{
    setNearestAirport(event.target.value)
   }
 
    const form = useRef();
    const [loggedIn, setLoggedIn] = useState(false)
      const [retreatId, setRetreatId] = useState(0);
      const [active, setActive] = useState(0);
    const [notLogged, setNotLogged] = useState(false)
    console.log("User id in retreat details is", hostId)
    console.log("Retreat id in retreat details is", retreatId)
const navigate = useNavigate();
const uploadImage=(e)=>{
        e.preventDefault();
       // Create a root reference
       console.log("Upload Image");
       if(imageUpload == null) return;
       
       
       const imageRef = ref(storage, `/retreatimages/${retreatId}/${imageUpload.name+v4()}`);
       uploadBytes(imageRef, imageUpload).then((snapshot)=>{
         getDownloadURL(snapshot.ref).then((url)=>{
           setImageList((prev)=>[...prev, url]);
         }
         );
       });
       console.log("imageList", imageList);
   
     }
     const uploadImageHost2=(e)=>{
        e.preventDefault();
       // Create a root reference
       console.log("Upload Image");
       if(imageUpload == null) return;
       
       
       const imageHost2Ref = ref(storage, `/retreatimages/host2/${retreatId}/${imageUpload.name+v4()}`);
       uploadBytes(imageHost2Ref, imageUpload).then((snapshot)=>{
         getDownloadURL(snapshot.ref).then((url)=>{
           setImageListHost2((prev)=>[...prev, url]);
         }
         );
       });
   
     }
      const uploadImageHost3=(e)=>{
        e.preventDefault();
       // Create a root reference
       console.log("Upload Image");
       if(imageUpload == null) return;
       
       
       const imageHost3Ref = ref(storage, `/retreatimages/host3/${retreatId}/${imageUpload.name+v4()}`);
       uploadBytes(imageHost3Ref, imageUpload).then((snapshot)=>{
         getDownloadURL(snapshot.ref).then((url)=>{
           setImageListHost3((prev)=>[...prev, url]);
         }
         );
       });
      }
       const uploadImageHost4=(e)=>{
        e.preventDefault();
       // Create a root reference
       console.log("Upload Image");
       if(imageUpload == null) return;
       
       
       const imageHost4Ref = ref(storage, `/retreatimages/host4/${retreatId}/${imageUpload.name+v4()}`);
       uploadBytes(imageHost4Ref, imageUpload).then((snapshot)=>{
         getDownloadURL(snapshot.ref).then((url)=>{
           setImageListHost4((prev)=>[...prev, url]);
         }
         );
       });
      }
     
      const uploadImageRoom1=(e)=>{
                  e.preventDefault();
                 // Create a root reference
                 console.log("Upload Image");
                 if(imageUpload == null) return;
                 
                 
                 const imageRef1 = ref(storage, `/retreatimages/room1/${retreatId}/${imageUpload.name+v4()}`);
                 uploadBytes(imageRef1, imageUpload).then((snapshot)=>{
                   getDownloadURL(snapshot.ref).then((url)=>{
                     setImageListRoom1((prev)=>[...prev, url]);
                   }
                   );
                 });
             
               }
        const uploadImageRoom2=(e)=>{
                  e.preventDefault();
                 // Create a root reference
                 console.log("Upload Image");
                 if(imageUpload == null) return;
                 
                 
                 const imageRef1 = ref(storage, `/retreatimages/room2/${retreatId}/${imageUpload.name+v4()}`);
                 uploadBytes(imageRef1, imageUpload).then((snapshot)=>{
                   getDownloadURL(snapshot.ref).then((url)=>{
                     setImageListRoom2((prev)=>[...prev, url]);
                   }
                   );
                 });
             
               }
                  const uploadImageRoom3=(e)=>{
                  e.preventDefault();
                 // Create a root reference
                 console.log("Upload Image");
                 if(imageUpload == null) return;
                 
                 
                 const imageRef1 = ref(storage, `/retreatimages/room3/${retreatId}/${imageUpload.name+v4()}`);
                 uploadBytes(imageRef1, imageUpload).then((snapshot)=>{
                   getDownloadURL(snapshot.ref).then((url)=>{
                     setImageListRoom3((prev)=>[...prev, url]);
                   }
                   );
                 });
             
               }
                    const uploadImageRoom4=(e)=>{
                  e.preventDefault();
                 // Create a root reference
                 console.log("Upload Image");
                 if(imageUpload == null) return;
                 
                 
                 const imageRef4 = ref(storage, `/retreatimages/room4/${retreatId}/${imageUpload.name+v4()}`);
                 uploadBytes(imageRef4, imageUpload).then((snapshot)=>{
                   getDownloadURL(snapshot.ref).then((url)=>{
                     setImageListRoom4((prev)=>[...prev, url]);
                   }
                   );
                 });
             
               }
               const uploadImageRoom5=(e)=>{
                  e.preventDefault();
                 // Create a root reference
                 console.log("Upload Image");
                 if(imageUpload == null) return;
                 
                 
                 const imageRef5 = ref(storage, `/retreatimages/room5/${retreatId}/${imageUpload.name+v4()}`);
                 uploadBytes(imageRef5, imageUpload).then((snapshot)=>{
                   getDownloadURL(snapshot.ref).then((url)=>{
                     setImageListRoom5((prev)=>[...prev, url]);
                   }
                   );
                 });
             
               }
                   
                   
                     const uploadImageChef=(e)=>{
                  e.preventDefault();
                 // Create a root reference
                 console.log("Upload Image");
                 if(imageUpload == null) return;
                 
                 
                 const imageRef1 = ref(storage, `/retreatimages/chef/${retreatId}/${imageUpload.name+v4()}`);
                 uploadBytes(imageRef1, imageUpload).then((snapshot)=>{
                   getDownloadURL(snapshot.ref).then((url)=>{
                     setImageListChef((prev)=>[...prev, url]);
                   }
                   );
                 });
             
               }
  const priceTotalRoom1=(event) =>{
     const doubleValueFloat = parseFloat(event.target.value);
    setTotalPriceRoom1(doubleValueFloat)
   }
   const priceTotalRoom2=(event) =>{
     const doubleValueFloat = parseFloat(event.target.value);
    setTotalPriceRoom2(doubleValueFloat)
   }
    const priceTotalRoom3=(event) =>{
     const doubleValueFloat = parseFloat(event.target.value);
    setTotalPriceRoom3(doubleValueFloat)
   }
       const priceTotalRoom4=(event) =>{
     const doubleValueFloat = parseFloat(event.target.value);
    setTotalPriceRoom4(doubleValueFloat)
   }
const passImageUrl=(i)=>{
  setImageIndex(i)
  setOpenSomething(true)
}
const passImageUrl1=(i)=>{
  setImageIndex(i)
  setOpenSomething1(true)
}
const passImageUrl2=(i)=>{
  setImageIndex(i)
  setOpenSomething2(true)
}
const passImageUrl3=(i)=>{
  setImageIndex(i)
  setOpenSomething3(true)
}
const passImageUrl4=(i)=>{
  setImageIndex(i)
  setOpenSomething4(true)
}
const passImageUrl5=(i)=>{
  setImageIndex(i)
  setOpenSomething5(true)
}
const passImageUrl6=(i)=>{
  setImageIndex(i)
  setOpenSomething6(true)
}
const readMore =()=>{
  setRead(!setRead)
}
const saveChanges=(e)=>{
     e.preventDefault()
      const type = [type1, type2, type3].concat(extraType).filter(Boolean);

      const docRef = doc(db, "retreats", documentId);
        updateDoc(docRef, { 
      name:retreatName,
      address:retreatAddress,
      kind:kind,
      type1: type,
      host2Exists:host2Exists,
      host3Exists:host3Exists,
      host4Exists:host4Exists,
      host2FirstName:host2FirstName,
      host2LastName:host2LastName,
      aboutHost2:aboutHost2,
      host3FirstName:host3FirstName,
      host3LastName:host3LastName,
      aboutHost3:aboutHost3,
      host4FirstName:host4FirstName,
      host4LastName:host4LastName,
      aboutHost4:aboutHost4,
      chefExists:chefExists,
      chefFirstName:chefFirstName,
      chefLastName:chefLastName,
      aboutChef:aboutChef,
      location:country,
      year:year,
      month:month,
      price:price,
      city:city,
      nearestAirport:nearestAirport,
      createdAt: serverTimestamp(),
      // Keep the existing dates unless new ones were picked in the edit form
      startAt:startDate ?? startAt,
      endAt:endDate ?? endAt,
      message1:message1,
      message2:message2,
      message3:message3,
      accommodation1:accommodation1,
      accommodation2:accommodation2,
      accommodation3:accommodation3,
      accommodation4:accommodation4,
      priceRoom1:priceRoom1,
      priceRoom2:priceRoom2,
      priceRoom3:priceRoom3,
      priceRoom4:priceRoom4,
      totalPriceRoom1: totalPriceRoom1,
      totalPriceRoom2: totalPriceRoom2,
      totalPriceRoom3:totalPriceRoom3,
      totalPriceRoom4:totalPriceRoom4,
      includesRoom1Breakfast:includesRoom1Breakfast,
      includesRoom2Breakfast:includesRoom2Breakfast,
      includesRoom3Breakfast:includesRoom3Breakfast,
      includesRoom4Breakfast:includesRoom4Breakfast,
      includesWifiRoom1:includesWifiRoom1,
      includesWifiRoom2:includesWifiRoom2,
      includesWifiRoom3:includesWifiRoom3,
      includesWifiRoom4:includesWifiRoom4,
      retreatCenterName:centerName,
      airportPickup:airportPickup,
      flightIncluded:flightIncluded,
      


          
     });
     setEditModal(false)
}
const closeEmailHostModal =()=>{
  setEmailHostModal(false)
}
const closeNotLogged=()=>{
  setNotLogged(false)
}

const handleReadMoreHost2Click =()=>{
  setReadMoreHost2(!readMoreHost2)
}

    const { toast } = useToast();
const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };
 
  const handleReadMoreCityClick = () => {
    setReadMoreCity(!readMoreCity);
  }


const delImgEdit=(url)=>{
          event.preventDefault()

    const imageRef = ref(storage, url);
       deleteObject(imageRef).then(() => {
         setImageList((prev)=>prev.filter((imageUrl)=>imageUrl!==url));
       }).catch((error) => {
         console.error("Error deleting image: ", error);
       });
}
const delImgEditRoom1=(url)=>{
          event.preventDefault()

    const imageRef = ref(storage, url);
       deleteObject(imageRef).then(() => {
         setImageListRoom1((prev)=>prev.filter((imageUrl)=>imageUrl!==url));
       }).catch((error) => {
         console.error("Error deleting image: ", error);
       });
}
const delImgEditRoom2=(url)=>{
          event.preventDefault()

    const imageRef = ref(storage, url);
       deleteObject(imageRef).then(() => {
         setImageListRoom2((prev)=>prev.filter((imageUrl)=>imageUrl!==url));
       }).catch((error) => {
         console.error("Error deleting image: ", error);
       });
}
const delImgEditRoom3=(url)=>{
          event.preventDefault()

    const imageRef = ref(storage, url);
       deleteObject(imageRef).then(() => {
         setImageListRoom3((prev)=>prev.filter((imageUrl)=>imageUrl!==url));
       }).catch((error) => {
         console.error("Error deleting image: ", error);
       });
}
const delImgEditRoom4=(url)=>{
          event.preventDefault()

    const imageRef = ref(storage, url);
       deleteObject(imageRef).then(() => {
         setImageListRoom4((prev)=>prev.filter((imageUrl)=>imageUrl!==url));
       }).catch((error) => {
         console.error("Error deleting image: ", error);
       });
}
const delImgHost2=(url)=>{
    const imageRef = ref(storage, url);
       deleteObject(imageRef).then(() => {
         setImageListHost2((prev)=>prev.filter((imageUrl)=>imageUrl!==url));
       }).catch((error) => {
         console.error("Error deleting image: ", error);
       });
}

const sendEmail=()=>{
  fetch('http://localhost:3000/send-email-host', {
                                   method: 'POST',
                                  headers: {
                                  'Content-Type': 'application/json',

                     },
                              body:JSON.stringify({ name: "Admin", email:`${hostEmail}`, content: `Someone wants to attend your retreat Retreat id number. Person email address is ${guestEmail}` }), 
                              
               })
}
const viewAllPhotos=(i)=>{
  setImageIndex(i)
  setOpenImageModal(true)
  
}
const handleSubmit=(e: React.FormEvent)=>{
    e.preventDefault();

    emailjs
      .sendForm('service_9u700we', 'template_slv7qow', form.current, {
        publicKey: 'iYI6t4bT28fP2liFc',
      })
      .then(
        () => {

          console.log('SUCCESS!');
          setInquiryModal(false)
        },
        (error) => {
          console.log('FAILED...', error.text);
        },
      );
          toast({
      title: "Inquiry Submitted",
      description: `Thank you for your interest in ${retreatName} in ${country}. We will get back to you soon!` ,
    });
    // Reset form
   
                    }
useEffect(()=>{
 window.scrollTo(0,0)
          onAuthStateChanged(auth, (user) => {
  if (user) {
    
    setLoggedIn(true)
    setGuestEmail(user.email)
    if(user.uid ==hostId){
      setHostIsUser(true)
    }
    else if(user.uid=="YWdPgFJPDHNzTlqZbhqupE4D9j62"){
      setHostIsUser(true)
    }
    else{
      setHostIsUser(false)
    }
  } else {
    setLoggedIn(false)
    console.log("User is logged out");
  }
});
// Check to see if this is a redirect back from Checkout
    const queryStripe = new URLSearchParams(window.location.search);

    if (queryStripe.get("success")) {
      setMessage("Order placed! You will receive an email confirmation.");
    }

    if (queryStripe.get("canceled")) {
      setMessage(
        "Order canceled -- continue to shop around and checkout when you're ready."
      );
    }

          const q2 = query(collection(db, "retreats"),where('slug','==',slug));
          getDocs(q2).then((querySnapshot) => {
         
          const retreats: any[] = [];
          querySnapshot.forEach((doc) => {
            console.log(doc.id, " => ", doc.data().name);

            retreats.push({ ...doc.data() });
            setDocumentId(doc.id);
            setRetreatName(doc.data().name);
            setNearestAirport(doc.data().nearestAirport)
            setHostId(doc.data().hostId);
            setCenterName(doc.data().retreatCenterName);
            setRetreatId(doc.data().retreatId);
            setRetreatAddress(doc.data().address);
            setHostLastName(doc.data().hostLastName);
            setHostFirstName(doc.data().hostFirstName);
            setRoom1Exists(doc.data().room1Exists);
            setRoom2Exists(doc.data().room2Exists);
            setRoom3Exists(doc.data().room3Exists);
            setRoom4Exists(doc.data().room4Exists);
            setHost2Exists(doc.data().host2Exists)
            setHost2FirstName(doc.data().host2FirstName);
            setHost2LastName(doc.data().host2LastName);
            setAboutHost2(doc.data().aboutHost2);
            setHost3FirstName(doc.data().host3FirstName);
            setHost3LastName(doc.data().host3LastName);
            setAboutHost3(doc.data().aboutHost3)
            setMonth(doc.data().month);
            setHost3Exists(doc.data().host3Exists);
            setKind(doc.data().kind);
            setMessage1(doc.data().message1);
            setChefExists(doc.data().chefExists);
            setChefFirstName(doc.data().chefFirstName);
            setChefLastName(doc.data().chefLastName);
            setAboutChef(doc.data().aboutChef);
            setIncludesRoom1Breakfast(doc.data().includesRoom1Breakfast)
            setIncludesRoom2Breakfast(doc.data().includesRoom2Breakfast)
            setIncludesRoom3Breakfast(doc.data().includesRoom3Breakfast)
            setIncludesRoom4Breakfast(doc.data().includesRoom4Breakfast)
            setIncludesRoom5Breakfast(doc.data().includesRoom5Breakfast)
            setIncludesWifiRoom1(doc.data().includesWifiRoom1)
            setIncludesWifiRoom2(doc.data().includesWifiRoom2)
            setIncludesWifiRoom3(doc.data().includesWifiRoom3)
            setIncludesWifiRoom4(doc.data().includesWifiRoom4)
            setIncludesWifiRoom5(doc.data().includesWifiRoom5)
            setTotalPriceRoom1(doc.data().totalPriceRoom1)
            setTotalPriceRoom2(doc.data().totalPriceRoom2)
            setTotalPriceRoom3(doc.data().totalPriceRoom3)
            setTotalPriceRoom4(doc.data().totalPriceRoom4)
            setTotalPriceRoom5(doc.data().totalPriceRoom5)
            setCountry(doc.data().location);
            setStartAt(doc.data().startAt);
            setEndAt(doc.data().endAt);
            setHostEmail(doc.data().hostEmail);
            setCityPic(doc.data().cityPic)
            setHostPic(doc.data().hostProfilePic);
            setCurrency(doc.data().currency)
            setPrice(doc.data().price)
            setRetreatType(doc.data().type1)
            setFlightIncluded(doc.data().flightIncluded)
            setAirportPickup(doc.data().airportPickup)
            setCity(doc.data().aboutCity)
            setFoodPic(doc.data().foodPic)
            setAboutFood(doc.data().aboutFood)
            setNameOfCity(doc.data().nameOfCity)
            setAccommodation1(doc.data().accommodation1)
            setPriceRoom1(doc.data().priceRoom1)
            setAccommodation2(doc.data().accommodation2)
            setPriceRoom2(doc.data().priceRoom2)
            setAccommodation3(doc.data().accommodation3)
            setAccommodation4(doc.data().accommodation4)
            setPriceRoom3(doc.data().priceRoom3)
            setPriceRoom4(doc.data().priceRoom4)
            setRoom5Exists(doc.data().room5Exists)
            setAccommodation5(doc.data().accommodation5)
            setPriceRoom5(doc.data().priceRoom5)
            setHost4Exists(doc.data().host4Exists)
            setHost4FirstName(doc.data().host4FirstName)
            setHost4LastName(doc.data().host4LastName)
            setAboutHost4(doc.data().aboutHost4)
            setHost5Exists(doc.data().host5Exists)
            setHost5FirstName(doc.data().host5FirstName)
            setHost5LastName(doc.data().host5LastName)
            setAboutHost5(doc.data().aboutHost5)
            setPricePerNightRoom1(doc.data().pricePerNightRoom1)
            setPricePerNightRoom2(doc.data().pricePerNightRoom2)
            setPricePerNightRoom3(doc.data().pricePerNightRoom3)
            setPricePerNightRoom4(doc.data().pricePerNightRoom4)
            setPricePerNightRoom5(doc.data().pricePerNightRoom5)
            setWelcomeMessage(doc.data().welcomeMessage)
            setPolicies(doc.data().policies)
            setDeposit(doc.data().deposit)
            setIncluded(doc.data().included)
            setNotIncluded(doc.data().notIncluded)
            setItinerary(doc.data().itinerary)
            setYearRound(doc.data().yearRound)
            setLinkRoom1(doc.data().linkRoom1)
            setHost6Exists(doc.data().host6Exists)
            setHost6FirstName(doc.data().host6FirstName)
            setHost6LastName(doc.data().host6LastName)
            setAboutHost6(doc.data().aboutHost6)

            setRoom6Exists(doc.data().room6Exists)
            setAccommodation6(doc.data().accommodation6)
            setPriceRoom6(doc.data().priceRoom6)
            setTotalPriceRoom6(doc.data().totalPriceRoom6)
            setIncludesRoom6Breakfast(doc.data().includesRoom6Breakfast)
            setIncludesWifiRoom6(doc.data().includesWifiRoom6)
            setPricePerNightRoom6(doc.data().pricePerNightRoom6)

            const retreatData = doc.data()
            setPackages(
              [1, 2, 3, 4, 5, 6]
                .map((n) => ({
                  n,
                  exists: retreatData[`package${n}Exists`],
                  name: retreatData[`nameOfPackage${n}`] || `Package ${n}`,
                  price: retreatData[`priceOfPackage${n}`],
                  description: retreatData[`descriptionOfPackage${n}`],
                }))
                .filter((pkg) => pkg.exists)
            )



            setBookRetreat({
              email: guestEmail,
              name: doc.data().name,
              price: doc.data().price,
              productBy: doc.data().hostFirstName,
              retreatId: doc.data().retreatId,
              hostId: doc.data().hostId,
            })
            console.log("Retreat id is", doc.data().retreatId)
            console.log("Host pic is"+ doc.data().hostProfilePic)
            console.log("Host id is "+hostId)
          console.log(retreats);  
          })
         
        });
      
        setFormData({
           user_name: "",
    user_email: guestEmail,
    user_message: `Hello, I am interested in attending your retreat called ${retreatName} in ${country} in ${startAt?.toDate()?.toLocaleDateString('en-US', { timeZone: 'UTC' })}. Please let me know if there is availability and any additional information I should know. Thank you!`,
        })
    
            const profilePicRef = ref(storage, `/profilePic/${hostId}/profile.jpg`);
          getDownloadURL(profilePicRef).then((url)=>{
            setHostPic(url);
          }).catch((error)=>{
            console.log("Error getting profile picture:", error);
          })
            const imageListRef = ref(storage, `/retreatimages/${retreatId}/`);
            const imageListRefRoom1 = ref(storage, `/retreatimages/room1/${retreatId}`)
                        const imageListRefRoom2 = ref(storage, `/retreatimages/room2/${retreatId}`)
            const imageListRefRoom3 = ref(storage, `/retreatimages/room3/${retreatId}`)
            const imageListRefRoom4 = ref(storage, `/retreatimages/room4/${retreatId}`)
            const imageListRefHost2 = ref(storage, `/retreatimages/host2/${retreatId}`)
            const imageListRefHost3 = ref(storage, `/retreatimages/host3/${retreatId}`)
            const imageListRefHost4 = ref(storage, `/retreatimages/host4/${retreatId}`)
            const imageListRefHost5 = ref(storage, `/retreatimages/host5/${retreatId}`)
            const imageListRefHost6 = ref(storage, `/retreatimages/host6/${retreatId}`)
            const imageListRefRoom5 = ref(storage, `/retreatimages/room5/${retreatId}`)
            const imageListRefChef = ref(storage, `/retreatimages/chef/${retreatId}`)
            const imageListRefRoom6 = ref(storage, `/retreatimages/room6/${retreatId}`)


          listAll(imageListRef).then((res)=>{
                            res.items.forEach((item)=>{
                              getDownloadURL(item).then((url)=>{
                                setImageList((prev)=>[...prev, url]);
                                
                              });
                            });
                          });
                           listAll(imageListRefRoom1).then((res)=>{
                            res.items.forEach((item)=>{
                              getDownloadURL(item).then((url)=>{
                                setImageListRoom1((prev)=>[...prev, url]);
                                
                              });
                            });
                          });
                          listAll(imageListRefRoom2).then((res)=>{
                            res.items.forEach((item)=>{
                              getDownloadURL(item).then((url)=>{
                                setImageListRoom2((prev)=>[...prev, url]);
                                
                              });
                            });
                          });
                          listAll(imageListRefRoom3).then((res)=>{
                            res.items.forEach((item)=>{
                              getDownloadURL(item).then((url)=>{
                                setImageListRoom3((prev)=>[...prev, url]);
                                
                              });
                            });
                          });
                           listAll(imageListRefRoom4).then((res)=>{
                            res.items.forEach((item)=>{
                              getDownloadURL(item).then((url)=>{
                                setImageListRoom4((prev)=>[...prev, url]);
                                
                              });
                            });
                          });
                           listAll(imageListRefRoom5).then((res)=>{
                            res.items.forEach((item)=>{
                              getDownloadURL(item).then((url)=>{
                                setImageListRoom5((prev)=>[...prev, url]);
                                
                              });
                            });
                          });
                            listAll(imageListRefHost2).then((res)=>{
                            res.items.forEach((item)=>{
                              getDownloadURL(item).then((url)=>{
                                setImageListHost2((prev)=>[...prev, url]);
                                
                              });
                            });
                          });
                             listAll(imageListRefHost3).then((res)=>{
                            res.items.forEach((item)=>{
                              getDownloadURL(item).then((url)=>{
                                setImageListHost3((prev)=>[...prev, url]);
                                
                              });
                            });
                          });
                             listAll(imageListRefHost4).then((res)=>{
                            res.items.forEach((item)=>{
                              getDownloadURL(item).then((url)=>{
                                setImageListHost4((prev)=>[...prev, url]);
                                
                              });
                            });
                          });
                          listAll(imageListRefHost5).then((res)=>{
                            res.items.forEach((item)=>{
                              getDownloadURL(item).then((url)=>{
                                setImageListHost5((prev)=>[...prev, url]);
                                
                              });
                            });
                          });
                          listAll(imageListRefHost6).then((res)=>{
                            res.items.forEach((item)=>{
                              getDownloadURL(item).then((url)=>{
                                setImageListHost6((prev)=>[...prev, url]);
                                
                              });
                            });
                          });
                          listAll(imageListRefChef).then((res)=>{
                            res.items.forEach((item)=>{
                              getDownloadURL(item).then((url)=>{
                                setImageListChef((prev)=>[...prev, url]);
                                
                              });
                            });
                          });
                          listAll(imageListRefRoom6).then((res)=>{
                            res.items.forEach((item)=>{
                              getDownloadURL(item).then((url)=>{
                                setImageListRoom6((prev)=>[...prev, url]);
                              });
                            });
                          });
                        },[hostId])

  /* ------------------------- Derived values for display ------------------------ */
  const typeList = Array.isArray(retreatType) ? retreatType : retreatType ? [retreatType] : [];
  const dateOpts = { year: 'numeric', month: 'long', day: 'numeric', timeZone: 'UTC' } as const;
  const startLabel = startAt?.toDate()?.toLocaleDateString('en-US', dateOpts);
  const endLabel = endAt?.toDate()?.toLocaleDateString('en-US', dateOpts);
  const dateRange = [startLabel, endLabel].filter(Boolean).join(' – ');
  const placeLabel = [nameOfCity, country].filter(Boolean).join(', ');
  const pickFile = (event: any) => { setImageUpload(event.target.files[0]) };

  const coHosts = [
    { exists: host2Exists, first: host2FirstName, last: host2LastName, about: aboutHost2, images: imageListHost2 },
    { exists: host3Exists, first: host3FirstName, last: host3LastName, about: aboutHost3, images: imageListHost3 },
    { exists: host4Exists, first: host4FirstName, last: host4LastName, about: aboutHost4, images: imageListHost4 },
    { exists: host5Exists, first: host5FirstName, last: host5LastName, about: aboutHost5, images: imageListHost5 },
    { exists: host6Exists, first: host6FirstName, last: host6LastName, about: aboutHost6, images: imageListHost6 },
  ].filter((h) => h.exists);

  const rooms = [
    { n: 1, exists: room1Exists, images: imageListRoom1, open: passImageUrl1, showPerNight: pricePerNightRoom1, perNight: priceRoom1, total: totalPriceRoom1, description: accommodation1, breakfast: includesRoom1Breakfast, wifi: includesWifiRoom1, link: linkRoom1 },
    { n: 2, exists: room2Exists, images: imageListRoom2, open: passImageUrl2, showPerNight: pricePerNightRoom2, perNight: priceRoom2, total: totalPriceRoom2, description: accommodation2, breakfast: includesRoom2Breakfast, wifi: includesWifiRoom2, link: '' },
    { n: 3, exists: room3Exists, images: imageListRoom3, open: passImageUrl3, showPerNight: pricePerNightRoom3, perNight: priceRoom3, total: totalPriceRoom3, description: accommodation3, breakfast: includesRoom3Breakfast, wifi: includesWifiRoom3, link: '' },
    { n: 4, exists: room4Exists, images: imageListRoom4, open: passImageUrl4, showPerNight: pricePerNightRoom4, perNight: priceRoom4, total: totalPriceRoom4, description: accommodation4, breakfast: includesRoom4Breakfast, wifi: includesWifiRoom4, link: '' },
    { n: 5, exists: room5Exists, images: imageListRoom5, open: passImageUrl5, showPerNight: pricePerNightRoom5, perNight: priceRoom5, total: totalPriceRoom5, description: accommodation5, breakfast: includesRoom5Breakfast, wifi: includesWifiRoom5, link: '' },
    { n: 6, exists: room6Exists, images: imageListRoom6, open: passImageUrl6, showPerNight: pricePerNightRoom6, perNight: priceRoom6, total: totalPriceRoom6, description: accommodation6, breakfast: includesRoom6Breakfast, wifi: includesWifiRoom6, link: '' },
  ].filter((r) => r.exists);

  /* --------------------- What the client can buy from the card -------------------- */
  // The client builds a booking from one room and/or one package.
  // undefined = nothing picked yet (use the default), null = "none" picked on purpose.
  const [selectedRoom, setSelectedRoom] = useState<number | null | undefined>(undefined);
  const [selectedPackage, setSelectedPackage] = useState<number | null | undefined>(undefined);
  const [payDepositOnly, setPayDepositOnly] = useState(true);
  const bookingOptions = [
    ...(Number(deposit) > 0
      ? [{ id: 'deposit', label: 'Deposit only', sub: 'Reserve your spot now', amount: Number(deposit), packageNumber: null, isDeposit: true, optionType: 'deposit' }]
      : []),
    ...rooms.map((r) => ({
      id: `room${r.n}`,
      label: `Room / Package ${r.n}`,
      sub: r.description,
      amount: Number(r.total) || 0,
      packageNumber: r.n,
      isDeposit: false,
      optionType: 'room',
    })),
    // Packages can be bought here once they have a price; ones without a price are inquiry-only.
    ...packages
      .filter((pkg) => Number(pkg.price) > 0)
      .map((pkg) => ({
        id: `package${pkg.n}`,
        label: pkg.name,
        sub: pkg.description,
        amount: Number(pkg.price),
        packageNumber: pkg.n,
        isDeposit: false,
        optionType: 'package',
      })),
  ];
  const roomOptions = bookingOptions.filter((o) => o.optionType === 'room');
  const packageOptions = bookingOptions.filter((o) => o.optionType === 'package');
  const hasDeposit = Number(deposit) > 0;

  // Defaults: the first room, and no package (or the first package when there are no rooms).
  const chosenRoom =
    selectedRoom === undefined
      ? roomOptions[0]
      : roomOptions.find((o) => o.packageNumber === selectedRoom);
  const chosenPackage =
    selectedPackage === undefined
      ? (roomOptions.length === 0 ? packageOptions[0] : undefined)
      : packageOptions.find((o) => o.packageNumber === selectedPackage);

  // A room and a package together cost the room total plus the package price.
  const fullAmount = (chosenRoom?.amount || 0) + (chosenPackage?.amount || 0);
  const choiceLabel = [chosenRoom && `Room ${chosenRoom.packageNumber}`, chosenPackage?.label]
    .filter(Boolean)
    .join(' + ');
  const depositMode = hasDeposit && payDepositOnly;

  // What goes to Stripe and to the server when the client presses the main button.
  const selected =
    depositMode || fullAmount > 0
      ? {
          id: `${depositMode ? 'deposit' : 'full'}-room${chosenRoom?.packageNumber ?? 0}-package${chosenPackage?.packageNumber ?? 0}`,
          label: choiceLabel || 'Deposit only',
          amount: depositMode ? Number(deposit) : fullAmount,
          packageNumber: chosenPackage?.packageNumber ?? chosenRoom?.packageNumber ?? null,
          roomNumber: chosenRoom?.packageNumber ?? null,
          isDeposit: depositMode,
          optionType: depositMode ? 'deposit' : chosenRoom && chosenPackage ? 'combo' : chosenRoom ? 'room' : 'package',
        }
      : undefined;
  const checkoutDescription = selected
    ? [selected.isDeposit ? 'Deposit' : null, choiceLabel || null, retreatName].filter(Boolean).join(' – ')
    : '';

  const choiceRow = (group: string, key: string, active: boolean, onPick: () => void, label: string, sub?: any, priceText?: string) => (
    <label
      key={key}
      className={`flex cursor-pointer items-start gap-3 rounded-xl border p-3 transition-colors ${
        active ? 'border-lime-700 bg-lime-50 ring-1 ring-lime-700' : 'border-stone-200 hover:border-stone-400'
      }`}
    >
      <input
        type="radio"
        name={group}
        className="mt-1 h-4 w-4 shrink-0 accent-lime-700"
        checked={active}
        onChange={onPick}
      />
      <span className="min-w-0 flex-1">
        <span className="block text-sm font-medium text-stone-900">{label}</span>
        {sub && <span className="block break-words text-xs text-stone-500">{shortText(sub)}</span>}
      </span>
      {priceText && <strong className="whitespace-nowrap text-sm text-stone-900">{priceText}</strong>}
    </label>
  );

  return (
    <div className="min-h-screen w-full bg-stone-50 text-stone-800">

      {/* ------------------------------ Inquiry modal ------------------------------ */}
      <Modal isOpen={inquiryModal} onClose={()=>setInquiryModal(false)} >
        <form className="mt-20 w-96 max-w-full rounded-2xl bg-white p-6 shadow-xl" onSubmit={handleSubmit} ref={form}>
          <h2 className="font-serif text-2xl text-stone-900">Contact {hostFirstName}</h2>
          <p className="mb-5 mt-1 text-sm text-stone-500">Ask about availability or anything else you'd like to know.</p>
          <label className={labelCls}>Your email</label>
          <Input type="email" name="user_email" required placeholder="Your email address" value={formData.user_email} onChange={handleInputChange} className="mb-4 w-full" />
          <label className={labelCls}>Message</label>
          <textarea className={`${inputCls} mb-5 h-36`} name="user_message" onChange={handleInputChange} value={formData.user_message} />
          <button type="submit" className={`w-full cursor-pointer rounded-lg px-4 py-2.5 font-semibold ${btnPrimary}`}>
            Send inquiry
          </button>
        </form>
      </Modal>

      {/* ------------------------------- Photo viewers ------------------------------ */}
      <ImageModal isOpen={openImageModal} >
        <div className="h-full w-full items-center justify-center bg-transparent">
          <ImageSlider slides={imageList} index={imageIndex} closeSlider={()=>setOpenImageModal(false)}/>
        </div>
      </ImageModal>
      <ImageModal isOpen={openSomething} >
        <ImageSlider slides={imageList} index={imageIndex} closeSlider={()=>setOpenSomething(false)}/>
      </ImageModal>
      <ImageModal isOpen={openSomething1} >
        <ImageSlider slides={imageListRoom1} index={imageIndex} closeSlider={()=>setOpenSomething1(false)}/>
      </ImageModal>
      <ImageModal isOpen={openSomething2} >
        <ImageSlider slides={imageListRoom2} index={imageIndex} closeSlider={()=>setOpenSomething2(false)}/>
      </ImageModal>
      <ImageModal isOpen={openSomething3} >
        <ImageSlider slides={imageListRoom3} index={imageIndex} closeSlider={()=>setOpenSomething3(false)}/>
      </ImageModal>
      <ImageModal isOpen={openSomething4} >
        <ImageSlider slides={imageListRoom4} index={imageIndex} closeSlider={()=>setOpenSomething4(false)}/>
      </ImageModal>
      <ImageModal isOpen={openSomething5} >
        <ImageSlider slides={imageListRoom5} index={imageIndex} closeSlider={()=>setOpenSomething5(false)}/>
      </ImageModal>
      <ImageModal isOpen={openSomething6} >
        <ImageSlider slides={imageListRoom6} index={imageIndex} closeSlider={()=>setOpenSomething6(false)}/>
      </ImageModal>

      {/* -------------------------------- Edit modal -------------------------------- */}
      <Modal isOpen={editModal} onClose={()=>setEditModal(false)}>
        <div className="mt-20 max-h-[80vh] w-[48rem] max-w-[94vw] overflow-y-auto overflow-x-hidden rounded-2xl bg-white shadow-xl">
          <form className="space-y-6 p-6 sm:p-8">
            <div>
              <h2 className="font-serif text-3xl text-stone-900">Edit retreat</h2>
              <p className="mt-1 text-sm text-stone-500">Changes go live when you press Save at the bottom.</p>
            </div>

            <EditGroup title="Basics">
              <Field label="Name of retreat">
                <input type="text" className={inputCls} value={retreatName} onChange={(e)=>setRetreatName(e.target.value)}/>
              </Field>
              <div className="grid gap-4 sm:grid-cols-2">
                <Field label="Address of retreat">
                  <input type="text" className={`${inputCls} bg-stone-100 text-stone-500`} value={retreatAddress} readOnly />
                </Field>
                <Field label="Country of retreat">
                  <input type="text" className={`${inputCls} bg-stone-100 text-stone-500`} value={country} readOnly />
                </Field>
                <Field label="Retreat center name">
                  <input type="text" className={inputCls} value={centerName} onChange={(e)=>setCenterName(e.target.value)}/>
                </Field>
                <Field label="City">
                  <input type="text" className={inputCls} value={nameOfCity} onChange={(e)=>setNameOfCity(e.target.value)}/>
                </Field>
              </div>
              <Field label="Price of retreat (cheapest package)">
                <input type="number" className={inputCls} value={price} onChange={newPrice}/>
              </Field>
            </EditGroup>

            <EditGroup title="Type of retreat">
              <div className="grid gap-4 sm:grid-cols-3">
                {[
                  { label: 'Type 1', value: type1, set: setType1 },
                  { label: 'Type 2', value: type2, set: setType2 },
                  { label: 'Type 3', value: type3, set: setType3 },
                ].map((t) => (
                  <Field label={t.label} key={t.label}>
                    <select className={inputCls} onChange={(e)=>t.set(e.target.value)} value={t.value}>
                      <option value="">Select type</option>
                      {RETREAT_TYPES.map(([v, l]) => (
                        <option value={v} key={v}>{l}</option>
                      ))}
                    </select>
                  </Field>
                ))}
              </div>
              <Field label="More about retreat type">
                <input className={inputCls} type="text" placeholder="More about retreat type" onChange={(e)=>setExtraType(e.target.value)}/>
              </Field>
            </EditGroup>

            <PersonEditor
              title="Host 2" question="Add another host?"
              exists={host2Exists} onToggle={doesHost2Exist}
              firstName={host2FirstName} onFirstName={(e)=>setHost2FirstName(e.target.value)}
              lastName={host2LastName} onLastName={(e)=>setHost2LastName(e.target.value)}
              about={aboutHost2} onAbout={(e)=>setAboutHost2(e.target.value)}
              images={imageListHost2} onDelete={deleteImageHost2} onPick={pickFile} onUpload={uploadImageHost2}
            />
            <PersonEditor
              title="Host 3" question="Add another host?"
              exists={host3Exists} onToggle={doesHost3Exist}
              firstName={host3FirstName} onFirstName={(e)=>setHost3FirstName(e.target.value)}
              lastName={host3LastName} onLastName={(e)=>setHost3LastName(e.target.value)}
              about={aboutHost3} onAbout={(e)=>setAboutHost3(e.target.value)}
              images={imageListHost3} onDelete={deleteImageHost3} onPick={pickFile} onUpload={uploadImageHost3}
            />
            <PersonEditor
              title="Host 4" question="Add another host?"
              exists={host4Exists} onToggle={doesHost4Exist}
              firstName={host4FirstName} onFirstName={(e)=>setHost4FirstName(e.target.value)}
              lastName={host4LastName} onLastName={(e)=>setHost4LastName(e.target.value)}
              about={aboutHost4} onAbout={(e)=>setAboutHost4(e.target.value)}
              images={imageListHost4} onDelete={deleteImageHost4} onPick={pickFile} onUpload={uploadImageHost4}
            />
            <PersonEditor
              title="Chef" question="Add a chef?"
              exists={chefExists} onToggle={doesChefExist}
              firstName={chefFirstName} onFirstName={(e)=>setChefFirstName(e.target.value)}
              lastName={chefLastName} onLastName={(e)=>setChefLastName(e.target.value)}
              about={aboutChef} onAbout={(e)=>setAboutChef(e.target.value)}
              images={imageListChef} onDelete={deleteImageChef} onPick={pickFile} onUpload={uploadImageChef}
            />

            <EditGroup title="About the retreat">
              <Field label="Highlights">
                <textarea rows={4} className={inputCls} placeholder="Write your thoughts here..." value={message1 ?? ''} onChange={(e)=> setMessage1(e.target.value)} />
              </Field>
              <Field label="Kind of retreat">
                <textarea rows={4} className={inputCls} placeholder="Write your thoughts here..." value={kind ?? ''} onChange={(e)=> setKind(e.target.value)} />
              </Field>
              <Field label="About the city / cities / regions / villages / towns">
                <textarea rows={4} className={inputCls} placeholder="Add information about the city..." value={city ?? ''} onChange={(e)=>setCity(e.target.value)} />
              </Field>
            </EditGroup>

            <EditGroup title="Dates">
              <p className="rounded-lg border border-stone-200 bg-white px-4 py-3 text-stone-800">{dateRange || 'No dates set'}</p>
              <label className="flex items-center gap-2 text-sm font-medium text-stone-700">
                <input type="checkbox" className="h-4 w-4 accent-lime-700" checked={isChecked} onChange={checkDate}/>
                Change date
              </label>
              {changingDate &&
                <div className="grid gap-4 sm:grid-cols-2">
                  <Field label="Start date">
                    <LocalizationProvider dateAdapter={AdapterDayjs}>
                      <DatePicker value={value} onChange={(e)=>startAtDate(e)}/>
                    </LocalizationProvider>
                  </Field>
                  <Field label="End date of retreat">
                    <LocalizationProvider dateAdapter={AdapterDayjs}>
                      <DatePicker value={value} onChange={(e)=>endAtDate(e)}/>
                    </LocalizationProvider>
                  </Field>
                </div>
              }
            </EditGroup>

            {room1Exists &&
              <RoomEditor n={1}
                description={accommodation1} onDescription={(e)=> setAccommodation1(e.target.value)}
                perNight={priceRoom1} onPerNight={pricing1}
                total={totalPriceRoom1} onTotal={priceTotalRoom1}
                breakfast={includesRoom1Breakfast} onBreakfast={(e) => setIncludesRoom1Breakfast(e.target.value)}
                images={imageListRoom1} onDelete={delImgEditRoom1} onPick={pickFile} onUpload={uploadImageRoom1}
              />}
            {room2Exists &&
              <RoomEditor n={2}
                description={accommodation2} onDescription={(e)=> setAccommodation2(e.target.value)}
                perNight={priceRoom2} onPerNight={pricing2}
                total={totalPriceRoom2} onTotal={priceTotalRoom2}
                breakfast={includesRoom2Breakfast} onBreakfast={(e) => setIncludesRoom2Breakfast(e.target.value)}
                images={imageListRoom2} onDelete={delImgEditRoom2} onPick={pickFile} onUpload={uploadImageRoom2}
              />}
            {room3Exists &&
              <RoomEditor n={3}
                description={accommodation3} onDescription={(e)=> setAccommodation3(e.target.value)}
                perNight={priceRoom3} onPerNight={pricing3}
                total={totalPriceRoom3} onTotal={priceTotalRoom3}
                breakfast={includesRoom3Breakfast} onBreakfast={(e) => setIncludesRoom3Breakfast(e.target.value)}
                images={imageListRoom3} onDelete={delImgEditRoom3} onPick={pickFile} onUpload={uploadImageRoom3}
              />}
            {room4Exists &&
              <RoomEditor n={4}
                description={accommodation4} onDescription={(e)=> setAccommodation4(e.target.value)}
                perNight={priceRoom4} onPerNight={pricing4}
                total={totalPriceRoom4} onTotal={priceTotalRoom4}
                breakfast={includesRoom4Breakfast} onBreakfast={(e) => setIncludesRoom4Breakfast(e.target.value)}
                images={imageListRoom4} onDelete={delImgEditRoom4} onPick={pickFile} onUpload={uploadImageRoom4}
              />}

            <EditGroup title="Retreat photos">
              <EditableImages images={imageList} onDelete={delImgEdit} />
              <ImageUploader label="Add retreat photos" onPick={pickFile} onUpload={uploadImage} />
            </EditGroup>

            <EditGroup title="Travel">
              <Field label="Nearest airport">
                <input type="text" value={nearestAirport} onChange={airport} className={inputCls}/>
              </Field>
              <div className="grid gap-4 sm:grid-cols-2">
                <Field label="Airport pickup provided">
                  <select className={inputCls} onChange={(e)=>setAirportPickup(e.target.value)}>
                    <option value="Yes">Yes</option>
                    <option value="No">No</option>
                  </select>
                </Field>
                <Field label="Flight expense included">
                  <YesNoSelect value={flightIncluded ?? ''} onChange={(e) => setFlightIncluded(e.target.value)} />
                </Field>
              </div>
            </EditGroup>

            <div className="sticky bottom-0 -mx-6 -mb-6 flex justify-end gap-3 border-t border-stone-200 bg-white/95 px-6 py-4 backdrop-blur sm:-mx-8 sm:-mb-8 sm:px-8">
              <Button type="button" className={btnOutline} onClick={()=>setEditModal(false)}>Cancel</Button>
              <Button className={`${btnPrimary} px-8`} onClick={saveChanges}>Save</Button>
            </div>
          </form>
        </div>
      </Modal>

      {/* ================================== Page ================================== */}
      <div className="mx-auto max-w-6xl px-4 pb-20 pt-24 sm:px-6">

        {/* ------------------------------- Title block ------------------------------- */}
        <header className="mb-8">
          {typeList.length > 0 && (
            <ul className="mb-4 flex flex-wrap gap-2">
              {typeList.map((t, i) => (
                <li key={i} className="rounded-full bg-lime-100 px-3 py-1 text-xs font-semibold uppercase tracking-wider text-lime-800">
                  {t}
                </li>
              ))}
            </ul>
          )}
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <h1 className="font-serif text-4xl leading-tight text-stone-900 sm:text-5xl">{retreatName}</h1>
              <div className="mt-4 flex flex-wrap items-center gap-x-6 gap-y-2 text-stone-600">
                {placeLabel && (
                  <span className="inline-flex items-center gap-1.5">
                    <MapPin className="h-4 w-4 text-lime-700" aria-hidden="true" /> {placeLabel}
                  </span>
                )}
                {centerName && (
                  <span className="inline-flex items-center gap-1.5">
                    <Building2 className="h-4 w-4 text-lime-700" aria-hidden="true" /> {centerName}
                  </span>
                )}
                {!yearRound && dateRange && (
                  <span className="inline-flex items-center gap-1.5">
                    <CalendarDays className="h-4 w-4 text-lime-700" aria-hidden="true" /> {dateRange}
                  </span>
                )}
                {yearRound && (
                  <span className="inline-flex items-center gap-1.5">
                    <CalendarDays className="h-4 w-4 text-lime-700" aria-hidden="true" /> Offered year round
                  </span>
                )}
              </div>
            </div>
            {hostIsUser &&
              <Button className={btnOutline} onClick={()=>setEditModal(true)}>
                <Pencil className="mr-1.5 h-4 w-4" aria-hidden="true" /> Edit info
              </Button>
            }
          </div>
        </header>

        {/* ------------------------------- Hero gallery ------------------------------ */}
        {imageList.length > 0 && (
          <div className="relative mb-10">
            {imageList.length >= 5 ? (
              <div className="grid grid-cols-2 gap-2 overflow-hidden rounded-3xl lg:h-[30rem] lg:grid-cols-4 lg:grid-rows-2">
                {imageList.slice(0, 5).map((imageUrl, index) => (
                  <button
                    type="button"
                    key={index}
                    onClick={()=>viewAllPhotos(index)}
                    className={`group relative overflow-hidden bg-stone-200 ${
                      index === 0 ? 'col-span-2 aspect-[16/10] lg:row-span-2 lg:aspect-auto' : 'aspect-[4/3] lg:aspect-auto'
                    }`}
                  >
                    <img
                      className="absolute inset-0 h-full w-full object-cover transition duration-500 group-hover:scale-105"
                      src={imageUrl}
                      alt="Retreats Around The World"
                      onContextMenu={noContextMenu}
                    />
                  </button>
                ))}
              </div>
            ) : (
              <div className={`grid gap-2 overflow-hidden rounded-3xl ${imageList.length === 1 ? 'grid-cols-1' : 'grid-cols-2'}`}>
                {imageList.map((imageUrl, index) => (
                  <button
                    type="button"
                    key={index}
                    onClick={()=>viewAllPhotos(index)}
                    className={`group relative overflow-hidden bg-stone-200 ${imageList.length === 1 ? 'aspect-[21/9]' : 'aspect-[16/10]'}`}
                  >
                    <img
                      className="absolute inset-0 h-full w-full object-cover transition duration-500 group-hover:scale-105"
                      src={imageUrl}
                      alt="Retreats Around The World"
                      onContextMenu={noContextMenu}
                    />
                  </button>
                ))}
              </div>
            )}
            <Button
              className="absolute bottom-4 right-4 border border-stone-200 bg-white/95 text-stone-900 shadow-md hover:bg-white"
              onClick={()=>viewAllPhotos(0)}
            >
              <Camera className="mr-1.5 h-4 w-4" aria-hidden="true" /> View all photos
            </Button>
          </div>
        )}

        <div className="grid gap-8 lg:grid-cols-3">

          {/* ------------------------------ Booking card ------------------------------ */}
          <aside className="min-w-0 lg:order-2">
            <div className="rounded-2xl border border-stone-200 bg-white p-6 shadow-lg lg:sticky lg:top-24">
              <p className="text-sm text-stone-500">From</p>
              <p className="font-serif text-4xl text-stone-900">
                ${fmt(price)} <span className="font-sans text-base text-stone-500">{currency}</span>
              </p>
              {nights > 0 && (
                <p className="mt-1 text-sm text-stone-600">{days} days · {nights} nights</p>
              )}

              {!yearRound && dateRange && (
                <div className="mt-5 flex items-start gap-3 rounded-xl bg-stone-50 p-4">
                  <CalendarDays className="mt-0.5 h-5 w-5 shrink-0 text-lime-700" aria-hidden="true" />
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-widest text-stone-500">Dates</p>
                    <p className="text-stone-900">{dateRange}</p>
                  </div>
                </div>
              )}

              {yearRound &&
                <div className="mt-5 space-y-4 rounded-xl bg-stone-50 p-4">
                  <p className="text-sm text-stone-700">This retreat is offered year round. Pick your preferred dates:</p>
                  <Field label="Start date of availability">
                    <LocalizationProvider dateAdapter={AdapterDayjs}>
                      <DatePicker value={value} onChange={(e)=>startRetreatDate(e)}/>
                    </LocalizationProvider>
                  </Field>
                  <Field label="End date of availability">
                    <LocalizationProvider dateAdapter={AdapterDayjs}>
                      <DatePicker value={value} onChange={(e)=>endRetreatDate(e)}/>
                    </LocalizationProvider>
                  </Field>
                </div>
              }

              {(roomOptions.length > 0 || packageOptions.length > 0) && (
                <div className="mt-5 min-w-0 space-y-5">
                  {roomOptions.length > 0 && (
                    <fieldset className="min-w-0">
                      <legend className="mb-2 text-xs font-semibold uppercase tracking-widest text-stone-500">
                        {packageOptions.length > 0 ? '1. Choose your room' : 'Choose your room'}
                      </legend>
                      <div className="space-y-2">
                        {roomOptions.map((o) =>
                          choiceRow(
                            'booking-room',
                            o.id,
                            chosenRoom?.id === o.id,
                            () => setSelectedRoom(o.packageNumber),
                            `Room ${o.packageNumber}`,
                            o.sub,
                            `$${fmt(o.amount)}`
                          )
                        )}
                        {packageOptions.length > 0 &&
                          choiceRow('booking-room', 'no-room', !chosenRoom, () => setSelectedRoom(null), 'No room', 'Book a package on its own')}
                      </div>
                    </fieldset>
                  )}

                  {packageOptions.length > 0 && (
                    <fieldset className="min-w-0">
                      <legend className="mb-2 text-xs font-semibold uppercase tracking-widest text-stone-500">
                        {roomOptions.length > 0 ? '2. Add a package' : 'Choose your package'}
                      </legend>
                      <div className="space-y-2">
                        {packageOptions.map((o) =>
                          choiceRow(
                            'booking-package',
                            o.id,
                            chosenPackage?.id === o.id,
                            () => setSelectedPackage(o.packageNumber),
                            o.label,
                            o.sub,
                            `${chosenRoom ? '+ ' : ''}$${fmt(o.amount)}`
                          )
                        )}
                        {roomOptions.length > 0 &&
                          choiceRow('booking-package', 'no-package', !chosenPackage, () => setSelectedPackage(null), 'No package', 'Book the room on its own')}
                      </div>
                    </fieldset>
                  )}

                  {/* Running total for what's been picked */}
                  <div className="rounded-xl bg-stone-50 p-4 text-sm" aria-live="polite">
                    {fullAmount > 0 ? (
                      <dl className="space-y-1.5">
                        {chosenRoom && (
                          <div className="flex justify-between gap-3">
                            <dt className="text-stone-600">Room {chosenRoom.packageNumber}</dt>
                            <dd className="whitespace-nowrap text-stone-900">${fmt(chosenRoom.amount)}</dd>
                          </div>
                        )}
                        {chosenPackage && (
                          <div className="flex justify-between gap-3">
                            <dt className="min-w-0 break-words text-stone-600">{chosenPackage.label}</dt>
                            <dd className="whitespace-nowrap text-stone-900">${fmt(chosenPackage.amount)}</dd>
                          </div>
                        )}
                        <div className="flex justify-between gap-3 border-t border-stone-200 pt-2 font-semibold text-stone-900">
                          <dt>Total</dt>
                          <dd className="whitespace-nowrap">${fmt(fullAmount)} <span className="font-normal text-stone-500">{currency}</span></dd>
                        </div>
                      </dl>
                    ) : (
                      <p className="text-stone-600">Choose a room or a package to see your total.</p>
                    )}
                  </div>
                </div>
              )}

              {hasDeposit && (
                <fieldset className="mt-5 min-w-0">
                  <legend className="mb-2 text-xs font-semibold uppercase tracking-widest text-stone-500">How much to pay now</legend>
                  <div className="space-y-2">
                    {choiceRow('booking-pay', 'pay-deposit', depositMode, () => setPayDepositOnly(true), 'Deposit only', 'Reserve your spot now', `$${fmt(deposit)}`)}
                    {fullAmount > 0 &&
                      choiceRow('booking-pay', 'pay-full', !depositMode, () => setPayDepositOnly(false), 'Pay in full', choiceLabel, `$${fmt(fullAmount)}`)}
                  </div>
                </fieldset>
              )}

              {flightIncluded === "Yes" && (
                <p className="mt-4 inline-flex items-center gap-2 text-sm text-lime-800">
                  <Plane className="h-4 w-4" aria-hidden="true" /> Flight expenses included in the price
                </p>
              )}

              <div className="mt-6 flex flex-col gap-3">
                {selected && selected.amount > 0 && (
                  <StripeCheckout
                    key={selected.id}
                    stripeKey={STRIPE_KEY}
                    token={(token) => makePayment(token, selected)}
                    name='Retreats Around The World'
                    description={checkoutDescription}
                    amount={Math.round(selected.amount*100)}
                  >
                    <Button className={`h-auto w-full whitespace-normal py-4 text-base ${btnPrimary}`}>
                      {selected.isDeposit
                        ? `Pay $${fmt(selected.amount)} deposit`
                        : `Book ${shortText(selected.label, 28)} · $${fmt(selected.amount)}`}
                    </Button>
                  </StripeCheckout>
                )}
                <Button className={`w-full ${btnOutline}`} onClick={()=>setInquiryModal(true)}>
                  <Mail className="mr-1.5 h-4 w-4" aria-hidden="true" /> Inquire
                </Button>
              </div>

              <div className="mt-6 border-t border-stone-100 pt-5 text-center">
                <p className="text-xs text-stone-500">We accept all major credit cards</p>
                <div className="mt-3 flex items-center justify-center gap-4">
                  <img src={visa} alt="Visa" className="h-6 w-auto" />
                  <img src={amex} alt="American Express" className="h-6 w-auto" />
                  <img src={mastercard} alt="Mastercard" className="h-6 w-auto" />
                  <img src={discover} alt="Discover" className="h-6 w-auto" />
                </div>
                <p className="mt-3 inline-flex items-center gap-1.5 text-xs text-stone-500">
                  <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" /> Powered by Stripe &copy;
                </p>
                <p className="mt-1 text-xs text-stone-500">Payment will be charged by Retreats Around The World</p>
              </div>
            </div>
          </aside>

          {/* ------------------------------ Main content ------------------------------ */}
          <div className="min-w-0 space-y-6 lg:order-1 lg:col-span-2">

            {welcomeMessage && (
              <blockquote className="rounded-2xl border-l-4 border-lime-700 bg-lime-50 px-6 py-6 font-serif text-xl italic leading-relaxed text-stone-800 sm:px-8">
                {welcomeMessage}
              </blockquote>
            )}

            {(message1 || message2 || message3) && (
              <Section title="Highlights" icon={Sparkles}>
                <div className="space-y-3 whitespace-pre-line leading-relaxed text-stone-700">
                  {message1 && <p>{message1}</p>}
                  {message2 && <p className="font-semibold text-stone-900">{message2}</p>}
                  {message3 && <p className="font-semibold text-stone-900">{message3}</p>}
                </div>
              </Section>
            )}

            <Section title={coHosts.length > 0 ? 'Your hosts' : 'Your host'} icon={Users}>
              <div className="grid gap-5 sm:grid-cols-2">
                <PersonCard role="Host" name={`${hostFirstName} ${hostLastName}`} image={hostPic}>
                  <Button className={`w-full ${btnPrimary}`} onClick={() => window.open(`/host/${hostId}`, '_blank', 'noreferrer')} >
                    Check out {hostFirstName}
                  </Button>
                  <Button className={`w-full ${btnOutline}`} onClick={()=>setInquiryModal(true)}>Inquire</Button>
                </PersonCard>
                {coHosts.map((h, i) => (
                  <PersonCard key={i} role="Host" name={`${h.first} ${h.last}`} about={h.about} image={h.images[0]} />
                ))}
                {chefExists &&
                  <PersonCard role="Chef" name={`${chefFirstName} ${chefLastName}`} about={aboutChef} image={imageListChef[0]} />
                }
              </div>
            </Section>

            {kind && (
              <Section title="Kind of retreat" icon={Leaf}>
                <ExpandableText>{kind}</ExpandableText>
              </Section>
            )}

            {itinerary && (
              <Section title="Itinerary" icon={ListChecks}>
                <ExpandableText lines={6}>
                  <Itinerary itinerary={itinerary} />
                </ExpandableText>
              </Section>
            )}

            <Section title={nameOfCity || 'Location'} icon={MapPin}>
              {cityPic && (
                <img
                  src={cityPic}
                  alt="Retreats Around The World"
                  className="mb-6 aspect-[16/9] w-full rounded-xl object-cover"
                  onContextMenu={noContextMenu}
                />
              )}
              <dl className="grid gap-4 sm:grid-cols-3">
                <div>
                  <dt className="text-xs font-semibold uppercase tracking-widest text-stone-500">Retreat center / hotel / Airbnb</dt>
                  <dd className="mt-1 text-stone-900">{centerName}</dd>
                </div>
                <div>
                  <dt className="text-xs font-semibold uppercase tracking-widest text-stone-500">Address</dt>
                  <dd className="mt-1 text-stone-900">{retreatAddress}</dd>
                </div>
                <div>
                  <dt className="text-xs font-semibold uppercase tracking-widest text-stone-500">Country</dt>
                  <dd className="mt-1 text-stone-900">{country}</dd>
                </div>
              </dl>
              {city && (
                <div className="mt-6 border-t border-stone-100 pt-6">
                  <h3 className="mb-2 font-semibold text-stone-900">About the city / region / village / town</h3>
                  <ExpandableText>{city}</ExpandableText>
                </div>
              )}
            </Section>

            {(aboutFood || foodPic) && (
              <Section title="Food that will be served" icon={Utensils}>
                {foodPic && (
                  <img
                    src={foodPic}
                    alt="Retreats Around The World"
                    className="mb-6 aspect-[16/9] w-full rounded-xl object-cover"
                    onContextMenu={noContextMenu}
                  />
                )}
                {aboutFood && <ExpandableText>{aboutFood}</ExpandableText>}
              </Section>
            )}

            {(included || notIncluded) && (
              <div className="grid gap-6 md:grid-cols-2">
                {included && (
                  <Section title="Facilities" icon={Check}>
                    <ExpandableText lines={6}>{included}</ExpandableText>
                  </Section>
                )}
                {notIncluded && (
                  <Section title="Not included" icon={X}>
                    <p className="whitespace-pre-line leading-relaxed text-stone-700">{notIncluded}</p>
                  </Section>
                )}
              </div>
            )}

            <Section title="Airport information" icon={Plane}>
              <dl className="divide-y divide-stone-100">
                <div className="flex flex-wrap justify-between gap-2 py-3">
                  <dt className="text-stone-600">Nearest airport</dt>
                  <dd className="font-medium text-stone-900">{nearestAirport}</dd>
                </div>
                <div className="flex flex-wrap justify-between gap-2 py-3">
                  <dt className="text-stone-600">Flight expenses included</dt>
                  <dd className="font-medium text-stone-900">{flightIncluded}</dd>
                </div>
                <div className="flex flex-wrap justify-between gap-2 py-3">
                  <dt className="text-stone-600">Airport pick up services provided</dt>
                  <dd className="font-medium text-stone-900">{airportPickup}</dd>
                </div>
              </dl>
            </Section>

            {packages.length > 0 && (
              <div className="space-y-5">
                <h2 className="flex items-center gap-2.5 pt-4 font-serif text-3xl text-stone-900">
                  <PackageIcon className="h-6 w-6 text-lime-700" aria-hidden="true" /> Packages
                </h2>
                {packages.map((pkg) => (
                  <PackageCard
                    key={pkg.n}
                    name={pkg.name}
                    price={pkg.price}
                    currency={currency}
                    description={pkg.description}
                  >
                    {Number(pkg.price) > 0 ? (
                      <StripeCheckout
                        stripeKey={STRIPE_KEY}
                        token={(token) => makePayment(token, bookingOptions.find((o) => o.id === `package${pkg.n}`))}
                        name='Retreats Around The World'
                        description={`${pkg.name} – ${retreatName}`}
                        amount={Math.round(Number(pkg.price)*100)}
                      >
                        <Button className={`px-8 ${btnPrimary}`}>Book this package</Button>
                      </StripeCheckout>
                    ) : (
                      <Button className={`px-8 ${btnOutline}`} onClick={()=>setInquiryModal(true)}>
                        <Mail className="mr-1.5 h-4 w-4" aria-hidden="true" /> Inquire
                      </Button>
                    )}
                  </PackageCard>
                ))}
              </div>
            )}

            {rooms.length > 0 && (
              <div className="space-y-5">
                <h2 className="flex items-center gap-2.5 pt-4 font-serif text-3xl text-stone-900">
                  <BedDouble className="h-6 w-6 text-lime-700" aria-hidden="true" /> Accommodations &amp; packages
                </h2>
                {rooms.map((r) => (
                  <RoomCard
                    key={r.n}
                    n={r.n}
                    images={r.images}
                    onImageClick={r.open}
                    showPerNight={r.showPerNight}
                    perNight={r.perNight}
                    total={r.total}
                    currency={currency}
                    description={r.description}
                    breakfast={r.breakfast}
                    wifi={r.wifi}
                    link={r.link}
                  >
                    <StripeCheckout
                      stripeKey={STRIPE_KEY}
                      token={(token) => makePayment(token, bookingOptions.find((o) => o.id === `room${r.n}`))}
                      name='Retreats Around The World'
                      description={`Room / Package ${r.n} – ${retreatName}`}
                      amount={Math.round(r.total*100)}
                    >
                      <Button className={`px-8 ${btnPrimary}`}>Book this package</Button>
                    </StripeCheckout>
                  </RoomCard>
                ))}
              </div>
            )}

            <Section title="Cancellation policies" icon={ShieldCheck}>
              {policies && <p className="whitespace-pre-line leading-relaxed text-stone-700">{policies}</p>}
              <p className="mt-4 inline-block rounded-lg bg-stone-100 px-4 py-2 text-sm text-stone-800">
                Deposit required: <strong>${fmt(deposit)}</strong>
              </p>
            </Section>
          </div>
        </div>

        {/* ------------------------------- Full gallery ------------------------------ */}
        {imageList.length > 0 && (
          <section className="mt-16">
            <h2 className="mb-6 flex items-center gap-2.5 font-serif text-3xl text-stone-900">
              <Camera className="h-6 w-6 text-lime-700" aria-hidden="true" /> Gallery
            </h2>
            <div className="grid grid-cols-2 gap-3 md:grid-cols-3">
              {imageList.map((imageUrl, index) => (
                <button
                  type="button"
                  key={index}
                  onClick={()=>passImageUrl(index)}
                  className="group relative aspect-[4/3] overflow-hidden rounded-xl bg-stone-200"
                >
                  <img
                    className="absolute inset-0 h-full w-full object-cover transition duration-500 group-hover:scale-105"
                    src={imageUrl}
                    alt="Retreats Around The World"
                    onContextMenu={noContextMenu}
                  />
                </button>
              ))}
            </div>
          </section>
        )}
      </div>
    </div>
  )
}

export default RetreatDetails