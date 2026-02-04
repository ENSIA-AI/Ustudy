import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { communityAPI } from "../../../services/forumAPI";
import CategorySelector from "./CategorySelector";
import categories from "../../../../seeds/forums/categories.json";

export default function Step2Categories({ formData, setFormData, back, onClose, isEdit, communityId }) {
  const [error, setError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const navigate = useNavigate();

  async function handleFinish() {
    // Validate that at least one interest is selected
    if (formData.interests.length === 0) {
      setError("Please select one interest");
      return;
    }

    try {
      setIsSubmitting(true);
      setError("");

      if (isEdit && communityId) {
        await communityAPI.updateCommunity(communityId, formData);
        // If editing, maybe just reload or close
        window.location.reload();
      } else {
        const newCommunity = await communityAPI.createCommunity(formData);
        // Navigate to the new community page
        navigate(`/forums/${newCommunity.name}`);
      }

      onClose();
    } catch (err) {
      console.error("Failed to save community:", err);
      setError(err.message || "Failed to save community. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <div className="create-community-modal create-community-step2">
      <div className="create-community-header">
        <span>{isEdit ? "Edit Categories" : "Select Categories"}</span>
        <span>Step 2 of 2</span>
      </div>

      <CategorySelector
        categories={categories}
        selectedCategories={formData.categories}
        selectedInterests={formData.interests}
        onSelect={(selected) => {
          setFormData({
            ...formData,
            categories: selected.categories,
            interests: selected.interests
          });
          // Clear error when user selects something
          if (error) setError("");
        }}
      />
      {error && <span className="error-span" style={{ display: "block", marginTop: "1rem", color: "#e74c3c" }}>{error}</span>}

      <div className="modal-form-footer">
        <button onClick={back} disabled={isSubmitting}>Back</button>
        <button onClick={handleFinish} disabled={isSubmitting} className={isSubmitting ? "loading" : ""}>
          {isSubmitting ? "Creating..." : (isEdit ? "Save Changes" : "Finish & Create Community")}
        </button>
      </div>
    </div>
  );
}
