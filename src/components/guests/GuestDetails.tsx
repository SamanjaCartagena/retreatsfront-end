import React, { useEffect, useState } from 'react'
import { doc, collection, query, where, getDocs, updateDoc } from 'firebase/firestore'
import { db, auth, storage } from '../../firebase.js'
import { onAuthStateChanged } from 'firebase/auth'
import { getDownloadURL, ref, listAll, uploadBytes, deleteObject } from 'firebase/storage'
import { Button } from '@/components/ui/button'
import { useParams, Link } from 'react-router-dom'
import Modal from '../Modal.js'
import ImageModal from '../ImageModal.js'
import ImageSlider from '../ImageSlider.js'
import { v4 } from 'uuid'

// Shared styles so every control on the page matches
const inputClass =
  'w-full rounded-lg border border-stone-300 bg-white px-3 py-2.5 text-sm text-stone-800 ' +
  'placeholder:text-stone-400 shadow-sm transition ' +
  'focus:border-lime-700 focus:outline-none focus:ring-2 focus:ring-lime-700/20'

const fileInputClass =
  'block w-full cursor-pointer text-sm text-stone-600 ' +
  'file:mr-3 file:cursor-pointer file:rounded-lg file:border-0 file:bg-lime-50 ' +
  'file:px-4 file:py-2 file:text-sm file:font-semibold file:text-lime-800 hover:file:bg-lime-100'

const primaryButton =
  'h-11 w-full rounded-lg bg-lime-700 px-5 font-semibold text-white shadow-sm transition hover:bg-lime-800'

const secondaryButton =
  'h-11 w-full rounded-lg border border-stone-300 bg-white px-5 font-semibold text-stone-800 ' +
  'shadow-sm transition hover:border-lime-700 hover:bg-white hover:text-lime-800'

const cardClass = 'rounded-2xl bg-white p-6 shadow-sm ring-1 ring-stone-900/5 sm:p-8'

function DetailRow({ label, children }) {
  return (
    <div className="flex flex-col gap-0.5 py-3 sm:flex-row sm:gap-6">
      <dt className="w-32 shrink-0 text-sm text-stone-500">{label}</dt>
      <dd className="break-words text-sm font-medium text-stone-900">{children || '—'}</dd>
    </div>
  )
}

export default function GuideDetails() {
  const params = useParams()
  const userId = params.id

  const [onlyUser, setOnlyUser] = useState(false)

  /** Guide details */
  const [guideFirstName, setGuideFirstName] = useState('')
  const [guideLastName, setGuideLastName] = useState('')
  const [guideEmail, setGuideEmail] = useState('')
  const [guideIntroduction, setGuideIntroduction] = useState('')
  const [guideProfession, setGuideProfession] = useState('')
  const [guidePhone, setGuidePhone] = useState('')
  const [guideUserName, setGuideUserName] = useState('')

  const [imageUpload, setImageUpload] = useState(null)
  const [imageList, setImageList] = useState([])
  const [avatarUrl, setAvatarUrl] = useState('')
  const [documentId, setDocumentId] = useState('')
  const [openSomething, setOpenSomething] = useState(false)
  const [imageIndex, setImageIndex] = useState(0)
  const [alsoGuide, setAlsoGuide] = useState(false)
  const [openEditor, setOpenEditor] = useState(false)

  const [type1, setType1] = useState('')
  const [type2, setType2] = useState('')
  const [type3, setType3] = useState('')
  const [type4, setType4] = useState('')
  const [type5, setType5] = useState('')
  const [type6, setType6] = useState('')
  const [type7, setType7] = useState('')
  const [type8, setType8] = useState('')
  const [type9, setType9] = useState('')

  const retreatTypes = [
    { label: 'Meditation', value: type1, set: setType1 },
    { label: 'Vegan', value: type2, set: setType2 },
    { label: 'Sound Healing', value: type3, set: setType3 },
    { label: 'Corporate Retreat', value: type4, set: setType4 },
    { label: 'Workout Retreat', value: type5, set: setType5 },
    { label: 'Hiking', value: type6, set: setType6 },
    { label: 'Yoga', value: type7, set: setType7 },
    { label: 'Recreation', value: type8, set: setType8 },
    { label: 'Others', value: type9, set: setType9 },
  ]
  const selectedTypes = retreatTypes.filter((t) => t.value).map((t) => t.value)

  const imageListRef = ref(storage, `/guideImages/${userId}/`)

  const saveChanges = () => {
    const docRef = doc(db, 'hosts', documentId)
    updateDoc(docRef, {
      guideFirstName: guideFirstName,
      guideLastName: guideLastName,
      guideEmail: guideEmail,
      guideUsername: guideUserName,
      guideIntroduction: guideIntroduction,
      guidePhone: guidePhone,
      guideProfession: guideProfession,
      type1: type1,
      type2: type2,
      type3: type3,
      type4: type4,
    })
    setOpenEditor(false)
  }

  const passImageUrl = (index) => {
    setImageIndex(index)
    setOpenSomething(true)
  }

  const profile = () => {
    const profilePicRef = ref(storage, `/guideProfilePic/${userId}/profile.jpg`)
    uploadBytes(profilePicRef, imageUpload).then((snapshot) => {
      const docRef = doc(db, 'guides', documentId)
      getDownloadURL(snapshot.ref).then((url) => {
        setAvatarUrl(url)
      })
      updateDoc(docRef, {
        guideProfilePicUrl: avatarUrl,
      })
    })
  }

  const deleteImage = (url) => {
    const imageRef = ref(storage, url)
    deleteObject(imageRef)
      .then(() => {
        setImageList((prev) => prev.filter((imageUrl) => imageUrl !== url))
      })
      .catch((error) => {
        console.error('Error deleting image: ', error)
      })
  }

  const uploadImage = () => {
    if (imageUpload == null) return
    const imageRef = ref(storage, `/images/${userId}/${imageUpload.name + v4()}`)
    uploadBytes(imageRef, imageUpload).then((snapshot) => {
      getDownloadURL(snapshot.ref).then((url) => {
        setImageList((prev) => [...prev, url])
      })
    })
  }

  useEffect(() => {
    window.scrollTo(0, 0)
    const loadData = async () => {
      const q5 = query(collection(db, 'guides'), where('guideId', '==', userId))
      const querySnapshot5 = await getDocs(q5)
      setAlsoGuide(querySnapshot5.size !== 0)

      const q = query(collection(db, 'hosts'), where('hostId', '==', userId))
      const querySnapshot = await getDocs(q)
      if (querySnapshot.size === 0) {
        return
      }
      querySnapshot.forEach((doc) => {
        setDocumentId(doc.id)
        setAvatarUrl(doc.data().hostProfilePicUrl)
        setGuideFirstName(doc.data().guideFirstName)
        setGuideLastName(doc.data().guideLastName)
        setGuideEmail(doc.data().guideEmail)
        setGuideIntroduction(doc.data().guideIntroduction)
        setGuidePhone(doc.data().guidePhone)
        setGuideUserName(doc.data().guideUsername)
      })

      const profilePic = ref(storage, `/guideProfilePic/${userId}/profile.jpg`)
      getDownloadURL(profilePic).then((url) => {
        setAvatarUrl(url)
      })

      listAll(imageListRef).then((res) => {
        res.items.forEach((item) => {
          getDownloadURL(item).then((url) => {
            setImageList((prev) => [...prev, url])
          })
        })
      })
    }
    loadData()

    const unsubscribe = onAuthStateChanged(auth, (user) => {
      setOnlyUser(!!user && userId === user.uid)
    })
    return unsubscribe
  }, [userId])

  const fullName = [guideFirstName, guideLastName].filter(Boolean).join(' ')
  const initials = `${guideFirstName?.[0] || ''}${guideLastName?.[0] || ''}`.toUpperCase()

  return (
    <div className="min-h-screen bg-stone-50 px-4 pb-20 pt-40 text-stone-900 sm:px-6">
      <div className="mx-auto max-w-4xl space-y-6">
        {/* Profile header */}
        <section className={cardClass}>
          <div className="flex flex-col items-center gap-6 md:flex-row md:items-start md:gap-10">
            <div className="flex w-full max-w-[15rem] shrink-0 flex-col items-center gap-4">
              {avatarUrl ? (
                <img
                  src={avatarUrl}
                  alt={fullName ? `${fullName}'s profile` : 'Profile'}
                  className="h-48 w-48 rounded-full object-cover shadow-md ring-4 ring-white outline outline-1 outline-stone-200"
                />
              ) : (
                <div className="flex h-48 w-48 items-center justify-center rounded-full bg-lime-100 text-5xl font-semibold text-lime-800">
                  {initials || '?'}
                </div>
              )}

              {onlyUser && (
                <div className="w-full space-y-2">
                  <label htmlFor="profile-pic" className="sr-only">
                    Choose a profile picture
                  </label>
                  <input
                    type="file"
                    id="profile-pic"
                    accept="image/*"
                    className={fileInputClass}
                    onChange={(event) => setImageUpload(event.target.files[0])}
                  />
                  <Button className={secondaryButton} onClick={profile}>
                    Upload profile picture
                  </Button>
                </div>
              )}
            </div>

            <div className="min-w-0 flex-1 text-center md:text-left">
              <h1 className="text-3xl font-bold leading-tight sm:text-4xl">
                {fullName || 'Guide profile'}
              </h1>
              {guideUserName && <p className="mt-1 text-stone-500">@{guideUserName}</p>}

              {guideIntroduction && (
                <p className="mt-5 max-w-prose whitespace-pre-line leading-relaxed text-stone-700">
                  {guideIntroduction}
                </p>
              )}

              {selectedTypes.length > 0 && (
                <ul className="mt-5 flex flex-wrap justify-center gap-2 md:justify-start">
                  {selectedTypes.map((type) => (
                    <li
                      key={type}
                      className="rounded-full bg-lime-50 px-3 py-1 text-sm font-medium text-lime-800 ring-1 ring-lime-700/15"
                    >
                      {type}
                    </li>
                  ))}
                </ul>
              )}

              {!alsoGuide && (
                <Link to={`/guidesignup/${userId}`} className="mt-6 inline-block w-full sm:w-56">
                  <Button className={primaryButton}>Become a guide</Button>
                </Link>
              )}
            </div>
          </div>
        </section>

        {/* Owner tools */}
        {onlyUser && (
          <section className={cardClass}>
            <h2 className="text-xl font-semibold">
              Hi {guideFirstName}, would you like to list your retreat?
            </h2>
            <div className="mt-5 grid gap-3 sm:grid-cols-2">
              <Link to={`/adminpage/${userId}/listaretreat`}>
                <Button className={primaryButton}>List a retreat</Button>
              </Link>
              <Link to={`/adminpage/${userId}/listacenter`}>
                <Button className={secondaryButton}>List a retreat center</Button>
              </Link>
              <Link to={`/retreatcenters`}>
                <Button className={secondaryButton}>Book a retreat center</Button>
              </Link>
              <Button className={secondaryButton} onClick={() => setOpenEditor(true)}>
                Edit your info
              </Button>
            </div>
          </section>
        )}

        {/* Details */}
        <section className={cardClass}>
          <h2 className="text-xl font-semibold">Details</h2>
          <dl className="mt-3 divide-y divide-stone-100">
            <DetailRow label="First name">{guideFirstName}</DetailRow>
            <DetailRow label="Last name">{guideLastName}</DetailRow>
            <DetailRow label="Username">{guideUserName}</DetailRow>
            {onlyUser && <DetailRow label="Email">{guideEmail}</DetailRow>}
            <DetailRow label="Phone">{guidePhone}</DetailRow>
            <DetailRow label="Retreat types">{selectedTypes.join(', ')}</DetailRow>
          </dl>
        </section>

        {/* Photos */}
        <section className={cardClass}>
          <h2 className="text-xl font-semibold">Photos</h2>

          {onlyUser && (
            <div className="mt-5 flex flex-col gap-3 rounded-xl border border-dashed border-stone-300 bg-stone-50 p-4 sm:flex-row sm:items-center">
              <div className="min-w-0 flex-1">
                <label htmlFor="pic" className="mb-1.5 block text-sm font-medium text-stone-700">
                  Add a photo
                </label>
                <input
                  type="file"
                  name="pic"
                  id="pic"
                  accept="image/*"
                  className={fileInputClass}
                  onChange={(event) => setImageUpload(event.target.files[0])}
                />
              </div>
              <Button className={`${primaryButton} sm:w-40`} onClick={uploadImage}>
                Upload photo
              </Button>
            </div>
          )}

          {imageList.length > 0 ? (
            <div className="mt-6 grid grid-cols-2 gap-3 md:grid-cols-3">
              {imageList.map((imageUrl, index) => (
                <div key={index} className="group relative overflow-hidden rounded-xl bg-stone-100">
                  <button
                    type="button"
                    onClick={() => passImageUrl(index)}
                    className="block w-full focus:outline-none focus-visible:ring-2 focus-visible:ring-lime-700"
                  >
                    <img
                      className="aspect-square w-full object-cover transition duration-300 group-hover:scale-[1.03]"
                      src={imageUrl}
                      alt={`Photo ${index + 1}${fullName ? ` from ${fullName}` : ''}`}
                      loading="lazy"
                    />
                  </button>
                  {onlyUser && (
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation()
                        deleteImage(imageUrl)
                      }}
                      className="absolute right-2 top-2 rounded-md bg-white/90 px-2.5 py-1 text-xs font-semibold text-red-700 shadow-sm transition hover:bg-red-600 hover:text-white"
                    >
                      Delete
                    </button>
                  )}
                </div>
              ))}
            </div>
          ) : (
            <p className="mt-4 text-sm text-stone-500">
              {onlyUser ? 'Add your first photo to show guests what to expect.' : 'No photos yet.'}
            </p>
          )}
        </section>

        {/* Past retreats */}
        <section className={cardClass}>
          <h2 className="text-xl font-semibold">Past retreats</h2>
          <p className="mt-2 text-sm text-stone-500">No past retreats yet.</p>
        </section>
      </div>

      {/* Photo viewer */}
      <ImageModal isOpen={openSomething}>
        <ImageSlider
          slides={imageList}
          index={imageIndex}
          closeSlider={() => setOpenSomething(false)}
        />
      </ImageModal>

      {/* Profile editor */}
      <Modal isOpen={openEditor} onClose={() => setOpenEditor(false)}>
        <div className="max-h-[80vh] w-full overflow-y-auto p-6 text-left sm:p-8">
          <h2 className="text-2xl font-bold">Edit your profile</h2>

          <div className="mt-6 grid gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="edit-first" className="mb-1.5 block text-sm font-medium text-stone-700">
                First name
              </label>
              <input
                id="edit-first"
                type="text"
                value={guideFirstName}
                onChange={(e) => setGuideFirstName(e.target.value)}
                className={inputClass}
              />
            </div>
            <div>
              <label htmlFor="edit-last" className="mb-1.5 block text-sm font-medium text-stone-700">
                Last name
              </label>
              <input
                id="edit-last"
                type="text"
                value={guideLastName}
                onChange={(e) => setGuideLastName(e.target.value)}
                className={inputClass}
              />
            </div>
            <div>
              <label htmlFor="edit-phone" className="mb-1.5 block text-sm font-medium text-stone-700">
                Phone number
              </label>
              <input
                id="edit-phone"
                type="text"
                value={guidePhone}
                onChange={(e) => setGuidePhone(e.target.value)}
                className={inputClass}
              />
            </div>
            <div>
              <label htmlFor="edit-email" className="mb-1.5 block text-sm font-medium text-stone-700">
                Email
              </label>
              <input
                id="edit-email"
                type="email"
                value={guideEmail}
                onChange={(e) => setGuideEmail(e.target.value)}
                className={inputClass}
              />
            </div>
            <div className="sm:col-span-2">
              <label htmlFor="edit-username" className="mb-1.5 block text-sm font-medium text-stone-700">
                Username
              </label>
              <input
                id="edit-username"
                type="text"
                value={guideUserName}
                onChange={(e) => setGuideUserName(e.target.value)}
                className={inputClass}
              />
            </div>
            <div className="sm:col-span-2">
              <label htmlFor="edit-intro" className="mb-1.5 block text-sm font-medium text-stone-700">
                Introduction
              </label>
              <textarea
                id="edit-intro"
                rows={4}
                value={guideIntroduction}
                onChange={(e) => setGuideIntroduction(e.target.value)}
                className={inputClass}
              />
            </div>
          </div>

          <fieldset className="mt-8">
            <legend className="text-base font-semibold">Retreat types</legend>
            <p className="mt-1 text-sm text-stone-500">Check all that apply.</p>
            <div className="mt-4 grid gap-2 sm:grid-cols-2">
              {retreatTypes.map((type) => (
                <label
                  key={type.label}
                  className={
                    'flex cursor-pointer items-center gap-3 rounded-lg border px-4 py-3 text-sm transition ' +
                    (type.value
                      ? 'border-lime-700 bg-lime-50 text-lime-900'
                      : 'border-stone-300 bg-white text-stone-700 hover:border-stone-400')
                  }
                >
                  <input
                    type="checkbox"
                    className="h-4 w-4 accent-lime-700"
                    checked={!!type.value}
                    onChange={(e) => type.set(e.target.checked ? type.label : '')}
                  />
                  {type.label}
                </label>
              ))}
            </div>
          </fieldset>

          <div className="mt-8 flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
            <button
              type="button"
              onClick={() => setOpenEditor(false)}
              className={`${secondaryButton} sm:w-32`}
            >
              Cancel
            </button>
            <button type="button" onClick={saveChanges} className={`${primaryButton} sm:w-40`}>
              Save changes
            </button>
          </div>
        </div>
      </Modal>
    </div>
  )
}