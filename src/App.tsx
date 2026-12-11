import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import {  Routes, Route,useParams} from "react-router-dom";
import EcoTourism from "./components/ecotourism/EcoTourism";
import Index from "./pages/Index";
import {Header} from "@/components/Header"
import Guest from "@/components/Guest"
import Host from "@/components/hosts/Host"
import Communities from "@/components/communities/Communities"
import {Footer} from "@/components/Footer"
import RetreatCenters from "@/components/centers/RetreatCenters";
import NotFound from "./pages/NotFound";
import SignUpAsHost from "@/components/hosts/SignUpAsHost";
import Admin from "@/components/admin/Admin";
import ProfileDetails from "./components/hosts/ProfileDetails";
import ListARetreat from "./components/retreats/ListARetreat";
import RetreatDetails from "./components/retreats/RetreatDetails";
import GuideDetails from "./components/guides/GuideDetails";
import Guides from "@/components/guides/Guides";
import GuideSignUp from "@/components/guides/GuideSignUp";
import Airways from "@/components/Airways";
import Success from "@/components/Success";
import Guests from "./components/guests/Guests";
import ListAnEvent from './components/events/ListAnEvent'
import RetreatCenterDetails from "@/components/centers/RetreatCenterDetails";
import AdminPage from "@/components/admin/AdminPage"
import ListARetreatCenter from "./components/centers/ListARetreatCenter";
import Hosts from "./components/hosts/Hosts";
import Events from "./components/events/Events";
import Sanctuaries from "./components/sanctuaries/Sanctuaries";
import Mentor  from "./components/courses/Courses";
import Spas from "./components/sanctuaries/Spas";
import CourseDetails from "./components/courses/CourseDetails";
import ListACourse from "./components/courses/ListACourse";
import CommunityRoom from "./components/communities/CommunityRoom";
import Jobs from './components/Jobs'
import RetreatCentersForSale from "./components/sanctuaries/RetreatCentersForSale";
const queryClient = new QueryClient();
const App = () => (
  // ... inside your component

  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <Toaster />
      <Sonner />
        <Header/>
        <Routes>
          <Route path="/" element={<Index />} />
          <Route path="/retreatcenters" element={<RetreatCenters/>}/>
          <Route path="/retreatcenterdetails/:id" element={<RetreatCenterDetails/>}/>
          <Route path="/guests" element={<Guests/>}/>
          <Route path="/spas" element={<Spas/>}/>
          <Route path="/courses/:id" element={<CourseDetails />} />
          {/***Host Account */}
          <Route path="/host" element={<Host/>}/>
          <Route path="/hosts" element={<Hosts/>}/>
          <Route path="/sanctuaries/retreatcentersforsale" element={<RetreatCentersForSale/>}/>
          <Route path="/host/:id" element={<ProfileDetails/>}/>
          <Route path="/jobs" element={<Jobs/>}/>
          {/**Guide Account */}
          <Route path="/guides" element={<Guides/>}/>
          <Route path="/guidedetails/:id" element={<GuideDetails/>}/>
          <Route path="/guidesignup" element={<GuideSignUp/>}/>
          {/**List An Event */}
          <Route path="/listEvent/:userId" element={<ListAnEvent/>}/>
          <Route path ="/communities" element={<Communities/>}/>
          <Route path="/communities/:slug" element={<CommunityRoom />} />
                            {/**Admin Page */}
          <Route path="/adminpage/:userId/signupasHost" element={<SignUpAsHost/>}/>
          <Route path="/adminpage" element={<AdminPage/>}/>
          <Route path="/adminpage/:userId" element={<AdminPage/>}/>
          <Route path="/guidedetails/:userId" element={<GuideDetails/>}/>
          <Route path="/adminpage/:userId/guidesignup" element={<GuideSignUp/>}/>
          <Route path="/adminpage/:id/hostdetails" element={<ProfileDetails/>}/>
          <Route path="/adminpage/:userId/signupashost" element={<SignUpAsHost/>}/>
          <Route path="/adminpage/:userId/guests" element={<Guests/>}/>
          <Route path="/adminpage/:userId/retreatcenters" element={<RetreatCenters/>}/>
          <Route path="/adminpage/:userId/listacourse" element={<ListACourse/>}/>
                          {/**List a Retreat Center */}
          <Route path="/adminpage/:userId/listacenter" element={<ListARetreatCenter/>}/>
          <Route path="/adminpage/:userId/listaretreat" element={<ListARetreat/>}/>


          <Route path="/sanctuaries" element={<Sanctuaries/>}/>
          

          <Route path="/success" element={<Success/>}/>
          
          <Route path="/guides/:id" element={<GuideDetails/>}/>
          <Route path="/adminpage/:userId/guidesignup" element={<GuideSignUp/>}/>
          <Route path="/retreatdetails/:slug" element={<RetreatDetails/>}/>
          <Route path="/guides" element={<Guides/>}/>
          <Route path="/guidesignup" element={<GuideSignUp/>}/>
          <Route path="/airlines" element={<Airways/>}/>
          <Route path="/ecotourism" element={<EcoTourism/>}/>
          <Route path='/jobs' element={<Jobs/>}/>
          <Route path='/events' element={<Events/>}/>
          <Route path='/mentor' element={<Mentor/>}/>
          
            
          
          {/* ADD ALL CUSTOM ROUTES ABOVE THE CATCH-ALL "*" ROUTE */}
          <Route path="*" element={<NotFound />} />
        </Routes>
        <Footer/>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;
