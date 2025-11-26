import { useState, useEffect } from "react";
import "./CategorySelector.css";

export default function CategorySelector({ categories,  onSelect, selectedCategories, selectedInterests: selectedInterestsProp}) {

  const [openCat, setOpenCat] = useState(null);
  const [selectedInterests, setSelectedInterests] = useState(selectedInterestsProp || []);


  useEffect(() => {
    setSelectedInterests(selectedInterestsProp || []);
  }, [selectedInterestsProp]);

  function toggleCategory(name) {
    setOpenCat(openCat === name ? null : name);
  }

  function toggleInterest(interest) {
    setSelectedInterests(prev =>
      prev.includes(interest)
        ? prev.filter(i => i !== interest)
        : [...prev, interest]
    );
  }

  useEffect(() => {
    const selectedCats = categories
      .filter(cat => cat.interests.some(i => selectedInterests.includes(i)))
      .map(cat => cat.name);

    onSelect({
      categories: selectedCats,
      interests: selectedInterests
    });
  }, [selectedInterests]);

  return (
    <div className="category-selector">
      {categories.map(cat => (
        <div key={cat.name} className="category-block">
          <div className="category-header" onClick={() => toggleCategory(cat.name)}>
            <span>{cat.name}</span>
            <span className="arrow">{openCat === cat.name ? "▲" : "▼"}</span>
          </div>

          {openCat === cat.name && (
            <div className="interests-list">
              {cat.interests.map(interest => (
                <div
                  key={interest}
                  className={`interest-pill ${
                    selectedInterests.includes(interest) ? "selected" : ""
                  }`}
                  onClick={() => toggleInterest(interest)}
                >
                  {interest}
                </div>
              ))}
            </div>
          )}
        </div>
      ))}
    </div>
  );
}
