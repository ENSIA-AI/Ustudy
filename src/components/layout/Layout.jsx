import { Outlet } from "react-router-dom";
import "./Layout.css"
export default function Layout(){
    //we add layout wrapper as a father container of navbar layout-content and footer
    return(
        <div id="layout-wrapper">
            <main id="layout-content">   
                <Outlet/>
            </main>
        </div>
        
    )
}