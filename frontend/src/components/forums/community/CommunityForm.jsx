import { useState, useEffect } from 'react';
import seedData from '../../../../seeds/forums/communities.json'
export default function CommunityForm() {
  const [formData, setFormData] = useState(() => ({ name: "", description: "" }));
  const [error, setError] = useState(() => "")
  const [nameAvailable, setNameAvailable] = useState(null);
  const [communities, setCommunities] = useState(() => []);

  useEffect(() => {
    const stored = JSON.parse(localStorage.getItem('communities') || '[]');
    if (stored.length > 0) {
      setCommunities(stored);
    } else {
      setCommunities(seedData);
      localStorage.setItem('communities', JSON.stringify(seedData));
    }
  }, []);

  useEffect(() => {
    if (!formData.name)
      return setNameAvailable(null);
    const timoutId = setTimeout(() => {
      setNameAvailable(!communities.some((c) => (c.name === formData.name)));

    }, 500);
    return () => clearTimeout(timoutId);
  }, [formData.name, communities])

  function handleChange(event) {
    const targetField = event.target.name;
    const value = event.target.value;
    setFormData((oldData) => ({ ...oldData, [targetField]: value }));

  }
  function handleSubmit(event) {
    event.preventDefault();
    if (communities.some((c) => (c.name === formData.name))) {

      return setError("Community name Already exists");

    }
  }
  return (
    <form onSubmit={handleSubmit} action="">
      <div className="form-row">
        <label htmlFor="input-community-name">Name: </label>
        <input
          type="text"
          id="input-community-name"
          name="name"
          value={formData.name}
          onChange={handleChange}
        />
      </div>
      <div className='form-row'>
        <label htmlFor="input-community-description">Description</label>
        <textarea
          name="description"
          id="input-community-description"
          value={formData.description}
          onChange={handleChange}></textarea>
      </div>

      {nameAvailable === false && <p style={{ color: 'red' }}>Name already taken.</p>}
      {error !== "" && <p style={{ color: 'red' }}>{error}.</p>}
      <button type="submit" >Submit</button>

    </form>
  )
}