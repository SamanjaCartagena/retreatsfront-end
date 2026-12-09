import React,{useEffect, useState} from 'react'
import { doc, getDoc, collection, query, where, getDocs, addDoc, updateDoc } from "firebase/firestore";
import { db, auth,storage} from "../../firebase.js";
import { signInWithEmailAndPassword, onAuthStateChanged, signOut } from "firebase/auth";
import { getDownloadURL, getStorage, ref, listAll, uploadBytes, deleteObject} from "firebase/storage";
import { Button } from "@/components/ui/button";
import { useNavigate } from 'react-router-dom';
import { useParams } from 'react-router-dom';
import SocialMedia from '../SocialMedia.js';
import {Link} from 'react-router-dom';
import Modal from '../Modal.js';
import ImageModal from '../ImageModal.js';
import ImageSlider from '../ImageSlider.js';
import {v4} from 'uuid';
import { Card } from '../ui/card.js';

// ---------------------------------------------------------------------------
// Shared styles (same look as the guide profile page)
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
const actionLink =
  "inline-flex items-center justify-center rounded-full bg-lime-700 px-5 py-2 text-sm font-semibold text-white transition-colors hover:bg-lime-800 focus:outline-none focus-visible:ring-2 focus-visible:ring-lime-700 focus-visible:ring-offset-2";


export default function Profile() {
  const params = useParams();
  const userId = params.id;

  console.log("User ID from URL:", userId);
  const [id,setId]=useState('');
  const [onlyUser, setOnlyUser] = useState(false);
  const [firstName,setFirstName]=useState('');
  const [lastName,setLastName]=useState('');
  const [email,setEmail]=useState('');
  const [imageUpload, setImageUpload] = useState(null);
  const [imageList, setImageList] = useState([]);
  const [url,setUrl] = useState("")
  const [avatarUrl, setAvatarUrl] = useState("");
  const [documentId, setDocumentId] = useState("")
  const [details, setDetails] = useState("")
  const [hostUserName, setHostUserName] = useState("")
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [faceLink, setFaceLink]= useState("")
  const [instagramLink, setInstagramLink] = useState("")
  const [instaLink, setInstaLink] = useState("")

  const [twitLink, setTwitLink] = useState("")
  const [openSomething, setOpenSomething] = useState(false)
  const [pinterestLink, setPinterestLink] = useState("")
  const [hostIntroduction, setHostIntroduction] = useState("")
  const [phone,setPhone] = useState("")
  const [imageIndex, setImageIndex] = useState(0)
  const [allRetreats, setAllRetreats] = useState([])
  const [alsoGuide, setAlsoGuide] = useState(false)
  const [retreatDetails, setRetreatDetails] = useState("")
  const [displayPic, setDisplayPic] = useState(false)
  const [type1, setType1] = useState("")
  const [type2, setType2] = useState("")
  const [type3, setType3] = useState("")
  const [type4, setType4] = useState("")
  const [type5, setType5] = useState("")
  const [type6, setType6] = useState("")
  const [type7, setType7] = useState("")
  const [type8, setType8] = useState("")
  const [type9, setType9] = useState("")
  const [openEditor, setOpenEditor] = useState(false)
  const navigate = useNavigate()
    const imageListRef = ref(storage, `/images/${userId}/`);
    const profileRef = ref(storage, `/profilePic/${userId}/`);
    const deleteImageRef = ref(storage, `/images/${userId}/`);

    const saveChanges =()=>{
      const docRef = doc(db, "hosts", documentId);
      updateDoc(docRef, { hostFirstName: firstName,
        hostLastName: lastName,
        hostEmail: email,
        hostUsername: hostUserName,
        hostIntroduction: hostIntroduction,
        hostPhone: phone,
        hostRetreatDetails: retreatDetails,
        type1: type1,
        type2: type2,
        type3: type3,
        type4: type4
       });
       setOpenEditor(false);
    }
       const passImageUrl=(e)=>{
          setImageIndex(e)
          setOpenSomething(true)
        }

   const profile=()=>{

    const profilePicRef = ref(storage, `/profilePic/${userId}/profile.jpg`);
    uploadBytes(profilePicRef, imageUpload).then((snapshot)=>{
      const docRef = doc(db, "hosts", documentId);

      getDownloadURL(snapshot.ref).then((url)=>{
        setAvatarUrl(url);

          updateDoc(docRef, {
             hostProfilePicUrl: avatarUrl,

                   });
      }
      );

    });
   }

 const deleteImage=(url)=>{
   console.log("Are you sure you want to delete this image?"+url);
    const imageRef = ref(storage, url);
    deleteObject(imageRef).then(() => {
      setImageList((prev)=>prev.filter((imageUrl)=>imageUrl!==url));
    }).catch((error) => {
      console.error("Error deleting image: ", error);
    });
 }



  const uploadImage=()=>{
    // Create a root reference
    console.log("Upload Image");
    if(imageUpload == null) return;


    const imageRef = ref(storage, `/images/${userId}/${imageUpload.name+v4()}`);
    uploadBytes(imageRef, imageUpload).then((snapshot)=>{
      getDownloadURL(snapshot.ref).then((url)=>{
        setImageList((prev)=>[...prev, url]);
      }
      );
    });

  }
    useEffect(() => {
    window.scrollTo(0,0)
      const loadData = async () => {
         const q5 =query(collection(db, "guides"), where("guideId", "==", userId));
      const querySnapshot5 = await getDocs(q5);
       if(querySnapshot5.size === 0){
          setAlsoGuide(false)
       }
       else {
        setAlsoGuide(true)
       }
     const q =query(collection(db, "hosts"), where("hostId", "==", userId));
      const querySnapshot = await getDocs(q);
       if(querySnapshot.size === 0){
          return;
        }
        else{
        querySnapshot.forEach((doc) => {
    // doc.data() is never undefined for query doc snapshots
    setDocumentId(doc.id)
    setAvatarUrl(doc.data().hostProfilePicUrl)
    setFirstName(doc.data().hostFirstName);
    setLastName(doc.data().hostLastName);
    setEmail(doc.data().hostEmail);
    setId(doc.data().hostId);
    setDetails(doc.data().details);
    setFaceLink(doc.data().facebook);
    setInstaLink(doc.data().instagram);
    setTwitLink(doc.data().twitter);
    setPinterestLink(doc.data().pinterest);
    setHostIntroduction(doc.data().hostIntroduction);
    setPhone(doc.data().hostPhone);
    setRetreatDetails(doc.data().hostRetreatDetails);
    setHostUserName(doc.data().hostUsername);
    setType1(doc.data().type1);
    setType2(doc.data().type2);
    setType3(doc.data().type3);
    setType4(doc.data().type4);
    setType5(doc.data().type5);
    setType6(doc.data().type6);
    setType7(doc.data().type7);
    setType8(doc.data().type8);
    setType9(doc.data().type9);
  });
}

    const profilePic = ref(storage, `/profilePic/${userId}/profile.jpg`);
      getDownloadURL(profilePic).then((url)=>{
        setAvatarUrl(url);
      }
      );

        listAll(imageListRef).then((res)=>{
      res.items.forEach((item)=>{
        getDownloadURL(item).then((url)=>{
          setImageList((prev)=>[...prev, url]);

        });
      });
    });
    }
    loadData();

onAuthStateChanged(auth, async (user) => {
  if  (user) {
    console.log('User authstate is signed in with UID:', user.uid);
    if (userId === user.uid) {
    setOnlyUser(true);

    }
    else if(user.uid=="YWdPgFJPDHNzTlqZbhqupE4D9j62"){
      setOnlyUser(true)
    }
    else {
      setOnlyUser(false);
    }
    console.log(allRetreats)
  } else {
    console.log('No user is signed in');
  }
})
  },[userId])

  // -------------------------------------------------------------------------
  // Everything above this line is unchanged. Only the markup below is new.
  // -------------------------------------------------------------------------
  const fullName = [firstName, lastName].filter(Boolean).join(" ");
  const retreatTypes = [type1, type2, type3, type4, type5, type6, type7, type8, type9].filter(Boolean);

  // The nine checkboxes in the editor: current value, setter, and the value saved when ticked
  const typeChoices: [string, (value: string) => void, string][] = [
    [type1, setType1, 'Meditation'],
    [type2, setType2, 'Vegan'],
    [type3, setType3, 'Sound Healing'],
    [type4, setType4, 'Corporate Retreat'],
    [type5, setType5, 'Workout Retreat'],
    [type6, setType6, 'Hiking'],
    [type7, setType7, 'Yoga'],
    [type8, setType8, 'Recreation'],
    [type9, setType9, 'Others'],
  ];

  return (
    <div className="min-h-screen w-full bg-stone-100 pb-20 pt-40 text-stone-900">
      <div className="container">

        {/* Profile header */}
        <header className="grid gap-10 md:grid-cols-[auto_1fr] md:items-center">
          {avatarUrl ? (
            <img
              src={avatarUrl}
              alt={fullName ? `Portrait of ${fullName}` : "Host portrait"}
              className="mx-auto h-56 w-56 rounded-full object-cover shadow-lg ring-4 ring-white"
            />
          ) : (
            <div className="mx-auto flex h-56 w-56 items-center justify-center rounded-full bg-lime-900/10 font-serif text-7xl text-lime-900/40 ring-4 ring-white">
              {(firstName || "?").charAt(0)}
            </div>
          )}

          <div className="text-center md:text-left">
            <h1 className="font-serif text-4xl font-semibold text-lime-900 sm:text-5xl">
              {fullName}
            </h1>
            {hostUserName && (
              <p className="mt-2 text-sm text-stone-500">Username: {hostUserName}</p>
            )}

            {retreatTypes.length > 0 && (
              <ul className="mt-4 flex flex-wrap justify-center gap-2 md:justify-start">
                {retreatTypes.map((type, index) => (
                  <li
                    key={index}
                    className="rounded-full bg-lime-700/10 px-4 py-1 text-sm font-medium text-lime-900"
                  >
                    {type}
                  </li>
                ))}
              </ul>
            )}

            {hostIntroduction && (
              <p className="mx-auto mt-6 max-w-prose whitespace-pre-line text-lg leading-relaxed text-stone-700 md:mx-0">
                {hostIntroduction}
              </p>
            )}
          </div>
        </header>

        {/* Retreat details */}
        {retreatDetails && (
          <section className="mt-12 rounded-2xl bg-white p-6 shadow-sm sm:p-8">
            <h2 className="font-serif text-2xl font-semibold text-lime-900">About the retreats</h2>
            <p className="mt-4 max-w-prose whitespace-pre-line leading-relaxed text-stone-700">
              {retreatDetails}
            </p>
          </section>
        )}

        {/* Owner tools: only the host (or admin) sees this */}
        {onlyUser && (
          <section className="mt-12 rounded-2xl border border-dashed border-lime-700/40 bg-white/70 p-6">
            <h2 className="font-serif text-xl font-semibold text-lime-900">
              Hi {firstName}, would you like to list your retreat?
            </h2>
            <p className="mt-1 text-sm text-stone-600">Only you can see this section.</p>

            <div className="mt-6 flex flex-wrap gap-3">
              <Link to={`/adminpage/${userId}/listaretreat`} className={actionLink}>List a retreat</Link>
              <Link to={`/adminpage/${userId}/listacourse`} className={actionLink}>List a course</Link>
              <Link to={`/adminpage/${userId}/listacourse`} className={actionLink}>Sell a retreat center</Link>
              <Link to={`/adminpage/${userId}/listacenter`} className={actionLink}>List a retreat center</Link>
              <Link to={`/retreatcenters`} className={actionLink}>Book a retreat center</Link>
            </div>

            <div className="mt-8 grid gap-8 border-t border-stone-200 pt-6 md:grid-cols-3">
              <div>
                <h3 className="text-sm font-medium text-stone-700">Your contact details</h3>
                <p className="mt-1 text-xs text-stone-500">Visitors don't see these.</p>
                <dl className="mt-3 space-y-2 text-sm">
                  <div>
                    <dt className="text-stone-500">Email</dt>
                    <dd className="break-words font-medium">{email || "Not set"}</dd>
                  </div>
                  <div>
                    <dt className="text-stone-500">Phone</dt>
                    <dd className="font-medium">{phone || "Not set"}</dd>
                  </div>
                </dl>
                <Button onClick={()=>setOpenEditor(true)} className={`${quietButton} mt-4`}>
                  Edit your info
                </Button>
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
                <label htmlFor="pic" className={labelClass}>Add a photo to your gallery</label>
                <input
                  type="file"
                  name="pic"
                  id="pic"
                  className={fileClass}
                  onChange={(event)=>{setImageUpload(event.target.files[0])}}
                />
                <Button onClick={uploadImage} className={`${primaryButton} mt-3`}>
                  Upload photo
                </Button>
              </div>
            </div>
          </section>
        )}

        {/* Photo gallery */}
        {imageList.length > 0 && (
          <section className="mt-16">
            <h2 className="mb-6 font-serif text-2xl font-semibold text-lime-900">Photos</h2>
            <div className="columns-1 gap-4 sm:columns-2 lg:columns-3">
              {imageList.map((imageUrl, index) => (
                <div
                  key={index}
                  className="retreat-card relative mb-4 break-inside-avoid overflow-hidden rounded-xl bg-white shadow-sm transition-shadow hover:shadow-lg"
                >
                  <img
                    className="block w-full cursor-pointer"
                    src={imageUrl}
                    alt={`Photo ${index + 1} from ${firstName || "this host"}`}
                    onClick={()=>passImageUrl(index)}
                  />
                  {onlyUser && (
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

        {/* Not built yet */}
        <section className="mt-16 grid gap-6 md:grid-cols-2">
          <div className="rounded-2xl border border-stone-200 bg-white/60 p-6">
            <h2 className="font-serif text-xl font-semibold text-lime-900">Past retreats</h2>
            <p className="mt-2 text-stone-600">Coming soon.</p>
          </div>
          <div className="rounded-2xl border border-stone-200 bg-white/60 p-6">
            <h2 className="font-serif text-xl font-semibold text-lime-900">Reviews of past retreats</h2>
            <p className="mt-2 text-stone-600">Coming soon.</p>
          </div>
        </section>
      </div>

      {/* Edit profile */}
      <Modal isOpen={openEditor} onClose={()=>setOpenEditor(false)}>
        <div className="mt-20 max-h-[700px] w-full space-y-4 overflow-y-auto rounded-2xl bg-white p-6 text-sm">
          <h1 className="font-serif text-2xl font-semibold text-lime-900">Edit your profile</h1>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className={labelClass} htmlFor="edit-first-name">First name</label>
              <input id="edit-first-name" type="text" value={firstName} onChange={(e)=>setFirstName(e.target.value)} className={fieldClass}/>
            </div>
            <div>
              <label className={labelClass} htmlFor="edit-last-name">Last name</label>
              <input id="edit-last-name" type="text" value={lastName} onChange={(e)=>setLastName(e.target.value)} className={fieldClass}/>
            </div>
            <div>
              <label className={labelClass} htmlFor="edit-phone">Phone number</label>
              <input id="edit-phone" type="text" value={phone} onChange={(e)=>setPhone(e.target.value)} className={fieldClass}/>
            </div>
            <div>
              <label className={labelClass} htmlFor="edit-email">Email</label>
              <input id="edit-email" type="email" value={email} onChange={(e)=>setEmail(e.target.value)} className={fieldClass}/>
            </div>
            <div className="sm:col-span-2">
              <label className={labelClass} htmlFor="edit-username">Username</label>
              <input id="edit-username" type="text" value={hostUserName} onChange={(e)=>setHostUserName(e.target.value)} className={fieldClass}/>
            </div>
          </div>

          <div>
            <label className={labelClass} htmlFor="edit-introduction">Introduction</label>
            <textarea id="edit-introduction" value={hostIntroduction} onChange={(e)=>setHostIntroduction(e.target.value)} className={`${fieldClass} h-28`}/>
          </div>

          <div>
            <label className={labelClass} htmlFor="edit-retreat-details">Retreat details</label>
            <textarea id="edit-retreat-details" value={retreatDetails} onChange={(e)=>setRetreatDetails(e.target.value)} className={`${fieldClass} h-28`}/>
          </div>

          <fieldset>
            <legend className={labelClass}>Retreat types (tick all that apply)</legend>
            <div className="grid gap-2 sm:grid-cols-3">
              {typeChoices.map(([value, setValue, label]) => (
                <label
                  key={label}
                  className={`flex cursor-pointer items-center gap-2 rounded-lg border px-3 py-2 text-left transition-colors ${
                    value ? "border-lime-700 bg-lime-700/10 text-lime-900" : "border-stone-300 bg-white text-stone-700"
                  }`}
                >
                  <input
                    type="checkbox"
                    className="h-4 w-4 accent-lime-700"
                    checked={!!value}
                    onChange={(e)=>setValue(e.target.checked ? label : '')}
                  />
                  {label}
                </label>
              ))}
            </div>
          </fieldset>

          <div className="flex justify-end gap-3 pt-2">
            <Button onClick={()=>setOpenEditor(false)} className={quietButton}>Cancel</Button>
            <Button onClick={saveChanges} className={primaryButton}>Save changes</Button>
          </div>
        </div>
      </Modal>

      {/* Full-screen photo viewer */}
      <ImageModal isOpen={openSomething}>
        <ImageSlider slides={imageList} index={imageIndex} closeSlider={()=>setOpenSomething(false)}/>
      </ImageModal>
    </div>
  )
}