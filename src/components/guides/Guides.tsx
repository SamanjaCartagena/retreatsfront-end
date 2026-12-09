import React,{useState, useEffect} from 'react'
import { useParams, useNavigate, Link } from 'react-router-dom'
import { getAuth, signInWithEmailAndPassword, sendPasswordResetEmail, onAuthStateChanged } from "firebase/auth";
import { db, auth,storage} from "../../firebase.js";
import { getDownloadURL, getStorage, ref, listAll, uploadBytes, deleteObject} from "firebase/storage";
import { updateDoc,doc, addDoc, getDocs,where, collection, QueryDocumentSnapshot, query } from '@firebase/firestore';
import { set } from 'date-fns';
import { Card, CardContent } from '../ui/card.js';
import { Star } from 'lucide-react';
import { Button } from '../ui/button.js';
import { Separator } from '../ui/separator.js';
import ReactPaginate from 'react-paginate';

// ---------------------------------------------------------------------------
// Filter options. Values are exactly what the page used before.
// ---------------------------------------------------------------------------
const TYPE_OPTIONS = [
  ["Adventure", "Adventure"],
  ["Art", "Art"],
  ["Ayurveda", "Ayurveda"],
  ["Detox", "Detox"],
  ["Horse", "Horse Retreat"],
  ["Men", "Men's Retreat"],
  ["Meditation", "Meditation"],
  ["Martial Arts", "Martial Arts"],
  ["Spiritual", "Spiritual"],
  ["Surfing", "Surfing"],
  ["Vegan", "Vegan"],
  ["yoga", "Yoga"],
  ["Womens", "Women's Retreat"],
  ["Writing", "Writing"],
];

const COUNTRIES = [
  "Afghanistan", "Albania", "Algeria", "Andorra", "Angola", "Antigua and Barbuda",
  "Argentina", "Armenia", "Australia", "Austria", "Azerbaijan", "Bahamas", "Bahrain",
  "Bangladesh", "Barbados", "Belarus", "Belgium", "Belize", "Benin", "Bhutan", "Bolivia",
  "Bosnia and Herzegovina", "Botswana", "Brazil", "Brunei", "Bulgaria", "Burkina Faso",
  "Burundi", "Cabo Verde", "Cambodia", "Cameroon", "Canada", "Central African Republic",
  "Chad", "Chile", "China", "Colombia", "Comoros", "Congo (Congo-Brazzaville)",
  "Costa Rica", "Croatia", "Cuba", "Cyprus", "Czechia (Czech Republic)",
  "Democratic Republic of the Congo", "Denmark", "Djibouti", "Dominica",
  "Dominican Republic", "Ecuador", "Egypt", "El Salvador", "Equatorial Guinea", "Eritrea",
  "Estonia", "Ethiopia", "Fiji", "Finland", "France", "Gabon", "Gambia", "Georgia",
  "Germany", "Ghana", "Greece", "Grenada", "Guatemala", "Guinea", "Guinea-Bissau",
  "Guyana", "Haiti", "Holy See", "Honduras", "Hungary", "Iceland", "India", "Indonesia",
  "Iran", "Iraq", "Ireland", "Israel", "Italy", "Jamaica", "Japan", "Jordan",
  "Kazakhstan", "Kenya", "Kiribati", "Kuwait", "Kyrgyzstan", "Laos", "Latvia", "Lebanon",
  "Lesotho", "Liberia", "Libya", "Liechtenstein", "Lithuania", "Luxembourg", "Madagascar",
  "Malawi", "Malaysia", "Maldives", "Mali", "Malta", "Marshall Islands", "Mauritania",
  "Mauritius", "Mexico", "Micronesia", "Moldova", "Monaco", "Mongolia", "Montenegro",
  "Morocco", "Mozambique", "Myanmar (Burma)", "Namibia", "Nauru", "Nepal", "Netherlands",
  "New Zealand", "Nicaragua", "Niger", "Nigeria", "North Korea", "North Macedonia",
  "Norway", "Oman", "Pakistan", "Palau", "Palestine", "Panama", "Papua New Guinea",
  "Paraguay", "Peru", "Philippines", "Poland", "Portugal", "Qatar", "Romania", "Russia",
  "Rwanda", "Saint Kitts and Nevis", "Saint Lucia", "Saint Vincent and the Grenadines",
  "Samoa", "San Marino", "Sao Tome and Principe", "Saudi Arabia", "Senegal", "Serbia",
  "Seychelles", "Sierra Leone", "Singapore", "Slovakia", "Slovenia", "Solomon Islands",
  "Somalia", "South Africa", "South Korea", "South Sudan", "Spain", "Sri Lanka", "Sudan",
  "Suriname", "Sweden", "Switzerland", "Syria", "Taiwan", "Tajikistan", "Tanzania",
  "Thailand", "Timor-Leste", "Togo", "Tonga", "Trinidad and Tobago", "Tunisia", "Turkey",
  "Turkmenistan", "Tuvalu", "Uganda", "Ukraine", "United Arab Emirates", "United Kingdom",
  "United States of America", "Uruguay", "Uzbekistan", "Vanuatu", "Venezuela", "Vietnam",
  "Yemen", "Zambia", "Zimbabwe",
];

const selectClass =
  "w-full cursor-pointer rounded-lg border border-stone-300 bg-white px-3 py-2.5 text-stone-900 focus:border-lime-700 focus:outline-none focus:ring-2 focus:ring-lime-700/30";
const filterLabelClass = "mb-1 block text-left text-sm font-medium text-stone-700";
const pageLinkClass =
  "flex h-10 min-w-10 cursor-pointer items-center justify-center rounded-full px-4 text-sm font-medium text-lime-900 hover:bg-lime-700/10";

export default function Guides() {
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
    const [documentId, setDocumentId] = useState("")
    const [selectedType, setSelectedType] = useState("")
    const [selectedLocation, setSelectedLocation] = useState("")
    const [listOfRetreats, setListOfRetreats] = useState([])
  const params = useParams();
     const userId = params.userId;
     const [avatarUrl, setAvatarUrl] = useState("");
     const pic='https://firebasestorage.googleapis.com/v0/b/retreats-fda52.firebasestorage.app/o/sherpas.jpg?alt=media&token=07da771f-1b0f-4cd3-a920-fbc64c4492d6'
     const [imageUpload, setImageUpload] = useState(null);

  const auth = getAuth();
  const forgot = async() => {
    await sendPasswordResetEmail(auth, email)
  .then(() => {
    alert('Password reset email sent!');
  })
  .catch((error) => {
    alert('Error sending password reset email');
  });
  }
  const signin = async() => {
    try{
      await signInWithEmailAndPassword(auth, email, password);
      alert('Sign In Successful');
      navigate(`/`);
      window.location.reload();

  } catch (error) {
    alert('Sign In Failed');

  }
  }
  const create =() => {
    navigate('/guidesignup');
  }


          const profilePicRef = ref(storage, `guideProfilePic/${userId}/profile.jpg`);

    const profile=()=>{
                uploadBytes(profilePicRef, imageUpload).then((snapshot)=>{
                  getDownloadURL(snapshot.ref).then((url)=>{
                    setAvatarUrl(url);
                      const docRef = doc(db, "guides", documentId);

                       updateDoc(docRef, {
                         guideProfilePicUrl: avatarUrl,

                               });
                  }
                  );
                });
       }
 useEffect(() => {
   window.scrollTo(0,0)
      const fetchData = async () => {

      try {
        const retreats = [];
        // Reference the collection
        if (selectedLocation === ""  && selectedType === "" ) {
          const q = query(collection(db, "guides"));
        const querySnapshot = await getDocs(q);
        querySnapshot.forEach((doc) => {
          console.log(doc.id, " => ", doc.data().name);
          retreats.push({ ...doc.data() });
        });
        setListOfRetreats(retreats);
        return;


        }
        else if ( selectedType === "" && selectedLocation !== "") {
        setListOfRetreats([])
        const retreats1 = [];




     const q12 = await query(collection(db, "guides"), where("guideLocation", "==", selectedLocation));

      getDocs(q12).then((querySnapshot) => {
        querySnapshot.forEach((doc) => {
          retreats1.push({ ...doc.data() });
    }
    );
    setListOfRetreats(retreats1);
  });


}


     else if (selectedLocation === "" && selectedType !== "" ) {
      setListOfRetreats([])
      const retreats2=[]
          const q3 = await query(collection(db, "guides"), where("type1", "==", selectedType));
        getDocs(q3).then((querySnapshot) => {
        querySnapshot.forEach((doc) => {
          console.log(doc.id, " => ", doc.data().name);
          retreats2.push({ ...doc.data() });
        });
        setListOfRetreats(retreats2);
      });
    }
    else if (selectedLocation !== ""  && selectedType !== "" ) {
      setListOfRetreats([])
      const retreats2=[]
          const q3 = await query(collection(db, "guides"), where("type1", "==", selectedType), where("isDisplayed", "==", true), where("location","==",selectedLocation));
        getDocs(q3).then((querySnapshot) => {
        querySnapshot.forEach((doc) => {
          console.log(doc.id, " => ", doc.data().name);
          retreats2.push({ ...doc.data() });
        });
        setListOfRetreats(retreats2);
      });
    }
     else if (selectedLocation !== "" && selectedType !== "" ) {
      setListOfRetreats([])
      const retreats2=[]
          const q3 = await query(collection(db, "guides"), where("type1", "==", selectedType), where("location","==",selectedLocation));
        getDocs(q3).then((querySnapshot) => {
        querySnapshot.forEach((doc) => {
          console.log(doc.id, " => ", doc.data().name);
          retreats2.push({ ...doc.data() });
        });
        setListOfRetreats(retreats2);
      });
    }




      }
      catch (err) {
        console.error("Error fetching data: ", err);
      }
    };

    fetchData();


  }, [selectedLocation,  selectedType]);
    const [pageNumber, setPageNumber] = useState(0)

  const usersPerPage = 50
  const pagesVisited = pageNumber * usersPerPage

  // -------------------------------------------------------------------------
  // Everything above this line is unchanged. Only the markup below is new.
  // -------------------------------------------------------------------------
  const displayRetreats = listOfRetreats.slice(pagesVisited, pagesVisited + usersPerPage)
  .map(guide => {
    const fullName = [guide.guideFirstName, guide.guideLastName].filter(Boolean).join(" ");
    const place = [guide.guideCity, guide.guideLocation].filter(Boolean).join(", ");
    const specialties = Object.values(guide.guideSpecialty || {}).filter(Boolean) as string[];

    return (
      <Link
        key={guide.guideId}
        to={`/guides/${guide.guideId}`}
        className="group block rounded-2xl focus:outline-none focus-visible:ring-2 focus-visible:ring-lime-700 focus-visible:ring-offset-2"
      >
        <Card className="flex h-full flex-col overflow-hidden rounded-2xl border-none shadow-sm transition-shadow duration-300 group-hover:shadow-xl">
          <div className="aspect-[4/3] overflow-hidden bg-lime-900/10">
            {guide.guideProfilePicUrl ? (
              <img
                src={guide.guideProfilePicUrl}
                alt={fullName}
                loading="lazy"
                className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
              />
            ) : (
              <div className="flex h-full w-full items-center justify-center font-serif text-6xl text-lime-900/40">
                {(guide.guideFirstName || "?").charAt(0)}
              </div>
            )}
          </div>

          <CardContent className="flex flex-1 flex-col p-5">
            <h3 className="line-clamp-1 font-serif text-xl font-semibold text-lime-900">
              {fullName}
            </h3>
            {place && <p className="mt-1 text-sm text-stone-600">{place}</p>}

            {specialties.length > 0 && (
              <ul className="mt-3 flex flex-wrap gap-1.5">
                {specialties.slice(0, 4).map((item, index) => (
                  <li
                    key={index}
                    className="line-clamp-1 rounded-full bg-lime-700/10 px-3 py-0.5 text-xs font-medium text-lime-900"
                  >
                    {item}
                  </li>
                ))}
              </ul>
            )}

            <span className="mt-auto pt-5 text-sm font-semibold text-lime-700 underline-offset-4 group-hover:underline">
              View {guide.guideFirstName ? `${guide.guideFirstName}'s` : "this"} profile
            </span>
          </CardContent>
        </Card>
      </Link>
    );
  });

  const pageCount = Math.ceil(listOfRetreats.length/usersPerPage)
  const changePage= ({selected}) => {
    setPageNumber(selected)
    window.scrollTo({ top: 0, behavior: "smooth" })
  }

  const hasFilters = selectedType !== "" || selectedLocation !== "";
  const clearFilters = () => {
    setSelectedType("")
    setSelectedLocation("")
    setPageNumber(0)
  }

  return (
    <div className="min-h-screen bg-stone-100 pb-20">

      {/* Hero */}
      <div
        className="relative flex h-[60vh] min-h-[440px] w-full items-end bg-cover bg-center"
        style={{ backgroundImage: `url(${pic})` }}
      >
        <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/20 to-transparent" />
        <div className="container relative pb-24 text-center text-white">
          <h1 className="font-serif text-4xl font-semibold sm:text-5xl">
            Find your guide, healer or mentor
          </h1>
          <p className="mx-auto mt-4 max-w-xl text-lg text-white/90">
            Browse the people who lead retreats around the world, and filter by
            what they teach or where they are.
          </p>
        </div>
      </div>

      <div className="container">

        {/* Filters: overlaps the bottom of the hero */}
        <div className="relative z-10 mx-auto -mt-12 grid max-w-3xl gap-4 rounded-2xl bg-white p-5 shadow-xl sm:grid-cols-[1fr_1fr_auto] sm:items-end">
          <div>
            <label htmlFor="filter-type" className={filterLabelClass}>Type of retreat</label>
            <select
              id="filter-type"
              className={selectClass}
              value={selectedType}
              onChange={(e)=>{setSelectedType(e.target.value); setPageNumber(0)}}
            >
              <option value="">Any type</option>
              {TYPE_OPTIONS.map(([value, label]) => (
                <option key={value} value={value}>{label}</option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="filter-location" className={filterLabelClass}>Location</label>
            <select
              id="filter-location"
              className={selectClass}
              value={selectedLocation}
              onChange={(e)=>{setSelectedLocation(e.target.value); setPageNumber(0)}}
            >
              <option value="">Anywhere</option>
              {COUNTRIES.map((country) => (
                <option key={country} value={country}>{country}</option>
              ))}
            </select>
          </div>

          <Button
            onClick={clearFilters}
            disabled={!hasFilters}
            className="rounded-full border border-lime-700 bg-transparent px-6 font-semibold text-lime-800 hover:bg-lime-700 hover:text-white"
          >
            Clear filters
          </Button>
        </div>

        {/* Results */}
        {listOfRetreats.length > 0 && (
          <p className="mt-12 text-sm text-stone-600">
            {listOfRetreats.length} {listOfRetreats.length === 1 ? "guide" : "guides"}
          </p>
        )}

        <div className="mt-4 grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {displayRetreats}
        </div>

        {listOfRetreats.length === 0 && hasFilters && (
          <div className="mx-auto mt-16 max-w-md text-center">
            <h2 className="font-serif text-2xl font-semibold text-lime-900">
              No guides match those filters
            </h2>
            <p className="mt-2 text-stone-600">
              Try a different type or location, or clear the filters to see everyone.
            </p>
            <Button
              onClick={clearFilters}
              className="mt-6 rounded-full bg-lime-700 px-6 font-semibold text-white hover:bg-lime-800"
            >
              Clear filters
            </Button>
          </div>
        )}

        {/* Pagination: only when there is more than one page */}
        {pageCount > 1 && (
          <div className="mt-12 flex justify-center">
            <ReactPaginate
              previousLabel={"Previous"}
              nextLabel={"Next"}
              pageCount={pageCount}
              forcePage={pageNumber}
              onPageChange={changePage}
              containerClassName={"flex flex-wrap items-center justify-center gap-1"}
              pageLinkClassName={pageLinkClass}
              previousLinkClassName={pageLinkClass}
              nextLinkClassName={pageLinkClass}
              breakLinkClassName={pageLinkClass}
              activeLinkClassName={"bg-lime-700 text-white hover:bg-lime-700"}
              disabledLinkClassName={"cursor-not-allowed opacity-40 hover:bg-transparent"}
            />
          </div>
        )}
      </div>
    </div>
  )
}