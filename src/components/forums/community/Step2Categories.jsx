import CategorySelector from "./CategorySelector";
import categories from "../../../../seeds/forums/categories.json";

export default function Step2Categories({ formData, setFormData, back, onClose, isEdit }) {

  function handleFinish() {
    console.log(isEdit ? "COMMUNITY UPDATED:" : "COMMUNITY CREATED:", formData);
    onClose();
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
        onSelect={(selected) =>
          setFormData({
            ...formData,
            categories: selected.categories,
            interests: selected.interests
          })
        }
      />

      <div className="modal-form-footer">
        <button onClick={back}>Back</button>
        <button onClick={handleFinish}>
          {isEdit ? "Save Changes" : "Finish & Create Community"}
        </button>
      </div>
    </div>
  );
}
