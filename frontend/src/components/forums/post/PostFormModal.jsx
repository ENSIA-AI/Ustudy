import { useState, useEffect } from "react";
import { createPortal } from "react-dom";
import './PostFormModal.css'
export default function PostFormModal({onClose, post}){
  const [formData, setFormData] = useState(() => ({title: "", textContent: ""}));
  const [imagePreview, setImagePreview] = useState(null);
  const [errors, setErrors] = useState({ title: "", textContent: "" });
  useEffect(() => {
    // Disable scrolling
    document.body.style.overflow = "hidden";

    // Hide scrollbar
    document.body.classList.add("no-scrollbar");

    return () => {
      document.body.style.overflow = "";
      document.body.classList.remove("no-scrollbar");
    };
  }, []);

  useEffect(() => {
    if (post) {
      setFormData({
        title: post.title || "",
        textContent: post.textContent || "",
        image: post.image || null
      });

      if (post.image) {
        setImagePreview(post.image);
      }
    }
  }, [post]);


  function handleChange(event){
    const targetField = event.target.name;
    const value = event.target.value;
    setFormData((oldData) => ({...oldData, [targetField]: value}));
    // Clear error when user starts typing
    if (errors[targetField]) {
      setErrors((oldErrors) => ({...oldErrors, [targetField]: ""}));
    }
  }

  function handleImageChange(e) {
    const file = e.target.files[0];
    if (!file) return;

    const previewUrl = URL.createObjectURL(file);
    setImagePreview(previewUrl);
  }
  function removeImage() {
    setImagePreview(null);
    setFormData((old) => ({ ...old, image: null }));
  }

  function handleSubmit(event){
    event.preventDefault();
    const catchedErrors = {title: "", textContent: ""};

    // Validate title
    if(!formData.title.trim()) {
      catchedErrors.title = "Title can't be empty";
    } else if(formData.title.trim().length < 3) {
      catchedErrors.title = "Title must be at least 3 characters";
    } else if(formData.title.trim().length > 200) {
      catchedErrors.title = "Title must be less than 200 characters";
    }
    
    // Validate text content
    if(!formData.textContent.trim()) {
      catchedErrors.textContent = "Content can't be empty";
    } else if(formData.textContent.trim().length < 10) {
      catchedErrors.textContent = "Content must be at least 10 characters";
    } else if(formData.textContent.trim().length > 5000) {
      catchedErrors.textContent = "Content must be less than 5000 characters";
    }
    
    setErrors(catchedErrors);
    const hasErrors = Object.values(catchedErrors).some((e => e !== ""));
    if(hasErrors) 
        return 
    console.log(`post added successfully  ${formData.title} and ${formData.textContent}`);
    onClose();
    
  }
   return createPortal (
        <div className="overlay" onClick={onClose}>
               <form className="post-form" onSubmit={handleSubmit}  onClick={(e) => e.stopPropagation()} action="">
                   
                      <div className="form-header">
                        <h2 className="form-title">{post ? "Edit Post" : "Create Post"}</h2>
                        <button className="close-button" onClick={onClose}>x</button>
                        <span className="validation-span"></span>
                      </div>
                      <div className="form-row">
                        <label htmlFor="input-post-title" class="input-label">Title</label>
                        <input 
                        type="text" 
                        id="input-post-title"
                        name="title"
                        value={formData.title}
                        onChange={handleChange}
                        placeholder="Enter Post Title..."
                        className={errors.title ? "error" : ""}
                        />
                         <span className="error-span">{errors.title}</span>
                    </div>
                    <div className='form-row'>
                        <label htmlFor="input-post-text" class="input-label">Content </label>
                        <textarea 
                            name="textContent" 
                            id="input-post-text"
                            rows="8"
                            value={formData.textContent}
                            onChange={handleChange}
                            placeholder="Enter Post Content..."
                            className={errors.textContent ? "error" : ""}
                            ></textarea>
                            <span className="error-span">{errors.textContent}</span>
                    </div>
                    <div className="form-row">
                       <label className="upload-image">
                      <input type="file" 
                         accept="image/*"
                        className="image-input"
                        onChange={handleImageChange}
 />
                      <svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg"><g id="SVGRepo_bgCarrier" stroke-width="0"></g><g id="SVGRepo_tracerCarrier" stroke-linecap="round" stroke-linejoin="round"></g><g id="SVGRepo_iconCarrier"> <path d="M4.02693 18.329C4.18385 19.277 5.0075 20 6 20H18C19.1046 20 20 19.1046 20 18V14.1901M4.02693 18.329C4.00922 18.222 4 18.1121 4 18V6C4 4.89543 4.89543 4 6 4H18C19.1046 4 20 4.89543 20 6V14.1901M4.02693 18.329L7.84762 14.5083C8.52765 13.9133 9.52219 13.8482 10.274 14.3494L10.7832 14.6888C11.5078 15.1719 12.4619 15.1305 13.142 14.5865L15.7901 12.4679C16.4651 11.9279 17.4053 11.8856 18.1228 12.3484C18.2023 12.3997 18.2731 12.4632 18.34 12.5302L20 14.1901M11 9C11 10.1046 10.1046 11 9 11C7.89543 11 7 10.1046 7 9C7 7.89543 7.89543 7 9 7C10.1046 7 11 7.89543 11 9Z" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"></path> </g></svg>
                      <span class="upload-image-text">Upload Image</span>
                    </label>
                    {imagePreview && (
                      <div className="image-preview">
                        <div>Image Preview</div>
                        <img src={imagePreview} alt="Preview" />
                        <div>
                        <button
                          type="button"
                          className="remove-image-btn"
                          onClick={removeImage}
                        >
                          Remove Image
                        </button>
                        </div>
                      </div>
                      
                    )}
                    </div>
                   <div className="form-footer">
                      
                        <button className="cancel-btn" onClick={onClose}>Cancel</button>
                        <button className="submit-btn" type="submit"> {post ? "Save Changes" : "Submit"}</button>

                    
                    
                    </div>
                </form>
        </div>,
        document.body
    );
     
  
    
}