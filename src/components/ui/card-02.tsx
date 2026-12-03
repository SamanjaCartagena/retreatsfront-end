import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { Link } from "react-router-dom";
import { ArrowRight, Bath, BedDouble, Expand,} from "lucide-react";

const PreviewCard = ({image,title,type, location, price, link, month, year}) => (
  <Card className="relative gap-0 py-0 rounded-2xl group hover:shadow-3xl duration-300">
    <div className="overflow-hidden rounded-t-2xl">
      <a href={link}>
        <div className="w-full h-72">
          <img
            src={image}
            alt={title}
            width={440}
            height={300}
            className="w-full h-full object-cover rounded-t-2xl group-hover:brightness-50 group-hover:scale-125 transition duration-300 delay-75"
          />
        </div>
      </a>

      <div className="absolute top-6 right-6 hidden p-4 bg-white rounded-full group-hover:block">
        <Link to={link} className="flex items-center justify-center w-10 h-10 rounded-full bg-white hover:bg-gray-100">
          <ArrowRight className="text-card-foreground" />
        </Link>
      </div>
    </div>

    <div className="p-6">
      <div className="flex justify-between gap-5 mb-6">
        <div>
                        <Link to={link} >
            
            <h3 className="text-lg font-medium duration-300 group-hover:text-primary">
                {Object.values(title).join("").slice(0, 35)}...
            </h3>
          </Link>
          <p className="text-base font-normal text-muted-foreground">
            {location}
          </p>
        </div>
          {price > 0 && (
            <Badge className="px-5 py-4 text-base font-normal rounded-full bg-teal-500/10 text-teal-500">
              ${price}
            </Badge>
          )}
          {price === "Inquire" && (
            <Badge className="px-5 py-4 text-base font-normal rounded-full bg-muted text-muted-foreground">
              Inquire
            </Badge>
          )}
      </div>

      <div className="flex">
        <div className="flex flex-col gap-2 xs:pr-4 pr-8 border-e border-border">
          <p className="text-sm sm:text-base">{Object.values(type).join(", ").slice(0, 35)}...</p>
        </div>
         {month && (
        <div className="flex flex-col gap-2 xs:pr-4 p-4 border-e border-border">
          <p className="text-sm sm:text-base">{Object.values(month).join("").slice(0, 3)}</p>
        </div>
        )}
          {year && (
        <div className="flex flex-col gap-2 xs:pr-4 p-4 border-e border-border">
          <p className="text-sm sm:text-base">{Object.values(year).join("").slice(0, 4)}</p>
        </div>
        )}
        
      </div>
    </div>
  </Card>
);

export default PreviewCard;
