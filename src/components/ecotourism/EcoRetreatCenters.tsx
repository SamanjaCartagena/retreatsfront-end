import { Card, CardContent } from "@/components/ui/card";
import { List, Star, Tag, MapPin, DollarSign, ChevronDown, Search, X } from "lucide-react";
import React, { useEffect, useState } from "react";
import { collection, query, getDocs, orderBy, limit, startAfter,  where, and, or, endBefore, limitToLast} from 'firebase/firestore';
import {db} from '../../firebase.js';
import { Separator } from "@radix-ui/react-separator";
import { Button } from "@/components/ui/button";
import ReactPaginate from 'react-paginate';
import {Link} from 'react-router-dom'
import PreviewCard from "@/components/ui/card-02";

export default function Centers() {
    const [listOfRetreats, setListOfRetreats] = useState([]);
      const [selectedType, setSelectedType] = useState("")
      const [searchType, setSearchType] = useState("Select Type");
      const [searchLocation, setSearchLocation] = useState('');
        const [selectedLocation, setSelectedLocation] = useState("");
       const [currency, setCurrency]= useState("")
      const [selectedPrice, setSelectedPrice] = useState(0.0)
 const details = () => {

 }
  useEffect(() => {
    window.scroll(0,0)
     const retreats = [];
            // Reference the collection
         
    
            
            
       const fetchData = async () => {
            
          try {
           

            const retreats = [];
            // Reference the collection
            if (selectedLocation === ""  && selectedPrice === 0.0 && selectedType === "" ) {
              const q = query(collection(db, "centers"), where("ecocenter", "==", true));
            const querySnapshot = await getDocs(q);
            querySnapshot.forEach((doc) => {
              retreats.push({ ...doc.data() });
            });
            setListOfRetreats(retreats);
            return;
    
            
            }
            else if ( selectedPrice === 0.0 && selectedType === "" && selectedLocation !== "") {
            setListOfRetreats([])
            const retreats1 = [];
    
            if(selectedLocation=="United States of America"){
              const q2 =  query(collection(db, "centers"), where("location", "==", selectedLocation), where("ecocenter", "==", true));
            getDocs(q2).then((querySnapshot) => {
           
    
            querySnapshot.forEach((doc) => {
              console.log(doc.id, " => ", doc.data().name);
              retreats1.push({ ...doc.data() });
              
              setListOfRetreats(retreats1);
            })
          
          });
        }
        else{
                  const q12 = await query(collection(db, "centers"), where("location", "==", selectedLocation), where("ecocenter", "==", true));
    
          getDocs(q12).then((querySnapshot) => {
            querySnapshot.forEach((doc) => {
              console.log(doc.id, " => ", doc.data().name);
              retreats1.push({ ...doc.data() });
        }
        );
        setListOfRetreats(retreats1);
      });
    
      }
    }
     
            else if (selectedLocation === ""  && selectedType === "" && selectedPrice !== 0.0) {  
              setListOfRetreats([])
              const retreats3=[]
              
              const q3 = query(collection(db, "centers"), where("price", "<=", selectedPrice));
            getDocs(q3).then((querySnapshot) => {
            querySnapshot.forEach((doc) => {
              console.log(doc.id, " => ", doc.data().name);
              retreats3.push({ ...doc.data() }); 
            });
            setListOfRetreats(retreats3);
          });
        }
         else if (selectedLocation === "" && selectedPrice === 0.0 && selectedType !== "" ) {  
          setListOfRetreats([])
          const retreats2=[]
              const q3 = await query(collection(db, "centers"), where("type1", "==", selectedType), where("ecocenter", "==", true));
            getDocs(q3).then((querySnapshot) => {
            querySnapshot.forEach((doc) => {
              console.log(doc.id, " => ", doc.data().name);
              retreats2.push({ ...doc.data() }); 
            });
            setListOfRetreats(retreats2);
          });
        }
        else if (selectedLocation !== "" && selectedPrice === 0.0 && selectedType !== "" ) {  
          setListOfRetreats([])
          const retreats2=[]
              const q3 = await query(collection(db, "centers"), where("type1", "==", selectedType), where("ecocenter", "==", true), where("location","==",selectedLocation));
            getDocs(q3).then((querySnapshot) => {
            querySnapshot.forEach((doc) => {
              console.log(doc.id, " => ", doc.data().name);
              retreats2.push({ ...doc.data() }); 
            });
            setListOfRetreats(retreats2);
          });
        }
         else if (selectedLocation !== "" && selectedPrice !== 0.0 && selectedType !== "" ) {  
          setListOfRetreats([])
          const retreats2=[]
              const q3 = await query(collection(db, "centers"), where("type1", "==", selectedType), where("ecocenter", "==", true), where("location","==",selectedLocation), where("price","<=",selectedPrice));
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
  }, [selectedLocation, selectedType, selectedPrice]);

  const searchPrice =(event)=>{
      const valueDoubleFloat = parseFloat(event.target.value);

    setSelectedPrice(valueDoubleFloat)
  }
  const [pageNumber, setPageNumber] = useState(0)
  const usersPerPage = 4
  const pagesVisited = pageNumber * usersPerPage
  const displayRetreats = listOfRetreats.slice(pagesVisited, pagesVisited + usersPerPage)
  .map(retreat => {
    return(
           
          <div key={retreat.id} className="min-w-0">
          
          <h3 className="mb-2 truncate px-1 font-serif text-lg font-semibold text-stone-900" title={retreat.retreatCenterName}>{retreat.retreatCenterName}</h3>
                      <Link to={`/retreatcenterdetails/${retreat.id}`} >

          {retreat.price >0 ?                <PreviewCard image={retreat.pic1} title={Object.values(retreat.retreatCenterName).join("").slice(0, 35)} type={retreat.type} location={retreat.location} price={retreat.price} link={`/retreatdetails/${retreat.id}`} month={retreat.month} year={retreat.year}/>
:                <PreviewCard image={retreat.pic1} title={Object.values(retreat.retreatCenterName).join("").slice(0, 35)} type={retreat.type} location={retreat.location} price={"Inquire"} link={`/retreatdetails/${retreat.id}`} month={retreat.month} year={retreat.year}/>
}
            
    </Link>
    </div>
      
)})

 
  const search=(event) => {
    setSearchType(event.target.value)
    setSelectedType(event.target.value)

    
  }
    const searchPlace=(event) => {
    setSelectedLocation(event.target.value)
    setSearchLocation(event.target.value)
 
                 

  }
 
    const searchTypesOfRetreats=()=>{

      const q =query(collection(db, "centers"),or (where("type1", "==",searchType), where("location","==",searchLocation), where("price", "<=",selectedPrice)));
      const querySnapshot = getDocs(q);
      const retreats = [];
      querySnapshot.then((snapshot)=>{
        snapshot.forEach((doc) => {
          console.log(doc.id, " => ", doc.data().name);
          retreats.push({ ...doc.data() });
          
        console.log(retreats);  
          setListOfRetreats(retreats);
        });

             setListOfRetreats(retreats);

  });
      
   
    }
  const pageCount = Math.ceil(listOfRetreats.length/usersPerPage)
const changePage= ({selected}) => {
  setPageNumber(selected)

}

  const selectCls =
    "w-full appearance-none rounded-xl border border-stone-300 bg-white py-3 pl-10 pr-10 text-sm text-stone-900 shadow-sm transition-colors hover:border-stone-400 focus:border-lime-700 focus:outline-none focus:ring-2 focus:ring-lime-700/20";
  const filterLabelCls = "mb-1.5 block text-left text-xs font-semibold uppercase tracking-widest text-stone-500";
  const filtersActive = selectedType !== "" || selectedLocation !== "" || selectedPrice !== 0.0;
  const clearFilters = () => {
    setSelectedType("");
    setSelectedLocation("");
    setSelectedPrice(0.0);
  };

  return (
    <div className="bg-stone-50 text-stone-800">

      {/* ------------------------------- Search ------------------------------- */}
      <section className="px-4 pb-8 pt-4 sm:px-6">
        <div className="mx-auto max-w-4xl text-center">
          <h2 className="font-serif text-2xl font-semibold text-stone-900 md:text-3xl">
            Search for an Eco-Retreat Center!
          </h2>

          <div className="mt-6 rounded-2xl border border-stone-200 bg-white p-5 shadow-lg sm:p-6">
            <div className="grid gap-4 sm:grid-cols-3">
              <div>
                <label className={filterLabelCls} htmlFor="center-type">Type</label>
                <div className="relative">
                  <Tag className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-lime-700" aria-hidden="true" />
                  <select id="center-type" className={selectCls} onChange={(e)=>setSelectedType(e.target.value)} value={selectedType}>
    <option value="">Select Type</option>
    <option value="Meditation Center">Meditation Center</option>
    <option value="muay thai">Muay Thai Dojo</option>
    <option value="vegan">Vegan Retreat Center</option>
        <option value="spa">Spa</option>
        <option value="kongfu">Kong Fu</option>
        <option value="ancestral">Ancestral Healing</option>
        <option value="yoga">Yoga</option>
        <option value="pilates">Pilates</option>
        <option value="coldplunge">Cold Plunge</option>
        <option value="lodge">Hunting Lodge</option>
        <option value="safari">Safari</option>
                  </select>
                  <ChevronDown className="pointer-events-none absolute right-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-stone-400" aria-hidden="true" />
                </div>
              </div>

              <div>
                <label className={filterLabelCls} htmlFor="center-location">Location</label>
                <div className="relative">
                  <MapPin className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-lime-700" aria-hidden="true" />
                  <select id="center-location" className={selectCls} onChange={(e)=>setSelectedLocation(e.target.value)} value={selectedLocation}>
        <option value="">Select Location</option>
    <option value="Afghanistan">Afghanistan</option>
    <option value="Albania">Albania</option>
    <option value="Algeria">Algeria</option>
    <option value="Andorra">Andorra</option>
    <option value="Angola">Angola</option>
    <option value="Antigua and Barbuda">Antigua and Barbuda</option>
    <option value="Argentina">Argentina</option>
    <option value="Armenia">Armenia</option>
    <option value="Australia">Australia</option>
    <option value="Austria">Austria</option>
    <option value="Azerbaijan">Azerbaijan</option>
    <option value="Bahamas">Bahamas</option>
    <option value="Bahrain">Bahrain</option>
    <option value="Bangladesh">Bangladesh</option>
    <option value="Barbados">Barbados</option>
    <option value="Belarus">Belarus</option>
    <option value="Belgium">Belgium</option>
    <option value="Belize">Belize</option>
    <option value="Benin">Benin</option>
    <option value="Bhutan">Bhutan</option>
    <option value="Bolivia">Bolivia</option>
    <option value="Bosnia and Herzegovina">Bosnia and Herzegovina</option>
    <option value="Botswana">Botswana</option>
    <option value="Brazil">Brazil</option>
    <option value="Brunei">Brunei</option>
    <option value="Bulgaria">Bulgaria</option>
    <option value="Burkina Faso">Burkina Faso</option>
    <option value="Burundi">Burundi</option>
    <option value="Cabo Verde">Cabo Verde</option>
    <option value="Cambodia">Cambodia</option>
    <option value="Cameroon">Cameroon</option>  
    <option value="Canada">Canada</option>
    <option value="Central African Republic">Central African Republic</option>
    <option value="Chad">Chad</option>
    <option value="Chile">Chile</option>
    <option value="China">China</option>
    <option value="Colombia">Colombia</option>
    <option value="Comoros">Comoros</option>
    <option value="Congo (Congo-Brazzaville)">Congo (Congo-Brazzaville)</option>
    <option value="Costa Rica">Costa Rica</option>
    <option value="Croatia">Croatia</option>
    <option value="Cuba">Cuba</option>
    <option value="Cyprus">Cyprus</option>
    <option value="Czechia (Czech Republic)">Czechia (Czech Republic)</option>
    <option value="Democratic Republic of the Congo">Democratic Republic of the Congo</option>  
    <option value="Denmark">Denmark</option>
    <option value="Djibouti">Djibouti</option>
    <option value="Dominica">Dominica</option>
    <option value="Dominican Republic">Dominican Republic</option>
    <option value="Ecuador">Ecuador</option>
    <option value="Egypt">Egypt</option>
    <option value="El Salvador">El Salvador</option>
    <option value="Equatorial Guinea">Equatorial Guinea</option>
    <option value="Eritrea">Eritrea</option>
    <option value="Estonia">Estonia</option>
    <option value="Ethiopia">Ethiopia</option>
    <option value="Fiji">Fiji</option>
    <option value="Finland">Finland</option>
    <option value="France">France</option>
    <option value="Gabon">Gabon</option>
    <option value="Gambia">Gambia</option>
    <option value="Georgia">Georgia</option>
    <option value="Germany">Germany</option>
    <option value="Ghana">Ghana</option>
    <option value="Greece">Greece</option>
    <option value="Grenada">Grenada</option>
    <option value="Guatemala">Guatemala</option>
    <option value="Guinea">Guinea</option>
    <option value="Guinea-Bissau">Guinea-Bissau</option>
    <option value="Guyana">Guyana</option>
    <option value="Haiti">Haiti</option>
    <option value="Holy See">Holy See</option>
    <option value="Honduras">Honduras</option>
    <option value="Hungary">Hungary</option>
    <option value="Iceland">Iceland</option>
    <option value="India">India</option>
    <option value="Indonesia">Indonesia</option>
    <option value="Iran">Iran</option>
    <option value="Iraq">Iraq</option>
    <option value="Ireland">Ireland</option>
    <option value="Israel">Israel</option>
    <option value="Italy">Italy</option>
    <option value="Jamaica">Jamaica</option>
    <option value="Japan">Japan</option>
    <option value="Jordan">Jordan</option>
    <option value="Kazakhstan">Kazakhstan</option>
    <option value="Kenya">Kenya</option>
    <option value="Kiribati">Kiribati</option>
    <option value="Kuwait">Kuwait</option>
    <option value="Kyrgyzstan">Kyrgyzstan</option>
    <option value="Laos">Laos</option>
    <option value="Latvia">Latvia</option>
    <option value="Lebanon">Lebanon</option>
    <option value="Lesotho">Lesotho</option>
    <option value="Liberia">Liberia</option>
    <option value="Libya">Libya</option>
    <option value="Liechtenstein">Liechtenstein</option>
    <option value="Lithuania">Lithuania</option>
    <option value="Luxembourg">Luxembourg</option>
    <option value="Madagascar">Madagascar</option>
    <option value="Malawi">Malawi</option>
    <option value="Malaysia">Malaysia</option>
    <option value="Maldives">Maldives</option>
    <option value="Mali">Mali</option>
    <option value="Malta">Malta</option>
    <option value="Marshall Islands">Marshall Islands</option>
    <option value="Mauritania">Mauritania</option>
    <option value="Mauritius">Mauritius</option>
    <option value="Mexico">Mexico</option>
    <option value="Micronesia">Micronesia</option>
    <option value="Moldova">Moldova</option>
    <option value="Monaco">Monaco</option>
    <option value="Mongolia">Mongolia</option>
    <option value="Montenegro">Montenegro</option>
    <option value="Morocco">Morocco</option>
    <option value="Mozambique">Mozambique</option>
    <option value="Myanmar (Burma)">Myanmar (Burma)</option>
    <option value="Namibia">Namibia</option>
    <option value="Nauru">Nauru</option>
    <option value="Nepal">Nepal</option>
    <option value="Netherlands">Netherlands</option>
    <option value="New Zealand">New Zealand</option>
    <option value="Nicaragua">Nicaragua</option>
    <option value="Niger">Niger</option>
    <option value="Nigeria">Nigeria</option>
    <option value="North Korea">North Korea</option>
    <option value="North Macedonia">North Macedonia</option>
    <option value="Norway">Norway</option>
    <option value="Oman">Oman</option>
    <option value="Pakistan">Pakistan</option>
    <option value="Palau">Palau</option>
    <option value="Palestine">Palestine</option>
    <option value="Panama">Panama</option>
    <option value="Papua New Guinea">Papua New Guinea</option>
    <option value="Paraguay">Paraguay</option>
    <option value="Peru">Peru</option>
    <option value="Philippines">Philippines</option>
    <option value="Poland">Poland</option>
    <option value="Portugal">Portugal</option>
    <option value="Qatar">Qatar</option>
    <option value="Romania">Romania</option>
    <option value="Russia">Russia</option>
    <option value="Rwanda">Rwanda</option>
    <option value="Saint Kitts and Nevis">Saint Kitts and Nevis</option>
    <option value="Saint Lucia">Saint Lucia</option>
    <option value="Saint Vincent and the Grenadines">Saint Vincent and the Grenadines</option>  
    <option value="Samoa">Samoa</option>
    <option value="San Marino">San Marino</option>
    <option value="Sao Tome and Principe">Sao Tome and Principe</option>
    <option value="Saudi Arabia">Saudi Arabia</option>
    <option value="Senegal">Senegal</option>
    <option value="Serbia">Serbia</option>  
    <option value="Seychelles">Seychelles</option>
    <option value="Sierra Leone">Sierra Leone</option>
    <option value="Singapore">Singapore</option>
    <option value="Slovakia">Slovakia</option>
    <option value="Slovenia">Slovenia</option>
    <option value="Solomon Islands">Solomon Islands</option>
    <option value="Somalia">Somalia</option>
    <option value="South Africa">South Africa</option>
    <option value="South Korea">South Korea</option>
    <option value="South Sudan">South Sudan</option>
    <option value="Spain">Spain</option>
    <option value="Sri Lanka">Sri Lanka</option>
    <option value="Sudan">Sudan</option>
    <option value="Suriname">Suriname</option>  
    <option value="Sweden">Sweden</option>
    <option value="Switzerland">Switzerland</option>
    <option value="Syria">Syria</option>
    <option value="Taiwan">Taiwan</option>
    <option value="Tajikistan">Tajikistan</option>
    <option value="Tanzania">Tanzania</option>
    <option value="Thailand">Thailand</option>
    <option value="Timor-Leste">Timor-Leste</option>
    <option value="Togo">Togo</option>
    <option value="Tonga">Tonga</option>
    <option value="Trinidad and Tobago">Trinidad and Tobago</option>
    <option value="Tunisia">Tunisia</option>
    <option value="Turkey">Turkey</option>
    <option value="Turkmenistan">Turkmenistan</option>
    <option value="Tuvalu">Tuvalu</option>
    <option value="Uganda">Uganda</option>
    <option value="Ukraine">Ukraine</option>
    <option value="United Arab Emirates">United Arab Emirates</option>
    <option value="United Kingdom">United Kingdom</option>
    <option value="United States of America">United States of America</option>
    <option value="Uruguay">Uruguay</option>
    <option value="Uzbekistan">Uzbekistan</option>
    <option value="Vanuatu">Vanuatu</option>
    <option value="Venezuela">Venezuela</option>
    <option value="Vietnam">Vietnam</option>
    <option value="Yemen">Yemen</option>
    <option value="Zambia">Zambia</option>
    <option value="Zimbabwe">Zimbabwe</option>
                  </select>
                  <ChevronDown className="pointer-events-none absolute right-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-stone-400" aria-hidden="true" />
                </div>
              </div>

              <div>
                <label className={filterLabelCls} htmlFor="center-price">Price</label>
                <div className="relative">
                  <DollarSign className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-lime-700" aria-hidden="true" />
                  <select id="center-price" className={selectCls} onChange={searchPrice} value={selectedPrice}>
    <option value="0">Free</option>
    <option value="100">Less than $100 /night</option>
    <option value="200">Less than $200 /night</option>
    <option value="300">Less than $300 /night</option>
    <option value="500">Less than $500 /night</option>
    <option value="Unlimited">Unlimited</option>
                  </select>
                  <ChevronDown className="pointer-events-none absolute right-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-stone-400" aria-hidden="true" />
                </div>
              </div>
            </div>

            <div className="mt-5 flex flex-wrap items-center justify-center gap-4">
              <Button className="bg-lime-700 px-8 text-white shadow-sm transition-colors hover:bg-lime-800" onClick={searchTypesOfRetreats}>
                <Search className="mr-1.5 h-4 w-4" aria-hidden="true" /> Submit
              </Button>
              {filtersActive && (
                <button
                  type="button"
                  onClick={clearFilters}
                  className="inline-flex items-center gap-1.5 text-sm font-semibold text-lime-700 hover:text-lime-800 hover:underline"
                >
                  <X className="h-4 w-4" aria-hidden="true" /> Clear filters
                </button>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* ------------------------------- Results ------------------------------ */}
      <section className="mx-auto max-w-7xl px-4 pb-4 sm:px-6">
        {listOfRetreats.length > 0 && (
          <p className="mb-5 text-sm text-stone-500">
            {listOfRetreats.length} {listOfRetreats.length === 1 ? "retreat center" : "retreat centers"}
          </p>
        )}
        <div className="grid grid-cols-1 gap-x-6 gap-y-10 sm:grid-cols-2 lg:grid-cols-4">
          {displayRetreats}
        </div>
      </section>

      <div className="flex items-center justify-center gap-4 pb-4 pt-10">
        <ReactPaginate
          previousLabel={"Previous"}
          nextLabel={"Next"}
          pageCount={pageCount}
          onPageChange={changePage}
          containerClassName={"paginationBttns"}
          previousLinkClassName={"previousBttn"}
        />
      </div>
    </div>
  );

}