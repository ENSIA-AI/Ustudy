import { useState } from "react";
export default function PostForm(){
  const [formData, setFormData] = useState(() => ({title: "", textContent: ""}));
  const [error, setError] = useState(() => "");
  
  function handleChange(event){
    const targetField = event.target.name;
    const value = event.target.value;
    setFormData((oldData) => ({...oldData, [targetField]: value}));
  }

  function handleSubmit(event){
    event.preventDefault();
    if(!formData.title){
      return setError("Post Must Have A Title");
    }
    if(!formData.textContent){
      return setError("Post Must Have A content");
    }
    console.log(`name ${formData.title} value: ${formData.textContent}`)
  }
  return (
     <form onSubmit={handleSubmit} action="">
      <div className="form-row">
        <label htmlFor="input-post-title">Title: </label>
        <input 
          type="text" 
          id="input-post-title"
          name="title"
          value={formData.title}
          onChange={handleChange}
          />
      </div>
      <div className='form-row'>
        <label htmlFor="input-post-text">Content: </label>
        <textarea 
            name="textContent" 
            id="input-post-text"
            value={formData.textContent}
            onChange={handleChange}></textarea>
      </div>
      <button type="submit">Submit</button>
  </form>
  )
    
}