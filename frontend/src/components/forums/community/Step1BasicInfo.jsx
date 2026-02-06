import { useState, useEffect } from "react";
import { communityAPI } from "../../../services/forumAPI";
import defaultCommunityImage from "../../../assets/images/default-community.jpeg";
import "./Step1BasicInfo.css";

export default function Step1BasicInfo({ formData, setFormData, next, onClose, isEdit }) {
  const [imagePreview, setImagePreview] = useState(null);
  const [errors, setErrors] = useState({ name: "", description: "" });
  const [isCheckingName, setIsCheckingName] = useState(false);

  useEffect(() => {
    let objectUrl;
    if (formData.image instanceof File) {
      objectUrl = URL.createObjectURL(formData.image);
      setImagePreview(objectUrl);
    } else if (typeof formData.image === "string" && formData.image) {
      setImagePreview(formData.image);
    } else {
      setImagePreview(defaultCommunityImage);
    }

    return () => {
      if (objectUrl) URL.revokeObjectURL(objectUrl);
    };
  }, [formData.image]);

  function handleImageChange(e) {
    const file = e.target.files[0];
    if (file) {
      setFormData({ ...formData, image: file });
    }
  }

  function removeImage() {
    setFormData({ ...formData, image: null });
  }

  function handleNameChange(e) {
    const value = e.target.value;
    setFormData({ ...formData, name: value });
    if (errors.name) {
      setErrors({ ...errors, name: "" });
    }
  }

  function handleDescriptionChange(e) {
    const value = e.target.value;
    setFormData({ ...formData, description: value });
    if (errors.description) {
      setErrors({ ...errors, description: "" });
    }
  }

  function handleRulesChange(e) {
    const value = e.target.value;
    if (value.length <= 500) {
      setFormData({ ...formData, rules: value });
      if (errors.rules) {
        setErrors({ ...errors, rules: "" });
      }
    }
  }

  async function handleNext() {
    const newErrors = { name: "", description: "", rules: "" };

    // Validate name
    if (!formData.name.trim()) {
      newErrors.name = "Community name can't be empty";
    } else if (formData.name.trim().length < 3) {
      newErrors.name = "Community name must be at least 3 characters";
    } else if (formData.name.trim().length > 50) {
      newErrors.name = "Community name must be less than 50 characters";
    } else if (formData.name.includes(" ")) {
      newErrors.name = "Community name cannot contain spaces";
    } else if (formData.name.includes("#")) {
      newErrors.name = "Community name cannot contain #";
    }

    // Validate description
    if (!formData.description.trim()) {
      newErrors.description = "Description can't be empty";
    } else if (formData.description.trim().length < 10) {
      newErrors.description = "Description must be at least 10 characters";
    } else if (formData.description.trim().length > 500) {
      newErrors.description = "Description must be less than 500 characters";
    }

    // Validate rules length
    if (formData.rules && formData.rules.length > 500) {
      newErrors.rules = "Rules must be less than 500 characters";
    }

    setErrors(newErrors);
    const hasLocalErrors = Object.values(newErrors).some((e) => e !== "");
    if (hasLocalErrors) {
      return;
    }

    // Check name uniqueness
    const currentName = formData.name.trim();
    const originalName = formData.originalName ? formData.originalName.trim() : "";
    const nameChanged = isEdit && currentName !== originalName;
    if (!isEdit || nameChanged) {
      try {
        setIsCheckingName(true);
        const result = await communityAPI.checkNameExists(formData.name.trim());
        if (result.exists) {
          setErrors({ ...newErrors, name: "This community name is already taken" });
          return;
        }
      } catch (err) {
        console.error("Error checking name:", err);
        // Continue anyway if the check fails
      } finally {
        setIsCheckingName(false);
      }
    }

    next();
  }

  return (
    <div className="create-community-modal">
      <div className="create-community-header">
        <span>{isEdit ? "Edit Community" : "Create a New Community"}</span>
        <span>Step 1 of 2</span>
      </div>

      <div className="create-community-row">
        <label htmlFor="input-community-name">Community Name: </label>
        <input
          type="text"
          id="input-community-name"
          placeholder="Community Name"
          value={formData.name}
          onChange={handleNameChange}
          className={errors.name ? "error" : ""}
        />
        {errors.name && <span className="error-span">{errors.name}</span>}
      </div>

      <div className="create-community-row">
        <label htmlFor="input-community-description">Community Description</label>
        <textarea
          id="input-community-description"
          placeholder="What is your community about"
          value={formData.description}
          onChange={handleDescriptionChange}
          className={errors.description ? "error" : ""}
        />
        {errors.description && <span className="error-span">{errors.description}</span>}
      </div>

      <div className="create-community-row">
        <label htmlFor="input-community-rules">
          Community Rules
          <span className={`rules-char-count ${formData.rules.length >= 500 ? 'limit-reached' : ''}`}>
            {formData.rules.length}/500
          </span>
        </label>
        <textarea
          id="input-community-rules"
          placeholder="Community Rules"
          value={formData.rules}
          onChange={handleRulesChange}
          maxLength={500}
          className={errors.rules ? "error" : ""}
        />
        <span className="input-reminder">Write each rule in a separate line</span>
        {errors.rules && <span className="error-span">{errors.rules}</span>}
      </div>

      <div className="create-community-row">
        <label className="upload-image">
          <input
            type="file"
            className="image-input"
            accept="image/*"
            onChange={handleImageChange}
          />

          <svg viewBox="0 0 24 24" fill="none">
            <path
              d="M4.02693 18.329C4.18385 19.277 5.0075 20 6 20H18C19.1046 20 20 19.1046 20 18V14.1901M4.02693 18.329C4.00922 18.222 4 18.1121 4 18V6C4 4.89543 4.89543 4 6 4H18C19.1046 4 20 4.89543 20 6V14.1901M4.02693 18.329L7.84762 14.5083C8.52765 13.9133 9.52219 13.8482 10.274 14.3494L10.7832 14.6888C11.5078 15.1719 12.4619 15.1305 13.142 14.5865L15.7901 12.4679C16.4651 11.9279 17.4053 11.8856 18.1228 12.3484C18.2023 12.3997 18.2731 12.4632 18.34 12.5302L20 14.1901M11 9C11 10.1046 10.1046 11 9 11C7.89543 11 7 10.1046 7 9C7 7.89543 7.89543 7 9 7C10.1046 7 11 7.89543 11 9Z"
              strokeWidth="1.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>

          <span className="upload-image-text">Upload Image</span>
        </label>

        <div className="image-preview">
          <img
            src={imagePreview}
            alt="Preview"
            onError={(e) => {
              if (e.target.src !== defaultCommunityImage) {
                e.target.src = defaultCommunityImage;
              }
            }}
          />
          {formData.image && (
            <button type="button" className="remove-image-btn" onClick={removeImage}>
              Remove Image
            </button>
          )}
        </div>
      </div>

      <div className="modal-form-footer">
        <button onClick={onClose}>Cancel</button>
        <button onClick={handleNext} disabled={isCheckingName}>
          {isCheckingName ? "Checking..." : (isEdit ? "Next →" : "Next: Choose Categories →")}
        </button>
      </div>
    </div>
  );
}
