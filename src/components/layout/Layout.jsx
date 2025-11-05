import { Outlet } from "react-router-dom";
import "./Layout.css"
import Navbar from "./navbar";
import Footer from "./footer";
export default function Layout(){
    //we add layout wrapper as a father container of navbar layout-content and footer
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