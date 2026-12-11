import React, { useEffect, useRef, useState } from 'react';
import { collection, query, getDocs, where, addDoc, serverTimestamp } from 'firebase/firestore';
import { getDownloadURL, listAll, ref } from 'firebase/storage';
import { getAuth, onAuthStateChanged } from 'firebase/auth';
import { useParams } from 'react-router-dom';
import emailjs from '@emailjs/browser';
import dayjs from 'dayjs';
import StripeCheckout from 'react-stripe-checkout';
import {
  MapPin, Camera, Plane, Mail, ShieldCheck, Leaf, ListChecks, Utensils, Users, BedDouble, Check,
  ChevronDown, ChevronLeft, ChevronRight, CalendarDays,
} from 'lucide-react';

import { db, storage } from '../../firebase.js';
import ImageModal from '../ImageModal.js';
import ImageSlider from '../ImageSlider.js';
import Modal from '../Modal.js';
import { Button } from '../ui/button.js';
import { Input } from '../ui/input.js';
import { useToast } from '@/hooks/use-toast';

/* -------------------------------------------------------------------------- */
/*  Presentation helpers                                                       */
/* -------------------------------------------------------------------------- */

const STRIPE_KEY = 'pk_live_51UKjoV7aU9DNgnpHlTFTW847Ns2CVVSrOZ8XXVx5sgXrkZyaMIZdSw9jp3NmCDMWbNK9RMRogwH7lRLAKmHbSgaB009220tPJm';
const BOOKING_SERVER_URL = 'https://retreat-server-cc2646f08902.herokuapp.com/book-retreat';
/* Firestore collection that records which nights of which room are taken. */
const BOOKINGS_COLLECTION = 'centerBookings';
const DATE_KEY = 'YYYY-MM-DD';

const btnPrimary =
  'bg-lime-700 text-white hover:bg-lime-800 shadow-sm transition-colors';
const btnOutline =
  'border border-lime-700 bg-white text-lime-700 hover:bg-lime-50 transition-colors';
const inputCls =
  'w-full rounded-lg border border-stone-300 bg-white px-3 py-2 text-sm text-stone-900 shadow-sm focus:border-lime-700 focus:outline-none focus:ring-2 focus:ring-lime-700/20';
const labelCls = 'mb-1.5 block text-sm font-medium text-stone-700';

const fmt = (v: any) => {
  const n = Number(v);
  return v !== '' && v != null && !isNaN(n) ? n.toLocaleString('en-US') : v ?? '';
};

function Section({ title, icon: Icon, children, className = '' }: any) {
  return (
    <section className={`min-w-0 rounded-2xl border border-stone-200 bg-white p-6 shadow-sm sm:p-8 ${className}`}>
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
      <div ref={ref} className={`whitespace-pre-line break-words leading-relaxed text-stone-700 ${open ? '' : clamp}`}>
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

/*
 * Month calendar for picking a stay.
 * - `bookedNights` is a Set of 'YYYY-MM-DD' strings: nights that are already taken.
 * - First click sets check-in, second click sets check-out. A stay can end on a
 *   date whose night is taken (you leave that morning) but can never span one.
 */
function AvailabilityCalendar({ bookedNights, checkIn, checkOut, onChange }: any) {
  const today = dayjs().startOf('day');
  const [month, setMonth] = useState(today.startOf('month'));

  const first = month.startOf('month');
  const cells = [
    ...Array(first.day()).fill(null),
    ...Array.from({ length: month.daysInMonth() }, (_, i) => first.add(i, 'day')),
  ];

  const isBooked = (d: any) => bookedNights.has(d.format(DATE_KEY));
  const rangeFree = (from: any, to: any) => {
    for (let d = from; d.isBefore(to, 'day'); d = d.add(1, 'day')) {
      if (isBooked(d)) return false;
    }
    return true;
  };
  const pickingCheckOut = checkIn && !checkOut;
  const canEndStay = (d: any) => pickingCheckOut && d.isAfter(checkIn, 'day') && rangeFree(checkIn, d);

  const pick = (d: any) => {
    if (canEndStay(d)) onChange(checkIn, d);
    else if (!isBooked(d)) onChange(d, null);
  };

  return (
    <div>
      <div className="mb-3 flex items-center justify-between">
        <button
          type="button"
          aria-label="Previous month"
          disabled={!month.isAfter(today, 'month')}
          onClick={() => setMonth(month.subtract(1, 'month'))}
          className="rounded-full p-1.5 text-stone-700 hover:bg-stone-100 disabled:cursor-not-allowed disabled:text-stone-300 disabled:hover:bg-transparent"
        >
          <ChevronLeft className="h-5 w-5" aria-hidden="true" />
        </button>
        <p className="font-serif text-lg text-stone-900">{month.format('MMMM YYYY')}</p>
        <button
          type="button"
          aria-label="Next month"
          onClick={() => setMonth(month.add(1, 'month'))}
          className="rounded-full p-1.5 text-stone-700 hover:bg-stone-100"
        >
          <ChevronRight className="h-5 w-5" aria-hidden="true" />
        </button>
      </div>

      <div className="grid grid-cols-7 text-center text-xs font-semibold uppercase text-stone-400">
        {['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'].map((d) => (
          <span key={d} className="py-1">{d}</span>
        ))}
      </div>

      <div className="grid grid-cols-7 gap-y-1">
        {cells.map((d, i) => {
          if (!d) return <span key={`blank-${i}`} />;
          const past = d.isBefore(today, 'day');
          const booked = isBooked(d);
          const selectable = !past && (canEndStay(d) || !booked);
          const isStart = checkIn && d.isSame(checkIn, 'day');
          const isEnd = checkOut && d.isSame(checkOut, 'day');
          const inRange = checkIn && checkOut && d.isAfter(checkIn, 'day') && d.isBefore(checkOut, 'day');

          let look = 'text-stone-800 hover:bg-stone-100';
          if (isStart || isEnd) look = 'bg-lime-700 font-semibold text-white';
          else if (inRange) look = 'bg-lime-100 text-lime-900';
          else if (!selectable) look = `cursor-not-allowed text-stone-300 ${booked && !past ? 'line-through' : ''}`;

          return (
            <button
              type="button"
              key={d.format(DATE_KEY)}
              disabled={!selectable}
              onClick={() => pick(d)}
              aria-label={`${d.format('MMMM D, YYYY')}${booked && !past ? ' – booked' : ''}`}
              aria-pressed={!!(isStart || isEnd)}
              className={`mx-auto flex h-9 w-9 items-center justify-center rounded-full text-sm transition-colors ${look}`}
            >
              {d.date()}
            </button>
          );
        })}
      </div>

      <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-stone-500">
        <span className="inline-flex items-center gap-1.5"><span className="h-3 w-3 rounded-full bg-lime-700" /> Your stay</span>
        <span className="inline-flex items-center gap-1.5"><span className="text-stone-300 line-through">12</span> Booked</span>
      </div>
    </div>
  );
}

/* Card used for both rooms and packages. `pricing` is whatever should sit top-right. */
function OfferCard({ label, images, onImageClick, pricing, description, children }: any) {
  const shown = images.slice(0, 2);
  const extra = images.length - shown.length;
  return (
    <article className="min-w-0 overflow-hidden rounded-2xl border border-stone-200 bg-white shadow-sm">
      {shown.length > 0 && (
        <div className={`grid gap-1 ${shown.length > 1 ? 'grid-cols-2' : 'grid-cols-1'}`}>
          {shown.map((url: string, i: number) => (
            <button
              type="button"
              key={url}
              onClick={() => onImageClick(i)}
              className={`group relative overflow-hidden bg-stone-200 ${shown.length > 1 ? 'aspect-[4/3]' : 'aspect-[16/9]'}`}
            >
              <img
                src={url}
                alt="Retreats Around The World"
                className="absolute inset-0 h-full w-full object-cover transition duration-500 group-hover:scale-105"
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
          <p className="text-xs font-semibold uppercase tracking-widest text-lime-700">{label}</p>
          <div className="text-right">{pricing}</div>
        </div>
        {description && <ExpandableText className="mt-4">{description}</ExpandableText>}
        {children && <div className="mt-5 flex flex-wrap items-center gap-3">{children}</div>}
      </div>
    </article>
  );
}

/* -------------------------------------------------------------------------- */
/*  Rooms & packages: reading them out of a center document                     */
/* -------------------------------------------------------------------------- */

interface RoomView {
  /** Room number shown to guests and stored on bookings as `roomNumber`. */
  n: number;
  description: string;
  nightly: boolean;
  price: number;
  images: string[];
  /** Old listings only: a package price that was attached to this room. */
  hasPackage: boolean;
  packagePrice: number;
}

interface PackageView {
  n: number;
  description: string;
  price: number;
  images: string[];
}

/* Old listings stored rooms as flat fields: centerRoom1Exists, priceRoom1, ... */
const LEGACY_SLOTS = 6;

const toNumber = (v: any) => {
  const n = Number(v);
  return Number.isFinite(n) ? n : 0;
};
const toImages = (v: any): string[] => (Array.isArray(v) ? v.filter((url) => typeof url === 'string') : []);

/* New listings carry `rooms` / `packages` arrays of any length. */
const usesLists = (data: any) => Array.isArray(data.rooms) || Array.isArray(data.packages);

const buildRooms = (data: any): RoomView[] => {
  if (usesLists(data)) {
    return (Array.isArray(data.rooms) ? data.rooms : []).map((room: any, i: number) => ({
      n: i + 1,
      description: room?.about ?? '',
      nightly: !!room?.chargesPerNight,
      price: toNumber(room?.pricePerNight),
      images: toImages(room?.images),
      hasPackage: false,
      packagePrice: 0,
    }));
  }

  const list: RoomView[] = [];
  for (let n = 1; n <= LEGACY_SLOTS; n += 1) {
    if (!data[`centerRoom${n}Exists`]) continue;
    list.push({
      n,
      description: data[`accommodation${n}`] ?? '',
      nightly: !!data[`centerNightRoom${n}`],
      price: toNumber(data[`priceRoom${n}`]),
      images: [], // filled in from the room's storage folder after loading
      hasPackage: !!data[`package${n}Exists`],
      packagePrice: toNumber(data[`pricePackage${n}`]),
    });
  }
  return list;
};

const buildPackages = (data: any): PackageView[] =>
  (Array.isArray(data.packages) ? data.packages : []).map((pkg: any, i: number) => ({
    n: i + 1,
    description: pkg?.about ?? '',
    price: toNumber(pkg?.price),
    images: toImages(pkg?.images),
  }));

/* Download URLs of every file directly inside a storage folder. */
const listFolderUrls = async (path: string): Promise<string[]> => {
  const res = await listAll(ref(storage, path));
  return Promise.all(res.items.map((item) => getDownloadURL(item)));
};


function RetreatCenterDetails() {
  const { id } = useParams();
  const { toast } = useToast();
  const auth = getAuth();
  const form = useRef<any>(null);

  /* ------------------------- Retreat center information ------------------------- */
  const [nameOfCenter, setNameOfCenter] = useState('');
  const [location, setLocation] = useState('');
  const [address, setAddress] = useState('');
  const [kind, setKind] = useState('');
  const [welcomeMessage, setWelcomeMessage] = useState('');
  const [airport, setAirport] = useState('');
  const [airportPickup, setAirportPickup] = useState('');
  const [facilites, setFacilities] = useState('');
  const [groupRateRoom, setGroupRateRoom] = useState('');
  const [foodInformation, setFoodInformation] = useState('');
  const [dailySchedule, setDailySchedule] = useState('');
  const [centerId, setCenterId] = useState<any>('');

  /* ---------------------------------- Host ---------------------------------- */
  const [hostId, setHostId] = useState('');
  const [hostIsUser, setHostIsUser] = useState(false);

  /* ----------------------- Rooms & packages (any number) ---------------------- */
  const [rooms, setRooms] = useState<RoomView[]>([]);
  const [packages, setPackages] = useState<PackageView[]>([]);

  /* --------------------------------- Photos --------------------------------- */
  const [imageList, setImageList] = useState<string[]>([]);
  const [foodPicsList, setFoodPicsList] = useState<string[]>([]);
  const [openList, setOpenList] = useState(false);
  const [photoIndex, setPhotoIndex] = useState(0);
  const [imageIndex, setImageIndex] = useState(0);
  // One shared viewer for every room and package, however many there are.
  const [viewer, setViewer] = useState<{ open: boolean; slides: string[]; index: number }>({
    open: false,
    slides: [],
    index: 0,
  });

  /* --------------------------------- Inquiry -------------------------------- */
  const [inquiryModal, setInquiryModal] = useState(false);
  const [formData, setFormData] = useState({
    user_name: '',
    user_email: '',
    user_message: '',
  });

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    emailjs
      .sendForm('service_9u700we', 'template_slv7qow', form.current, {
        publicKey: 'iYI6t4bT28fP2liFc',
      })
      .then(
        () => {
          console.log('SUCCESS!');
          setInquiryModal(false);
        },
        (error) => {
          console.log('FAILED...', error.text);
        },
      );
    toast({
      title: 'Inquiry Submitted',
      description: `Thank you for your interest in ${nameOfCenter} in ${location}. We will get back to you soon!`,
    });
  };

  const viewAllPhotos = (i: number) => {
    setPhotoIndex(i);
    setOpenList(true);
  };

  const openViewer = (slides: string[], index: number) => setViewer({ open: true, slides, index });

  /* ------------------------------ Load the center ----------------------------- */
  useEffect(() => {
    window.scrollTo(0, 0);
    let cancelled = false;

    const load = async () => {
      const snapshot = await getDocs(query(collection(db, 'centers'), where('id', '==', id)));
      if (cancelled || snapshot.empty) return;
      const data = snapshot.docs[0].data();

      setNameOfCenter(data.retreatCenterName ?? '');
      setLocation(data.location ?? '');
      setAddress(data.address ?? '');
      setKind(data.kind ?? '');
      setAirport(data.nearestAirport ?? '');
      setAirportPickup(data.airportService ?? '');
      setHostId(data.hostId ?? '');
      setCenterId(data.centerId);
      setFacilities(data.facilities ?? '');
      setGroupRateRoom(data.groupRateRoom ?? '');
      setFoodInformation(data.foodInformation ?? '');
      setDailySchedule(data.dailySchedule ?? '');
      setWelcomeMessage(data.welcomeMessage ?? '');
      setFormData((prev) => ({
        ...prev,
        user_message: `Hello, I am interested in attending your retreat center called ${data.retreatCenterName ?? ''} in ${data.address ?? ''},${data.location ?? ''}. Please let me know if there is availability and any additional information I should know. Thank you!`,
      }));

      const roomList = buildRooms(data);
      setRooms(roomList);
      setPackages(buildPackages(data));

      // Photos. Each list is replaced (not appended to), so nothing shows up twice.
      const cid = data.centerId;
      const logError = (error: any) => console.error('Could not load photos:', error);

      listFolderUrls(`/centerImages/${cid}/`)
        .then((urls) => { if (!cancelled) setImageList(urls); })
        .catch(logError);

      listFolderUrls(`/centerImages/food/${cid}/`)
        .then((urls) => { if (!cancelled) setFoodPicsList(urls); })
        .catch(logError);

      // New listings keep each room's photos in the document. Old listings only have
      // them in the room's storage folder, so fetch those here.
      if (!usesLists(data)) {
        roomList.forEach((room) => {
          listFolderUrls(`/centerImages/room${room.n}/${cid}/`)
            .then((urls) => {
              if (cancelled) return;
              setRooms((prev) => prev.map((r) => (r.n === room.n ? { ...r, images: urls } : r)));
            })
            .catch(logError);
        });
      }
    };

    load().catch((error) => console.error('Could not load the retreat center:', error));
    return () => {
      cancelled = true;
    };
  }, [id]);

  // Is the signed-in visitor the host of this center?
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (user) => {
      setHostIsUser(!!user && !!hostId && user.uid === hostId);
    });
    return unsubscribe;
  }, [hostId]);


  /* --------------------------- Booking & availability --------------------------- */
  const [openFood, setOpenFood] = useState(false)
  const [bookings, setBookings] = useState<any[]>([])
  const [availabilityError, setAvailabilityError] = useState(false)
  const [selectedRoomN, setSelectedRoomN] = useState<number | null>(null)
  const [checkIn, setCheckIn] = useState<any>(null)
  const [checkOut, setCheckOut] = useState<any>(null)
  const [paying, setPaying] = useState(false)
  const bookingRef = useRef<HTMLDivElement>(null)

  // Load the nights that are already taken for this center.
  useEffect(() => {
    if (!centerId) return;
    getDocs(query(collection(db, BOOKINGS_COLLECTION), where('centerId', '==', centerId)))
      .then((snap) => {
        const list: any[] = [];
        snap.forEach((d) => list.push(d.data()));
        setBookings(list);
        setAvailabilityError(false);
      })
      .catch((error) => {
        console.error('Could not load availability:', error);
        setAvailabilityError(true);
      });
  }, [centerId])


  // Only rooms with a nightly price can be booked by date; the rest stay "inquire".
  const bookable = rooms.filter((r) => r.nightly && Number(r.price) > 0);
  const selectedRoom = bookable.find((r) => r.n === selectedRoomN) ?? bookable[0];

  const bookedNights = new Set<string>();
  if (selectedRoom) {
    bookings
      .filter((b) => b.roomNumber === selectedRoom.n && b.checkIn && b.checkOut)
      .forEach((b) => {
        const end = dayjs(b.checkOut);
        for (let d = dayjs(b.checkIn), i = 0; d.isBefore(end, 'day') && i < 366; d = d.add(1, 'day'), i++) {
          bookedNights.add(d.format(DATE_KEY));
        }
      });
  }

  const nights = checkIn && checkOut ? checkOut.diff(checkIn, 'day') : 0;
  const total = selectedRoom ? nights * Number(selectedRoom.price) : 0;
  const placeLabel = [address, location].filter(Boolean).join(', ');

  const chooseRoom = (n: number, scroll = false) => {
    setSelectedRoomN(n);
    setCheckIn(null);
    setCheckOut(null);
    if (scroll) bookingRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  // Runs after Stripe hands back a card token: charge on the server, then record the dates.
  const completeBooking = async (token: any) => {
    if (!selectedRoom || !checkIn || !checkOut) return;
    const room = selectedRoom;
    const stay = { checkIn: checkIn.format(DATE_KEY), checkOut: checkOut.format(DATE_KEY) };
    const stayNights = nights;
    const amount = total;
    setPaying(true);
    try {
      const response = await fetch(BOOKING_SERVER_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          token,
          bookRetreat: {
            name: `${nameOfCenter} – Room ${room.n}`,
            email: token?.email,
            price: amount,
            productBy: nameOfCenter,
            retreatId: centerId,
            hostId: hostId,
            bookingType: 'center',
            centerId: centerId,
            roomNumber: room.n,
            checkIn: stay.checkIn,
            checkOut: stay.checkOut,
            nights: stayNights,
          },
        }),
      });
      if (!response.ok) throw new Error(`Payment server responded with ${response.status}`);

      // Payment went through – block the dates. No guest details are stored here
      // because this collection is readable by every visitor.
      let saved = true;
      try {
        await addDoc(collection(db, BOOKINGS_COLLECTION), {
          centerId: centerId,
          roomNumber: room.n,
          checkIn: stay.checkIn,
          checkOut: stay.checkOut,
          nights: stayNights,
          createdAt: serverTimestamp(),
        });
      } catch (error) {
        saved = false;
        console.error('Payment succeeded but the dates could not be saved:', error);
      }
      setBookings((prev) => [...prev, { centerId, roomNumber: room.n, ...stay }]);
      setCheckIn(null);
      setCheckOut(null);

      // Tell the team who booked, through the same email template as inquiries.
      emailjs
        .send('service_9u700we', 'template_slv7qow', {
          user_name: '',
          user_email: token?.email,
          user_message: `PAID BOOKING – ${nameOfCenter}, Room ${room.n}. Check-in ${stay.checkIn}, check-out ${stay.checkOut} (${stayNights} nights). Total $${amount}.${saved ? '' : ' NOTE: the dates could not be saved to the calendar – please block them manually.'}`,
        }, { publicKey: 'iYI6t4bT28fP2liFc' })
        .catch((error) => console.log('Booking email failed', error));

      toast({
        title: 'Booking confirmed',
        description: `Room ${room.n} at ${nameOfCenter}, ${dayjs(stay.checkIn).format('MMM D')} – ${dayjs(stay.checkOut).format('MMM D, YYYY')}. A receipt is on its way to ${token?.email}.`,
      });
    } catch (error) {
      console.error(error);
      toast({
        title: 'Booking not completed',
        description: 'Your payment could not be processed. Please try again or send an inquiry.',
        variant: 'destructive',
      });
    } finally {
      setPaying(false);
    }
  };

  return (
    <div className="min-h-screen w-full bg-stone-50 text-stone-800">

      {/* ------------------------------ Inquiry modal ------------------------------ */}
      <Modal isOpen={inquiryModal} onClose={()=>setInquiryModal(false)} >
        <form className="mt-20 w-96 max-w-full rounded-2xl bg-white p-6 shadow-xl" onSubmit={handleSubmit} ref={form}>
          <h2 className="font-serif text-2xl text-stone-900">Contact {nameOfCenter}</h2>
          <p className="mb-5 mt-1 text-sm text-stone-500">Ask about pricing, availability or anything else.</p>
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
      <ImageModal isOpen={openList} >
        <ImageSlider slides={imageList} index={photoIndex} closeSlider={()=>setOpenList(false)}/>
      </ImageModal>
      <ImageModal isOpen={openFood} >
        <ImageSlider slides={foodPicsList} index={imageIndex} closeSlider={()=>setOpenFood(false)}/>
      </ImageModal>
      {/* Rooms and packages all share this one viewer. */}
      <ImageModal isOpen={viewer.open} >
        <ImageSlider
          slides={viewer.slides}
          index={viewer.index}
          closeSlider={() => setViewer((prev) => ({ ...prev, open: false }))}
        />
      </ImageModal>

      {/* ================================== Page ================================== */}
      <div className="mx-auto max-w-6xl px-4 pb-20 pt-24 sm:px-6">

        {/* ------------------------------- Title block ------------------------------- */}
        <header className="mb-8">
          <p className="mb-3 text-xs font-semibold uppercase tracking-widest text-lime-700">Retreat center</p>
          <h1 className="font-serif text-4xl leading-tight text-stone-900 sm:text-5xl">{nameOfCenter}</h1>
          {placeLabel && (
            <p className="mt-4 inline-flex items-center gap-1.5 text-stone-600">
              <MapPin className="h-4 w-4 shrink-0 text-lime-700" aria-hidden="true" /> {placeLabel}
            </p>
          )}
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
          <aside ref={bookingRef} className="min-w-0 scroll-mt-24 lg:order-2">
            <div className="rounded-2xl border border-stone-200 bg-white p-6 shadow-lg lg:sticky lg:top-24 lg:max-h-[calc(100vh-7rem)] lg:overflow-y-auto">
              {bookable.length === 0 || !selectedRoom ? (
                <>
                  <h2 className="font-serif text-2xl text-stone-900">Inquire for pricing and availability</h2>
                  <p className="mt-2 text-sm text-stone-600">Send a message and the center will get back to you with dates and rates.</p>
                </>
              ) : (
                <>
                  <h2 className="flex items-center gap-2 font-serif text-2xl text-stone-900">
                    <CalendarDays className="h-5 w-5 text-lime-700" aria-hidden="true" /> Book your stay
                  </h2>

                  <div className="mt-5 min-w-0" role="radiogroup" aria-label="Choose a room">
                    <p className="mb-2 text-xs font-semibold uppercase tracking-widest text-stone-500">Room</p>
                    <div className="max-h-64 space-y-2 overflow-y-auto pr-1">
                      {bookable.map((r) => {
                        const active = selectedRoom.n === r.n;
                        return (
                          <label
                            key={r.n}
                            className={`flex cursor-pointer items-center gap-3 rounded-xl border p-3 transition-colors ${
                              active ? 'border-lime-700 bg-lime-50 ring-1 ring-lime-700' : 'border-stone-200 hover:border-stone-400'
                            }`}
                          >
                            <input
                              type="radio"
                              name="center-room"
                              className="h-4 w-4 shrink-0 accent-lime-700"
                              checked={active}
                              onChange={() => chooseRoom(r.n)}
                            />
                            <span className="min-w-0 flex-1 text-sm font-medium text-stone-900">Room {r.n}</span>
                            <span className="whitespace-nowrap text-sm text-stone-700"><strong className="text-stone-900">${fmt(r.price)}</strong> / night</span>
                          </label>
                        );
                      })}
                    </div>
                  </div>

                  <div className="mt-5 rounded-xl bg-stone-50 p-4">
                    <AvailabilityCalendar
                      key={selectedRoom.n}
                      bookedNights={bookedNights}
                      checkIn={checkIn}
                      checkOut={checkOut}
                      onChange={(a: any, b: any) => { setCheckIn(a); setCheckOut(b); }}
                    />
                  </div>
                  <p className="mt-2 text-xs text-stone-500">
                    {!checkIn ? 'Pick your check-in date.' : !checkOut ? 'Now pick your check-out date.' : 'Click any date to start over.'}
                  </p>

                  {availabilityError && (
                    <p className="mt-3 rounded-lg bg-amber-50 px-3 py-2 text-sm text-amber-900">
                      We couldn't load availability right now. Please send an inquiry instead.
                    </p>
                  )}

                  <dl className="mt-5 divide-y divide-stone-100 border-y border-stone-100 text-sm">
                    <div className="flex justify-between py-2.5">
                      <dt className="text-stone-600">Check-in</dt>
                      <dd className="font-medium text-stone-900">{checkIn ? checkIn.format('MMM D, YYYY') : '—'}</dd>
                    </div>
                    <div className="flex justify-between py-2.5">
                      <dt className="text-stone-600">Check-out</dt>
                      <dd className="font-medium text-stone-900">{checkOut ? checkOut.format('MMM D, YYYY') : '—'}</dd>
                    </div>
                    {nights > 0 && (
                      <div className="flex justify-between py-2.5">
                        <dt className="text-stone-600">${fmt(selectedRoom.price)} × {nights} {nights === 1 ? 'night' : 'nights'}</dt>
                        <dd className="font-serif text-xl text-stone-900">${fmt(total)}</dd>
                      </div>
                    )}
                  </dl>
                </>
              )}

              <div className="mt-6 flex flex-col gap-3">
                {selectedRoom && (
                  nights > 0 && !availabilityError ? (
                    <StripeCheckout
                      key={`${selectedRoom.n}-${checkIn.format(DATE_KEY)}-${checkOut.format(DATE_KEY)}`}
                      stripeKey={STRIPE_KEY}
                      token={completeBooking}
                      name='Retreats Around The World'
                      description={`${nameOfCenter} – Room ${selectedRoom.n}, ${nights} ${nights === 1 ? 'night' : 'nights'}`}
                      amount={Math.round(total*100)}
                    >
                      <Button disabled={paying} className={`w-full py-6 text-base ${btnPrimary}`}>
                        {paying ? 'Processing…' : `Book for $${fmt(total)}`}
                      </Button>
                    </StripeCheckout>
                  ) : (
                    <Button disabled className="w-full bg-stone-200 py-6 text-base text-stone-500">
                      Select your dates
                    </Button>
                  )
                )}
                <Button className={`w-full ${selectedRoom ? btnOutline : btnPrimary}`} onClick={()=>setInquiryModal(true)}>
                  <Mail className="mr-1.5 h-4 w-4" aria-hidden="true" /> Inquire
                </Button>
              </div>

              {selectedRoom && (
                <div className="mt-6 border-t border-stone-100 pt-4 text-center">
                  <p className="inline-flex items-center gap-1.5 text-xs text-stone-500">
                    <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" /> Powered by Stripe &copy;
                  </p>
                  <p className="mt-1 text-xs text-stone-500">Payment will be charged by Retreats Around The World</p>
                </div>
              )}
            </div>
          </aside>

          {/* ------------------------------ Main content ------------------------------ */}
          <div className="min-w-0 space-y-6 lg:order-1 lg:col-span-2">

            {welcomeMessage && (
              <blockquote className="rounded-2xl border-l-4 border-lime-700 bg-lime-50 px-6 py-6 font-serif text-xl italic leading-relaxed text-stone-800 sm:px-8">
                {welcomeMessage}
              </blockquote>
            )}

            {kind && (
              <Section title="About this center" icon={Leaf}>
                <ExpandableText lines={6}>{kind}</ExpandableText>
              </Section>
            )}

            {facilites && (
              <Section title="Facilities provided" icon={Check}>
                <ExpandableText lines={6}>{facilites}</ExpandableText>
              </Section>
            )}

            {(groupRateRoom || dailySchedule) && (
              <div className="grid gap-6 md:grid-cols-2">
                {groupRateRoom && (
                  <Section title="Group rate" icon={Users}>
                    <ExpandableText lines={6}>{groupRateRoom}</ExpandableText>
                  </Section>
                )}
                {dailySchedule && (
                  <Section title="Programs" icon={ListChecks}>
                    <ExpandableText lines={6}>{dailySchedule}</ExpandableText>
                  </Section>
                )}
              </div>
            )}

            {(foodInformation || foodPicsList.length > 0) && (
              <Section title="Food information" icon={Utensils}>
                {foodInformation && <ExpandableText>{foodInformation}</ExpandableText>}
                {foodPicsList.length > 0 && (
                  <div className="mt-5 grid grid-cols-3 gap-3">
                    {foodPicsList.slice(0,3).map((imageUrl, index) => (
                      <button
                        type="button"
                        key={index}
                        onClick={()=>{ setImageIndex(index); setOpenFood(true); }}
                        className="group relative aspect-square overflow-hidden rounded-xl bg-stone-200"
                      >
                        <img
                          className="absolute inset-0 h-full w-full object-cover transition duration-500 group-hover:scale-105"
                          src={imageUrl}
                          alt="Retreats Around The World"
                        />
                      </button>
                    ))}
                  </div>
                )}
              </Section>
            )}

            <Section title="How do you get there?" icon={Plane}>
              <dl className="divide-y divide-stone-100">
                <div className="flex flex-wrap justify-between gap-2 py-3">
                  <dt className="text-stone-600">Nearest airport</dt>
                  <dd className="font-medium text-stone-900">{airport}</dd>
                </div>
                <div className="flex flex-wrap justify-between gap-2 py-3">
                  <dt className="text-stone-600">Airport pickup service</dt>
                  <dd className="font-medium text-stone-900">{airportPickup}</dd>
                </div>
              </dl>
            </Section>

            {(rooms.length > 0 || packages.length > 0) && (
              <div className="space-y-5">
                <h2 className="flex items-center gap-2.5 pt-4 font-serif text-3xl text-stone-900">
                  <BedDouble className="h-6 w-6 text-lime-700" aria-hidden="true" /> Rooms &amp; packages
                </h2>

                {rooms.map((r) => {
                  const showNightly = r.nightly && r.price > 0;
                  return (
                    <OfferCard
                      key={`room-${r.n}`}
                      label={r.hasPackage ? `Room ${r.n} / Package ${r.n}` : `Room ${r.n}`}
                      images={r.images}
                      onImageClick={(i: number) => openViewer(r.images, i)}
                      description={r.description}
                      pricing={
                        <>
                          {showNightly && (
                            <p className="font-serif text-3xl text-stone-900">
                              ${fmt(r.price)} <span className="font-sans text-sm text-stone-500">/ night</span>
                            </p>
                          )}
                          {r.hasPackage && (
                            <p className="mt-1 text-sm text-stone-600">
                              Package {r.n}: <strong className="text-stone-900">${fmt(r.packagePrice)}</strong>
                            </p>
                          )}
                          {!showNightly && !r.hasPackage && <p className="text-sm text-stone-500">Inquire for pricing</p>}
                        </>
                      }
                    >
                      {bookable.some((b) => b.n === r.n) ? (
                        <Button className={`px-6 ${btnPrimary}`} onClick={() => chooseRoom(r.n, true)}>
                          <CalendarDays className="mr-1.5 h-4 w-4" aria-hidden="true" /> Check availability
                        </Button>
                      ) : (
                        <Button className={`px-6 ${btnOutline}`} onClick={()=>setInquiryModal(true)}>
                          <Mail className="mr-1.5 h-4 w-4" aria-hidden="true" /> Inquire
                        </Button>
                      )}
                    </OfferCard>
                  );
                })}

                {packages.map((p) => (
                  <OfferCard
                    key={`package-${p.n}`}
                    label={`Package ${p.n}`}
                    images={p.images}
                    onImageClick={(i: number) => openViewer(p.images, i)}
                    description={p.description}
                    pricing={
                      p.price > 0 ? (
                        <p className="font-serif text-3xl text-stone-900">
                          ${fmt(p.price)} <span className="font-sans text-sm text-stone-500">/ package</span>
                        </p>
                      ) : (
                        <p className="text-sm text-stone-500">Inquire for pricing</p>
                      )
                    }
                  >
                    <Button className={`px-6 ${btnOutline}`} onClick={()=>setInquiryModal(true)}>
                      <Mail className="mr-1.5 h-4 w-4" aria-hidden="true" /> Inquire
                    </Button>
                  </OfferCard>
                ))}
              </div>
            )}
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
                  onClick={()=>viewAllPhotos(index)}
                  className="group relative aspect-[4/3] overflow-hidden rounded-xl bg-stone-200"
                >
                  <img
                    className="absolute inset-0 h-full w-full object-cover transition duration-500 group-hover:scale-105"
                    src={imageUrl}
                    alt="Retreats Around The World"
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

export default RetreatCenterDetails