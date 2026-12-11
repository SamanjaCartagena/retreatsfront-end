import React, { useState, useEffect, useRef } from 'react'
import type { Dispatch, SetStateAction, ReactNode, ChangeEvent, FormEvent } from 'react'
import type { Dayjs } from 'dayjs'
import { onAuthStateChanged } from 'firebase/auth'
import { getDownloadURL, ref, uploadBytes, deleteObject } from 'firebase/storage'
import {
  collection,
  query,
  where,
  getDocs,
  addDoc,
  serverTimestamp,
  Timestamp,
} from 'firebase/firestore'
import { db, auth, storage } from '../../firebase.js'
import { useParams, useNavigate } from 'react-router-dom'
import { v4 } from 'uuid'
import { AdapterDayjs } from '@mui/x-date-pickers/AdapterDayjs'
import { LocalizationProvider } from '@mui/x-date-pickers/LocalizationProvider'
import { DatePicker } from '@mui/x-date-pickers/DatePicker'
import pic from '../../assets/form.png'
import { Button } from '../ui/button.js'
import Modal from '../Modal.js'
import { createUniqueSlug } from './retreatSlug.js'

const TERMS_PDF =
  'https://firebasestorage.googleapis.com/v0/b/retreats-fda52.firebasestorage.app/o/Retreats_Around_The_World_Host_Terms.pdf?alt=media&token=d21b1566-82b2-49cc-b0b5-0b4f225e3e77'

const EMAIL_ENDPOINT = 'https://retreat-server-cc2646f08902.herokuapp.com/send-email'

// [saved value, label shown]
const RETREAT_TYPES: [string, string][] = [
  ['Adventure', 'Adventure'],
  ['Art', 'Art'],
  ['Ayahuasca', 'Ayahuasca'],
  ['Ayurveda', 'Ayurveda'],
  ['Breathwork', 'Breathwork'],
  ['Camp', 'Camp'],
  ['Chakras', 'Chakras'],
  ['Desert Camp', 'Desert Camp'],
  ['Detox', 'Detox'],
  ['Energy', 'Energy Healing'],
  ['Horse', 'Horse Retreat'],
  ['Martial Arts', 'Martial Arts'],
  ['Meditation', 'Meditation'],
  ['Mens Retreat', "Men's Retreat"],
  ['Plant Medicine', 'Plant Medicine'],
  ['Shamanic Journey', 'Shamanic Journey'],
  ['Sound Healing', 'Sound Healing'],
  ['Spiritual', 'Spiritual'],
  ['Surfing', 'Surfing'],
  ['Vegan', 'Vegan'],
  ['Views', 'Views'],
  ['Womens Retreat', "Women's Retreat"],
  ['Writing', 'Writing'],
  ['Yoga', 'Yoga'],
]

const COUNTRIES = [
  'Afghanistan', 'Albania', 'Algeria', 'Andorra', 'Angola', 'Antigua and Barbuda', 'Argentina',
  'Armenia', 'Australia', 'Austria', 'Azerbaijan', 'Bahamas', 'Bahrain', 'Bangladesh', 'Barbados',
  'Belarus', 'Belgium', 'Belize', 'Benin', 'Bhutan', 'Bolivia', 'Bosnia and Herzegovina', 'Botswana',
  'Brazil', 'Brunei', 'Bulgaria', 'Burkina Faso', 'Burundi', 'Cabo Verde', 'Cambodia', 'Cameroon',
  'Canada', 'Central African Republic', 'Chad', 'Chile', 'China', 'Colombia', 'Comoros',
  'Congo (Congo-Brazzaville)', 'Costa Rica', 'Croatia', 'Cuba', 'Cyprus', 'Czechia (Czech Republic)',
  'Democratic Republic of the Congo', 'Denmark', 'Djibouti', 'Dominica', 'Dominican Republic',
  'Ecuador', 'Egypt', 'El Salvador', 'Equatorial Guinea', 'Eritrea', 'Estonia', 'Ethiopia', 'Fiji',
  'Finland', 'France', 'Gabon', 'Gambia', 'Georgia', 'Germany', 'Ghana', 'Greece', 'Grenada',
  'Guatemala', 'Guinea', 'Guinea-Bissau', 'Guyana', 'Haiti', 'Holy See', 'Honduras', 'Hungary',
  'Iceland', 'India', 'Indonesia', 'Iran', 'Iraq', 'Ireland', 'Israel', 'Italy', 'Jamaica', 'Japan',
  'Jordan', 'Kazakhstan', 'Kenya', 'Kiribati', 'Kuwait', 'Kyrgyzstan', 'Laos', 'Latvia', 'Lebanon',
  'Lesotho', 'Liberia', 'Libya', 'Liechtenstein', 'Lithuania', 'Luxembourg', 'Madagascar', 'Malawi',
  'Malaysia', 'Maldives', 'Mali', 'Malta', 'Marshall Islands', 'Mauritania', 'Mauritius', 'Mexico',
  'Micronesia', 'Moldova', 'Monaco', 'Mongolia', 'Montenegro', 'Morocco', 'Mozambique',
  'Myanmar (Burma)', 'Namibia', 'Nauru', 'Nepal', 'Netherlands', 'New Zealand', 'Nicaragua', 'Niger',
  'Nigeria', 'North Korea', 'North Macedonia', 'Norway', 'Oman', 'Pakistan', 'Palau', 'Palestine',
  'Panama', 'Papua New Guinea', 'Paraguay', 'Peru', 'Philippines', 'Poland', 'Portugal', 'Qatar',
  'Romania', 'Russia', 'Rwanda', 'Saint Kitts and Nevis', 'Saint Lucia',
  'Saint Vincent and the Grenadines', 'Samoa', 'San Marino', 'Sao Tome and Principe', 'Saudi Arabia',
  'Senegal', 'Serbia', 'Seychelles', 'Sierra Leone', 'Singapore', 'Slovakia', 'Slovenia',
  'Solomon Islands', 'Somalia', 'South Africa', 'South Korea', 'South Sudan', 'Spain', 'Sri Lanka',
  'Sudan', 'Suriname', 'Sweden', 'Switzerland', 'Syria', 'Taiwan', 'Tajikistan', 'Tanzania',
  'Thailand', 'Timor-Leste', 'Togo', 'Tonga', 'Trinidad and Tobago', 'Tunisia', 'Turkey',
  'Turkmenistan', 'Tuvalu', 'Uganda', 'Ukraine', 'United Arab Emirates', 'United Kingdom',
  'United States of America', 'Uruguay', 'Uzbekistan', 'Vanuatu', 'Venezuela', 'Vietnam', 'Yemen',
  'Zambia', 'Zimbabwe',
]

const US_STATES = [
  'Alabama', 'Alaska', 'Arizona', 'Arkansas', 'California', 'Colorado', 'Connecticut', 'Delaware',
  'Florida', 'Georgia', 'Hawaii', 'Idaho', 'Illinois', 'Indiana', 'Iowa', 'Kansas', 'Kentucky',
  'Louisiana', 'Maine', 'Maryland', 'Massachusetts', 'Michigan', 'Minnesota', 'Mississippi',
  'Missouri', 'Montana', 'Nebraska', 'Nevada', 'New Hampshire', 'New Jersey', 'New Mexico',
  'New York', 'North Carolina', 'North Dakota', 'Ohio', 'Oklahoma', 'Oregon', 'Pennsylvania',
  'Puerto Rico', 'Rhode Island', 'South Carolina', 'South Dakota', 'Tennessee', 'Texas', 'Utah',
  'Vermont', 'Virginia', 'Washington', 'West Virginia', 'Wisconsin', 'Wyoming',
]

const HOST_SLOTS = [2, 3, 4, 5, 6]
const SIX = [1, 2, 3, 4, 5, 6]

interface Person {
  exists: boolean
  firstName: string
  lastName: string
  about: string
  images: string[]
}

interface Room {
  exists: boolean
  about: string
  link: string
  perNight: boolean
  pricePerNight: string
  totalPrice: string
  breakfast: string
  wifi: string
  images: string[]
}

interface RetreatPackage {
  exists: boolean
  name: string
  price: string
  description: string
}

// Numbered blocks: hosts 2–6, rooms 1–6, packages 1–6
type Slots<T> = Record<number, T>
type SetSlots<T> = Dispatch<SetStateAction<Slots<T>>>
type SetList = Dispatch<SetStateAction<string[]>>

const blankPerson: Person = { exists: false, firstName: '', lastName: '', about: '', images: [] }
const blankRoom: Room = {
  exists: false,
  about: '',
  link: '',
  perNight: false,
  pricePerNight: '',
  totalPrice: '',
  breakfast: '',
  wifi: '',
  images: [],
}
const blankPackage: RetreatPackage = { exists: false, name: '', price: '', description: '' }

const makeSlots = <T extends object>(numbers: number[], blank: T): Slots<T> =>
  Object.fromEntries(
    numbers.map((n) => [n, ('images' in blank ? { ...blank, images: [] } : { ...blank }) as T]),
  )

// Prices are saved as numbers; an empty or non-numeric box is saved as 0.
const toNumber = (text: string | number): number => {
  const value = parseFloat(String(text).replace(/,/g, ''))
  return isNaN(value) ? 0 : value
}

const toDateOnlyTimestamp = (d: Dayjs) =>
  Timestamp.fromDate(new Date(Date.UTC(d.year(), d.month(), d.date(), 12)))

/* ---------- Shared styling and small building blocks ---------- */

const inputClass =
  'w-full rounded-lg border border-stone-300 bg-white px-3 py-2.5 text-sm text-stone-800 ' +
  'placeholder:text-stone-400 shadow-sm transition ' +
  'focus:border-lime-700 focus:outline-none focus:ring-2 focus:ring-lime-700/20'

const primaryButton =
  'h-11 rounded-lg bg-lime-700 px-6 font-semibold text-white shadow-sm transition hover:bg-lime-800 disabled:opacity-60'

const addButton =
  'h-11 w-full rounded-lg border border-dashed border-stone-400 bg-white px-4 text-sm font-semibold ' +
  'text-stone-700 transition hover:border-lime-700 hover:bg-lime-50 hover:text-lime-800'

function Section({
  title,
  description,
  children,
}: {
  title: string
  description?: string
  children: ReactNode
}) {
  return (
    <section className="rounded-2xl bg-white p-6 shadow-sm ring-1 ring-stone-900/5 sm:p-8">
      <h2 className="text-xl font-semibold text-stone-900">{title}</h2>
      {description && <p className="mt-1 text-sm text-stone-500">{description}</p>}
      <div className="mt-6 space-y-5">{children}</div>
    </section>
  )
}

function Field({
  label,
  hint,
  htmlFor,
  children,
}: {
  label: string
  hint?: string
  htmlFor: string
  children: ReactNode
}) {
  return (
    <div>
      <label htmlFor={htmlFor} className="mb-1.5 block text-sm font-medium text-stone-700">
        {label}
      </label>
      {children}
      {hint && <p className="mt-1.5 text-xs text-stone-500">{hint}</p>}
    </div>
  )
}

function YesNoSelect({
  id,
  value,
  onChange,
}: {
  id: string
  value: string
  onChange: (value: string) => void
}) {
  return (
    <select id={id} className={inputClass} value={value} onChange={(e) => onChange(e.target.value)}>
      <option value="">Select</option>
      <option value="Yes">Yes</option>
      <option value="No">No</option>
    </select>
  )
}

// An optional block (extra host, room, package) with a title and a Remove button.
function SlotCard({
  title,
  onRemove,
  children,
}: {
  title: string
  onRemove: () => void
  children: ReactNode
}) {
  return (
    <div className="rounded-xl border border-stone-200 bg-stone-50 p-5">
      <div className="mb-4 flex items-center justify-between gap-4">
        <h3 className="font-semibold text-stone-900">{title}</h3>
        <button
          type="button"
          onClick={onRemove}
          className="rounded-md px-2.5 py-1 text-sm font-medium text-stone-500 transition hover:bg-red-50 hover:text-red-700"
        >
          Remove
        </button>
      </div>
      <div className="space-y-5">{children}</div>
    </div>
  )
}

// Each uploader has its own file picker and uploads as soon as photos are chosen,
// so a photo can never end up in the wrong section.
interface ImageUploaderProps {
  id: string
  label: string
  hint?: string
  images: string[]
  onAdd: (file: File) => Promise<void>
  onRemove: (url: string) => Promise<void>
}

function ImageUploader({ id, label, hint, images, onAdd, onRemove }: ImageUploaderProps) {
  const inputRef = useRef<HTMLInputElement>(null)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')

  const handleFiles = async (e: ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || [])
    if (files.length === 0) return
    setBusy(true)
    setError('')
    try {
      for (const file of files) {
        await onAdd(file)
      }
    } catch (err) {
      console.error('Error uploading image: ', err)
      setError('That photo did not upload. Check your connection and try again.')
    } finally {
      setBusy(false)
      if (inputRef.current) inputRef.current.value = ''
    }
  }

  return (
    <div>
      <label htmlFor={id} className="mb-1.5 block text-sm font-medium text-stone-700">
        {label}
      </label>
      <input
        ref={inputRef}
        id={id}
        type="file"
        accept="image/*"
        multiple
        disabled={busy}
        onChange={handleFiles}
        className="block w-full cursor-pointer text-sm text-stone-600 file:mr-3 file:cursor-pointer file:rounded-lg file:border-0 file:bg-lime-50 file:px-4 file:py-2 file:text-sm file:font-semibold file:text-lime-800 hover:file:bg-lime-100 disabled:opacity-60"
      />
      {hint && !busy && !error && <p className="mt-1.5 text-xs text-stone-500">{hint}</p>}
      {busy && <p className="mt-1.5 text-xs text-lime-800">Uploading…</p>}
      {error && <p className="mt-1.5 text-xs text-red-700">{error}</p>}

      {images.length > 0 && (
        <ul className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3">
          {images.map((url) => (
            <li key={url} className="relative overflow-hidden rounded-lg bg-stone-100">
              <img src={url} alt="" className="aspect-square w-full object-cover" />
              <button
                type="button"
                onClick={() => onRemove(url)}
                className="absolute right-2 top-2 rounded-md bg-white/90 px-2.5 py-1 text-xs font-semibold text-red-700 shadow-sm transition hover:bg-red-600 hover:text-white"
              >
                Delete
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}

interface PersonFieldsProps {
  idPrefix: string
  who: string
  person: Person
  onPatch: (patch: Partial<Person>) => void
  onAddImage: (file: File) => Promise<void>
  onRemoveImage: (url: string) => Promise<void>
}

function PersonFields({
  idPrefix,
  who,
  person,
  onPatch,
  onAddImage,
  onRemoveImage,
}: PersonFieldsProps) {
  return (
    <>
      <div className="grid gap-5 sm:grid-cols-2">
        <Field label="First name" htmlFor={`${idPrefix}-first`}>
          <input
            id={`${idPrefix}-first`}
            type="text"
            className={inputClass}
            value={person.firstName}
            onChange={(e) => onPatch({ firstName: e.target.value })}
          />
        </Field>
        <Field label="Last name" htmlFor={`${idPrefix}-last`}>
          <input
            id={`${idPrefix}-last`}
            type="text"
            className={inputClass}
            value={person.lastName}
            onChange={(e) => onPatch({ lastName: e.target.value })}
          />
        </Field>
      </div>
      <Field label={`About ${who}`} htmlFor={`${idPrefix}-about`}>
        <textarea
          id={`${idPrefix}-about`}
          rows={4}
          className={inputClass}
          placeholder="Background, experience, what they bring to the retreat"
          value={person.about}
          onChange={(e) => onPatch({ about: e.target.value })}
        />
      </Field>
      <ImageUploader
        id={`${idPrefix}-photos`}
        label={`Photos of ${who}`}
        hint="Add at least one photo."
        images={person.images}
        onAdd={onAddImage}
        onRemove={onRemoveImage}
      />
    </>
  )
}

/* ---------- Page ---------- */

function ListARetreat() {
  const params = useParams()
  const userId = params.id
  const navigate = useNavigate()

  /** Main host (filled in from the signed-in host's profile) */
  const [hostId, setHostId] = useState('')
  const [hostFirstName, setHostFirstName] = useState('')
  const [hostLastName, setHostLastName] = useState('')
  const [hostEmail, setHostEmail] = useState('')

  /** Extra hosts 2–6 and chef */
  const [hosts, setHosts] = useState<Slots<Person>>(() => makeSlots(HOST_SLOTS, blankPerson))
  const [chef, setChef] = useState<Person>({ ...blankPerson, images: [] })

  /** Retreat basics */
  const [name, setName] = useState('')
  const [retreatCenterName, setRetreatCenterName] = useState('')
  const [type1, setType1] = useState('')
  const [type2, setType2] = useState('')
  const [type3, setType3] = useState('')
  const [retreatType, setRetreatType] = useState('')
  const [address, setAddress] = useState('')
  const [country, setCountry] = useState('')
  const [state, setState] = useState('')
  const [highlights, setHighlights] = useState('')
  const [kind, setKind] = useState('')
  const [itinerary, setItinerary] = useState('')
  const [welcomeMessage, setWelcomeMessage] = useState('')

  /** Dates */
  const [yearRound, setYearRound] = useState(true)
  const [startPicker, setStartPicker] = useState<Dayjs | null>(null)
  const [endPicker, setEndPicker] = useState<Dayjs | null>(null)

  /** Pricing */
  const [price, setPrice] = useState('')
  const [currency, setCurrency] = useState('USD')
  const [deposit, setDeposit] = useState('')
  const [packages, setPackages] = useState<Slots<RetreatPackage>>(() => makeSlots(SIX, blankPackage))

  /** Rooms */
  const [rooms, setRooms] = useState<Slots<Room>>(() => makeSlots(SIX, blankRoom))

  /** Place and food */
  const [nameOfCity, setNameOfCity] = useState('')
  const [city, setCity] = useState('')
  const [aboutFood, setAboutFood] = useState('')

  /** Travel and policies */
  const [nearestAirport, setNearestAirport] = useState('')
  const [flightIncluded, setFlightIncluded] = useState('')
  const [pickupService, setPickupService] = useState('')
  const [included, setIncluded] = useState('')
  const [notIncluded, setNotIncluded] = useState('')
  const [policies, setPolicies] = useState('')

  /** Photos */
  const [imageList, setImageList] = useState<string[]>([])
  const [imageListCity, setImageListCity] = useState<string[]>([])
  const [imageListFood, setImageListFood] = useState<string[]>([])

  const [isTerms, setIsTerms] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [errors, setErrors] = useState<string[]>([])

  // Storage folders for this listing are keyed by this id, as before.
  const [retreatKindId] = useState(() => Math.floor(Math.random() * 1000000))

  /* ----- Photos ----- */

  const uploadTo = async (folder: string, file: File): Promise<string> => {
    const imageRef = ref(storage, `${folder}/${file.name + v4()}`)
    const snapshot = await uploadBytes(imageRef, file)
    return getDownloadURL(snapshot.ref)
  }

  const deleteFromStorage = (url: string): Promise<void> =>
    deleteObject(ref(storage, url)).catch((error) => {
      console.error('Error deleting image: ', error)
      throw error
    })

  // For the simple photo lists (retreat, city, food)
  const listUploader = (folder: string, setList: SetList) => ({
    onAdd: async (file: File) => {
      const url = await uploadTo(folder, file)
      setList((prev) => [...prev, url])
    },
    onRemove: async (url: string) => {
      await deleteFromStorage(url)
      setList((prev) => prev.filter((u) => u !== url))
    },
  })

  // For photos that belong to a numbered slot (host 2–6, room 1–6)
  const slotUploader = <T extends { images: string[] }>(
    folder: string,
    setSlots: SetSlots<T>,
    n: number,
  ) => ({
    onAddImage: async (file: File) => {
      const url = await uploadTo(folder, file)
      setSlots((prev) => ({ ...prev, [n]: { ...prev[n], images: [...prev[n].images, url] } }))
    },
    onRemoveImage: async (url: string) => {
      await deleteFromStorage(url)
      setSlots((prev) => ({
        ...prev,
        [n]: { ...prev[n], images: prev[n].images.filter((u) => u !== url) },
      }))
    },
  })

  /* ----- Numbered slots (hosts, rooms, packages) ----- */

  const patchSlot =
    <T,>(setSlots: SetSlots<T>) =>
    (n: number, patch: Partial<T>) =>
    setSlots((prev) => ({ ...prev, [n]: { ...prev[n], ...patch } }))
  const patchHost = patchSlot(setHosts)
  const patchRoom = patchSlot(setRooms)
  const patchPackage = patchSlot(setPackages)

  const nextFree = (slots: Slots<{ exists: boolean }>, numbers: number[]) => numbers.find((n) => !slots[n].exists)

  /* ----- Load the signed-in host ----- */

  useEffect(() => {
    window.scrollTo(0, 0)
    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      if (!user) {
        setHostId('')
        return
      }
      setHostId(user.uid)
      const q = query(collection(db, 'hosts'), where('hostId', '==', user.uid))
      const querySnapshot = await getDocs(q)
      querySnapshot.forEach((d) => {
        setHostFirstName(d.data().hostFirstName || '')
        setHostLastName(d.data().hostLastName || '')
        setHostEmail(d.data().hostEmail || '')
      })
    })
    return unsubscribe
  }, [userId])

  /* ----- Save ----- */

  const validate = (): string[] => {
    const problems: string[] = []
    if (!hostId) problems.push('Sign in as a host before listing a retreat.')
    if (!name.trim()) problems.push('Add a name for your retreat.')
    if (imageList.length === 0) problems.push('Upload at least one photo of your retreat.')
    if (!yearRound && (!startPicker || !endPicker)) {
      problems.push('Choose a start date and an end date, or mark the retreat as year-round.')
    }
    if (!yearRound && startPicker && endPicker && endPicker.isBefore(startPicker)) {
      problems.push('The end date is before the start date.')
    }
    return problems
  }

  const host = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    if (submitting) return

    const problems = validate()
    setErrors(problems)
    if (problems.length > 0) return

    setSubmitting(true)
    try {
      const slug = await createUniqueSlug(name)
      const type = [type1, type2, type3].concat(retreatType).filter(Boolean)

      const data: Record<string, unknown> = {
        slug: slug,
        type1: type,
        name: name.trim(),
        retreatCenterName: retreatCenterName,
        address: address,
        location: country,
        state: state,
        price: toNumber(price),
        id: v4() + userId,
        retreatId: retreatKindId,
        hostId: hostId,
        hostFirstName: hostFirstName,
        hostLastName: hostLastName,
        hostEmail: hostEmail,
        chefExists: chef.exists,
        chefFirstName: chef.firstName,
        chefLastName: chef.lastName,
        aboutChef: chef.about,
        isDisplayed: true,
        yearRound: yearRound,
        startAt: !yearRound && startPicker ? toDateOnlyTimestamp(startPicker) : null,
        endAt: !yearRound && endPicker ? toDateOnlyTimestamp(endPicker) : null,
        month: !yearRound && startPicker ? startPicker.format('MMMM') : '',
        year: !yearRound && startPicker ? startPicker.format('YYYY') : '',
        kind: kind,
        nearestAirport: nearestAirport,
        airportPickup: pickupService,
        flightIncluded: flightIncluded,
        currency: currency,
        createdAt: serverTimestamp(),
        foodPic: imageListFood[0] || '',
        aboutFood: aboutFood,
        message1: highlights,
        nameOfCity: nameOfCity,
        aboutCity: city,
        pic1: imageList[0] || '',
        cityPic: imageListCity[0] || '',
        welcomeMessage: welcomeMessage,
        deposit: toNumber(deposit),
        policies: policies,
        itinerary: itinerary,
        included: included,
        notIncluded: notIncluded,
        linkRoom1: rooms[1].link,
      }

      HOST_SLOTS.forEach((n) => {
        const h = hosts[n]
        data[`host${n}Exists`] = h.exists
        data[`host${n}FirstName`] = h.firstName
        data[`host${n}LastName`] = h.lastName
        data[`aboutHost${n}`] = h.about
      })

      SIX.forEach((n) => {
        const r = rooms[n]
        data[`room${n}Exists`] = r.exists
        data[`accommodation${n}`] = r.about
        data[`pricePerNightRoom${n}`] = r.perNight
        data[`priceRoom${n}`] = r.perNight ? toNumber(r.pricePerNight) : 0
        data[`totalPriceRoom${n}`] = toNumber(r.totalPrice)
        data[`includesRoom${n}Breakfast`] = r.breakfast
        data[`includesWifiRoom${n}`] = r.wifi

        const p = packages[n]
        data[`package${n}Exists`] = p.exists
        data[`nameOfPackage${n}`] = p.name
        data[`priceOfPackage${n}`] = toNumber(p.price)
        data[`priceofPackage${n}`] = toNumber(p.price) // older spelling, kept for existing pages
        data[`descriptionOfPackage${n}`] = p.description
      })

      await addDoc(collection(db, 'retreats'), data)

      // The confirmation email is a courtesy; a failure here must not lose the listing.
      try {
        await fetch(EMAIL_ENDPOINT, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            name: hostFirstName,
            email: hostEmail,
            content:
              'Thank you for hosting your retreat with us! We will review your submission and get back to you soon.',
          }),
        })
      } catch (emailError) {
        console.error('Confirmation email failed: ', emailError)
      }

      navigate('/')
    } catch (error) {
      console.error('Error listing retreat: ', error)
      setErrors(['Your retreat was not saved. Check your connection and try again.'])
    } finally {
      setSubmitting(false)
    }
  }

  const typeSelect = (id: string, value: string, onChange: (value: string) => void) => (
    <select id={id} className={inputClass} value={value} onChange={(e) => onChange(e.target.value)}>
      <option value="">Select type</option>
      {RETREAT_TYPES.map(([v, label]) => (
        <option key={v} value={v}>
          {label}
        </option>
      ))}
    </select>
  )

  const nextHost = nextFree(hosts, HOST_SLOTS)
  const nextRoom = nextFree(rooms, SIX)
  const nextPackage = nextFree(packages, SIX)

  return (
    <div className="bg-stone-50">
      <Modal isOpen={isTerms} onClose={() => setIsTerms(false)}>
        <div className="max-h-[80vh] overflow-y-auto p-8 text-center">
          <h2 className="mb-4 text-2xl font-bold">Please read the terms and conditions</h2>
          <p className="mb-2">This PDF includes sections dedicated to:</p>
          <ul className="mx-auto mb-6 max-w-md space-y-2 text-left text-sm">
            <li>
              <strong>Good faith agreements:</strong> establishing a foundation of honesty,
              transparency, and fair dealing.
            </li>
            <li>
              <strong>Host responsibilities:</strong> covering listing accuracy, operational
              delivery, and legal and safety compliance.
            </li>
            <li>
              <strong>Professional standards:</strong> guidelines for communication and service
              quality.
            </li>
            <li>
              <strong>Financial obligations:</strong> clarity on pricing and booking integrity.
            </li>
          </ul>
          <Button
            type="button"
            onClick={() => window.open(TERMS_PDF, '_blank')}
            className="bg-retreat-forest text-white hover:bg-retreat-cream hover:text-retreat-forest"
          >
            Open PDF
          </Button>
        </div>
      </Modal>

      {/* Hero */}
      <div className="relative h-[520px] w-full overflow-hidden">
        <div
          className="absolute inset-0 bg-cover bg-center"
          style={{ backgroundImage: `url(${pic})` }}
        ></div>
        <div className="hero-gradient absolute inset-0 flex flex-col justify-center">
          <div className="container mx-auto max-w-3xl px-4 md:px-6">
            <div className="animate-fade-in">
              <h1 className="mb-6 font-serif text-3xl font-bold leading-tight tracking-tight text-white md:text-4xl">
                Before you host a retreat, please read through our policies and guidelines.
              </h1>
              <div className="flex flex-col gap-4 sm:flex-row">
                <Button
                  type="button"
                  className="bg-white px-8 py-6 text-base font-medium text-retreat-forest hover:bg-retreat-cream hover:text-retreat-forest"
                  onClick={() => setIsTerms(true)}
                >
                  Terms and Conditions
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  className="bg-white px-8 py-6 text-base font-medium text-retreat-forest hover:bg-retreat-cream hover:text-retreat-forest"
                >
                  Cancellation Policy
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  className="bg-white px-8 py-6 text-base font-medium text-retreat-forest hover:bg-retreat-cream hover:text-retreat-forest"
                >
                  Funds and Payouts
                </Button>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Form */}
      <form onSubmit={host} noValidate className="mx-auto max-w-3xl space-y-6 px-4 py-10 sm:px-6">
        <Section title="Hosts" description="Who is running this retreat?">
          <div className="grid gap-5 sm:grid-cols-2">
            <Field label="Main host first name" htmlFor="host-first">
              <input
                id="host-first"
                type="text"
                className={inputClass}
                value={hostFirstName}
                onChange={(e) => setHostFirstName(e.target.value)}
              />
            </Field>
            <Field label="Main host last name" htmlFor="host-last">
              <input
                id="host-last"
                type="text"
                className={inputClass}
                value={hostLastName}
                onChange={(e) => setHostLastName(e.target.value)}
              />
            </Field>
          </div>

          {HOST_SLOTS.filter((n) => hosts[n].exists).map((n) => (
            <SlotCard key={n} title={`Host ${n}`} onRemove={() => patchHost(n, { exists: false })}>
              <PersonFields
                idPrefix={`host${n}`}
                who={`host ${n}`}
                person={hosts[n]}
                onPatch={(patch) => patchHost(n, patch)}
                {...slotUploader(`/retreatimages/host${n}/${retreatKindId}`, setHosts, n)}
              />
            </SlotCard>
          ))}

          {nextHost && (
            <button
              type="button"
              className={addButton}
              onClick={() => patchHost(nextHost, { exists: true })}
            >
              Add another host
            </button>
          )}

          {chef.exists ? (
            <SlotCard title="Chef" onRemove={() => setChef((c) => ({ ...c, exists: false }))}>
              <PersonFields
                idPrefix="chef"
                who="the chef"
                person={chef}
                onPatch={(patch) => setChef((c) => ({ ...c, ...patch }))}
                onAddImage={async (file: File) => {
                  const url = await uploadTo(`/retreatimages/chef/${retreatKindId}`, file)
                  setChef((c) => ({ ...c, images: [...c.images, url] }))
                }}
                onRemoveImage={async (url: string) => {
                  await deleteFromStorage(url)
                  setChef((c) => ({ ...c, images: c.images.filter((u) => u !== url) }))
                }}
              />
            </SlotCard>
          ) : (
            <button
              type="button"
              className={addButton}
              onClick={() => setChef((c) => ({ ...c, exists: true }))}
            >
              Add a chef
            </button>
          )}
        </Section>

        <Section title="About the retreat">
          <Field
            label="Name of retreat"
            htmlFor="retreat-name"
            hint="This also becomes the retreat's web address."
          >
            <input
              id="retreat-name"
              type="text"
              className={inputClass}
              placeholder="Seven days of yoga in the Sacred Valley"
              value={name}
              onChange={(e) => setName(e.target.value)}
            />
          </Field>
          <Field label="Name of retreat center" htmlFor="retreat-center">
            <input
              id="retreat-center"
              type="text"
              className={inputClass}
              value={retreatCenterName}
              onChange={(e) => setRetreatCenterName(e.target.value)}
            />
          </Field>

          <div className="grid gap-5 sm:grid-cols-3">
            <Field label="Retreat type" htmlFor="type1">
              {typeSelect('type1', type1, setType1)}
            </Field>
            <Field label="Second type" htmlFor="type2">
              {typeSelect('type2', type2, setType2)}
            </Field>
            <Field label="Third type" htmlFor="type3">
              {typeSelect('type3', type3, setType3)}
            </Field>
          </div>
          <Field
            label="More about the retreat type"
            htmlFor="retreat-type-more"
            hint="Anything the lists above don't cover."
          >
            <input
              id="retreat-type-more"
              type="text"
              className={inputClass}
              value={retreatType}
              onChange={(e) => setRetreatType(e.target.value)}
            />
          </Field>

          <Field label="Highlights" htmlFor="highlights">
            <textarea
              id="highlights"
              rows={4}
              className={inputClass}
              placeholder="The moments guests will remember"
              value={highlights}
              onChange={(e) => setHighlights(e.target.value)}
            />
          </Field>
          <Field label="Tell us about the retreat" htmlFor="kind">
            <textarea
              id="kind"
              rows={5}
              className={inputClass}
              value={kind}
              onChange={(e) => setKind(e.target.value)}
            />
          </Field>
          <Field label="Itinerary" htmlFor="itinerary">
            <textarea
              id="itinerary"
              rows={8}
              className={inputClass}
              placeholder="Day 1: arrival and welcome dinner…"
              value={itinerary}
              onChange={(e) => setItinerary(e.target.value)}
            />
          </Field>
          <Field
            label="Welcome message"
            htmlFor="welcome-message"
            hint="Shown to guests when they view your retreat."
          >
            <textarea
              id="welcome-message"
              rows={3}
              className={inputClass}
              value={welcomeMessage}
              onChange={(e) => setWelcomeMessage(e.target.value)}
            />
          </Field>

          <ImageUploader
            id="retreat-photos"
            label="Photos of your retreat"
            hint="At least one. The first photo is used as the cover."
            images={imageList}
            {...listUploader(`/retreatimages/${retreatKindId}`, setImageList)}
          />
        </Section>

        <Section title="Location">
          <Field label="Address of retreat" htmlFor="address">
            <input
              id="address"
              type="text"
              className={inputClass}
              value={address}
              onChange={(e) => setAddress(e.target.value)}
            />
          </Field>
          <div className="grid gap-5 sm:grid-cols-2">
            <Field label="Country" htmlFor="country">
              <select
                id="country"
                className={inputClass}
                value={country}
                onChange={(e) => setCountry(e.target.value)}
              >
                <option value="">Select country</option>
                {COUNTRIES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </Field>
            <Field label="State" htmlFor="state" hint="Only if the retreat is in the US.">
              <select
                id="state"
                className={inputClass}
                value={state}
                onChange={(e) => setState(e.target.value)}
              >
                <option value="">Select US state</option>
                {US_STATES.map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </select>
            </Field>
          </div>

          <Field label="City, region or village" htmlFor="city-name">
            <input
              id="city-name"
              type="text"
              className={inputClass}
              value={nameOfCity}
              onChange={(e) => setNameOfCity(e.target.value)}
            />
          </Field>
          <Field label="About the area" htmlFor="city-about">
            <textarea
              id="city-about"
              rows={4}
              className={inputClass}
              value={city}
              onChange={(e) => setCity(e.target.value)}
            />
          </Field>
          <ImageUploader
            id="city-photos"
            label="Photos of the area"
            hint="Add at least one photo."
            images={imageListCity}
            {...listUploader(
              `/retreatimages/${retreatKindId}/${nameOfCity.trim() || 'city'}`,
              setImageListCity,
            )}
          />
        </Section>

        <Section title="Dates">
          <Field label="Is this retreat offered year-round?" htmlFor="year-round">
            <select
              id="year-round"
              className={inputClass}
              value={yearRound ? 'Yes' : 'No'}
              onChange={(e) => setYearRound(e.target.value === 'Yes')}
            >
              <option value="Yes">Yes, any time of year</option>
              <option value="No">No, it runs on set dates</option>
            </select>
          </Field>

          {!yearRound && (
            <LocalizationProvider dateAdapter={AdapterDayjs}>
              <div className="grid gap-5 sm:grid-cols-2">
                <div>
                  <p className="mb-1.5 text-sm font-medium text-stone-700">Start date</p>
                  <DatePicker
                    value={startPicker}
                    onChange={(d) => setStartPicker(d)}
                    slotProps={{ textField: { size: 'small', fullWidth: true } }}
                  />
                </div>
                <div>
                  <p className="mb-1.5 text-sm font-medium text-stone-700">End date</p>
                  <DatePicker
                    value={endPicker}
                    minDate={startPicker || undefined}
                    onChange={(d) => setEndPicker(d)}
                    slotProps={{ textField: { size: 'small', fullWidth: true } }}
                  />
                </div>
              </div>
            </LocalizationProvider>
          )}
        </Section>

        <Section
          title="Pricing"
          description="Enter numbers only, without a currency symbol."
        >
          <div className="grid gap-5 sm:grid-cols-3">
            <div className="sm:col-span-2">
              <Field
                label="Total price of the cheapest option"
                htmlFor="price"
                hint="This is the “from” price shown on your listing."
              >
                <input
                  id="price"
                  type="text"
                  inputMode="decimal"
                  className={inputClass}
                  placeholder="0.00"
                  value={price}
                  onChange={(e) => setPrice(e.target.value)}
                />
              </Field>
            </div>
            <Field label="Currency" htmlFor="currency">
              <select
                id="currency"
                className={inputClass}
                value={currency}
                onChange={(e) => setCurrency(e.target.value)}
              >
                <option value="USD">USD</option>
              </select>
            </Field>
          </div>
          <Field
            label="Minimum deposit"
            htmlFor="deposit"
            hint="Leave empty if you don't require a deposit."
          >
            <input
              id="deposit"
              type="text"
              inputMode="decimal"
              className={inputClass}
              placeholder="0.00"
              value={deposit}
              onChange={(e) => setDeposit(e.target.value)}
            />
          </Field>

          {SIX.filter((n) => packages[n].exists).map((n) => (
            <SlotCard
              key={n}
              title={`Package ${n}`}
              onRemove={() => patchPackage(n, { exists: false })}
            >
              <div className="grid gap-5 sm:grid-cols-3">
                <div className="sm:col-span-2">
                  <Field label="Name" htmlFor={`package${n}-name`}>
                    <input
                      id={`package${n}-name`}
                      type="text"
                      className={inputClass}
                      value={packages[n].name}
                      onChange={(e) => patchPackage(n, { name: e.target.value })}
                    />
                  </Field>
                </div>
                <Field label="Price" htmlFor={`package${n}-price`}>
                  <input
                    id={`package${n}-price`}
                    type="text"
                    inputMode="decimal"
                    className={inputClass}
                    placeholder="0.00"
                    value={packages[n].price}
                    onChange={(e) => patchPackage(n, { price: e.target.value })}
                  />
                </Field>
              </div>
              <Field label="What does it include?" htmlFor={`package${n}-description`}>
                <textarea
                  id={`package${n}-description`}
                  rows={4}
                  className={inputClass}
                  value={packages[n].description}
                  onChange={(e) => patchPackage(n, { description: e.target.value })}
                />
              </Field>
            </SlotCard>
          ))}

          {nextPackage && (
            <button
              type="button"
              className={addButton}
              onClick={() => patchPackage(nextPackage, { exists: true })}
            >
              Add a package
            </button>
          )}
        </Section>

        <Section title="Rooms" description="Add each room type guests can choose.">
          {SIX.filter((n) => rooms[n].exists).map((n) => (
            <SlotCard key={n} title={`Room ${n}`} onRemove={() => patchRoom(n, { exists: false })}>
              <Field label="About this room" htmlFor={`room${n}-about`}>
                <textarea
                  id={`room${n}-about`}
                  rows={4}
                  className={inputClass}
                  value={rooms[n].about}
                  onChange={(e) => patchRoom(n, { about: e.target.value })}
                />
              </Field>

              {n === 1 && (
                <Field
                  label="Link to this room or package"
                  htmlFor="room1-link"
                  hint="Only if you have a web page for it."
                >
                  <input
                    id="room1-link"
                    type="url"
                    className={inputClass}
                    placeholder="https://"
                    value={rooms[1].link}
                    onChange={(e) => patchRoom(1, { link: e.target.value })}
                  />
                </Field>
              )}

              <ImageUploader
                id={`room${n}-photos`}
                label="Photos of this room"
                images={rooms[n].images}
                onAdd={slotUploader(`/retreatimages/room${n}/${retreatKindId}`, setRooms, n).onAddImage}
                onRemove={
                  slotUploader(`/retreatimages/room${n}/${retreatKindId}`, setRooms, n).onRemoveImage
                }
              />

              <div className="grid gap-5 sm:grid-cols-2">
                <Field label="Do you charge per night?" htmlFor={`room${n}-pernight`}>
                  <select
                    id={`room${n}-pernight`}
                    className={inputClass}
                    value={rooms[n].perNight ? 'Yes' : 'No'}
                    onChange={(e) => patchRoom(n, { perNight: e.target.value === 'Yes' })}
                  >
                    <option value="No">No</option>
                    <option value="Yes">Yes</option>
                  </select>
                </Field>
                {rooms[n].perNight && (
                  <Field label="Price per night" htmlFor={`room${n}-nightprice`}>
                    <input
                      id={`room${n}-nightprice`}
                      type="text"
                      inputMode="decimal"
                      className={inputClass}
                      placeholder="0.00"
                      value={rooms[n].pricePerNight}
                      onChange={(e) => patchRoom(n, { pricePerNight: e.target.value })}
                    />
                  </Field>
                )}
              </div>

              <Field
                label="Total price of the retreat with this room"
                htmlFor={`room${n}-total`}
              >
                <input
                  id={`room${n}-total`}
                  type="text"
                  inputMode="decimal"
                  className={inputClass}
                  placeholder="0.00"
                  value={rooms[n].totalPrice}
                  onChange={(e) => patchRoom(n, { totalPrice: e.target.value })}
                />
              </Field>

              <div className="grid gap-5 sm:grid-cols-2">
                <Field label="Breakfast included" htmlFor={`room${n}-breakfast`}>
                  <YesNoSelect
                    id={`room${n}-breakfast`}
                    value={rooms[n].breakfast}
                    onChange={(v) => patchRoom(n, { breakfast: v })}
                  />
                </Field>
                <Field label="Wifi included" htmlFor={`room${n}-wifi`}>
                  <YesNoSelect
                    id={`room${n}-wifi`}
                    value={rooms[n].wifi}
                    onChange={(v) => patchRoom(n, { wifi: v })}
                  />
                </Field>
              </div>
            </SlotCard>
          ))}

          {nextRoom && (
            <button
              type="button"
              className={addButton}
              onClick={() => patchRoom(nextRoom, { exists: true })}
            >
              Add a room
            </button>
          )}
        </Section>

        <Section title="Food">
          <Field label="Describe the food" htmlFor="food-about">
            <textarea
              id="food-about"
              rows={4}
              className={inputClass}
              placeholder="Meals included, dietary options, local specialities"
              value={aboutFood}
              onChange={(e) => setAboutFood(e.target.value)}
            />
          </Field>
          <ImageUploader
            id="food-photos"
            label="Photos of the food"
            hint="Add at least one photo."
            images={imageListFood}
            {...listUploader(`/retreatimages/food/${retreatKindId}`, setImageListFood)}
          />
        </Section>

        <Section title="Travel">
          <Field label="Nearest airport" htmlFor="airport">
            <input
              id="airport"
              type="text"
              className={inputClass}
              value={nearestAirport}
              onChange={(e) => setNearestAirport(e.target.value)}
            />
          </Field>
          <div className="grid gap-5 sm:grid-cols-2">
            <Field label="Flights included in the price" htmlFor="flight-included">
              <YesNoSelect id="flight-included" value={flightIncluded} onChange={setFlightIncluded} />
            </Field>
            <Field label="Airport pickup provided" htmlFor="pickup">
              <YesNoSelect id="pickup" value={pickupService} onChange={setPickupService} />
            </Field>
          </div>
        </Section>

        <Section title="What's included and policies">
          <Field label="What's included?" htmlFor="included">
            <textarea
              id="included"
              rows={4}
              className={inputClass}
              value={included}
              onChange={(e) => setIncluded(e.target.value)}
            />
          </Field>
          <Field label="What's not included?" htmlFor="not-included">
            <textarea
              id="not-included"
              rows={4}
              className={inputClass}
              value={notIncluded}
              onChange={(e) => setNotIncluded(e.target.value)}
            />
          </Field>
          <Field label="Cancellation policy" htmlFor="policies">
            <textarea
              id="policies"
              rows={4}
              className={inputClass}
              value={policies}
              onChange={(e) => setPolicies(e.target.value)}
            />
          </Field>
        </Section>

        {errors.length > 0 && (
          <div
            role="alert"
            className="rounded-xl border border-red-200 bg-red-50 px-5 py-4 text-sm text-red-800"
          >
            <p className="font-semibold">Before you can list this retreat:</p>
            <ul className="mt-2 list-disc space-y-1 pl-5">
              {errors.map((message) => (
                <li key={message}>{message}</li>
              ))}
            </ul>
          </div>
        )}

        <div className="flex justify-end">
          <Button type="submit" disabled={submitting} className={`${primaryButton} w-full sm:w-56`}>
            {submitting ? 'Listing…' : 'List your retreat'}
          </Button>
        </div>
      </form>
    </div>
  )
}

export default ListARetreat