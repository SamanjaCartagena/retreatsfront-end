import React,{useState, useEffect} from 'react'
import { signInWithEmailAndPassword, onAuthStateChanged, signOut } from "firebase/auth";
import { getDownloadURL, getStorage, ref, listAll, uploadBytes, deleteObject} from "firebase/storage";
import { doc, getDoc, collection, query, where, getDocs, addDoc, updateDoc,serverTimestamp, Timestamp} from "firebase/firestore";
import { db, auth,storage} from "../../firebase.js";

import { useParams, useNavigate } from 'react-router-dom';
import {v4} from 'uuid';
import { AdapterDayjs } from '@mui/x-date-pickers/AdapterDayjs';
import { LocalizationProvider } from '@mui/x-date-pickers/LocalizationProvider';
import { DatePicker } from '@mui/x-date-pickers/DatePicker';
import dayjs, { Dayjs } from 'dayjs';
import pic from '../../assets/form.png';
import { Button } from '../ui/button.js';
import Modal from '../Modal.js';
import nodemailer from 'nodemailer';
function ListARetreatCenter() {
  {/**Retreat Center Information */}
   const[retreatCenterName, setRetreatCenterName]= useState("")
   const[retreatType, setRetreatType] = useState("")
   const[address,setAddress] = useState("")
   const[country,setCountry] = useState("")
   const [startDate, setStartDate] = useState(null)
   const [endDate, setEndDate] = useState(null)
   const [state, setState] = useState("")
   const [currency, setCurrency] = useState("USD");
   const[price,setPrice] = useState(0.00)
   const [value, setValue] = React.useState<Dayjs | null>();
   const [kind,setKind] = useState("")
   const[isTerms, setIsTerms] = useState(false)
   const [hostId, setHostId] = useState("")
   const [documentId,setDocumentId] = useState("")
   const [nearestAirport, setNearestAirport] = useState("")
   const [pickupService, setPickupService] = useState("")
    const [groupRateRoom1, setGroupRateRoom1] = useState("")
    const [dailySchedule, setDailySchedule] = useState("")

    /**FOod Information */
  const [foodInformation, setFoodInformation] = useState("")
  const [foodPicsList, setFoodPicsList] = useState([])


   /**Room 1 */
   const [centerRoom1Exists, setCenterRoom1Exists] = useState(false)
      const [accommodation1, setAccommodation1] = useState("")
      const [priceRoom1, setPriceRoom1] = useState(0.0)
      const [imageListRoom1, setImageListRoom1] = useState([])
      const [centerNightRoom1,setCenterNightRoom1] = useState(false)

    /**Package 1 */
    const [package1Exists, setPackage1Exists] = useState(false)
    const [pricePackage1, setPricePackage1] = useState(0.0)

  /**Room 2 */
  const [centerRoom2Exists, setCenterRoom2Exists] = useState(false)
   const [accommodation2, setAccommodation2] = useState("")
      const [priceRoom2, setPriceRoom2] = useState(0.0)
      const [imageListRoom2, setImageListRoom2] = useState([])
      const [centerNightRoom2, setCenterNightRoom2] = useState(false)
    
      /**Package 2 */
    const [package2Exists, setPackage2Exists] = useState(false)
    const [pricePackage2, setPricePackage2] = useState(0.0)

  /**Room 3 */
  const [centerRoom3Exists, setCenterRoom3Exists] = useState(false)
  const [accommodation3, setAccommodation3] = useState("")
   const [priceRoom3, setPriceRoom3] = useState(0.0)
  const [imageListRoom3, setImageListRoom3] = useState([])
  const [centerNightRoom3, setCenterNightRoom3] = useState(false)

  /**Package 3 */
    const [package3Exists, setPackage3Exists] = useState(false)
    const [pricePackage3, setPricePackage3] = useState(0.0)

  /**Room 4 */
 const [centerRoom4Exists, setCenterRoom4Exists] = useState(false)
  const [accommodation4, setAccommodation4] = useState("")
   const [priceRoom4, setPriceRoom4] = useState(0.0)
  const [imageListRoom4, setImageListRoom4] = useState([])
  const [centerNightRoom4, setCenterNightRoom4] = useState(false)
  /**Package 4 */
    const [package4Exists, setPackage4Exists] = useState(false) 
    const [pricePackage4, setPricePackage4] = useState(0.0)

 /**Room 5 */
  const [centerRoom5Exists, setCenterRoom5Exists] = useState(false)
  const [accommodation5, setAccommodation5] = useState("")
   const [priceRoom5, setPriceRoom5] = useState(0.0)
  const [imageListRoom5, setImageListRoom5] = useState([])
  const [centerNightRoom5, setCenterNightRoom5] = useState(false)

  /**Package 5 */
    const [package5Exists, setPackage5Exists] = useState(false)
   const [pricePackage5, setPricePackage5] = useState(0.0)
   
   /**Room 6 */
   const [centerRoom6Exists, setCenterRoom6Exists] = useState(false)
   const [accommodation6, setAccommodation6] = useState("")
   const [priceRoom6, setPriceRoom6] = useState(0.0)
  const [imageListRoom6, setImageListRoom6] = useState([])
  const [centerNightRoom6, setCenterNightRoom6] = useState(false)

  /**Package 6 */
   const [package6Exists, setPackage6Exists] = useState(false)
   const [pricePackage6, setPricePackage6] = useState(0.0)

   const [hostFirstName, setHostFirstName] = useState("")
   const [hostEmail, setHostEmail] = useState("")
   const [hostLastName, setHostLastName] = useState("")
   const [imageUpload, setImageUpload] = useState(null);
   const [avatarUrl, setAvatarUrl] = useState("");
   const [imageList, setImageList] = useState([]);
   const [selectedMonth, setSelectedMonth] = useState(dayjs().format('MM/DD/YYYY'));
   /**Add Rooms */
  const [facilities, setFacilities] = useState("")
  const [welcomeMessage, setWelcomeMessage] = useState("")

   const [notIncluded, setNotIncluded] = useState("")
   const [centerId, setCenterId] = useState(Math.floor(Math.random() * 1000000));
   const params = useParams();
   const userId = params.id;
   const navigate= useNavigate()
   


    const imageListRef1 = ref(storage, `/centerImages/room1/${centerId}/`);
        const imageListRef2 = ref(storage, `/centerImages/${centerId}/`);
        const imageListRef3 = ref(storage, `/centerImages/room3/${centerId}/`);
            const imageListFoodRef = ref(storage, `/centerImages/food/${centerId}/`);


    const deleteImage=(url)=>{
               event.preventDefault()

        const imageRef = ref(storage, url);
        deleteObject(imageRef).then(() => {
          setImageList((prev)=>prev.filter((imageUrl)=>imageUrl!==url));
        }).catch((error) => {
          console.error("Error deleting image: ", error);
        });
     }
     const deleteImageFood=(url)=>{
               event.preventDefault()

        const imageRef = ref(storage, url);
        deleteObject(imageRef).then(() => {
          setFoodPicsList((prev)=>prev.filter((imageUrl)=>imageUrl!==url));
        }).catch((error) => {
          console.error("Error deleting image: ", error);
        });
     }
      const deleteImageRoom1=(url)=>{
        event.preventDefault()
        const imageRef = ref(storage, url);
        deleteObject(imageRef).then(() => {
          setImageListRoom1((prev)=>prev.filter((imageUrl)=>imageUrl!==url));
        }).catch((error) => {
          console.error("Error deleting image: ", error);
        });
     }
     const deleteImageRoom2=(url)=>{
               event.preventDefault()

        const imageRef = ref(storage, url);
        deleteObject(imageRef).then(() => {
          setImageListRoom2((prev)=>prev.filter((imageUrl)=>imageUrl!==url));
        }).catch((error) => {
          console.error("Error deleting image: ", error);
        });
     }
     const deleteImageRoom3=(url)=>{
               event.preventDefault()

        const imageRef = ref(storage, url);
        deleteObject(imageRef).then(() => {
          setImageListRoom3((prev)=>prev.filter((imageUrl)=>imageUrl!==url));
        }).catch((error) => {
          console.error("Error deleting image: ", error);
        });
     }
     const deleteImageRoom4=(url)=>{
               event.preventDefault()

        const imageRef = ref(storage, url);
        deleteObject(imageRef).then(() => {
          setImageListRoom4((prev)=>prev.filter((imageUrl)=>imageUrl!==url));
        }).catch((error) => {
          console.error("Error deleting image: ", error);
        });
     }
     const deleteImageRoom5=(url)=>{
               event.preventDefault()

        const imageRef = ref(storage, url);
        deleteObject(imageRef).then(() => {
          setImageListRoom5((prev)=>prev.filter((imageUrl)=>imageUrl!==url));
        }).catch((error) => {
          console.error("Error deleting image: ", error);
        });
     }
      const deleteImageRoom6=(url)=>{
               event.preventDefault()

        const imageRef = ref(storage, url);
        deleteObject(imageRef).then(() => {
          setImageListRoom6((prev)=>prev.filter((imageUrl)=>imageUrl!==url));
        }).catch((error) => {
          console.error("Error deleting image: ", error);
        });
     }
    const uploadImage=(e)=>{
        e.preventDefault();
       // Create a root reference
       console.log("Upload Image");
       if(imageUpload == null) return;
       
       
       const imageRef = ref(storage, `/centerImages/${centerId}/${imageUpload.name+v4()}`);
       uploadBytes(imageRef, imageUpload).then((snapshot)=>{
         getDownloadURL(snapshot.ref).then((url)=>{
           setImageList((prev)=>[...prev, url]);
         }
         );
       });
       console.log("imageList", imageList);
   
     }
        const uploadImageRoom1=(e)=>{
             e.preventDefault();
            // Create a root reference
            console.log("Upload Image");
            if(imageUpload == null) return;
            
            
            const imageRef1 = ref(storage, `/centerImages/room1/${centerId}/${imageUpload.name+v4()}`);
            uploadBytes(imageRef1, imageUpload).then((snapshot)=>{
              getDownloadURL(snapshot.ref).then((url)=>{
                setImageListRoom1((prev)=>[...prev, url]);
              }
              );
            });
        
          }
              const uploadImageRoom2=(e)=>{
             e.preventDefault();
            // Create a root reference
            console.log("Upload Image");
            if(imageUpload == null) return;
            
            
            const imageRef2 = ref(storage, `/centerImages/room2/${centerId}/${imageUpload.name+v4()}`);
            uploadBytes(imageRef2, imageUpload).then((snapshot)=>{
              getDownloadURL(snapshot.ref).then((url)=>{
                setImageListRoom2((prev)=>[...prev, url]);
              }
              );
            });
        
          }
                  const uploadImageRoom3=(e)=>{
             e.preventDefault();
            // Create a root reference
            console.log("Upload Image");
            if(imageUpload == null) return;
            
            
            const imageRef3 = ref(storage, `/centerImages/room3/${centerId}/${imageUpload.name+v4()}`);
            uploadBytes(imageRef3, imageUpload).then((snapshot)=>{
              getDownloadURL(snapshot.ref).then((url)=>{
                setImageListRoom3((prev)=>[...prev, url]);
              }
              );
            });
        
          }
          const uploadImageRoom4=(e)=>{
             e.preventDefault();
            // Create a root reference
            console.log("Upload Image");
            if(imageUpload == null) return;
            
            
            const imageRef4 = ref(storage, `/centerImages/room4/${centerId}/${imageUpload.name+v4()}`);
            uploadBytes(imageRef4, imageUpload).then((snapshot)=>{
              getDownloadURL(snapshot.ref).then((url)=>{
                setImageListRoom4((prev)=>[...prev, url]);
              }
              );
            });
        
          }
          const uploadImageRoom5=(e)=>{
             e.preventDefault();
            // Create a root reference
            console.log("Upload Image");
            if(imageUpload == null) return;
            
            
            const imageRef5 = ref(storage, `/centerImages/room5/${centerId}/${imageUpload.name+v4()}`);
            uploadBytes(imageRef5, imageUpload).then((snapshot)=>{
              getDownloadURL(snapshot.ref).then((url)=>{
                setImageListRoom5((prev)=>[...prev, url]);
              }
              );
            });
        
          }
           const uploadImageRoom6=(e)=>{
             e.preventDefault();
            // Create a root reference
            console.log("Upload Image");
            if(imageUpload == null) return;
            
            
            const imageRef5 = ref(storage, `/centerImages/room6/${centerId}/${imageUpload.name+v4()}`);
            uploadBytes(imageRef5, imageUpload).then((snapshot)=>{
              getDownloadURL(snapshot.ref).then((url)=>{
                setImageListRoom6((prev)=>[...prev, url]);
              }
              );
            });
        
          }
              const uploadImageFood=(e)=>{
             e.preventDefault();
            // Create a root reference
            console.log("Upload Image");
            if(imageUpload == null) return;
            
            
            const imageRef5 = ref(storage, `/centerImages/food/${centerId}/${imageUpload.name+v4()}`);
            uploadBytes(imageRef5, imageUpload).then((snapshot)=>{
              getDownloadURL(snapshot.ref).then((url)=>{
                setFoodPicsList((prev)=>[...prev, url]);
              }
              );
            });
        
          }
   const pricing =(event)=>{
    const doubleValueFloat = parseFloat(event.target.value);
    setPrice(doubleValueFloat)

   }
   const pricing1 =(event)=>{
    const doubleValueFloat = parseFloat(event.target.value);
    setPriceRoom1(doubleValueFloat)

   }
      const pricingPackage1 =(event)=>{
    const doubleValueFloat = parseFloat(event.target.value);
    setPricePackage1(doubleValueFloat)

   }
       const pricingPackage2 =(event)=>{
    const doubleValueFloat = parseFloat(event.target.value);
    setPricePackage2(doubleValueFloat)

   }
       const pricingPackage3 =(event)=>{
    const doubleValueFloat = parseFloat(event.target.value);
    setPricePackage3(doubleValueFloat)

   }
       const pricingPackage4 =(event)=>{
    const doubleValueFloat = parseFloat(event.target.value);
    setPricePackage4(doubleValueFloat)

   }
       const pricingPackage5 =(event)=>{
    const doubleValueFloat = parseFloat(event.target.value);
    setPricePackage5(doubleValueFloat)

   }
   const pricingPackage6 =(event)=>{
    const doubleValueFloat = parseFloat(event.target.value);
    setPricePackage6(doubleValueFloat)

   }
      const pricing2 =(event)=>{
    const doubleValueFloat = parseFloat(event.target.value);
    setPriceRoom2(doubleValueFloat)

   }
      const pricing3 =(event)=>{
    const doubleValueFloat = parseFloat(event.target.value);
    setPriceRoom3(doubleValueFloat)

   }
   const pricing4 =(event)=>{
    const doubleValueFloat = parseFloat(event.target.value);
    setPriceRoom4(doubleValueFloat)

   }
   const pricing5 = (event) =>{
    const doubleValueFloat = parseFloat(event.target.value);
    setPriceRoom5(doubleValueFloat)
   }

    const pricing6 = (event) =>{
    const doubleValueFloat = parseFloat(event.target.value);
    setPriceRoom6(doubleValueFloat)
   }
     const startAtDate=(e)=>{
    const timestamp = Timestamp.fromDate(new Date(e));
    setStartDate(timestamp)
  


}
const doesCenterRoom1Exist=(e)=>{
    if(e.target.value=="Yes"){
    setCenterRoom1Exists(true)
  }
  else if(e.target.value =="No"){
    setCenterRoom1Exists(false)
  }
  else{
    setCenterRoom1Exists(false)
  }
}
const doesCenterRoom2Exist=(e)=>{
    if(e.target.value=="Yes"){
    setCenterRoom2Exists(true)
  }
  else if(e.target.value =="No"){
    setCenterRoom2Exists(false)
  }
  else{
    setCenterRoom2Exists(false)
  }
}
const doesCenterRoom3Exist=(e)=>{
    if(e.target.value=="Yes"){
    setCenterRoom3Exists(true)
  }
  else if(e.target.value =="No"){
    setCenterRoom3Exists(false)
  }
  else{
    setCenterRoom3Exists(false)
  }
}
const doesCenterRoom4Exist=(e)=>{
    if(e.target.value=="Yes"){
    setCenterRoom4Exists(true)
  }
  else if(e.target.value =="No"){
    setCenterRoom4Exists(false)
  }
  else{
    setCenterRoom4Exists(false)
  }
}
const doesCenterPerNightExist=(e) =>{
  if(e.target.value=="Yes"){
    setCenterNightRoom1(true)
  }
  else if(e.target.value =="No"){
    setCenterNightRoom1(false)
  }
  else{
    setCenterNightRoom1(false)
  }
}
const doesPackage1Exist=(e) =>{
  if(e.target.value=="Yes"){
    setPackage1Exists(true)
  }
  else if(e.target.value =="No"){
    setPackage1Exists(false)
  }
  else{
    setPackage1Exists(false)
  }
}
const doesPackage2Exist=(e) =>{
  if(e.target.value=="Yes"){
    setPackage2Exists(true)
  }
  else if(e.target.value =="No"){
    setPackage2Exists(false)
  }
  else{
    setPackage2Exists(false)
  }
}
const doesPackage3Exist=(e) =>{
  if(e.target.value=="Yes"){
    setPackage3Exists(true)
  }
  else if(e.target.value =="No"){
    setPackage3Exists(false)
  }
  else{
    setPackage3Exists(false)
  }
}
const doesPackage4Exist=(e) =>{
  if(e.target.value=="Yes"){
    setPackage4Exists(true)
  }
  else if(e.target.value =="No"){
    setPackage4Exists(false)
  }
  else{
    setPackage4Exists(false)
  }
}
const doesPackage5Exist=(e) =>{
  if(e.target.value=="Yes"){
    setPackage5Exists(true)
  }
  else if(e.target.value =="No"){
    setPackage5Exists(false)
  }
  else{
    setPackage5Exists(false)
  }
}
const doesPackage6Exist=(e) =>{
  if(e.target.value=="Yes"){
    setPackage6Exists(true)
  }
  else if(e.target.value =="No"){
    setPackage6Exists(false)
  }
  else{
    setPackage6Exists(false)
  }
}
const doesCenterPerNightExist2=(e) =>{
  if(e.target.value=="Yes"){
    setCenterNightRoom2(true)
  }
  else if(e.target.value =="No"){
    setCenterNightRoom2(false)
  }
  else{
    setCenterNightRoom2(false)
  }
}
const doesCenterPerNightExist3=(e) =>{
  if(e.target.value=="Yes"){
    setCenterNightRoom3(true)
  }
  else if(e.target.value =="No"){
    setCenterNightRoom3(false)
  }
  else{
    setCenterNightRoom3(false)
  }
}
const doesCenterPerNightExist4=(e) =>{
  if(e.target.value=="Yes"){
    setCenterNightRoom4(true)
  }
  else if(e.target.value =="No"){
    setCenterNightRoom4(false)
  }
  else{
    setCenterNightRoom4(false)
  }
}
const doesCenterPerNightExist5=(e) =>{
  if(e.target.value=="Yes"){
    setCenterNightRoom5(true)
  }
  else if(e.target.value =="No"){
    setCenterNightRoom5(false)
  }
  else{
    setCenterNightRoom5(false)
  }
}
const doesCenterPerNightExist6=(e) =>{
  if(e.target.value=="Yes"){
    setCenterNightRoom6(true)
  }
  else if(e.target.value =="No"){
    setCenterNightRoom6(false)
  }
  else{
    setCenterNightRoom6(false)
  }
}

const doesCenterRoom5Exist=(e)=>{
    if(e.target.value=="Yes"){
    setCenterRoom5Exists(true)
  }
  else if(e.target.value =="No"){
    setCenterRoom5Exists(false)
  }
  else{
    setCenterRoom5Exists(false)
  }
}
const doesCenterRoom6Exist=(e)=>{
    if(e.target.value=="Yes"){
    setCenterRoom6Exists(true)
  }
  else if(e.target.value =="No"){
    setCenterRoom6Exists(false)
  }
  else{
    setCenterRoom6Exists(false)
  }
}
const endAtDate=(e)=>{
  const timestamp1 = Timestamp.fromDate(new Date(e));
 setEndDate(timestamp1)
}

 


   const host =() => {

      
         addDoc(collection(db, "centers"), {
                                         type1: retreatType,
                                         retreatCenterName: retreatCenterName,
                                         address: address,
                                         location: country,
                                         price:price, 
                                         centerId: centerId,
                                         id:v4()+userId,
                                         hostId:hostId,
                                         hostFirstName:hostFirstName,
                                         hostEmail:hostEmail,
                                         hostLastName:hostLastName,
                                         isDisplayed: true,
                                         startAt: startDate,
                                         endAt: endDate,
                                         kind: kind,
                                         centerNightRoom1:centerNightRoom1,
                                         centerNightRoom2:centerNightRoom2,
                                         centerNightRoom3: centerNightRoom3,
                                         centerNightRoom4:centerNightRoom4,
                                         centerNightRoom5:centerNightRoom5,
                                         centerNightRoom6:centerNightRoom6,
                                         package1Exists:package1Exists,
                                         pricePackage1:pricePackage1,
                                         package2Exists:package2Exists,
                                         pricePackage2:pricePackage2,
                                         package3Exists:package3Exists,
                                         pricePackage3:pricePackage3,
                                         package4Exists:package4Exists,
                                         pricePackage4:pricePackage4,
                                         package5Exists:package5Exists,
                                         pricePackage5:pricePackage5,
                                         package6Exists:package6Exists,
                                         pricePackage6:pricePackage6,
                                         centerRoom1Exists:centerRoom1Exists,
                                         centerRoom2Exists:centerRoom2Exists,
                                         centerRoom3Exists:centerRoom3Exists,
                                         centerRoom4Exists:centerRoom4Exists,
                                         centerRoom5Exists:centerRoom5Exists,
                                         centerRoom6Exists:centerRoom6Exists,
                                         nearestAirport:nearestAirport,
                                         airportService:pickupService,
                                         currency: currency,
                                         createdAt: serverTimestamp(),
                                         accommodation1: accommodation1,
                                         accommodation2:accommodation2,
                                         accommodation3:accommodation3,
                                         accommodation4:accommodation4,
                                         accommodation5:accommodation5,
                                         accommodation6:accommodation6,
                                         foodInformation:foodInformation,
                                         dailySchedule:dailySchedule,
                                         priceRoom1:priceRoom1,
                                         priceRoom2:priceRoom2,
                                         priceRoom3:priceRoom3,
                                         priceRoom4:priceRoom4,
                                         priceRoom5:priceRoom5,
                                         priceRoom6:priceRoom6,
                                         facilities:facilities,
                                         pic1: imageList[0],
                                         welcomeMessage: welcomeMessage,
                                         groupRateRoom:groupRateRoom1,

                                        
                                         

         }).then(async ()=>{
         {
       await  fetch('https://retreat-server-cc2646f08902.herokuapp.com/send-email', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',

      },
      body:JSON.stringify({ name: hostFirstName, email: hostEmail, content: "Thank you for hosting your retreat with us! We will review your submission and get back to you soon." }), // Convert JS object to JSON string
    });

    }
          navigate('/')

  })
      
      
      

      
      

          }
   useEffect(()=>{
    window.scrollTo(0,0)
    console.log(userId)
       onAuthStateChanged(auth, async (user) => {
         if (user)  {
           // User is signed in
           console.log("host Id is: ", user.uid)
           console.log("userId is"+userId)
           setHostId(user.uid)
          const q =query(collection(db, "hosts"), where("hostId", "==", hostId));
           const querySnapshot = await getDocs(q);
               querySnapshot.forEach((doc) => {
         setDocumentId(doc.id)
         setHostFirstName(doc.data().hostFirstName)
         setHostLastName(doc.data().hostLastName)
         setHostEmail(doc.data().hostEmail)
               })
              }
                  listAll(imageListRef1).then((res)=>{
                    res.items.forEach((item)=>{
                      getDownloadURL(item).then((url)=>{
                        setImageList((prev)=>[...prev, url]);
              
                      });
                    });
                  });
                  listAll(imageListFoodRef).then((res)=>{
                    res.items.forEach((item)=>{
                      getDownloadURL(item).then((url)=>{
                        setFoodPicsList((prev)=>[...prev, url]);
              
                      });
                    });
                  });
         
            })
  
            
   },[userId])
  return (
    <div >
     <div className="relative h-[600px] min-h-[600px] w-full overflow-hidden">
      <Modal isOpen={isTerms} onClose={()=>setIsTerms(false)}>
         <div className="p-6 justify-center items-center text-center  h-[700px]">
            <br/>
            <br/>
            <br/>
            <h2 className="text-2xl font-bold mb-4">Please read the terms and conditions</h2>
            <p className="mb-4">
              This PDF includes sections dedicated to:<br/>

<strong>Good Faith Agreements:</strong> Establishing a foundation of honesty, transparency, and fair dealing.<br/>

<strong>Host Responsibilities:</strong> Covering listing accuracy, operational delivery, and legal/safety compliance.<br/>

<strong>Professional Standards:</strong> Guidelines for communication and service quality.<br/>

<strong>Financial Obligations:</strong> Clarity on pricing and booking integrity.<br/>
            </p>
          <Button onClick={()=>window.open('https://firebasestorage.googleapis.com/v0/b/retreats-fda52.firebasestorage.app/o/Retreats_Around_The_World_Host_Terms.pdf?alt=media&token=d21b1566-82b2-49cc-b0b5-0b4f225e3e77', '_blank')} className="bg-retreat-forest text-white hover:bg-retreat-cream hover:text-retreat-forest" >
            Open PDF
          </Button>
        </div>
      </Modal>
      
      <div 
        className="absolute inset-0 bg-cover bg-center" 
        style={{ backgroundImage: `url(${pic})` }}
      ></div>
          <div className="absolute inset-0 hero-gradient flex flex-col justify-center">
                 <div className="container mx-auto max-w-3xl px-4 md:px-6">
                   <div className="animate-fade-in">
                     <h1 className="text-3xl md:text-3xl sm:text-2xl md:pt-6 lg:text-3xl font-serif font-bold tracking-tight text-white mb-6">
                       Before you host a retreat, please read through our policies and guidelines. 
                     </h1>
                    
                    
       
                    
       
                     <div className="flex flex-col sm:flex-row gap-4">
                       <Button className="bg-white text-retreat-forest hover:bg-retreat-cream hover:text-retreat-forest font-medium text-base px-8 py-6" onClick={()=>setIsTerms(true)}>
                        Terms and Conditions
                       </Button>
                       <Button variant="outline" className="bg-white text-retreat-forest hover:bg-retreat-cream hover:text-retreat-forest font-medium text-base px-8 py-6" >
                       Cancellation Policy
                       </Button>
                       <Button variant="outline" className="bg-white text-retreat-forest hover:bg-retreat-cream hover:text-retreat-forest font-medium text-base px-8 py-6" >
                        Funds and Payouts
                       </Button>
                      
                     </div>
                   </div>
                 </div>
               </div>
      </div>
      <div className="grid justify-center  items-center " >
      <form className="bg-white max-w-full min-w-xs shadow-md rounded px-8 pt-6 pb-8  mt-4" >
        <div className="mb-4">
      <label className="block text-gray-700 text-sm font-bold mb-2" >
        Name of Retreat Center
      </label>
      <input className="shadow appearance-none border rounded w-full py-2 px-3 text-gray-700 leading-tight focus:outline-none focus:shadow-outline" id="firstname" type="text" placeholder="Name of Retreat" onChange={(e)=>setRetreatCenterName(e.target.value)}/>
    </div>
         <div className="mb-4">
      <label className="block text-gray-700 text-sm font-bold mb-2" >
        Type of Retreat Center
      </label>
      <input className="shadow appearance-none border rounded w-full py-2 px-3 text-gray-700 leading-tight focus:outline-none focus:shadow-outline" id="lastname" type="text" placeholder="Type of Retreat" onChange={(e)=>setRetreatType(e.target.value)}/>
    </div>
  
     <div className="mb-4">
      <label className="block text-gray-700 text-sm font-bold mb-2" >
       Address of Retreat Center
      </label>
      <input className="shadow appearance-none border rounded w-full py-2 px-3 text-gray-700 leading-tight focus:outline-none focus:shadow-outline" id="lastname" type="text" placeholder="Address of Retreat" onChange={(e)=>setAddress(e.target.value)}/>
    </div>
    <div className="mb-4">
      <label className="block text-gray-700 text-sm font-bold mb-2" >
       Country
      </label>
      <select className="bg-white p-2 rounded-md" onChange={(e)=>setCountry(e.target.value)} value={country}>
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
    <label className="block text-gray-700 text-sm font-bold mb-2 mt-4" >
       State of Retreat (if in the US)
      </label>
    <select className="shadow appearance-none border rounded w-full py-2 px-3 text-gray-700 leading-tight focus:outline-none focus:shadow-outline" onChange={(e) => setState(e.target.value)} value={state}>
      <option value="">Select US State</option>

      <option value="Alabama">Alabama</option>
      <option value="Alaska">Alaska</option>
      <option value="Arizona">Arizona</option>
      <option value="Arkansas">Arkansas</option>
      <option value="California">California</option>
      <option value="Colorado">Colorado</option>
      <option value="Connecticut">Connecticut</option>
      <option value="Delaware">Delaware</option>
      <option value="Florida">Florida</option>
      <option value="Georgia">Georgia</option>
      <option value="Hawaii">Hawaii</option>
      <option value="Idaho">Idaho</option>
      <option value="Illinois">Illinois</option>
      <option value="Indiana">Indiana</option>
      <option value="Iowa">Iowa</option>
      <option value="Kansas">Kansas</option>
      <option value="Kentucky">Kentucky</option>  
      <option value="Louisiana">Louisiana</option>
      <option value="Maine">Maine</option>
      <option value="Maryland">Maryland</option>
      <option value="Massachusetts">Massachusetts</option>
      <option value="Michigan">Michigan</option>
      <option value="Minnesota">Minnesota</option>
      <option value="Mississippi">Mississippi</option>
      <option value="Missouri">Missouri</option>
      <option value="Montana">Montana</option>
      <option value="Nebraska">Nebraska</option>
      <option value="Nevada">Nevada</option>
      <option value="New Hampshire">New Hampshire</option>
      <option value="New Jersey">New Jersey</option>
      <option value="New Mexico">New Mexico</option>
      <option value="New York">New York</option>
      <option value="North Carolina">North Carolina</option>
      <option value="North Dakota">North Dakota</option>
      <option value="Ohio">Ohio</option>
      <option value="Oklahoma">Oklahoma</option>
      <option value="Oregon">Oregon</option>
      <option value="Pennsylvania">Pennsylvania</option>
      <option value="Puerto Rico">Puerto Rico</option>
      <option value="Rhode Island">Rhode Island</option>
      <option value="South Carolina">South Carolina</option>
      <option value="South Dakota">South Dakota</option>
      <option value="Tennessee">Tennessee</option>
      <option value="Texas">Texas</option>
      <option value="Utah">Utah</option>
      <option value="Vermont">Vermont</option>
      <option value="Virginia">Virginia</option>
      <option value="Washington">Washington</option>
      <option value="West Virginia">West Virginia</option>
      <option value="Wisconsin">Wisconsin</option>
      <option value="Wyoming">Wyoming</option>
    </select>
    </div>
    <div className="mb-4">
      <label className="block text-gray-700 text-sm font-bold mb-2" >
       Price per night
      </label>
      <input className="shadow appearance-none border rounded w-full py-2 px-3 text-gray-700 leading-tight focus:outline-none focus:shadow-outline" id="price" type="text" placeholder="Price" onChange={pricing}/>
      <label className="block text-gray-700 text-sm font-bold mb-2 mt-4" >
       Currency
      </label>
      <select className="shadow appearance-none border rounded w-full py-2 px-3 text-gray-700 leading-tight focus:outline-none focus:shadow-outline" onChange={(e) => setCurrency(e.target.value)} value={currency}> 
        <option value="">Select Currency</option>
        <option value="USD">USD</option>
             
      </select>
    </div>
                  <p>You can add the entire year here  we will add open to discussion</p><br/>

    <div className="mb-4 flex gap-4">

      <div>
      <label className="block text-gray-700 text-sm font-bold mb-2" >
       Start Date of Availability
      </label>
        <LocalizationProvider dateAdapter={AdapterDayjs}>
      <DatePicker value={value} onChange={(e)=>startAtDate(e)}/>
    </LocalizationProvider>
    </div>
    <div>
    <label className="block text-gray-700 text-sm font-bold mb-2" >
       End Date of Availability
      </label>
        <LocalizationProvider dateAdapter={AdapterDayjs}>
      <DatePicker value={value} onChange={(e)=>endAtDate(e)}/>
        
    </LocalizationProvider>

    
    </div><br/>
 </div>
    
    <div className="mb-4">
      <label className="block text-gray-700 text-sm font-bold mb-2" >
       Tell us something about the Retreat Center
      </label>
           <textarea id="message" rows="4" class="block p-2.5 w-full text-sm text-gray-900 bg-gray-50 rounded-lg border border-gray-300 focus:ring-blue-500 focus:border-blue-500" placeholder="Write your thoughts here..." onChange={(e)=>setKind(e.target.value)}></textarea>
   
    </div>
     <div className='mb-4'>
      <label>
       Facilities Provided
      </label>
           <textarea id="message" rows="4" class="block p-2.5 w-full text-sm text-gray-900 bg-gray-50 rounded-lg border border-gray-300 focus:ring-blue-500 focus:border-blue-500" placeholder="Spa, Gym, Tourguide..." onChange={(e)=>setFacilities(e.target.value)}></textarea>
  </div>
      <div className='mb-4'>
      <label>
       Enter group Rates
      </label>
           <textarea id="message" rows="4" class="block p-2.5 w-full text-sm text-gray-900 bg-gray-50 rounded-lg border border-gray-300 focus:ring-blue-500 focus:border-blue-500" placeholder="Group Rates" onChange={(e)=>setGroupRateRoom1(e.target.value)}></textarea>
  </div>
   <div className='mb-4'>
      <label>
       Food information (What kind of food are you serving?)
      </label>
           <textarea id="message" rows="4" class="block p-2.5 w-full text-sm text-gray-900 bg-gray-50 rounded-lg border border-gray-300 focus:ring-blue-500 focus:border-blue-500" placeholder="Food Information" onChange={(e)=>setFoodInformation(e.target.value)}></textarea>
  </div>
     <div className='mb-4'>
      <label>
       Programs included in the retreat Center (Yoga, Meditation, Hiking, etc.)
      </label>
           <textarea id="message" rows="4" class="block p-2.5 w-full text-sm text-gray-900 bg-gray-50 rounded-lg border border-gray-300 focus:ring-blue-500 focus:border-blue-500" placeholder="Programs" onChange={(e)=>setDailySchedule(e.target.value)}></textarea>
  </div>
    <div className="mb-4">

<label for="profile-pic">Upload at least one image of food or the menu</label><br/>
        <input type="file" id="profile-pic" className='bg-lime-700 cursor-pointer m-4  text-white font-bold py-2 px-4 rounded focus:outline-none focus:shadow-outline' onChange={(event)=>{setImageUpload(event.target.files[0])}}/>
    
      <Button onClick={uploadImageFood} className='bg-lime-700  text-white font-bold py-2 px-4 rounded focus:outline-none focus:shadow-outline'>Upload Image</Button>
    </div>
     
     {foodPicsList.map((url)=>{
      return <div className='border-2 rounded border-solid border-lime-700  p-4'><img src={url} alt="Uploaded Image" key={url} style={{width:'250px',height:'350px;'}}/><br/>
                      <Button onClick={()=> deleteImageFood(url)} className='bg-lime-700  text-white font-bold py-2 px-2 rounded focus:outline-none focus:shadow-outline  text-center'>Delete Image</Button>



      </div>
      
     })}
  <div className='m-4 border-2'>
    <h2 className='text-lg font-bold justify-center m-4'>Add Rooms /Packages</h2>
  <label className='text-lg font-bold justify-center m-4'>Add Room 1/Package 1</label>&nbsp; &nbsp;
  <select onChange={doesCenterRoom1Exist}>
    <option className='border-2' value="No">No</option>
    <option className='border-2' value="Yes">Yes</option>
  </select>
  </div>

  {centerRoom1Exists &&
  <div className='border-2 p-4'>
     <div className='mb-4'>
      <label>
       About Room 1/Package 1
      </label>
           <textarea id="message" rows="4" class="block p-2.5 w-full text-sm text-gray-900 bg-gray-50 rounded-lg border border-gray-300 focus:ring-blue-500 focus:border-blue-500" placeholder="Write your thoughts here..." onChange={(e)=>setAccommodation1(e.target.value)}></textarea>
  </div>
     <div className="mb-4">
  
  <label for="profile-pic">Upload pics of Room 1/ Package 1</label><br/>
          <input type="file" id="profile-pic" className='bg-lime-700 cursor-pointer m-4  text-white font-bold py-2 px-4 rounded focus:outline-none focus:shadow-outline' onChange={(event)=>{setImageUpload(event.target.files[0])}}/>
      
        <Button onClick={uploadImageRoom1} className='bg-lime-700  text-white font-bold py-2 px-4 rounded focus:outline-none focus:shadow-outline'>Upload Image</Button>
      </div>
      {imageListRoom1.map((url)=>{
            return <div className='border-2 rounded border-solid border-lime-700  p-4'><img src={url} alt="Uploaded Image" key={url} style={{width:'250px',height:'350px;'}}/><br/>
                            <Button onClick={()=> deleteImageRoom1(url)} className='bg-lime-700  text-white font-bold py-2 px-2 rounded focus:outline-none focus:shadow-outline  text-center'>Delete Image</Button>
      
      
      
            </div>
            
           })}
           <div className="mb-4">
            <label className="block text-gray-700 h-auto text-sm font-bold mb-2" >
                      Do you charge per night? 
       </label>
       <select onChange={doesCenterPerNightExist}>
    <option className='border-2' value="No">No</option>
    <option className='border-2' value="Yes">Yes</option>
  </select>
  {centerNightRoom1 &&
  <div>
      <label className="block text-gray-700 text-sm font-bold mb-2" >
       Price per night for Room 1
      </label>
      <input className="shadow appearance-none border rounded w-full py-2 px-3 text-gray-700 leading-tight focus:outline-none focus:shadow-outline" id="price" type="text" placeholder="Price" onChange={pricing1}/>
      <label className="block text-gray-700 text-sm font-bold mb-2 mt-4" >
       Currency
      </label>

      <select className="shadow appearance-none border rounded w-full py-2 px-3 text-gray-700 leading-tight focus:outline-none focus:shadow-outline" onChange={(e) => setCurrency(e.target.value)} value={currency}> 
        <option value="">Select Currency</option>
        <option value="USD">USD</option>
             
      </select>
      </div>
}
 <label className="block text-gray-700 h-auto text-sm font-bold mb-2" >
                      Do you package deals? 
       </label>
 <select onChange={doesPackage1Exist}>
    <option className='border-2' value="No">No</option>
    <option className='border-2' value="Yes">Yes</option>
  </select>
  {package1Exists &&
  <div>
  <label className="block text-gray-700 text-sm font-bold mb-2" >
       Package 1
      </label>
      <input className="shadow appearance-none border rounded w-full py-2 px-3 text-gray-700 leading-tight focus:outline-none focus:shadow-outline" id="price" type="text" placeholder="Price" onChange={pricingPackage1}/>
  </div>
  }
    </div>
  
    </div>
}


  <div className='m-4 border-2'>
    <h2 className='text-lg font-bold justify-center m-4'>Add Rooms /Packages</h2>
  <label className='text-lg font-bold justify-center m-4'>Add Room 2/ Package 2</label>&nbsp; &nbsp;
  <select onChange={doesCenterRoom2Exist}>
    <option className='border-2' value="No">No</option>
    <option className='border-2' value="Yes">Yes</option>
  </select>
  </div>
  {centerRoom2Exists &&
  <div className='border-2 p-4'>
             <div className='mb-4'>
      <label>
       About Room 2/ Package 2
      </label>
           <textarea id="message" rows="4" class="block p-2.5 w-full text-sm text-gray-900 bg-gray-50 rounded-lg border border-gray-300 focus:ring-blue-500 focus:border-blue-500" placeholder="Write your thoughts here..." onChange={(e)=>setAccommodation2(e.target.value)}></textarea>
  </div>
           <div className="mb-4">
  
  <label for="profile-pic">Upload pics of Room 2</label><br/>
          <input type="file" id="profile-pic" className='bg-lime-700 cursor-pointer m-4  text-white font-bold py-2 px-4 rounded focus:outline-none focus:shadow-outline' onChange={(event)=>{setImageUpload(event.target.files[0])}}/>
      
        <Button onClick={uploadImageRoom2} className='bg-lime-700  text-white font-bold py-2 px-4 rounded focus:outline-none focus:shadow-outline'>Upload Image</Button>
      </div>
      {imageListRoom2.map((url)=>{
            return <div className='border-2 rounded border-solid border-lime-700  p-4'><img src={url} alt="Uploaded Image" key={url} style={{width:'250px',height:'350px;'}}/><br/>
                            <Button onClick={()=> deleteImageRoom2(url)} className='bg-lime-700  text-white font-bold py-2 px-2 rounded focus:outline-none focus:shadow-outline  text-center'>Delete Image</Button>
      
      
      
            </div>
            
           })}

           

                 <div className="mb-4">
                  <label className="block text-gray-700 h-auto text-sm font-bold mb-2" >
                      Do you charge per night? Do you have price per night?
       </label>
       <select onChange={doesCenterPerNightExist2}>
    <option className='border-2' value="No">No</option>
    <option className='border-2' value="Yes">Yes</option>
  </select>
  {centerNightRoom2 && 
  <div>
  
      <label className="block text-gray-700 text-sm font-bold mb-2" >
       Price per night for Room 2
      </label>
      <input className="shadow appearance-none border rounded w-full py-2 px-3 text-gray-700 leading-tight focus:outline-none focus:shadow-outline" id="price" type="text" placeholder="Price" onChange={pricing2}/>
      <label className="block text-gray-700 text-sm font-bold mb-2 mt-4" >
       Currency
      </label>
      
      <select className="shadow appearance-none border rounded w-full py-2 px-3 text-gray-700 leading-tight focus:outline-none focus:shadow-outline" onChange={(e) => setCurrency(e.target.value)} value={currency}> 
        <option value="">Select Currency</option>
        <option value="USD">USD</option>
             
      </select>
      </div>
}
</div>
  
      <br/>
      <label className="block text-gray-700 h-auto text-sm font-bold mb-2" >
                      Do you have package deals? 
       </label>
 <select onChange={doesPackage2Exist}>
    <option className='border-2' value="No">No</option>
    <option className='border-2' value="Yes">Yes</option>
  </select>
   {package2Exists &&
  <div>
  <label className="block text-gray-700 text-sm font-bold mb-2" >
       Package 1
      </label>
      <input className="shadow appearance-none border rounded w-full py-2 px-3 text-gray-700 leading-tight focus:outline-none focus:shadow-outline" id="price" type="text" placeholder="Price" onChange={pricingPackage2}/>
  
  
      

    </div>
    
}
</div>
}
  <div className='m-4 border-2'>
    <h2 className='text-lg font-bold justify-center m-4'>Add Rooms/Packages</h2>
  <label className='text-lg font-bold justify-center m-4'>Add Room 3/Package 3</label>&nbsp; &nbsp;
  <select onChange={doesCenterRoom3Exist}>
    <option className='border-2' value="No">No</option>
    <option className='border-2' value="Yes">Yes</option>
  </select>
  </div>
{centerRoom3Exists &&
  <div className='border-2 p-4'>
            <div className='mb-4'>
      <label>
       About Room 3/Package 3
      </label>
           <textarea id="message" rows="4" class="block p-2.5 w-full text-sm text-gray-900 bg-gray-50 rounded-lg border border-gray-300 focus:ring-blue-500 focus:border-blue-500" placeholder="Write your thoughts here..." onChange={(e)=>setAccommodation3(e.target.value)}></textarea>
  </div>
           <div className="mb-4">
  
  <label for="profile-pic">Upload pics of Room 3</label><br/>
          <input type="file" id="profile-pic" className='bg-lime-700 cursor-pointer m-4  text-white font-bold py-2 px-4 rounded focus:outline-none focus:shadow-outline' onChange={(event)=>{setImageUpload(event.target.files[0])}}/>
      
        <Button onClick={uploadImageRoom3} className='bg-lime-700  text-white font-bold py-2 px-4 rounded focus:outline-none focus:shadow-outline'>Upload Image</Button>
      </div>
      {imageListRoom3.map((url)=>{
            return <div className='border-2 rounded border-solid border-lime-700  p-4'><img src={url} alt="Uploaded Image" key={url} style={{width:'250px',height:'350px;'}}/><br/>
                            <Button onClick={()=> deleteImageRoom3(url)} className='bg-lime-700  text-white font-bold py-2 px-2 rounded focus:outline-none focus:shadow-outline  text-center'>Delete Image</Button>
      
      
      
            </div>
            
           })}
                         <div className="mb-4">
                          <label className="block text-gray-700 h-auto text-sm font-bold mb-2" >
                      Do you charge per night? Do you have price per night?
       </label>
       <select onChange={doesCenterPerNightExist3}>
    <option className='border-2' value="No">No</option>
    <option className='border-2' value="Yes">Yes</option>
  </select>
  {centerNightRoom3 &&
  <div>
      <label className="block text-gray-700 text-sm font-bold mb-2" >
       Price per night for Room 3
      </label>
      <input className="shadow appearance-none border rounded w-full py-2 px-3 text-gray-700 leading-tight focus:outline-none focus:shadow-outline" id="price" type="text" placeholder="Price" onChange={pricing3}/>
      <label className="block text-gray-700 text-sm font-bold mb-2 mt-4" >
       Currency
      </label>
      <select className="shadow appearance-none border rounded w-full py-2 px-3 text-gray-700 leading-tight focus:outline-none focus:shadow-outline" onChange={(e) => setCurrency(e.target.value)} value={currency}> 
        <option value="">Select Currency</option>
        <option value="USD">USD</option>
             
      </select>
      </div>
}
      <label className="block text-gray-700 h-auto text-sm font-bold mb-2" >
                      Do you have package deals? 
       </label>
 <select onChange={doesPackage3Exist}>
    <option className='border-2' value="No">No</option>
    <option className='border-2' value="Yes">Yes</option>
  </select>
   {package3Exists &&
  <div>
  <label className="block text-gray-700 text-sm font-bold mb-2" >
       Package 3
      </label>
      <input className="shadow appearance-none border rounded w-full py-2 px-3 text-gray-700 leading-tight focus:outline-none focus:shadow-outline" id="price" type="text" placeholder="Price" onChange={pricingPackage3}/>
  </div>
  }
      
    
    </div>

    </div>
}

<div className='m-4 border-2'>
    <h2 className='text-lg font-bold justify-center m-4'>Add Rooms/ Packages</h2>
  <label className='text-lg font-bold justify-center m-4'>Add Room 4/Package 4</label>&nbsp; &nbsp;
  <select onChange={doesCenterRoom4Exist}>
    <option className='border-2' value="No">No</option>
    <option className='border-2' value="Yes">Yes</option>
  </select>
  </div>
  {centerRoom4Exists &&
  <div className='border-2 p-4'>
            <div className='mb-4'>
      <label>
       About Room 4/Package 4
      </label>
           <textarea id="message" rows="4" class="block p-2.5 w-full text-sm text-gray-900 bg-gray-50 rounded-lg border border-gray-300 focus:ring-blue-500 focus:border-blue-500" placeholder="Write your thoughts here..." onChange={(e)=>setAccommodation4(e.target.value)}></textarea>
  </div>
           <div className="mb-4">
  
  <label for="profile-pic">Upload pics of Room 4</label><br/>
          <input type="file" id="profile-pic" className='bg-lime-700 cursor-pointer m-4  text-white font-bold py-2 px-4 rounded focus:outline-none focus:shadow-outline' onChange={(event)=>{setImageUpload(event.target.files[0])}}/>
      
        <Button onClick={uploadImageRoom4} className='bg-lime-700  text-white font-bold py-2 px-4 rounded focus:outline-none focus:shadow-outline'>Upload Image</Button>
      </div>
      {imageListRoom4.map((url)=>{
            return <div className='border-2 rounded border-solid border-lime-700  p-4'><img src={url} alt="Uploaded Image" key={url} style={{width:'250px',height:'350px;'}}/><br/>
                            <Button onClick={()=> deleteImageRoom4(url)} className='bg-lime-700  text-white font-bold py-2 px-2 rounded focus:outline-none focus:shadow-outline  text-center'>Delete Image</Button>
      
      
      
            </div>
            
           })}
               <div className="mb-4">
                   <label className="block text-gray-700 h-auto text-sm font-bold mb-2" >
                      Do you charge per night? Do you have price per night?
       </label>
       <select onChange={doesCenterPerNightExist4}>
    <option className='border-2' value="No">No</option>
    <option className='border-2' value="Yes">Yes</option>
  </select>
  {centerNightRoom4 &&
  <div>
      <label className="block text-gray-700 text-sm font-bold mb-2" >
       Price per night for Room 4
      </label>
      <input className="shadow appearance-none border rounded w-full py-2 px-3 text-gray-700 leading-tight focus:outline-none focus:shadow-outline" id="price" type="text" placeholder="Price" onChange={pricing4}/>
      <label className="block text-gray-700 text-sm font-bold mb-2 mt-4" >
       Currency
      </label>
      <select className="shadow appearance-none border rounded w-full py-2 px-3 text-gray-700 leading-tight focus:outline-none focus:shadow-outline" onChange={(e) => setCurrency(e.target.value)} value={currency}> 
        <option value="">Select Currency</option>
        <option value="USD">USD</option>
             
      </select>
      </div>
}
      <label className="block text-gray-700 h-auto text-sm font-bold mb-2" >
                      Do you have package deals? 
       </label>
 <select onChange={doesPackage4Exist}>
    <option className='border-2' value="No">No</option>
    <option className='border-2' value="Yes">Yes</option>
  </select>
   {package4Exists &&
  <div>
  <label className="block text-gray-700 text-sm font-bold mb-2" >
       Package 4
      </label>
      <input className="shadow appearance-none border rounded w-full py-2 px-3 text-gray-700 leading-tight focus:outline-none focus:shadow-outline" id="price" type="text" placeholder="Price" onChange={pricingPackage4}/>
  
      
      
      </div>

           
}
</div>
</div>
}

<div className='m-4 border-2'>
    <h2 className='text-lg font-bold justify-center m-4'>Add Rooms/Packages</h2>
  <label className='text-lg font-bold justify-center m-4'>Add Room 5/Package 5</label>&nbsp; &nbsp;
  <select onChange={doesCenterRoom5Exist}>
    <option className='border-2' value="No">No</option>
    <option className='border-2' value="Yes">Yes</option>
  </select>
  </div>
   {centerRoom5Exists &&
  <div className='border-2 p-4'>
            <div className='mb-4'>
      <label>
       About Room 5/Package 5
      </label>
           <textarea id="message" rows="4" class="block p-2.5 w-full text-sm text-gray-900 bg-gray-50 rounded-lg border border-gray-300 focus:ring-blue-500 focus:border-blue-500" placeholder="Write your thoughts here..." onChange={(e)=>setAccommodation5(e.target.value)}></textarea>
  </div>
           <div className="mb-4">
  
  <label for="profile-pic">Upload pics of Room 3</label><br/>
          <input type="file" id="profile-pic" className='bg-lime-700 cursor-pointer m-4  text-white font-bold py-2 px-4 rounded focus:outline-none focus:shadow-outline' onChange={(event)=>{setImageUpload(event.target.files[0])}}/>
      
        <Button onClick={uploadImageRoom5} className='bg-lime-700  text-white font-bold py-2 px-4 rounded focus:outline-none focus:shadow-outline'>Upload Image</Button>
      </div>
      {imageListRoom5.map((url)=>{
            return <div className='border-2 rounded border-solid border-lime-700  p-4'><img src={url} alt="Uploaded Image" key={url} style={{width:'250px',height:'350px;'}}/><br/>
                            <Button onClick={()=> deleteImageRoom5(url)} className='bg-lime-700  text-white font-bold py-2 px-2 rounded focus:outline-none focus:shadow-outline  text-center'>Delete Image</Button>
      
      
      
            </div>
            
           })}
           <label className="block text-gray-700 h-auto text-sm font-bold mb-2" >
                      Do you charge per night? Do you have price per night?
       </label>
       <select onChange={doesCenterPerNightExist5}>
    <option className='border-2' value="No">No</option>
    <option className='border-2' value="Yes">Yes</option>
  </select>
  {centerNightRoom5 &&
  
            <div className="mb-4">
      <label className="block text-gray-700 text-sm font-bold mb-2" >
       Price per night for Room 5
      </label>
      <input className="shadow appearance-none border rounded w-full py-2 px-3 text-gray-700 leading-tight focus:outline-none focus:shadow-outline" id="price" type="text" placeholder="Price" onChange={pricing5}/>
      <label className="block text-gray-700 text-sm font-bold mb-2 mt-4" >
       Currency
      </label>
      <select className="shadow appearance-none border rounded w-full py-2 px-3 text-gray-700 leading-tight focus:outline-none focus:shadow-outline" onChange={(e) => setCurrency(e.target.value)} value={currency}> 
        <option value="">Select Currency</option>
        <option value="USD">USD</option>
             
      </select>
      </div>
}
      <label className="block text-gray-700 h-auto text-sm font-bold mb-2" >
                      Do you package deals? 
       </label>
 <select onChange={doesPackage5Exist}>
    <option className='border-2' value="No">No</option>
    <option className='border-2' value="Yes">Yes</option>
  </select>
   {package5Exists &&
  <div>
  <label className="block text-gray-700 text-sm font-bold mb-2" >
       Package 5
      </label>
      <input className="shadow appearance-none border rounded w-full py-2 px-3 text-gray-700 leading-tight focus:outline-none focus:shadow-outline" id="price" type="text" placeholder="Price" onChange={pricingPackage5}/>
  
      </div>
  }
  
        
                      

    

</div>
}

<div className='m-4 border-2'>
    <h2 className='text-lg font-bold justify-center m-4'>Add Rooms/Packages</h2>
  <label className='text-lg font-bold justify-center m-4'>Add Room 6/Package 6</label>&nbsp; &nbsp;
  <select onChange={doesCenterRoom6Exist}>
    <option className='border-2' value="No">No</option>
    <option className='border-2' value="Yes">Yes</option>
  </select>
  </div>
   {centerRoom6Exists &&
  <div className='border-2 p-4'>
            <div className='mb-4'>
      <label>
       About Room 6/Package 6
      </label>
           <textarea id="message" rows="4" class="block p-2.5 w-full text-sm text-gray-900 bg-gray-50 rounded-lg border border-gray-300 focus:ring-blue-500 focus:border-blue-500" placeholder="Write your thoughts here..." onChange={(e)=>setAccommodation6(e.target.value)}></textarea>
  </div>
           <div className="mb-4">
  
  <label for="profile-pic">Upload pics of Room 6</label><br/>
          <input type="file" id="profile-pic" className='bg-lime-700 cursor-pointer m-4  text-white font-bold py-2 px-4 rounded focus:outline-none focus:shadow-outline' onChange={(event)=>{setImageUpload(event.target.files[0])}}/>
      
        <Button onClick={uploadImageRoom6} className='bg-lime-700  text-white font-bold py-2 px-4 rounded focus:outline-none focus:shadow-outline'>Upload Image</Button>
      </div>
      {imageListRoom6.map((url)=>{
            return <div className='border-2 rounded border-solid border-lime-700  p-4'><img src={url} alt="Uploaded Image" key={url} style={{width:'250px',height:'350px;'}}/><br/>
                            <Button onClick={()=> deleteImageRoom6(url)} className='bg-lime-700  text-white font-bold py-2 px-2 rounded focus:outline-none focus:shadow-outline  text-center'>Delete Image</Button>
      
      
      
            </div>
            
           })}
           <label className="block text-gray-700 h-auto text-sm font-bold mb-2" >
                      Do you charge per night? Do you have price per night?
       </label>
       <select onChange={doesCenterPerNightExist6}>
    <option className='border-2' value="No">No</option>
    <option className='border-2' value="Yes">Yes</option>
  </select>
  {centerNightRoom6 &&
  
            <div className="mb-4">
      <label className="block text-gray-700 text-sm font-bold mb-2" >
       Price per night for Room 6
      </label>
      <input className="shadow appearance-none border rounded w-full py-2 px-3 text-gray-700 leading-tight focus:outline-none focus:shadow-outline" id="price" type="text" placeholder="Price" onChange={pricing6}/>
      <label className="block text-gray-700 text-sm font-bold mb-2 mt-4" >
       Currency
      </label>
      <select className="shadow appearance-none border rounded w-full py-2 px-3 text-gray-700 leading-tight focus:outline-none focus:shadow-outline" onChange={(e) => setCurrency(e.target.value)} value={currency}> 
        <option value="">Select Currency</option>
        <option value="USD">USD</option>
             
      </select>
      </div>
}
      <label className="block text-gray-700 h-auto text-sm font-bold mb-2" >
                      Do you package deals? 
       </label>
 <select onChange={doesPackage6Exist}>
        <option className='border-2' value=""></option>

    <option className='border-2' value="No">No</option>
    <option className='border-2' value="Yes">Yes</option>
  </select>
   {package6Exists &&
  <div>
  <label className="block text-gray-700 text-sm font-bold mb-2" >
       Package 6
      </label>
      <input className="shadow appearance-none border rounded w-full py-2 px-3 text-gray-700 leading-tight focus:outline-none focus:shadow-outline" id="price" type="text" placeholder="Price" onChange={pricingPackage6}/>
  
      </div>
  }
  
        
                      

    

</div>
}

          <div className='mb-4'>
      <label>
        Nearest Airport
      </label>
           <input className="shadow appearance-none border rounded w-full py-2 px-3 text-gray-700 leading-tight focus:outline-none focus:shadow-outline" id="price" type="text" placeholder="Nearest Airport" onChange={(e)=>setNearestAirport(e.target.value)}/>

    
  </div>
   <div className='mb-4'>
      <label className="block text-gray-700 text-sm font-bold mb-2" >
       Provide Airport Pickup Services:
      </label>
      <select className="bg-white p-2 rounded-md" onChange={(e)=>setPickupService(e.target.value)}>
                <option value="">Select</option>

        <option value="Yes">Yes</option>
        <option value="No">No</option>
      </select>
      
  </div>
    <div className='mb-4'>
      <label>
        What's not included?
      </label>
           <textarea id="message" rows="4" class="block p-2.5 w-full text-sm text-gray-900 bg-gray-50 rounded-lg border border-gray-300 focus:ring-blue-500 focus:border-blue-500" placeholder="Write what is not included here..." onChange={(e)=>setNotIncluded(e.target.value)}></textarea>

    
  </div>

    <div className="mb-4">

<label for="profile-pic">Upload at least one image of your retreat center</label><br/>
        <input type="file" id="profile-pic" className='bg-lime-700 cursor-pointer m-4  text-white font-bold py-2 px-4 rounded focus:outline-none focus:shadow-outline' onChange={(event)=>{setImageUpload(event.target.files[0])}}/>
    
      <Button onClick={uploadImage} className='bg-lime-700  text-white font-bold py-2 px-4 rounded focus:outline-none focus:shadow-outline'>Upload Image</Button>
    </div>
     
     {imageList.map((url)=>{
      return <div className='border-2 rounded border-solid border-lime-700  p-4'><img src={url} alt="Uploaded Image" key={url} style={{width:'250px',height:'350px;'}}/><br/>
                      <Button onClick={()=> deleteImage(url)} className='bg-lime-700  text-white font-bold py-2 px-2 rounded focus:outline-none focus:shadow-outline  text-center'>Delete Image</Button>



      </div>
      
     })}
     <div className='mb-4'>
      <label className="block text-gray-700 text-sm font-bold mb-2" >
       Welcome Message
      </label>
      <textarea className="shadow appearance-none border rounded w-full py-2 px-3 text-gray-700 leading-tight focus:outline-none focus:shadow-outline" id="welcome-message" placeholder="Enter your welcome message here..." onChange={(e) => setWelcomeMessage(e.target.value)}></textarea>
     </div>
        
    <Button className="bg-lime-700 hover:bg-lime-900 text-white font-bold py-2 px-4 rounded focus:outline-none focus:shadow-outline" type="button" onClick={host}>
        List your center
      </Button>
      </form>
      </div>
    </div>
   
  )
}

export default ListARetreatCenter