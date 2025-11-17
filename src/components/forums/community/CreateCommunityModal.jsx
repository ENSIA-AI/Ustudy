import CommunityForm from "./CommunityForm";

export default function CommunityFormModal({onClose}){
    return (
        <div className="overlay" onClick={onClose}>
            <div className="modal" onClick={(e) => e.stopPropagation()}>
                <button className="close-button">x</button>
                <h2>Create A Community</h2>
                <CommunityForm/>
            </div>
        </div>
    )

}