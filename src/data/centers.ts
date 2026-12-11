export interface Centers {
  id: string;
  title: string;
  location: string;
  country: string;
  price: number;
  image: string;
  rating: number;
  url:string;
  reviewCount: number;
  categories: string[];
  description: string;
  amenities: string[];
  dates?: string;
  host: {
    name: string;
    image: string;
    rating: number;
  };
}

// Sample retreat data




export const featuredCenters = [
  { name: 'Puerto Rico', image: 'https://firebasestorage.googleapis.com/v0/b/retreats-fda52.firebasestorage.app/o/chemay.jpg?alt=media&token=515fe9b0-4521-4ddf-8d42-79137f0aff90', url:"https://retreatsaroundtheworld.net/retreatcenterdetails/cddc1e0c-ab1a-48d4-96e4-85f39019c21eundefined" },
  {name:'Mexico', image:'https://firebasestorage.googleapis.com/v0/b/retreats-fda52.firebasestorage.app/o/main.png?alt=media&token=48436b99-fb00-40f1-a607-6f6ddbadc0dc', url:"https://retreatsaroundtheworld.net/retreatcenterdetails/20e6d56d-2412-425d-8785-e4f41988850a" },
  {name:'Egypt', image:'https://firebasestorage.googleapis.com/v0/b/retreats-fda52.firebasestorage.app/o/pic18.png?alt=media&token=5ed4902a-9ca2-4f39-92c6-7823acfbb81a', url:"https://retreatsaroundtheworld.net/retreatcenterdetails/aff3dc3b-4afb-402d-9012-8982d0b8e5b2undefined"},
  {name:'Peru', image:'https://firebasestorage.googleapis.com/v0/b/retreats-fda52.firebasestorage.app/o/roomperu1.png?alt=media&token=4b9c6393-5efa-4879-a7ed-5e350136ef18', url:"https://retreatsaroundtheworld.net/retreatcenterdetails/82c4d344-6268-433d-8f29-e859bb09c26eundefined"},
  {name:'India', image:'https://firebasestorage.googleapis.com/v0/b/retreats-fda52.firebasestorage.app/o/ayuroom1.png?alt=media&token=565f073c-e863-493e-a89e-66de8aa75f2b', url:"https://retreatsaroundtheworld.net/retreatcenterdetails/a7ca46dc-bb8f-4244-8202-d5d2350c4de5undefined"},
  {name:'Costa Rica', image:'https://firebasestorage.googleapis.com/v0/b/retreats-fda52.firebasestorage.app/o/main.png?alt=media&token=9c518c45-9432-48f0-9287-6e8977c0a219', url:"https://retreatsaroundtheworld.net/retreatcenterdetails/5f35896f-ba04-43d9-85f2-1abaa63161e8undefined"},
  {name:'Thailand', image:'https://firebasestorage.googleapis.com/v0/b/retreats-fda52.firebasestorage.app/o/Thailand-Retreat-center-29-copia-1.jpg?alt=media&token=44eac4a6-7b69-49f7-9a31-ea67e583a6df', url:"https://retreatsaroundtheworld.net/retreatcenterdetails/5d7aec6f-18a2-4981-a5b6-dba2495822acundefined"},
  {name:'Zanzibar', image:'https://firebasestorage.googleapis.com/v0/b/retreats-fda52.firebasestorage.app/o/zanzibar.jpg?alt=media&token=5924d51e-a67d-4760-a5d4-70e7951fd422', url:"https://retreatsaroundtheworld.net/retreatcenterdetails/0c0632c9-29ae-4c61-b4d8-49eed4f19928undefined"}

];
