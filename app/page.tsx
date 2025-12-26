import { checkAuth } from "@/actions/userActions";
import Navbar from "@/components/NavBar";


export default async function Home() {

  const authData = await checkAuth();
  const { isAuthenticated, user } = authData;

  return (
    <div className="">
       <Navbar isAuthenticated={isAuthenticated} user={user} /> 
    </div>
  );
}
