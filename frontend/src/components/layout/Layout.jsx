import { Outlet } from "react-router-dom";
import "./Layout.css"
import Navbar from "./navbar";
import Footer from "./footer";
export default function Layout(){
 
    return(
        <div id="layout-wrapper">
            <Navbar/>
            <main id="layout-content">   
                <Outlet/>
            </main>
            <Footer/>
        </div>
        
    )
}