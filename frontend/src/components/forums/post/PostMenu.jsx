
import { useState, useEffect, useRef } from 'react';
import './PostMenu.css'
import PostFormModal from './PostFormModal';
import DeleteConfirmModal from '../DeleteConfirmModal';
import { useAuth } from '../../../context/AuthContext';

export default function PostMenu({ post, onDelete, onEdit, community, onReport, onSuccess, showEdit, showDelete, showReport }) {
    const { user } = useAuth();
    const [open, setOpen] = useState(() => false);
    const [animate, setAnimate] = useState(() => "");
    const [showEditModal, setShowEditModal] = useState(false);
    const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);

    const menuRef = useRef(null);


    const isPostOwner = user && post.userId && user.id === post.userId;
    const isCommunityOwner = user && community && community.createdBy && user.id === community.createdBy;

    // Permissions logic - respect props if provided, otherwise use internal logic
    const canEdit = showEdit !== undefined ? showEdit : (isPostOwner || isCommunityOwner);
    const canDelete = showDelete !== undefined ? showDelete : (isPostOwner || isCommunityOwner);
    const canReport = showReport !== undefined ? showReport : (!isPostOwner && !isCommunityOwner);
    function handleToggle() {
        if (open) {
            setAnimate("out");
            setTimeout(() => setOpen(false), 180);
        }
        else {
            setOpen(true);
            setAnimate("in");
        }
    }
    useEffect(() => {
        const handleClickOutisde = (e) => {
            if (menuRef.current && !menuRef.current.contains(e.target)) {
                setAnimate("out");
                setTimeout(() => setOpen(false), 180);
            }
        };
        document.addEventListener("mousedown", handleClickOutisde);
        return () => {
            document.removeEventListener("mousedown", handleClickOutisde);
        }
    }, [])

    return (

        <div className="post-options" ref={menuRef}>
            <button className="more-button" onClick={handleToggle}>
                <svg fill="#FFFFFF" height="20px" width="20px" id="Layer_1" data-name="Layer 1" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 16 16"> <path d="M8,6.5A1.5,1.5,0,1,1,6.5,8,1.5,1.5,0,0,1,8,6.5ZM.5,8A1.5,1.5,0,1,0,2,6.5,1.5,1.5,0,0,0,.5,8Zm12,0A1.5,1.5,0,1,0,14,6.5,1.5,1.5,0,0,0,12.5,8Z"></path> </svg>
            </button>

            {open && (
                <ul className={`dropdown-menu ${animate === "in" && "dropdown-animation-in"} ${animate === "out" && "dropdown-animation-out"}`} >
                    {canEdit && (
                        <li className='edit-option' onClick={() => {
                            if (onEdit) {
                                onEdit();
                                setAnimate("out");
                                setTimeout(() => setOpen(false), 180);
                            } else {
                                setShowEditModal(true);
                            }
                        }}>
                            <svg width="20px" height="18px" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg"><g id="SVGRepo_bgCarrier" strokeWidth="0"></g><g id="SVGRepo_tracerCarrier" strokeLinecap="round" strokeLinejoin="round"></g><g id="SVGRepo_iconCarrier"> <path fillRule="evenodd" clipRule="evenodd" d="M20.8477 1.87868C19.6761 0.707109 17.7766 0.707105 16.605 1.87868L2.44744 16.0363C2.02864 16.4551 1.74317 16.9885 1.62702 17.5692L1.03995 20.5046C0.760062 21.904 1.9939 23.1379 3.39334 22.858L6.32868 22.2709C6.90945 22.1548 7.44285 21.8693 7.86165 21.4505L22.0192 7.29289C23.1908 6.12132 23.1908 4.22183 22.0192 3.05025L20.8477 1.87868ZM18.0192 3.29289C18.4098 2.90237 19.0429 2.90237 19.4335 3.29289L20.605 4.46447C20.9956 4.85499 20.9956 5.48815 20.605 5.87868L17.9334 8.55027L15.3477 5.96448L18.0192 3.29289ZM13.9334 7.3787L3.86165 17.4505C3.72205 17.5901 3.6269 17.7679 3.58818 17.9615L3.00111 20.8968L5.93645 20.3097C6.13004 20.271 6.30784 20.1759 6.44744 20.0363L16.5192 9.96448L13.9334 7.3787Z" fill="#FFFFFF"></path> </g></svg>
                            <span>Edit</span>
                        </li>
                    )}
                    {canReport && (
                        <li className="report-option" onClick={() => {
                            if (onReport) {
                                onReport();
                                setAnimate("out");
                                setTimeout(() => setOpen(false), 180);
                            }
                        }}>
                            <svg width="20px" height="18px" viewBox="0 -0.5 21 21" version="1.1" xmlns="http://www.w3.org/2000/svg" xmlnsXlink="http://www.w3.org/1999/xlink" fill="#FFFFFF" stroke="#FFFFFF"><g id="SVGRepo_bgCarrier" strokeWidth="0"></g><g id="SVGRepo_tracerCarrier" strokeLinecap="round" strokeLinejoin="round"></g><g id="SVGRepo_iconCarrier"> <title>report_flag [#1418]</title> <desc>Created with Sketch.</desc> <defs> </defs> <g id="Page-1" stroke="none" strokeWidth="1" fill="none" fillRule="evenodd"> <g id="Dribbble-Light-Preview" transform="translate(-139.000000, -640.000000)" fill="#FFFFFF"> <g id="icons" transform="translate(56.000000, 160.000000)"> <path d="M101.9,489 C101.9,489.552 101.4296,490 100.85,490 L85.1,490 L85.1,483 C85.1,482.448 85.5704,482 86.15,482 L100.85,482 C101.4296,482 101.9,482.448 101.9,483 L101.9,489 Z M101.9,480 L85.1,480 C83.93975,480 83,480.895 83,482 L83,499 C83,499.552 83.4704,500 84.05,500 C84.6296,500 85.1,499.552 85.1,499 L85.1,492 L101.9,492 C103.06025,492 104,491.105 104,490 L104,482 C104,480.895 103.06025,480 101.9,480 L101.9,480 Z" id="report_flag-[#1418]"> </path> </g> </g> </g> </g></svg>
                            <span>Report</span>
                        </li>
                    )}
                    {canDelete && (
                        <li className="delete-option" onClick={() => setShowDeleteConfirm(true)}>
                            <svg viewBox="0 0 24 24" fill="none" height="20px" width="20px" xmlns="http://www.w3.org/2000/svg"><g id="SVGRepo_bgCarrier" strokeWidth="0"></g><g id="SVGRepo_tracerCarrier" strokeLinecap="round" strokeLinejoin="round"></g><g id="SVGRepo_iconCarrier"> <path d="M10 12V17" stroke="#FB2C36" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"></path> <path d="M14 12V17" stroke="#FB2C36" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"></path> <path d="M4 7H20" stroke="#FB2C36" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"></path> <path d="M6 10V18C6 19.6569 7.34315 21 9 21H15C16.6569 21 18 19.6569 18 18V10" stroke="#FB2C36" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"></path> <path d="M9 5C9 3.89543 9.89543 3 11 3H13C14.1046 3 15 3.89543 15 5V7H9V5Z" stroke="#FB2C36" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"></path> </g></svg>
                            <span> Delete</span>
                        </li>
                    )}

                </ul>
            )}
            {showEditModal && (
                <PostFormModal onClose={() => setShowEditModal(false)} post={post} onSuccess={onSuccess} />
            )}
            {showDeleteConfirm && (
                <DeleteConfirmModal
                    message={`Are you sure you want to delete the post "${post.title}"?`}
                    onClose={() => setShowDeleteConfirm(false)}
                    onConfirm={() => {
                        console.log("Post deleted:", post.id);
                        setShowDeleteConfirm(false);
                        if (onDelete)
                            onDelete();
                    }}
                />
            )}
        </div>

    )


}