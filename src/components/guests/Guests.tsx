import React, { useEffect, useState } from 'react'
import { Input } from '../ui/input'
import { Button } from '../ui/button'
import { Textarea } from '@headlessui/react'
import { auth, db } from '../../firebase.js'
import { useNavigate } from 'react-router-dom'
import { onAuthStateChanged } from 'firebase/auth'
import { collection, query, getDocs, where, addDoc } from 'firebase/firestore'

const HERO_IMAGE =
  'https://firebasestorage.googleapis.com/v0/b/retreats-fda52.firebasestorage.app/o/havasu.jpg?alt=media&token=d6a978d6-a373-4fee-aadc-c03e47ebcd0f'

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

// Shared field styling so every control looks like part of the same form
const fieldClass =
  'w-full rounded-lg border border-stone-300 bg-white px-3 py-2.5 text-sm text-stone-800 ' +
  'placeholder:text-stone-400 shadow-sm transition ' +
  'focus:border-lime-700 focus:outline-none focus:ring-2 focus:ring-lime-700/20'

function Field({ label, hint, htmlFor, children }) {
  return (
    <div className="text-left">
      <label htmlFor={htmlFor} className="mb-1.5 block text-sm font-medium text-stone-700">
        {label}
        {hint && <span className="ml-1.5 font-normal text-stone-400">{hint}</span>}
      </label>
      {children}
    </div>
  )
}

function Section({ title, description, children }) {
  return (
    <section className="border-t border-stone-200 pt-8 first:border-t-0 first:pt-0">
      <h2 className="text-left text-lg font-semibold text-stone-900">{title}</h2>
      {description && <p className="mt-1 text-left text-sm text-stone-500">{description}</p>}
      <div className="mt-5 space-y-5">{children}</div>
    </section>
  )
}

export default function Guests() {
  const [firstName, setFirstName] = useState('')
  const [lastName, setLastName] = useState('')
  const [kind, setKind] = useState('')
  const [guestId, setGuestId] = useState('')
  const [guestEmail, setGuestEmail] = useState('')
  const [country, setCountry] = useState('')
  const [message, setMessage] = useState(true)
  const [allergies, setAllergies] = useState('')
  const [medicalConditions, setMedicalConditions] = useState('')
  const [beforeTransformation, setBeforeTransformation] = useState('')
  const [transformation, setTransformation] = useState('')
  const [submitting, setSubmitting] = useState(false)

  const navigate = useNavigate()

  const createProfile = async (e) => {
    e.preventDefault()
    if (submitting) return
    setSubmitting(true)
    try {
      const q12 = query(collection(db, 'guests'), where('guestEmail', '==', guestEmail))
      const emailQuerySnapshot = await getDocs(q12)
      if (emailQuerySnapshot.size > 0) {
        alert('You are already registered as a guest')
        window.location.reload()
        return
      }
      await addDoc(collection(db, 'guests'), {
        guestId: guestId,
        guestEmail: guestEmail,
        guestFirstName: firstName,
        guestLastName: lastName,
        kind: kind,
        country: country,
        medicalConditions: medicalConditions,
        allergies: allergies,
        beforeTransformation: beforeTransformation,
        transformation: transformation,
      })
      navigate('/')
    } finally {
      setSubmitting(false)
    }
  }

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (user) => {
      if (user) {
        setGuestId(user.uid)
        setGuestEmail(user.email)
        setMessage(false)
      } else {
        setMessage(true)
      }
    })
    return unsubscribe
  }, [])

  return (
    <div className="min-h-screen bg-stone-50">
      {/* Hero */}
      <header className="relative h-[46vh] min-h-[380px] w-full overflow-hidden">
        <div
          className="absolute inset-0 bg-cover bg-center"
          style={{ backgroundImage: `url(${HERO_IMAGE})` }}
        />
        <div className="absolute inset-0 bg-gradient-to-b from-black/30 via-black/20 to-stone-900/70" />
        <div className="relative mx-auto flex h-full max-w-2xl flex-col items-center justify-center px-6 pb-16 text-center text-white">
          <h1 className="text-3xl font-bold leading-tight drop-shadow-sm sm:text-5xl">
            Welcome to Retreats Around The World
          </h1>
          <p className="mt-4 max-w-md text-sm text-white/85 sm:text-base">
            Tell us a little about yourself so we can match you with the right retreat.
          </p>
        </div>
      </header>

      {/* Form card, pulled up over the hero */}
      <main className="relative z-10 mx-auto -mt-20 max-w-2xl px-4 pb-20 sm:px-6">
        <div className="rounded-2xl bg-white p-6 shadow-xl ring-1 ring-stone-900/5 sm:p-10">
          {message && (
            <div
              role="alert"
              className="mb-8 flex items-start gap-3 rounded-lg border border-amber-200 bg-amber-50 px-4 py-3 text-left text-sm text-amber-900"
            >
              <span aria-hidden="true" className="mt-0.5 h-2 w-2 shrink-0 rounded-full bg-amber-500" />
              <span>Please sign in to create a guest account.</span>
            </div>
          )}

          <form onSubmit={createProfile} className="space-y-8">
            <Section title="About you">
              <div className="grid gap-5 sm:grid-cols-2">
                <Field label="First name" htmlFor="firstName">
                  <Input
                    id="firstName"
                    type="text"
                    autoComplete="given-name"
                    placeholder="First name"
                    onChange={(e) => setFirstName(e.target.value)}
                  />
                </Field>
                <Field label="Last name" htmlFor="lastName">
                  <Input
                    id="lastName"
                    type="text"
                    autoComplete="family-name"
                    placeholder="Last name"
                    onChange={(e) => setLastName(e.target.value)}
                  />
                </Field>
              </div>

              <Field label="Your current location" htmlFor="country">
                <select
                  id="country"
                  className={fieldClass}
                  value={country}
                  onChange={(e) => setCountry(e.target.value)}
                >
                  <option value="">Select location</option>
                  {COUNTRIES.map((name) => (
                    <option key={name} value={name}>
                      {name}
                    </option>
                  ))}
                </select>
              </Field>
            </Section>

            <Section
              title="Your retreat"
              description="There are no wrong answers. A sentence or two is plenty."
            >
              <Field label="What kind of retreats would you like to attend?" htmlFor="kind">
                <Textarea
                  id="kind"
                  rows={3}
                  className={fieldClass}
                  placeholder="Yoga, meditation, hiking, creative writing…"
                  onChange={(e) => setKind(e.target.value)}
                />
              </Field>
              <Field label="How do you want to be transformed?" htmlFor="transformation">
                <Textarea
                  id="transformation"
                  rows={3}
                  className={fieldClass}
                  placeholder="What would you like to be different afterwards?"
                  onChange={(e) => setTransformation(e.target.value)}
                />
              </Field>
              <Field label="Before the retreat" htmlFor="beforeTransformation">
                <Textarea
                  id="beforeTransformation"
                  rows={3}
                  className={fieldClass}
                  placeholder="Tell us about yourself as you are today"
                  onChange={(e) => setBeforeTransformation(e.target.value)}
                />
              </Field>
            </Section>

            <Section
              title="Health and dietary"
              description="Shared with retreat hosts so they can look after you."
            >
              <Field label="Medical conditions" hint="if any" htmlFor="medicalConditions">
                <Textarea
                  id="medicalConditions"
                  rows={2}
                  className={fieldClass}
                  placeholder="Anything your hosts should know about"
                  onChange={(e) => setMedicalConditions(e.target.value)}
                />
              </Field>
              <Field label="Food allergies" hint="if any" htmlFor="allergies">
                <Textarea
                  id="allergies"
                  rows={2}
                  className={fieldClass}
                  placeholder="Nuts, shellfish, gluten…"
                  onChange={(e) => setAllergies(e.target.value)}
                />
              </Field>
            </Section>

            <div className="flex flex-col items-center gap-3 border-t border-stone-200 pt-8">
              <Button
                type="submit"
                disabled={submitting}
                className="h-11 w-full rounded-lg bg-lime-700 text-base font-semibold text-white shadow-sm transition hover:bg-lime-800 focus-visible:ring-2 focus-visible:ring-lime-700/40 disabled:opacity-60 sm:w-56"
              >
                {submitting ? 'Creating…' : 'Create profile'}
              </Button>
              <p className="text-xs text-stone-400">You can update these details later.</p>
            </div>
          </form>
        </div>
      </main>
    </div>
  )
}