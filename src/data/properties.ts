export interface Properties {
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




export const featuredProperties = [
  { name: 'Purchase a Retreat Center', image: 'https://firebasestorage.googleapis.com/v0/b/retreats-fda52.firebasestorage.app/o/retreatcenter.mp4?alt=media&token=b7274d06-d8c7-43d2-9a3c-d53bb7ea393f', url_name:"retreatcentersforsale" },
  {name:'Purchase a Farm', image:'https://firebasestorage.googleapis.com/v0/b/retreats-fda52.firebasestorage.app/o/farm.mp4?alt=media&token=00fa85fb-9de7-4200-a3a0-f6fe98ce1643', url:"https://retreatsaroundtheworld.net/retreatcenters" },
  {name:'Purchase Airbnbs/Hotels', image:'https://firebasestorage.googleapis.com/v0/b/retreats-fda52.firebasestorage.app/o/homes.mp4?alt=media&token=37da4f22-d497-485a-9408-3b47a9b86876', url:"https://retreatsaroundtheworld.net/retreatcenters"},
    {name:'Rent for remote workers', image:'https://firebasestorage.googleapis.com/v0/b/retreats-fda52.firebasestorage.app/o/remoteworkers.mp4?alt=media&token=71d28f7c-d21e-42d5-8846-5d4202f13d0e', url:"https://retreatsaroundtheworld.net/retreatcenters"},
    {name:'Volunteer to help', image:'https://firebasestorage.googleapis.com/v0/b/retreats-fda52.firebasestorage.app/o/volunteer.mp4?alt=media&token=da76c2d8-e8f2-45e0-a037-724fa9f4a7e0', url:"https://retreatsaroundtheworld.net/retreatcenters"},
    {name:'Find a Job far away', image:'https://firebasestorage.googleapis.com/v0/b/retreats-fda52.firebasestorage.app/o/job.mp4?alt=media&token=d2f2bcae-c8e9-489c-b302-4f27bc682473', url:"https://retreatsaroundtheworld.net/retreatcenters"},


];
