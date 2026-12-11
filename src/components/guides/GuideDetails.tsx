import { getAuth, onAuthStateChanged } from 'firebase/auth';
import { doc, getDoc, collection, query, where, getDocs, addDoc, updateDoc, arrayUnion, deleteDoc } from "firebase/firestore";
import { getDownloadURL, getStorage, ref, listAll, uploadBytes, uploadBytesResumable, deleteObject} from "firebase/storage";
import { db, auth,storage} from "../../firebase.js";
import {v4} from 'uuid';
import Modal from '../Modal'
import ImageSlider from '../ImageSlider.js';
import React,{useEffect, useState, useRef} from 'react'
import { useParams, useNavigate } from 'react-router-dom';
import { Button } from '../ui/button.js';
import { Input } from '../ui/input.js';
import emailjs from '@emailjs/browser';
import { useToast } from "@/hooks/use-toast";
import { Card } from '../ui/card.js';
import ImageModal from '../ImageModal.js';

// ---------------------------------------------------------------------------
// Shared styles and the specialty list (was repeated three times in the JSX)
// ---------------------------------------------------------------------------
const fieldClass =
  "w-full rounded-lg border border-stone-300 bg-white px-3 py-2 text-sm text-stone-900 focus:border-lime-700 focus:outline-none focus:ring-2 focus:ring-lime-700/30";
const labelClass = "mb-1 block text-left text-sm font-medium text-stone-700";
const fileClass =
  "block w-full text-sm text-stone-600 file:mr-3 file:cursor-pointer file:rounded-full file:border-0 file:bg-lime-700 file:px-4 file:py-2 file:text-sm file:font-semibold file:text-white hover:file:bg-lime-800";
const primaryButton =
  "rounded-full bg-lime-700 px-6 font-semibold text-white hover:bg-lime-800";
const quietButton =
  "rounded-full border border-lime-700 bg-transparent px-6 font-semibold text-lime-800 hover:bg-lime-700 hover:text-white";

// Largest intro video a guide can upload
const MAX_VIDEO_MB = 100;

const SPECIALTY_OPTIONS = [
  ["Adventure", "Adventure"],
  ["Art", "Art"],
  ["Ayurveda", "Ayurveda"],
  ["Breathwork", "Breathwork"],
  ["Chakras", "Chakras"],
  ["Detox", "Detox"],
  ["Energy", "Energy Healing"],
  ["Horse", "Horse Retreat"],
  ["Men", "Men's Retreat"],
  ["Meditation", "Meditation"],
  ["Mens Retreat", "Mens Retreat"],
  ["Martial Arts", "Martial Arts"],
  ["Photography", "Photography"],
  ["Plant Medicine", "Plant Medicine"],
  ["Shamanic Journey", "Shamanic Journey"],
  ["Sound Healing", "Sound Healing"],
  ["Spiritual", "Spiritual"],
  ["Surfing", "Surfing"],
  ["Views", "Tourist Guide"],
  ["Vegan", "Vegan"],
  ["Yoga", "Yoga"],
  ["Womens Retreat", "Women's Retreat"],
  ["Writing", "Writing"],
];

const specialtyOptions = SPECIALTY_OPTIONS.map(([value, label]) => (
  <option key={value} value={value}>{label}</option>
));


function GuideDetails() {
    const params = useParams()
    const userId= params.id
            const form = useRef();
        const edit=()=>{
          setOpenEditor(true)
        }
        const navigate=useNavigate()

        const [loggedIn, setLoggedIn] = useState(false)
        const [guideId, setGuideId] = useState("")
        const [guideProfession, setGuideProfession] = useState("")
        const [guideEmail, setGuideEmail] = useState("")
        const [guidePhone, setGuidePhone] = useState("")
        const [guideCity, setGuideCity] = useState("")
        const [guideIntroduction, setGuideIntroduction] = useState("")
        const [imageUpload, setImageUpload] = useState(null);
        const [currentUser, setCurrentUser] = useState(false)
        const [guideUsername, setGuideUsername] = useState("")
        const [guideLocation, setGuideLocation] = useState("")
        const [guideFirstName, setGuideFirstName] = useState("")
        const [guideLastName, setGuideLastName] = useState("")
        const [documentId, setDocumentId] = useState("")
        const [avatarUrl, setAvatarUrl] = useState("https://firebasestorage.googleapis.com/v0/b/retreats-fda52.firebasestorage.app/o/avatar.jpg?alt=media&token=6a6c61e3-dcde-4170-bb9f-b1ecb1c69d40");
        const [imageListGuide, setImageListGuide]=useState([])
        const [imageIndex, setImageIndex] = useState(0)
        const [openSomething, setOpenSomething] = useState(false)
        const [guideType, setGuideType] = useState("")
        const [openEditor, setOpenEditor] = useState(false)
        const [guideSpecialty, setGuideSpecialty] = useState("")
        const [descript, setDescript] = useState("")
        const [guide1, setGuide1] = useState(guideSpecialty[0])
        const [guide2, setGuide2] = useState("")
        const [guide3, setGuide3] = useState("")
        const [specialty,setSpecialty] = useState("")
        const [alsoHost, setAlsoHost] = useState(false)
        const imageListRef = ref(storage, `/guideImages/${guideId}/`);

        const [inquiryModal, setInquiryModal] = useState(false)

        // Intro video
        const [videoUrl, setVideoUrl] = useState("")
        const [videoUpload, setVideoUpload] = useState<File | null>(null)
        const [videoProgress, setVideoProgress] = useState<number | null>(null)
        const [videoError, setVideoError] = useState("")
        const listEvent=()=>{
          navigate(`/listEvent/${userId}`)
        }
        const [formData, setFormData] = useState({
              user_name:"",
              user_email:"",
              user_message:""
             })
          const saveChanges =()=>{
              const docRef = doc(db, "guides", documentId);
              updateDoc(docRef, { guideFirstName: guideFirstName,
                guideLastName: guideLastName,
                guideEmail: guideEmail,
                guideUserName:guideUsername,
                guideIntroduction: guideIntroduction,
                guidePhone:guidePhone,
                guideCity: guideCity,
                guideLocation: guideLocation,
                guideProfession: guideProfession,
                guideSpecialty:[guide1, guide2, guide3].concat(guideType).filter(Boolean),

               });
               setOpenEditor(false);
            }
         const { toast } = useToast();
        const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
            const { name, value } = e.target;
            setFormData(prev => ({ ...prev, [name]: value }));
          };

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
      description: `Thank you for your interest in ${guideFirstName}. We will get back to you soon!` ,
    });
    // Reset form

                    }

        const passImageUrl=(i)=>{
          setImageIndex(i)
          setOpenSomething(true)
        }

        useEffect(()=>{
          window.scrollTo(0,0)
      const loadData = async () => {


               const q =query(collection(db, "guides"), where("guideId", "==", userId));
                const querySnapshot = await getDocs(q);

                  querySnapshot.forEach((doc) => {
              // doc.data() is never undefined for query doc snapshots
              setDocumentId(doc.id)
              setAvatarUrl(doc.data().guideProfilePicUrl)
              setGuideFirstName(doc.data().guideFirstName);
              setGuideLastName(doc.data().guideLastName);
              setGuideUsername(doc.data().guideUserName)
              setGuideEmail(doc.data().guideEmail);
              setGuideId(doc.data().guideId);
              setGuideProfession(doc.data().guideProfession)
              setGuideCity(doc.data().guideCity)
              setGuideLocation(doc.data().guideLocation)
              setGuideSpecialty(doc.data().guideSpecialty)
              setGuideIntroduction(doc.data().guideIntroduction);
              setGuidePhone(doc.data().guidePhone);
              setSpecialty(doc.data().specialty);
              setDescript(doc.data().photo)
              setVideoUrl(doc.data().guideVideoUrl || "")


            });

        }
        loadData();

          const auth=getAuth()
                  onAuthStateChanged(auth, (user) => {
          if (user) {
            // User is signed in, see docs for a list of available properties
            // https://google.com
            const userId = user.uid;
            console.log(userId)

            if(guideId === userId){
              setCurrentUser(true)
              console.log("Guide id is "+guideId)
              console.log("User Id is "+userId)
              console.log("Current user is the guide")
            }else if(user.uid=="YWdPgFJPDHNzTlqZbhqupE4D9j62"){
                setCurrentUser(true)
                   }
            else{
              setCurrentUser(false)
            }
            const guestEmail = user.email;
            setLoggedIn(true)

          } else {
            // User is signed out
            setLoggedIn(false)
            console.log("User is logged out");
          }
        });

                  const q2 = query(collection(db, "guides"), (where("id", "==", guideId)));
                  getDocs(q2).then((querySnapshot) => {

                  const retreats: any[] = [];
                  querySnapshot.forEach((doc) => {
                    console.log(doc.id, " => ", doc.data().name);

                    retreats.push({ ...doc.data() });
                    setDocumentId(doc.id);
                    setGuideFirstName(doc.data().guideFirstName);
                    setGuideLastName(doc.data().guideLastName);

                    console.log("Retreat id is", doc.data().retreatId)

                  console.log(retreats);
                  })

                });

               const profilePic = ref(storage, `/guideProfilePic/${userId}/profile.jpg`);
                  getDownloadURL(profilePic).then((url)=>{
                    setAvatarUrl(url);
                  }

                  );

                listAll(imageListRef).then((res)=>{
                          res.items.forEach((item)=>{
                            getDownloadURL(item).then((url)=>{
                              setImageListGuide((prev)=>[...prev, url]);

                            });
                          });
                        });


                                },[guideId])

                              const profile=()=>{

            const profilePicRef = ref(storage, `/guideProfilePic/${userId}/profile.jpg`);
            uploadBytes(profilePicRef, imageUpload).then((snapshot)=>{
              const docRef = doc(db, "guides", documentId);

              getDownloadURL(snapshot.ref).then((url)=>{
                setAvatarUrl(url);
                 updateDoc(docRef, {
                     guideProfilePicUrl: avatarUrl,

                           });

                   }
              );

            });
           }
            const uploadImage=(e)=>{
                   e.preventDefault();
                  // Create a root reference

                  console.log("Upload Image");
                  if(imageUpload == null) return;


                  const imageRef = ref(storage, `/guideImages/${guideId}/${imageUpload.name+v4()}`);

                  uploadBytes(imageRef, imageUpload).then((snapshot)=>{
                    getDownloadURL(snapshot.ref).then((url)=>{
                      setImageListGuide((prev)=>[...prev, url]);

                          }
                    );
                  });

                }

                 const deleteImage=(url)=>{
                  event.preventDefault()
                                      const docRef = doc(db, "guides", documentId);

                        const imageRef = ref(storage, url);
                        deleteObject(imageRef).then(() => {

                          setImageListGuide((prev)=>prev.filter((imageUrl)=>imageUrl!==url));

                        }).catch((error) => {
                          console.error("Error deleting image: ", error);
                        })
                     }

  // -------------------------------------------------------------------------
  // Intro video: one per guide, stored at /guideVideos/<guideId>/intro in
  // Firebase Storage, with its URL saved on the guide's Firestore document
  // as guideVideoUrl. Uploading again replaces the previous video.
  // -------------------------------------------------------------------------
  const uploadVideo = () => {
    setVideoError("")
    if (videoUpload == null) {
      setVideoError("Choose a video file first.")
      return
    }
    if (!videoUpload.type.startsWith("video/")) {
      setVideoError("That file isn't a video. Choose an MP4, MOV or WebM file.")
      return
    }
    if (videoUpload.size > MAX_VIDEO_MB * 1024 * 1024) {
      setVideoError(`That video is larger than ${MAX_VIDEO_MB} MB. Trim or compress it and try again.`)
      return
    }
    if (!documentId) {
      setVideoError("Your profile is still loading. Try again in a moment.")
      return
    }

    const videoRef = ref(storage, `/guideVideos/${userId}/intro`)
    const task = uploadBytesResumable(videoRef, videoUpload, { contentType: videoUpload.type })
    setVideoProgress(0)

    task.on(
      "state_changed",
      (snapshot) => {
        setVideoProgress(Math.round((snapshot.bytesTransferred / snapshot.totalBytes) * 100))
      },
      (error) => {
        console.error("Error uploading video: ", error)
        setVideoProgress(null)
        setVideoError("The video didn't upload. Check your connection and try again.")
      },
      () => {
        getDownloadURL(task.snapshot.ref)
          .then((url) =>
            updateDoc(doc(db, "guides", documentId), { guideVideoUrl: url }).then(() => {
              setVideoUrl(url)
              setVideoUpload(null)
              setVideoProgress(null)
              toast({ title: "Video uploaded", description: "Your intro video is now on your profile." })
            })
          )
          .catch((error) => {
            console.error("Error saving video: ", error)
            setVideoProgress(null)
            setVideoError("The video uploaded but couldn't be saved to your profile. Try again.")
          })
      }
    )
  }

  const removeVideo = () => {
    setVideoError("")
    const videoRef = ref(storage, `/guideVideos/${userId}/intro`)
    deleteObject(videoRef)
      .catch((error) => {
        // Already gone from storage is fine; anything else should stop here.
        if (error.code !== "storage/object-not-found") throw error
      })
      .then(() => updateDoc(doc(db, "guides", documentId), { guideVideoUrl: "" }))
      .then(() => {
        setVideoUrl("")
        toast({ title: "Video removed" })
      })
      .catch((error) => {
        console.error("Error removing video: ", error)
        setVideoError("The video couldn't be removed. Try again.")
      })
  }

  const fullName = [guideFirstName, guideLastName].filter(Boolean).join(" ");
  const place = [guideCity, guideLocation].filter(Boolean).join(", ");

  return (
    <div className="min-h-screen w-full bg-stone-100 pb-20 pt-24 text-stone-900">
      <div className="container">

        {/* Profile header */}
        <header className="grid gap-10 md:grid-cols-[auto_1fr] md:items-center">
          <img
            src={avatarUrl}
            alt={fullName ? `Portrait of ${fullName}` : "Guide portrait"}
            className="mx-auto h-56 w-56 rounded-full object-cover shadow-lg ring-4 ring-white"
          />

          <div className="text-center md:text-left">
            <h1 className="font-serif text-4xl font-semibold text-lime-900 sm:text-5xl">
              {fullName}
            </h1>

            {place && <p className="mt-2 text-lg text-stone-600">{place}</p>}

            {specialty && (
              <p className="mt-4 inline-block rounded-full bg-lime-700/10 px-4 py-1 text-sm font-medium text-lime-900">
                {specialty}
              </p>
            )}

            {guideIntroduction && (
              <p className="mx-auto mt-6 max-w-prose whitespace-pre-line text-lg leading-relaxed text-stone-700 md:mx-0">
                {guideIntroduction}
              </p>
            )}

            <div className="mt-8 flex flex-col items-center gap-3 sm:flex-row md:justify-start sm:justify-center">
              <Button size="lg" className={primaryButton} onClick={()=>setInquiryModal(true)}>
                Contact {guideFirstName}
              </Button>
              {guideUsername && (
                <span className="text-sm text-stone-500">Username: {guideUsername}</span>
              )}
            </div>
          </div>
        </header>

        {/* Owner tools: only the guide (or admin) sees this */}
        {currentUser && (
          <section className="mt-12 rounded-2xl border border-dashed border-lime-700/40 bg-white/70 p-6">
            <h2 className="font-serif text-xl font-semibold text-lime-900">Manage your profile</h2>
            <p className="mt-1 text-sm text-stone-600">Only you can see this section.</p>

            <div className="mt-6 grid gap-8 md:grid-cols-2 lg:grid-cols-3">
              <div>
                <label htmlFor="intro-video" className={labelClass}>
                  Intro video (one only, up to {MAX_VIDEO_MB} MB)
                </label>
                <input
                  type="file"
                  id="intro-video"
                  accept="video/*"
                  className={fileClass}
                  disabled={videoProgress !== null}
                  onChange={(event)=>{setVideoError(""); setVideoUpload(event.target.files?.[0] ?? null)}}
                />
                <p className="mt-2 text-xs text-stone-500">
                  {videoUrl
                    ? "You have one intro video on your profile. Uploading another replaces it."
                    : "You can have one intro video on your profile."}
                </p>
                <div className="mt-3 flex flex-wrap gap-3">
                  <Button onClick={uploadVideo} disabled={videoProgress !== null} className={primaryButton}>
                    {videoProgress !== null
                      ? `Uploading ${videoProgress}%`
                      : videoUrl ? "Replace video" : "Upload video"}
                  </Button>
                  {videoUrl && videoProgress === null && (
                    <Button onClick={removeVideo} className={quietButton}>Remove video</Button>
                  )}
                </div>
                {videoProgress !== null && (
                  <div
                    className="mt-3 h-2 w-full overflow-hidden rounded-full bg-stone-200"
                    role="progressbar"
                    aria-label="Video upload progress"
                    aria-valuemin={0}
                    aria-valuemax={100}
                    aria-valuenow={videoProgress}
                  >
                    <div className="h-full bg-lime-700 transition-all" style={{ width: `${videoProgress}%` }} />
                  </div>
                )}
                {videoError && (
                  <p role="alert" className="mt-3 text-sm text-red-700">{videoError}</p>
                )}
              </div>

              <div>
                <label htmlFor="profile-pic" className={labelClass}>Profile picture</label>
                <input
                  type="file"
                  id="profile-pic"
                  className={fileClass}
                  onChange={(event)=>{setImageUpload(event.target.files[0])}}
                />
                <Button onClick={profile} className={`${primaryButton} mt-3`}>
                  Upload profile picture
                </Button>
              </div>

              <div>
                <label htmlFor="gallery-pic" className={labelClass}>Add a photo to your gallery</label>
                <input
                  type="file"
                  id="gallery-pic"
                  className={fileClass}
                  onChange={(event)=>{setImageUpload(event.target.files[0])}}
                />
                <Button onClick={uploadImage} className={`${primaryButton} mt-3`}>
                  Upload photo
                </Button>
              </div>
            </div>

            <div className="mt-8 flex flex-wrap gap-3 border-t border-stone-200 pt-6">
              <Button onClick={edit} className={quietButton}>Edit info</Button>
              <Button onClick={listEvent} className={quietButton}>List an event</Button>
            </div>
          </section>
        )}

        {/* Intro video */}
        {videoUrl && (
          <section className="mt-16">
            <h2 className="mb-6 font-serif text-2xl font-semibold text-lime-900">
              Meet {guideFirstName || "your guide"}
            </h2>
            <video
              key={videoUrl}
              src={videoUrl}
              controls
              playsInline
              preload="metadata"
              className="max-h-[70vh] w-full max-w-3xl rounded-2xl bg-black shadow-lg"
            >
              Your browser does not support the video tag.
            </video>
          </section>
        )}

        {/* Photo gallery */}
        {imageListGuide.length > 0 && (
          <section className="mt-16">
            <h2 className="mb-6 font-serif text-2xl font-semibold text-lime-900">Photos</h2>
            <div className="columns-1 gap-4 sm:columns-2 lg:columns-3">
              {imageListGuide.map((imageUrl, index) => (
                <div
                  key={index}
                  className="relative mb-4 break-inside-avoid overflow-hidden rounded-xl bg-white shadow-sm transition-shadow hover:shadow-lg"
                >
                  <img
                    className="block w-full cursor-pointer"
                    src={imageUrl}
                    alt={`Photo ${index + 1} from ${guideFirstName || "this guide"}`}
                    onContextMenu={(e)=>e.preventDefault()}
                    onClick={()=>passImageUrl(index)}
                  />
                  {currentUser && (
                    <Button
                      onClick={()=>deleteImage(imageUrl)}
                      className="absolute right-2 top-2 h-auto rounded-full bg-red-700 px-3 py-1 text-xs font-semibold text-white shadow hover:bg-red-800"
                    >
                      Delete
                    </Button>
                  )}
                </div>
              ))}
            </div>
          </section>
        )}
      </div>

      {/* Edit profile */}
      <Modal isOpen={openEditor} onClose={()=>setOpenEditor(false)}>
        <div className="mt-20 max-h-[700px] w-full space-y-4 overflow-y-auto rounded-2xl bg-white p-6 text-sm">
          <h1 className="font-serif text-2xl font-semibold text-lime-900">Edit your profile</h1>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className={labelClass} htmlFor="edit-first-name">First name</label>
              <input id="edit-first-name" type="text" value={guideFirstName} onChange={(e)=>setGuideFirstName(e.target.value)} className={fieldClass}/>
            </div>
            <div>
              <label className={labelClass} htmlFor="edit-last-name">Last name</label>
              <input id="edit-last-name" type="text" value={guideLastName} onChange={(e)=>setGuideLastName(e.target.value)} className={fieldClass}/>
            </div>
            <div>
              <label className={labelClass} htmlFor="edit-email">Email</label>
              <input id="edit-email" type="email" value={guideEmail} onChange={(e)=>setGuideEmail(e.target.value)} className={fieldClass}/>
            </div>
            <div>
              <label className={labelClass} htmlFor="edit-username">Username</label>
              <input id="edit-username" type="text" value={guideUsername} onChange={(e)=>setGuideUsername(e.target.value)} className={fieldClass}/>
            </div>
          </div>

          <div>
            <label className={labelClass} htmlFor="edit-profession">Profession</label>
            <textarea id="edit-profession" value={guideProfession} onChange={(e)=>setGuideProfession(e.target.value)} className={fieldClass}/>
          </div>

          <div>
            <label className={labelClass} htmlFor="edit-introduction">Introduction</label>
            <textarea id="edit-introduction" value={guideIntroduction} onChange={(e)=>setGuideIntroduction(e.target.value)} className={`${fieldClass} h-40`}/>
          </div>

          <div>
            <span className={labelClass}>Specialties (up to three)</span>
            <div className="grid gap-3 sm:grid-cols-3">
              <select aria-label="First specialty" className={fieldClass} onChange={(e)=>setGuide1(e.target.value)} value={guideSpecialty[0]}>
                <option value={guideSpecialty[0]}>{guideSpecialty[0]}</option>
                <option value="">None</option>
                {specialtyOptions}
              </select>
              <select aria-label="Second specialty" className={fieldClass} onChange={(e)=>setGuide2(e.target.value)}>
                <option value={guideSpecialty[1]}>{guideSpecialty[1]}</option>
                <option value="">None</option>
                {specialtyOptions}
              </select>
              <select aria-label="Third specialty" className={fieldClass} onChange={(e)=>setGuide3(e.target.value)} value={guideSpecialty[2]}>
                <option value={guideSpecialty[2]}>{guideSpecialty[2]}</option>
                <option value="">None</option>
                {specialtyOptions}
              </select>
            </div>
          </div>

          <div>
            <label className={labelClass} htmlFor="edit-types">Types of retreats</label>
            <textarea id="edit-types" onChange={(e)=>setGuideType(e.target.value)} className={fieldClass}>
              {guideSpecialty[3]}
            </textarea>
          </div>

          <div className="flex justify-end gap-3 pt-2">
            <Button onClick={()=>setOpenEditor(false)} className={quietButton}>Cancel</Button>
            <Button onClick={saveChanges} className={primaryButton}>Save changes</Button>
          </div>
        </div>
      </Modal>

      {/* Contact the guide */}
      <Modal isOpen={inquiryModal} onClose={()=>setInquiryModal(false)}>
        <form className="mt-20 w-96 max-w-full space-y-4 rounded-2xl bg-white p-6 shadow-md" onSubmit={handleSubmit} ref={form}>
          <h1 className="font-serif text-2xl font-semibold text-lime-900">Contact {guideFirstName}</h1>

          <div>
            <label className={labelClass} htmlFor="inquiry-email">Your email</label>
            <Input id="inquiry-email" type="email" name="user_email" required placeholder="you@example.com" value={formData.user_email} onChange={handleInputChange} className={fieldClass} />
          </div>

          <div>
            <label className={labelClass} htmlFor="inquiry-message">Your message</label>
            <textarea id="inquiry-message" className={`${fieldClass} h-32`} name="user_message" placeholder={`What would you like to ask ${guideFirstName || "this guide"}?`} onChange={handleInputChange} value={formData.user_message}></textarea>
          </div>

          <input type="submit" value="Send inquiry" className="w-full cursor-pointer rounded-full bg-lime-700 px-6 py-2 font-semibold text-white transition-colors hover:bg-lime-800 focus:outline-none focus:ring-2 focus:ring-lime-700/40" />
        </form>
      </Modal>

      {/* Full-screen photo viewer */}
      <ImageModal isOpen={openSomething}>
        <div className="h-full w-[90%] items-center justify-center bg-transparent">
          <ImageSlider slides={imageListGuide} index={imageIndex} closeSlider={()=>setOpenSomething(false)}/>
        </div>
      </ImageModal>
    </div>
  )
}

export default GuideDetails