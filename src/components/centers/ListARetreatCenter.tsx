import React, { useEffect, useRef, useState } from 'react';
import { onAuthStateChanged } from 'firebase/auth';
import { deleteObject, getDownloadURL, ref, uploadBytes } from 'firebase/storage';
import {
  addDoc,
  collection,
  getDocs,
  query,
  serverTimestamp,
  Timestamp,
  where,
} from 'firebase/firestore';
import { useNavigate, useParams } from 'react-router-dom';
import { v4 } from 'uuid';
import { AdapterDayjs } from '@mui/x-date-pickers/AdapterDayjs';
import { LocalizationProvider } from '@mui/x-date-pickers/LocalizationProvider';
import { DatePicker } from '@mui/x-date-pickers/DatePicker';
import type { Dayjs } from 'dayjs';

import { db, auth, storage } from '../../firebase.js';
import pic from '../../assets/form.png';
import { Button } from '../ui/button.js';
import Modal from '../Modal.js';

/* -------------------------------------------------------------------------- */
/*                                  Constants                                 */
/* -------------------------------------------------------------------------- */

/**
 * Older pages read flat fields (centerRoom1Exists, priceRoom1, pricePackage1, ...).
 * The first few rooms/packages are still written to those fields so those pages keep working.
 */
const LEGACY_SLOTS = 6;

const EMAIL_ENDPOINT = 'https://retreat-server-cc2646f08902.herokuapp.com/send-email';

const HOST_TERMS_PDF_URL =
  'https://firebasestorage.googleapis.com/v0/b/retreats-fda52.firebasestorage.app/o/Retreats_Around_The_World_Host_Terms.pdf?alt=media&token=d21b1566-82b2-49cc-b0b5-0b4f225e3e77';

const CURRENCIES = ['USD'];

/** Suggested types. These match the "Type" filter on the Retreat Centers page. */
const CENTER_TYPES = [
  'Meditation Center', 'Muay Thai Dojo', 'Vegan Retreat Center', 'Spa', 'Kong Fu',
  'Ancestral Healing', 'Yoga', 'Pilates', 'Cold Plunge', 'Hunting Lodge', 'Safari',
];

const COUNTRIES = [
  'Afghanistan', 'Albania', 'Algeria', 'Andorra', 'Angola', 'Antigua and Barbuda', 'Argentina',
  'Armenia', 'Australia', 'Austria', 'Azerbaijan', 'Bahamas', 'Bahrain', 'Bangladesh', 'Barbados',
  'Belarus', 'Belgium', 'Belize', 'Benin', 'Bhutan', 'Bolivia', 'Bosnia and Herzegovina',
  'Botswana', 'Brazil', 'Brunei', 'Bulgaria', 'Burkina Faso', 'Burundi', 'Cabo Verde', 'Cambodia',
  'Cameroon', 'Canada', 'Central African Republic', 'Chad', 'Chile', 'China', 'Colombia',
  'Comoros', 'Congo (Congo-Brazzaville)', 'Costa Rica', 'Croatia', 'Cuba', 'Cyprus',
  'Czechia (Czech Republic)', 'Democratic Republic of the Congo', 'Denmark', 'Djibouti',
  'Dominica', 'Dominican Republic', 'Ecuador', 'Egypt', 'El Salvador', 'Equatorial Guinea',
  'Eritrea', 'Estonia', 'Ethiopia', 'Fiji', 'Finland', 'France', 'Gabon', 'Gambia', 'Georgia',
  'Germany', 'Ghana', 'Greece', 'Grenada', 'Guatemala', 'Guinea', 'Guinea-Bissau', 'Guyana',
  'Haiti', 'Holy See', 'Honduras', 'Hungary', 'Iceland', 'India', 'Indonesia', 'Iran', 'Iraq',
  'Ireland', 'Israel', 'Italy', 'Jamaica', 'Japan', 'Jordan', 'Kazakhstan', 'Kenya', 'Kiribati',
  'Kuwait', 'Kyrgyzstan', 'Laos', 'Latvia', 'Lebanon', 'Lesotho', 'Liberia', 'Libya',
  'Liechtenstein', 'Lithuania', 'Luxembourg', 'Madagascar', 'Malawi', 'Malaysia', 'Maldives',
  'Mali', 'Malta', 'Marshall Islands', 'Mauritania', 'Mauritius', 'Mexico', 'Micronesia',
  'Moldova', 'Monaco', 'Mongolia', 'Montenegro', 'Morocco', 'Mozambique', 'Myanmar (Burma)',
  'Namibia', 'Nauru', 'Nepal', 'Netherlands', 'New Zealand', 'Nicaragua', 'Niger', 'Nigeria',
  'North Korea', 'North Macedonia', 'Norway', 'Oman', 'Pakistan', 'Palau', 'Palestine', 'Panama',
  'Papua New Guinea', 'Paraguay', 'Peru', 'Philippines', 'Poland', 'Portugal', 'Qatar', 'Romania',
  'Russia', 'Rwanda', 'Saint Kitts and Nevis', 'Saint Lucia', 'Saint Vincent and the Grenadines',
  'Samoa', 'San Marino', 'Sao Tome and Principe', 'Saudi Arabia', 'Senegal', 'Serbia',
  'Seychelles', 'Sierra Leone', 'Singapore', 'Slovakia', 'Slovenia', 'Solomon Islands', 'Somalia',
  'South Africa', 'South Korea', 'South Sudan', 'Spain', 'Sri Lanka', 'Sudan', 'Suriname',
  'Sweden', 'Switzerland', 'Syria', 'Taiwan', 'Tajikistan', 'Tanzania', 'Thailand', 'Timor-Leste',
  'Togo', 'Tonga', 'Trinidad and Tobago', 'Tunisia', 'Turkey', 'Turkmenistan', 'Tuvalu', 'Uganda',
  'Ukraine', 'United Arab Emirates', 'United Kingdom', 'United States of America', 'Uruguay',
  'Uzbekistan', 'Vanuatu', 'Venezuela', 'Vietnam', 'Yemen', 'Zambia', 'Zimbabwe',
];

const US_STATES = [
  'Alabama', 'Alaska', 'Arizona', 'Arkansas', 'California', 'Colorado', 'Connecticut', 'Delaware',
  'Florida', 'Georgia', 'Hawaii', 'Idaho', 'Illinois', 'Indiana', 'Iowa', 'Kansas', 'Kentucky',
  'Louisiana', 'Maine', 'Maryland', 'Massachusetts', 'Michigan', 'Minnesota', 'Mississippi',
  'Missouri', 'Montana', 'Nebraska', 'Nevada', 'New Hampshire', 'New Jersey', 'New Mexico',
  'New York', 'North Carolina', 'North Dakota', 'Ohio', 'Oklahoma', 'Oregon', 'Pennsylvania',
  'Puerto Rico', 'Rhode Island', 'South Carolina', 'South Dakota', 'Tennessee', 'Texas', 'Utah',
  'Vermont', 'Virginia', 'Washington', 'West Virginia', 'Wisconsin', 'Wyoming',
];

/* ------------------------------ Shared styles ------------------------------ */

const labelClass = 'block text-gray-700 text-sm font-bold mb-2';
const inputClass =
  'shadow appearance-none border rounded w-full py-2 px-3 text-gray-700 leading-tight focus:outline-none focus:shadow-outline';
const textareaClass =
  'block p-2.5 w-full text-sm text-gray-900 bg-gray-50 rounded-lg border border-gray-300 focus:ring-blue-500 focus:border-blue-500';
const greenButtonClass =
  'bg-lime-700 text-white font-bold py-2 px-4 rounded focus:outline-none focus:shadow-outline';
const heroButtonClass =
  'bg-white text-retreat-forest hover:bg-retreat-cream hover:text-retreat-forest font-medium text-base px-8 py-6';

/* -------------------------------------------------------------------------- */
/*                                    Types                                   */
/* -------------------------------------------------------------------------- */

interface CenterForm {
  retreatCenterName: string;
  retreatType: string;
  address: string;
  country: string;
  state: string;
  price: string;
  currency: string;
  startDate: Dayjs | null;
  endDate: Dayjs | null;
  kind: string;
  facilities: string;
  groupRate: string;
  foodInformation: string;
  dailySchedule: string;
  nearestAirport: string;
  pickupService: string;
  notIncluded: string;
  welcomeMessage: string;
}

interface Room {
  /** Stable id for React keys and the storage folder; never reused after a room is removed. */
  id: number;
  about: string;
  chargesPerNight: boolean;
  pricePerNight: string;
  images: string[];
}

interface Package {
  /** Stable id for React keys and the storage folder; never reused after a package is removed. */
  id: number;
  about: string;
  price: string;
  images: string[];
}

interface Host {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
}

const initialForm: CenterForm = {
  retreatCenterName: '',
  retreatType: '',
  address: '',
  country: '',
  state: '',
  price: '',
  currency: 'USD',
  startDate: null,
  endDate: null,
  kind: '',
  facilities: '',
  groupRate: '',
  foodInformation: '',
  dailySchedule: '',
  nearestAirport: '',
  pickupService: '',
  notIncluded: '',
  welcomeMessage: '',
};

const newRoom = (id: number): Room => ({
  id,
  about: '',
  chargesPerNight: false,
  pricePerNight: '',
  images: [],
});

const newPackage = (id: number): Package => ({
  id,
  about: '',
  price: '',
  images: [],
});

/* -------------------------------------------------------------------------- */
/*                                   Helpers                                  */
/* -------------------------------------------------------------------------- */

/** Parses a price field; empty or invalid input becomes 0 instead of NaN. */
const toPrice = (value: string): number => {
  const parsed = parseFloat(value);
  return Number.isFinite(parsed) && parsed >= 0 ? parsed : 0;
};

const toTimestamp = (date: Dayjs | null): Timestamp | null =>
  date && date.isValid() ? Timestamp.fromDate(date.toDate()) : null;

/** Best-effort removal of uploaded images, used when a room or package is removed. */
const deleteImages = (urls: string[]) =>
  Promise.all(
    urls.map((url) =>
      deleteObject(ref(storage, url)).catch((err) => console.error('Error deleting image: ', err)),
    ),
  );

/* Immutable updates for the room / package lists. */
type ListSetter<T> = React.Dispatch<React.SetStateAction<T[]>>;

const patchItem = <T extends { id: number }>(setItems: ListSetter<T>, id: number, patch: Partial<T>) =>
  setItems((prev) => prev.map((item) => (item.id === id ? { ...item, ...patch } : item)));

const addItemImage = <T extends { id: number; images: string[] }>(
  setItems: ListSetter<T>,
  id: number,
  url: string,
) =>
  setItems((prev) =>
    prev.map((item) => (item.id === id ? { ...item, images: [...item.images, url] } : item)),
  );

const removeItemImage = <T extends { id: number; images: string[] }>(
  setItems: ListSetter<T>,
  id: number,
  url: string,
) =>
  setItems((prev) =>
    prev.map((item) =>
      item.id === id ? { ...item, images: item.images.filter((image) => image !== url) } : item,
    ),
  );

/* -------------------------------------------------------------------------- */
/*                              Small UI components                           */
/* -------------------------------------------------------------------------- */

interface YesNoSelectProps {
  value: boolean;
  onChange: (value: boolean) => void;
}

function YesNoSelect({ value, onChange }: YesNoSelectProps) {
  return (
    <select
      className="border-2 rounded p-1"
      value={value ? 'Yes' : 'No'}
      onChange={(e) => onChange(e.target.value === 'Yes')}
    >
      <option value="No">No</option>
      <option value="Yes">Yes</option>
    </select>
  );
}

interface ImageUploaderProps {
  id: string;
  label: string;
  /** Storage folder the images are uploaded to (no trailing slash). */
  storagePath: string;
  images: string[];
  onAdd: (url: string) => void;
  onRemove: (url: string) => void;
}

/**
 * File picker + upload button + thumbnail list.
 * Each uploader keeps its own selected file, so picking a file in one
 * section can never be uploaded into a different section.
 */
function ImageUploader({ id, label, storagePath, images, onAdd, onRemove }: ImageUploaderProps) {
  const [file, setFile] = useState<File | null>(null);
  const [inputKey, setInputKey] = useState(0);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  const upload = async () => {
    if (!file) {
      setError('Please choose an image first.');
      return;
    }
    if (!file.type.startsWith('image/')) {
      setError('Only image files can be uploaded.');
      return;
    }

    setBusy(true);
    setError('');
    try {
      // UUID goes first so the file keeps its extension.
      const imageRef = ref(storage, `${storagePath}/${v4()}-${file.name}`);
      const snapshot = await uploadBytes(imageRef, file);
      const url = await getDownloadURL(snapshot.ref);
      onAdd(url);
      setFile(null);
      setInputKey((key) => key + 1); // clears the file input
    } catch (err) {
      console.error('Error uploading image: ', err);
      setError('Upload failed. Please try again.');
    } finally {
      setBusy(false);
    }
  };

  const remove = async (url: string) => {
    setError('');
    try {
      await deleteObject(ref(storage, url));
      onRemove(url);
    } catch (err) {
      console.error('Error deleting image: ', err);
      setError('Could not delete the image. Please try again.');
    }
  };

  return (
    <div className="mb-4">
      <label htmlFor={id}>{label}</label>
      <br />
      <input
        key={inputKey}
        id={id}
        type="file"
        accept="image/*"
        className="bg-lime-700 cursor-pointer m-4 text-white font-bold py-2 px-4 rounded focus:outline-none focus:shadow-outline"
        onChange={(e) => setFile(e.target.files?.[0] ?? null)}
      />
      <Button type="button" onClick={upload} disabled={busy} className={greenButtonClass}>
        {busy ? 'Uploading...' : 'Upload Image'}
      </Button>

      {error && <p className="text-red-600 text-sm mt-2">{error}</p>}

      {images.map((url) => (
        <div key={url} className="border-2 rounded border-solid border-lime-700 p-4 mt-2">
          <img src={url} alt="Uploaded" className="w-[250px] h-auto" />
          <br />
          <Button type="button" onClick={() => remove(url)} className={greenButtonClass}>
            Delete Image
          </Button>
        </div>
      ))}
    </div>
  );
}

interface RoomSectionProps {
  number: number;
  room: Room;
  centerId: number;
  onChange: (patch: Partial<Room>) => void;
  onAddImage: (url: string) => void;
  onRemoveImage: (url: string) => void;
  onRemove: () => void;
}

function RoomSection({
  number,
  room,
  centerId,
  onChange,
  onAddImage,
  onRemoveImage,
  onRemove,
}: RoomSectionProps) {
  return (
    <div className="border-2 rounded p-4 mb-4">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-lg font-bold">Room {number}</h3>
        <Button type="button" variant="outline" onClick={onRemove}>
          Remove room
        </Button>
      </div>

      <div className="mb-4">
        <label className={labelClass} htmlFor={`room-${room.id}-about`}>
          About Room {number}
        </label>
        <textarea
          id={`room-${room.id}-about`}
          rows={4}
          className={textareaClass}
          placeholder="Write your thoughts here..."
          value={room.about}
          onChange={(e) => onChange({ about: e.target.value })}
        />
      </div>

      <ImageUploader
        id={`room-${room.id}-images`}
        label={`Upload pics of Room ${number}`}
        storagePath={`/centerImages/room${room.id}/${centerId}`}
        images={room.images}
        onAdd={onAddImage}
        onRemove={onRemoveImage}
      />

      <div>
        <label className={labelClass}>Do you charge per night?</label>
        <YesNoSelect
          value={room.chargesPerNight}
          onChange={(chargesPerNight) => onChange({ chargesPerNight })}
        />
        {room.chargesPerNight && (
          <div className="mt-4">
            <label className={labelClass} htmlFor={`room-${room.id}-price`}>
              Price per night for Room {number}
            </label>
            <input
              id={`room-${room.id}-price`}
              className={inputClass}
              type="number"
              min="0"
              step="0.01"
              placeholder="Price"
              value={room.pricePerNight}
              onChange={(e) => onChange({ pricePerNight: e.target.value })}
            />
          </div>
        )}
      </div>
    </div>
  );
}

interface PackageSectionProps {
  number: number;
  pkg: Package;
  centerId: number;
  onChange: (patch: Partial<Package>) => void;
  onAddImage: (url: string) => void;
  onRemoveImage: (url: string) => void;
  onRemove: () => void;
}

function PackageSection({
  number,
  pkg,
  centerId,
  onChange,
  onAddImage,
  onRemoveImage,
  onRemove,
}: PackageSectionProps) {
  return (
    <div className="border-2 rounded p-4 mb-4">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-lg font-bold">Package {number}</h3>
        <Button type="button" variant="outline" onClick={onRemove}>
          Remove package
        </Button>
      </div>

      <div className="mb-4">
        <label className={labelClass} htmlFor={`package-${pkg.id}-about`}>
          About Package {number}
        </label>
        <textarea
          id={`package-${pkg.id}-about`}
          rows={4}
          className={textareaClass}
          placeholder="What does this package include?"
          value={pkg.about}
          onChange={(e) => onChange({ about: e.target.value })}
        />
      </div>

      <div className="mb-4">
        <label className={labelClass} htmlFor={`package-${pkg.id}-price`}>
          Price for Package {number}
        </label>
        <input
          id={`package-${pkg.id}-price`}
          className={inputClass}
          type="number"
          min="0"
          step="0.01"
          placeholder="Price"
          value={pkg.price}
          onChange={(e) => onChange({ price: e.target.value })}
        />
      </div>

      <ImageUploader
        id={`package-${pkg.id}-images`}
        label={`Upload pics of Package ${number}`}
        storagePath={`/centerImages/package${pkg.id}/${centerId}`}
        images={pkg.images}
        onAdd={onAddImage}
        onRemove={onRemoveImage}
      />
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/*                               Main component                               */
/* -------------------------------------------------------------------------- */

function ListARetreatCenter() {
  const { id: userId } = useParams<{ id: string }>();
  const navigate = useNavigate();

  // Lazy initializer so the id is generated once, not on every render.
  const [centerId] = useState(() => Math.floor(Math.random() * 1000000));

  const [form, setForm] = useState<CenterForm>(initialForm);
  const [rooms, setRooms] = useState<Room[]>([]);
  const [packages, setPackages] = useState<Package[]>([]);
  const nextRoomId = useRef(1);
  const nextPackageId = useRef(1);
  const [centerImages, setCenterImages] = useState<string[]>([]);
  const [foodImages, setFoodImages] = useState<string[]>([]);

  const [host, setHost] = useState<Host>({ id: '', firstName: '', lastName: '', email: '' });
  const [isTermsOpen, setIsTermsOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState('');

  /* ------------------------------ State helpers ----------------------------- */

  const setField = <K extends keyof CenterForm>(field: K, value: CenterForm[K]) =>
    setForm((prev) => ({ ...prev, [field]: value }));

  const addRoom = () => {
    const id = nextRoomId.current;
    nextRoomId.current += 1;
    setRooms((prev) => [...prev, newRoom(id)]);
  };

  const removeRoom = (room: Room, number: number) => {
    if (!window.confirm(`Remove Room ${number}? Its details and photos will be deleted.`)) return;
    deleteImages(room.images);
    setRooms((prev) => prev.filter((item) => item.id !== room.id));
  };

  const addPackage = () => {
    const id = nextPackageId.current;
    nextPackageId.current += 1;
    setPackages((prev) => [...prev, newPackage(id)]);
  };

  const removePackage = (pkg: Package, number: number) => {
    if (!window.confirm(`Remove Package ${number}? Its details and photos will be deleted.`)) return;
    deleteImages(pkg.images);
    setPackages((prev) => prev.filter((item) => item.id !== pkg.id));
  };

  /* ------------------------------- Load host -------------------------------- */

  useEffect(() => {
    window.scrollTo(0, 0);

    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      if (!user) {
        setHost({ id: '', firstName: '', lastName: '', email: '' });
        return;
      }

      try {
        // Query with user.uid directly: the hostId state is not updated yet at this point.
        const hostQuery = query(collection(db, 'hosts'), where('hostId', '==', user.uid));
        const snapshot = await getDocs(hostQuery);
        const data = snapshot.docs[0]?.data();

        setHost({
          id: user.uid,
          firstName: data?.hostFirstName ?? '',
          lastName: data?.hostLastName ?? '',
          email: data?.hostEmail ?? user.email ?? '',
        });
      } catch (err) {
        console.error('Error loading host profile: ', err);
        setHost({ id: user.uid, firstName: '', lastName: '', email: user.email ?? '' });
      }
    });

    return unsubscribe;
  }, []);

  /* --------------------------------- Submit --------------------------------- */

  const validate = (): string => {
    if (!host.id) return 'Please sign in as a host before listing a retreat center.';
    if (!form.retreatCenterName.trim()) return 'Please enter the name of the retreat center.';
    if (!form.country) return 'Please select a country.';
    if (form.startDate && form.endDate && form.endDate.isBefore(form.startDate)) {
      return 'The end date of availability must be after the start date.';
    }
    if (centerImages.length === 0) return 'Please upload at least one image of your retreat center.';
    return '';
  };

  const sendConfirmationEmail = async () => {
    if (!host.email) return;
    try {
      const response = await fetch(EMAIL_ENDPOINT, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: host.firstName,
          email: host.email,
          content:
            'Thank you for hosting your retreat with us! We will review your submission and get back to you soon.',
        }),
      });
      if (!response.ok) console.error('Confirmation email failed with status', response.status);
    } catch (err) {
      // The listing is already saved; a failed email must not block the host.
      console.error('Error sending confirmation email: ', err);
    }
  };

  const handleSubmit = async () => {
    if (isSubmitting) return;

    const validationError = validate();
    if (validationError) {
      setError(validationError);
      return;
    }

    setError('');
    setIsSubmitting(true);

    // Full lists: this is the source of truth and has no size limit.
    const roomList = rooms.map((room) => ({
      about: room.about,
      chargesPerNight: room.chargesPerNight,
      pricePerNight: room.chargesPerNight ? toPrice(room.pricePerNight) : 0,
      images: room.images,
    }));
    const packageList = packages.map((pkg) => ({
      about: pkg.about,
      price: toPrice(pkg.price),
      images: pkg.images,
    }));

    // Legacy flat fields for the first few rooms/packages (centerRoom1Exists, priceRoom1, ...).
    const legacyFields: Record<string, boolean | number | string> = {};
    for (let i = 0; i < LEGACY_SLOTS; i += 1) {
      const n = i + 1;
      const room = roomList[i];
      const pkg = packageList[i];
      legacyFields[`centerRoom${n}Exists`] = Boolean(room);
      legacyFields[`accommodation${n}`] = room?.about ?? '';
      legacyFields[`centerNightRoom${n}`] = room?.chargesPerNight ?? false;
      legacyFields[`priceRoom${n}`] = room?.pricePerNight ?? 0;
      legacyFields[`package${n}Exists`] = Boolean(pkg);
      legacyFields[`pricePackage${n}`] = pkg?.price ?? 0;
    }

    try {
      await addDoc(collection(db, 'centers'), {
        type1: form.retreatType,
        retreatCenterName: form.retreatCenterName.trim(),
        address: form.address,
        location: form.country,
        state: form.state,
        price: toPrice(form.price),
        currency: form.currency,
        centerId,
        id: `${v4()}${userId ?? ''}`,
        hostId: host.id,
        hostFirstName: host.firstName,
        hostLastName: host.lastName,
        hostEmail: host.email,
        isDisplayed: true,
        startAt: toTimestamp(form.startDate),
        endAt: toTimestamp(form.endDate),
        kind: form.kind,
        facilities: form.facilities,
        groupRateRoom: form.groupRate,
        foodInformation: form.foodInformation,
        dailySchedule: form.dailySchedule,
        nearestAirport: form.nearestAirport,
        airportService: form.pickupService,
        notIncluded: form.notIncluded,
        welcomeMessage: form.welcomeMessage,
        pic1: centerImages[0],
        createdAt: serverTimestamp(),
        rooms: roomList,
        packages: packageList,
        ...legacyFields,
      });

      await sendConfirmationEmail();
      navigate('/');
    } catch (err) {
      console.error('Error listing retreat center: ', err);
      setError('Something went wrong while saving your retreat center. Please try again.');
      setIsSubmitting(false);
    }
  };

  /* --------------------------------- Render --------------------------------- */

  return (
    <div>
      {/* Hero */}
      <div className="relative h-[600px] min-h-[600px] w-full overflow-hidden">
        <Modal isOpen={isTermsOpen} onClose={() => setIsTermsOpen(false)}>
          <div className="p-6 pt-24 text-center h-[700px]">
            <h2 className="text-2xl font-bold mb-4">Please read the terms and conditions</h2>
            <p className="mb-4">
              This PDF includes sections dedicated to:
              <br />
              <strong>Good Faith Agreements:</strong> Establishing a foundation of honesty,
              transparency, and fair dealing.
              <br />
              <strong>Host Responsibilities:</strong> Covering listing accuracy, operational
              delivery, and legal/safety compliance.
              <br />
              <strong>Professional Standards:</strong> Guidelines for communication and service
              quality.
              <br />
              <strong>Financial Obligations:</strong> Clarity on pricing and booking integrity.
            </p>
            <Button
              type="button"
              onClick={() => window.open(HOST_TERMS_PDF_URL, '_blank', 'noopener,noreferrer')}
              className="bg-retreat-forest text-white hover:bg-retreat-cream hover:text-retreat-forest"
            >
              Open PDF
            </Button>
          </div>
        </Modal>

        <div
          className="absolute inset-0 bg-cover bg-center"
          style={{ backgroundImage: `url(${pic})` }}
        />
        <div className="absolute inset-0 hero-gradient flex flex-col justify-center">
          <div className="container mx-auto max-w-3xl px-4 md:px-6">
            <div className="animate-fade-in">
              <h1 className="text-2xl md:text-3xl md:pt-6 font-serif font-bold tracking-tight text-white mb-6">
                Before you host a retreat, please read through our policies and guidelines.
              </h1>

              <div className="flex flex-col sm:flex-row gap-4">
                <Button type="button" className={heroButtonClass} onClick={() => setIsTermsOpen(true)}>
                  Terms and Conditions
                </Button>
                {/* TODO: these two buttons have no content to open yet. */}
                <Button type="button" variant="outline" className={heroButtonClass}>
                  Cancellation Policy
                </Button>
                <Button type="button" variant="outline" className={heroButtonClass}>
                  Funds and Payouts
                </Button>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Form */}
      <div className="grid justify-center items-center">
        <form
          className="bg-white max-w-full min-w-xs shadow-md rounded px-8 pt-6 pb-8 mt-4"
          onSubmit={(e) => e.preventDefault()}
        >
          {/* ---------------------------- Basic details --------------------------- */}
          <div className="mb-4">
            <label className={labelClass} htmlFor="center-name">
              Name of Retreat Center
            </label>
            <input
              id="center-name"
              className={inputClass}
              type="text"
              placeholder="Name of Retreat"
              value={form.retreatCenterName}
              onChange={(e) => setField('retreatCenterName', e.target.value)}
            />
          </div>

          <div className="mb-4">
            <label className={labelClass} htmlFor="center-type">
              Type of Retreat Center
            </label>
            <input
              id="center-type"
              className={inputClass}
              type="text"
              list="center-type-options"
              placeholder="Choose a type or write your own"
              value={form.retreatType}
              onChange={(e) => setField('retreatType', e.target.value)}
            />
            <datalist id="center-type-options">
              {CENTER_TYPES.map((type) => (
                <option key={type} value={type} />
              ))}
            </datalist>
          </div>

          <div className="mb-4">
            <label className={labelClass} htmlFor="center-address">
              Address of Retreat Center
            </label>
            <input
              id="center-address"
              className={inputClass}
              type="text"
              placeholder="Address of Retreat"
              value={form.address}
              onChange={(e) => setField('address', e.target.value)}
            />
          </div>

          <div className="mb-4">
            <label className={labelClass} htmlFor="center-country">
              Country
            </label>
            <select
              id="center-country"
              className={inputClass}
              value={form.country}
              onChange={(e) => setField('country', e.target.value)}
            >
              <option value="">Select Location</option>
              {COUNTRIES.map((country) => (
                <option key={country} value={country}>
                  {country}
                </option>
              ))}
            </select>

            <label className={`${labelClass} mt-4`} htmlFor="center-state">
              State of Retreat (if in the US)
            </label>
            <select
              id="center-state"
              className={inputClass}
              value={form.state}
              onChange={(e) => setField('state', e.target.value)}
            >
              <option value="">Select US State</option>
              {US_STATES.map((state) => (
                <option key={state} value={state}>
                  {state}
                </option>
              ))}
            </select>
          </div>

          {/* ------------------------------- Pricing ------------------------------ */}
          <div className="mb-4">
            <label className={labelClass} htmlFor="center-price">
              Price per night
            </label>
            <input
              id="center-price"
              className={inputClass}
              type="number"
              min="0"
              step="0.01"
              placeholder="Price"
              value={form.price}
              onChange={(e) => setField('price', e.target.value)}
            />

            <label className={`${labelClass} mt-4`} htmlFor="center-currency">
              Currency (applies to all room and package prices)
            </label>
            <select
              id="center-currency"
              className={inputClass}
              value={form.currency}
              onChange={(e) => setField('currency', e.target.value)}
            >
              {CURRENCIES.map((currency) => (
                <option key={currency} value={currency}>
                  {currency}
                </option>
              ))}
            </select>
          </div>

          {/* ----------------------------- Availability --------------------------- */}
          <p className="mb-4">
            You can enter the entire year here. Exact dates are open to discussion.
          </p>

          <LocalizationProvider dateAdapter={AdapterDayjs}>
            <div className="mb-6 flex flex-wrap gap-4">
              <div>
                <label className={labelClass}>Start Date of Availability</label>
                <DatePicker
                  value={form.startDate}
                  onChange={(date) => setField('startDate', date)}
                />
              </div>
              <div>
                <label className={labelClass}>End Date of Availability</label>
                <DatePicker
                  value={form.endDate}
                  minDate={form.startDate ?? undefined}
                  onChange={(date) => setField('endDate', date)}
                />
              </div>
            </div>
          </LocalizationProvider>

          {/* ----------------------------- Descriptions --------------------------- */}
          <div className="mb-4">
            <label className={labelClass} htmlFor="center-about">
              Tell us something about the Retreat Center
            </label>
            <textarea
              id="center-about"
              rows={4}
              className={textareaClass}
              placeholder="Write your thoughts here..."
              value={form.kind}
              onChange={(e) => setField('kind', e.target.value)}
            />
          </div>

          <div className="mb-4">
            <label className={labelClass} htmlFor="center-facilities">
              Facilities Provided
            </label>
            <textarea
              id="center-facilities"
              rows={4}
              className={textareaClass}
              placeholder="Spa, Gym, Tour guide..."
              value={form.facilities}
              onChange={(e) => setField('facilities', e.target.value)}
            />
          </div>

          <div className="mb-4">
            <label className={labelClass} htmlFor="center-group-rates">
              Enter Group Rates
            </label>
            <textarea
              id="center-group-rates"
              rows={4}
              className={textareaClass}
              placeholder="Group Rates"
              value={form.groupRate}
              onChange={(e) => setField('groupRate', e.target.value)}
            />
          </div>

          <div className="mb-4">
            <label className={labelClass} htmlFor="center-food">
              Food information (What kind of food are you serving?)
            </label>
            <textarea
              id="center-food"
              rows={4}
              className={textareaClass}
              placeholder="Food Information"
              value={form.foodInformation}
              onChange={(e) => setField('foodInformation', e.target.value)}
            />
          </div>

          <div className="mb-4">
            <label className={labelClass} htmlFor="center-programs">
              Programs included in the Retreat Center (Yoga, Meditation, Hiking, etc.)
            </label>
            <textarea
              id="center-programs"
              rows={4}
              className={textareaClass}
              placeholder="Programs"
              value={form.dailySchedule}
              onChange={(e) => setField('dailySchedule', e.target.value)}
            />
          </div>

          <ImageUploader
            id="food-images"
            label="Upload at least one image of food or the menu"
            storagePath={`/centerImages/food/${centerId}`}
            images={foodImages}
            onAdd={(url) => setFoodImages((prev) => [...prev, url])}
            onRemove={(url) => setFoodImages((prev) => prev.filter((image) => image !== url))}
          />

          {/* -------------------------------- Rooms ------------------------------- */}
          <div className="my-4 border-2 rounded p-4">
            <h2 className="text-lg font-bold mb-2">Rooms</h2>
            {rooms.length === 0 && (
              <p className="text-sm text-gray-600 mb-4">No rooms added yet. Add as many as you need.</p>
            )}
            {rooms.map((room, index) => (
              <RoomSection
                key={room.id}
                number={index + 1}
                room={room}
                centerId={centerId}
                onChange={(patch) => patchItem(setRooms, room.id, patch)}
                onAddImage={(url) => addItemImage(setRooms, room.id, url)}
                onRemoveImage={(url) => removeItemImage(setRooms, room.id, url)}
                onRemove={() => removeRoom(room, index + 1)}
              />
            ))}
            <Button type="button" className={greenButtonClass} onClick={addRoom}>
              + Add a room
            </Button>
          </div>

          {/* ------------------------------- Packages ----------------------------- */}
          <div className="my-4 border-2 rounded p-4">
            <h2 className="text-lg font-bold mb-2">Packages</h2>
            {packages.length === 0 && (
              <p className="text-sm text-gray-600 mb-4">
                No packages added yet. Add as many as you need.
              </p>
            )}
            {packages.map((pkg, index) => (
              <PackageSection
                key={pkg.id}
                number={index + 1}
                pkg={pkg}
                centerId={centerId}
                onChange={(patch) => patchItem(setPackages, pkg.id, patch)}
                onAddImage={(url) => addItemImage(setPackages, pkg.id, url)}
                onRemoveImage={(url) => removeItemImage(setPackages, pkg.id, url)}
                onRemove={() => removePackage(pkg, index + 1)}
              />
            ))}
            <Button type="button" className={greenButtonClass} onClick={addPackage}>
              + Add a package
            </Button>
          </div>

          {/* -------------------------------- Travel ------------------------------ */}
          <div className="mb-4 mt-4">
            <label className={labelClass} htmlFor="center-airport">
              Nearest Airport
            </label>
            <input
              id="center-airport"
              className={inputClass}
              type="text"
              placeholder="Nearest Airport"
              value={form.nearestAirport}
              onChange={(e) => setField('nearestAirport', e.target.value)}
            />
          </div>

          <div className="mb-4">
            <label className={labelClass} htmlFor="center-pickup">
              Provide Airport Pickup Services:
            </label>
            <select
              id="center-pickup"
              className={inputClass}
              value={form.pickupService}
              onChange={(e) => setField('pickupService', e.target.value)}
            >
              <option value="">Select</option>
              <option value="Yes">Yes</option>
              <option value="No">No</option>
            </select>
          </div>

          <div className="mb-4">
            <label className={labelClass} htmlFor="center-not-included">
              What's not included?
            </label>
            <textarea
              id="center-not-included"
              rows={4}
              className={textareaClass}
              placeholder="Write what is not included here..."
              value={form.notIncluded}
              onChange={(e) => setField('notIncluded', e.target.value)}
            />
          </div>

          <ImageUploader
            id="center-images"
            label="Upload at least one image of your retreat center"
            storagePath={`/centerImages/${centerId}`}
            images={centerImages}
            onAdd={(url) => setCenterImages((prev) => [...prev, url])}
            onRemove={(url) => setCenterImages((prev) => prev.filter((image) => image !== url))}
          />

          <div className="mb-4">
            <label className={labelClass} htmlFor="center-welcome">
              Welcome Message
            </label>
            <textarea
              id="center-welcome"
              rows={4}
              className={textareaClass}
              placeholder="Enter your welcome message here..."
              value={form.welcomeMessage}
              onChange={(e) => setField('welcomeMessage', e.target.value)}
            />
          </div>

          {error && (
            <p className="text-red-600 font-semibold mb-4" role="alert">
              {error}
            </p>
          )}

          <Button
            type="button"
            className="bg-lime-700 hover:bg-lime-900 text-white font-bold py-2 px-4 rounded focus:outline-none focus:shadow-outline"
            onClick={handleSubmit}
            disabled={isSubmitting}
          >
            {isSubmitting ? 'Listing your center...' : 'List your center'}
          </Button>
        </form>
      </div>
    </div>
  );
}

export default ListARetreatCenter;