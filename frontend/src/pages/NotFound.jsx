import { Link } from "react-router-dom";
import MainHeader from "../components/MainHeader";

export default function NotFound(){
    return(
        <div className="min-h-screen bg-neutral-950 text-white">
            <MainHeader />
            <div className="min-h-screen bg-neutral-950 text-white flex flex-col items-center justify-center">
                <h1 className="text-6xl font-bold">404</h1>
                <p className="mt-4">Page not found</p>
                <div className="bg-white mt-4 p-2"><Link to="/" className="text-xl font-bold text-zinc-900 hover:text-amber-900 hover:duration-500">Get back to Home</Link></div>
            </div>
        </div>
    )
}