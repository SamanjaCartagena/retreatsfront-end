import React, { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { onAuthStateChanged } from 'firebase/auth'
import { collection, getDocs, query, where } from 'firebase/firestore'
import { Button } from '../ui/button'
import logo from '../../assets/logoretreat.png'
import { auth, db } from '../../firebase.js'

const HERO_IMAGE =
  'https://firebasestorage.googleapis.com/v0/b/retreats-fda52.firebasestorage.app/o/waterfall.gif?alt=media&token=bd5aa5c6-3af8-422d-b5a9-7010cc9fbc85'

interface Action {
  label: string
  to: string
  primary?: boolean
}

interface RoleCard {
  title: string
  description: string
  actions: Action[]
}

const primaryButton =
  'h-11 w-full rounded-lg bg-lime-700 px-4 font-semibold text-white shadow-sm transition hover:bg-lime-800'

const secondaryButton =
  'h-11 w-full rounded-lg border border-stone-300 bg-white px-4 font-semibold text-stone-800 ' +
  'shadow-sm transition hover:border-lime-700 hover:bg-white hover:text-lime-800'

// True when the collection has at least one document where `field` equals `value`.
async function hasRecord(collectionName: string, field: string, value: string): Promise<boolean> {
  const snapshot = await getDocs(query(collection(db, collectionName), where(field, '==', value)))
  return !snapshot.empty
}

function AdminPage() {
  const { userId } = useParams<{ userId: string }>()

  const [isHost, setIsHost] = useState(false)
  const [isGuide, setIsGuide] = useState(false)
  const [isGuest, setIsGuest] = useState(false)
  const [hasCenter, setHasCenter] = useState(false)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    window.scroll(0, 0)

    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      if (!user || !userId) {
        setLoading(false)
        return
      }
      setLoading(true)
      try {
        const [host, guide, guest, center] = await Promise.all([
          hasRecord('hosts', 'hostId', userId),
          hasRecord('guides', 'guideId', userId),
          hasRecord('guests', 'guestId', userId),
          hasRecord('centers', 'hostId', userId),
        ])
        setIsHost(host)
        setIsGuide(guide)
        setIsGuest(guest)
        setHasCenter(center)
      } catch (error) {
        console.error('Error loading account roles: ', error)
      } finally {
        setLoading(false)
      }
    })

    return unsubscribe
  }, [userId])

  const cards: RoleCard[] = [
    {
      title: 'Host',
      description: 'List retreats and manage your bookings.',
      actions: [
        isHost
          ? { label: 'Host admin', to: `/adminpage/${userId}/hostdetails`, primary: true }
          : { label: 'Sign up as a host', to: `/adminpage/${userId}/signupashost`, primary: true },
      ],
    },
    {
      title: 'Guide',
      description: 'Share your profile and lead retreats.',
      actions: [
        isGuide
          ? { label: 'Guide admin', to: `/guidedetails/${userId}/`, primary: true }
          : { label: 'Sign up as a guide', to: `/adminpage/${userId}/guidesignup`, primary: true },
      ],
    },
    {
      title: 'Guest',
      description: 'Keep your details ready for the retreats you join.',
      actions: [
        {
          label: isGuest ? 'Guest admin' : 'Sign up as a guest',
          to: `/adminpage/${userId}/guests`,
          primary: true,
        },
      ],
    },
    {
      title: 'Retreat centers',
      description: 'Offer your venue to retreat hosts.',
      actions: hasCenter
        ? [
            { label: 'Your retreat center', to: `/adminpage/${userId}/retreatcenters`, primary: true },
            { label: 'List another center', to: `/adminpage/${userId}/listacenter` },
          ]
        : [{ label: 'List a retreat center', to: `/adminpage/${userId}/listacenter`, primary: true }],
    },
  ]

  return (
    <div className="relative min-h-screen w-full overflow-hidden">
      <div
        className="absolute inset-0 bg-cover bg-center"
        style={{ backgroundImage: `url(${HERO_IMAGE})` }}
      />
      <div className="hero-gradient absolute inset-0" />

      <div className="relative mx-auto flex min-h-screen max-w-5xl flex-col items-center justify-center px-4 py-32 sm:px-6">
        <div className="animate-fade-in w-full text-center">
          <img
            src={logo}
            alt="Retreats Around The World"
            className="mx-auto h-28 w-28 object-contain sm:h-36 sm:w-36"
          />
          <h1 className="mt-6 font-serif text-3xl font-bold leading-tight tracking-tight text-white sm:text-4xl lg:text-5xl">
            Welcome to your admin page
          </h1>
          <p className="mx-auto mt-3 max-w-md text-white/85">
            Choose how you want to take part. You can hold more than one role.
          </p>

          <ul className="mt-10 grid gap-5 text-left sm:grid-cols-2 lg:grid-cols-4">
            {cards.map((card) => (
              <li
                key={card.title}
                className="flex flex-col rounded-2xl bg-white/95 p-6 shadow-xl ring-1 ring-stone-900/5 backdrop-blur-sm"
              >
                <h2 className="text-lg font-semibold text-stone-900">{card.title}</h2>
                <p className="mt-1 flex-1 text-sm leading-relaxed text-stone-600">
                  {card.description}
                </p>

                <div className="mt-5 space-y-2">
                  {loading ? (
                    <div
                      aria-hidden="true"
                      className="h-11 w-full animate-pulse rounded-lg bg-stone-200 motion-reduce:animate-none"
                    />
                  ) : (
                    card.actions.map((action) => (
                      <Link key={action.to} to={action.to} className="block">
                        <Button className={action.primary ? primaryButton : secondaryButton}>
                          {action.label}
                        </Button>
                      </Link>
                    ))
                  )}
                </div>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  )
}

export default AdminPage