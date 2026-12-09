import React, { useEffect, useState } from 'react'
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useNavigate, Link } from 'react-router-dom';
import { getDownloadURL, getStorage, ref, listAll, uploadBytes, deleteObject} from "firebase/storage";
import { Card, CardContent } from "@/components/ui/card";
import { List, Star } from "lucide-react";
import { collection, query, getDocs, orderBy, limit, startAfter,  where, and, or, endBefore, limitToLast} from 'firebase/firestore';
import {db} from '../../firebase.js';
import ReactPaginate from 'react-paginate';
import ModalHosts from '../ModalHost.js';
import { Separator } from "@radix-ui/react-separator";

// ---------------------------------------------------------------------------
// Filter options. Values are exactly what the page used before.
// ---------------------------------------------------------------------------
const TYPE_OPTIONS = [
  ["Meditation", "Meditation"],
  ["Vegan", "Vegan"],
  ["Sound Healing", "Sound Healing"],
  ["Yoga", "Yoga"],
  ["Alchemistry", "Alchemistry"],
  ["Forest", "Forest Healing"],
  ["Workout", "Workout"],
  ["Hiking", "Hiking"],
  ["Womens", "Women's Retreat"],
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

export default function Hosts() {
    const [listOfGuides, setListOfGuides] = useState([]);
    const [listOfHosts, setListOfHosts] = useState([]);
      const [selectedType, setSelectedType] = useState("");
      const [searchLocation, setSearchLocation] = useState("");
       const navigate=useNavigate()

 useEffect(() => {
       const fetchData = async () => {
       try {
         const guides = [];
         // Reference the collection
         if (searchLocation ===  "" && selectedType === "") {
           const q = query(collection(db, "hosts"));
         const querySnapshot = await getDocs(q);
         querySnapshot.forEach((doc) => {
           guides.push({ ...doc.data() });
         });
         setListOfGuides(guides);
         return;


         }
         else if (  selectedType === "" && searchLocation !== "") {
          setListOfGuides([])
       const guides1 = [];
         const q2 = await query(collection(db, "hosts"), (where("location", "==", searchLocation)));
         getDocs(q2).then((querySnapshot) => {


         querySnapshot.forEach((doc) => {
           console.log(doc.id, " => ", doc.data().hostFirstName);
           guides1.push({ ...doc.data() });

         console.log(guides1);
                  setListOfGuides(guides1);
         })
       });
     }
       else if (  selectedType !== "" && searchLocation == "") {
          setListOfGuides([])
       const guides1 = [];
       const q2 =query(collection(db, "hosts"),or (where("type1", "==",selectedType), where("type2","==",selectedType), where("type3","==", selectedType), where("type4","==",selectedType)));

       getDocs(q2).then((querySnapshot) => {


         querySnapshot.forEach((doc) => {
           console.log(doc.id, " => ", doc.data().hostFirstName);
           guides1.push({ ...doc.data() });

         console.log(guides1);
                  setListOfGuides(guides1);
         })
       });
     }




       }
       catch (err) {
         console.error("Error fetching data: ", err);
       }
     };

     fetchData();

   }, [selectedType, searchLocation]);

    const [pageNumber, setPageNumber] = useState(0)

      const usersPerPage = 8
      const pagesVisited = pageNumber * usersPerPage
      const pageCount = Math.ceil(listOfGuides.length/usersPerPage)

  // -------------------------------------------------------------------------
  // Everything above this line is unchanged, except that the two old
  // search handlers (which reloaded the whole page when a filter was
  // cleared) are gone: the dropdowns now set state directly.
  // -------------------------------------------------------------------------
      const changePage= ({selected}) => {
          setPageNumber(selected)
          window.scrollTo({ top: 0, behavior: "smooth" })
      }

      const hasFilters = selectedType !== "" || searchLocation !== "";
      const clearFilters = () => {
        setSelectedType("")
        setSearchLocation("")
        setPageNumber(0)
      }

      const displayHosts = listOfGuides.slice(pagesVisited, pagesVisited + usersPerPage)
       .map(guide => {
          const fullName = [guide.hostFirstName, guide.hostLastName].filter(Boolean).join(" ");
          const details = guide.hostRetreatDetails || "";

          return(
            <Link
              key={guide.hostId}
              to={`${guide.hostId}`}
              className="group block rounded-2xl focus:outline-none focus-visible:ring-2 focus-visible:ring-lime-700 focus-visible:ring-offset-2"
            >
              <Card className="retreat-card flex h-full flex-col overflow-hidden rounded-2xl border-none shadow-sm transition-shadow duration-300 group-hover:shadow-xl">
                <div className="aspect-[4/3] overflow-hidden bg-lime-900/10">
                  {guide.hostProfilePicUrl ? (
                    <img
                      src={guide.hostProfilePicUrl}
                      alt={fullName}
                      loading="lazy"
                      className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                    />
                  ) : (
                    <div className="flex h-full w-full items-center justify-center font-serif text-6xl text-lime-900/40">
                      {(guide.hostFirstName || "?").charAt(0)}
                    </div>
                  )}
                </div>

                <CardContent className="flex flex-1 flex-col p-5">
                  <h3 className="line-clamp-1 font-serif text-xl font-semibold text-lime-900">
                    {fullName}
                  </h3>
                  {guide.location && (
                    <p className="mt-1 text-sm text-stone-600">{guide.location}</p>
                  )}
                  {details && (
                    <p className="mt-3 line-clamp-3 text-sm leading-relaxed text-stone-600">
                      {details}
                    </p>
                  )}
                  <span className="mt-auto pt-5 text-sm font-semibold text-lime-700 underline-offset-4 group-hover:underline">
                    View {guide.hostFirstName ? `${guide.hostFirstName}'s` : "this"} profile
                  </span>
                </CardContent>
              </Card>
            </Link>
      )})

  return (
    <div className="min-h-screen bg-stone-100 pb-20">

      {/* Page header */}
      <div className="bg-lime-900 pb-28 pt-28 text-center text-white">
        <div className="container">
          <h1 className="font-serif text-4xl font-semibold sm:text-5xl">Meet our hosts</h1>
          <p className="mx-auto mt-4 max-w-xl text-lg text-white/85">
            Find a host by the kind of retreat they offer or the country they're in.
          </p>
        </div>
      </div>

      <div className="container">

        {/* Filters: overlaps the bottom of the header */}
        <div className="relative z-10 mx-auto -mt-12 grid max-w-3xl gap-4 rounded-2xl bg-white p-5 shadow-xl sm:grid-cols-[1fr_1fr_auto] sm:items-end">
          <div>
            <label htmlFor="host-filter-type" className={filterLabelClass}>Type of retreat</label>
            <select
              id="host-filter-type"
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
            <label htmlFor="host-filter-location" className={filterLabelClass}>Location</label>
            <select
              id="host-filter-location"
              className={selectClass}
              value={searchLocation}
              onChange={(e)=>{setSearchLocation(e.target.value); setPageNumber(0)}}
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
        {listOfGuides.length > 0 && (
          <p className="mt-12 text-sm text-stone-600">
            {listOfGuides.length} {listOfGuides.length === 1 ? "host" : "hosts"}
          </p>
        )}

        <div className="mt-4 grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {displayHosts}
        </div>

        {listOfGuides.length === 0 && hasFilters && (
          <div className="mx-auto mt-16 max-w-md text-center">
            <h2 className="font-serif text-2xl font-semibold text-lime-900">
              No hosts match those filters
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
  );

}