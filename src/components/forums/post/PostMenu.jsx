
import {useState, useEffect, useRef} from 'react';
import './PostMenu.css'

export default function PostMenu(){
    const [open, setOpen] = useState(() => false);
    const [animate, setAnimate] = useState(() => "");
    const menuRef = useRef(null);
    function handleToggle(){
        if(open) {
            setAnimate("out");
            setTimeout(() => setOpen(false), 180);
        }
        else{
            setOpen(true);
            setAnimate("in");
        }
    }
    useEffect(() => {
        const handleClickOutisde = (e) => {
            if(menuRef.current && !menuRef.current.contains(e.target)){
                setAnimate("out");
                setTimeout(() => setOpen(false), 180);
            }
        };
        document.addEventListener("mousedown" , handleClickOutisde);
        return () => { //clean up function
            document.removeEventListener("mousedown", handleClickOutisde);
        }
    },[])
    
    return (
        
        <div className="post-options" ref={menuRef}>
            <button className="more-button" onClick={handleToggle}>
                <svg fill="#FFFFFF" height="20px" width="20px" id="Layer_1" data-name="Layer 1" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 16 16"> <path  d="M8,6.5A1.5,1.5,0,1,1,6.5,8,1.5,1.5,0,0,1,8,6.5ZM.5,8A1.5,1.5,0,1,0,2,6.5,1.5,1.5,0,0,0,.5,8Zm12,0A1.5,1.5,0,1,0,14,6.5,1.5,1.5,0,0,0,12.5,8Z"></path> </svg>
            </button>

            {open && (
                <ul className={`dropdown-menu ${animate === "in" && "dropdown-animation-in"} ${animate === "out" && "dropdown-animation-out"}`} >
                    <li className="report-option">
                        <svg width="20px" height="18px" viewBox="0 -0.5 21 21" version="1.1" xmlns="http://www.w3.org/2000/svg" xmlnsXlink="http://www.w3.org/1999/xlink" fill="#FFFFFF" stroke="#FFFFFF"><g id="SVGRepo_bgCarrier" strokeWidth="0"></g><g id="SVGRepo_tracerCarrier" strokeLinecap="round" strokeLinejoin="round"></g><g id="SVGRepo_iconCarrier"> <title>report_flag [#1418]</title> <desc>Created with Sketch.</desc> <defs> </defs> <g id="Page-1" stroke="none" strokeWidth="1" fill="none" fillRule="evenodd"> <g id="Dribbble-Light-Preview" transform="translate(-139.000000, -640.000000)" fill="#FFFFFF"> <g id="icons" transform="translate(56.000000, 160.000000)"> <path d="M101.9,489 C101.9,489.552 101.4296,490 100.85,490 L85.1,490 L85.1,483 C85.1,482.448 85.5704,482 86.15,482 L100.85,482 C101.4296,482 101.9,482.448 101.9,483 L101.9,489 Z M101.9,480 L85.1,480 C83.93975,480 83,480.895 83,482 L83,499 C83,499.552 83.4704,500 84.05,500 C84.6296,500 85.1,499.552 85.1,499 L85.1,492 L101.9,492 C103.06025,492 104,491.105 104,490 L104,482 C104,480.895 103.06025,480 101.9,480 L101.9,480 Z" id="report_flag-[#1418]"> </path> </g> </g> </g> </g></svg>
                        <span>Report</span>
                    </li>
                    <li className="delete-option">
                        <svg viewBox="0 0 24 24" fill="none" height="20px" width="20px" xmlns="http://www.w3.org/2000/svg"><g id="SVGRepo_bgCarrier" strokeWidth="0"></g><g id="SVGRepo_tracerCarrier" strokeLinecap="round" strokeLinejoin="round"></g><g id="SVGRepo_iconCarrier"> <path d="M10 12V17" stroke="#FB2C36" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"></path> <path d="M14 12V17" stroke="#FB2C36" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"></path> <path d="M4 7H20" stroke="#FB2C36" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"></path> <path d="M6 10V18C6 19.6569 7.34315 21 9 21H15C16.6569 21 18 19.6569 18 18V10" stroke="#FB2C36" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"></path> <path d="M9 5C9 3.89543 9.89543 3 11 3H13C14.1046 3 15 3.89543 15 5V7H9V5Z" stroke="#FB2C36" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"></path> </g></svg>
                        <span> Delete</span></li>
                </ul>
            )}
         </div>
        
    )
        
    
}