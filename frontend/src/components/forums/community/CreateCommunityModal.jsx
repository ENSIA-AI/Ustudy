import { createPortal } from "react-dom";
import { useState, useEffect } from "react";

import Step1BasicInfo from "./Step1BasicInfo";
import Step2Categories from "./Step2Categories";
import './CreateCommunityModal.css'

export default function CreateCommunityModal({ onClose, community }) {
  const [currentStep, setCurrentStep] = useState(1);
  const [formData, setFormData] = useState({
    name: "",
    description: "",
    rules: "",
    categories: [],
    interests: [],
    image: null
  });

  useEffect(() => {
    const scrollBarWidth = window.innerWidth - document.documentElement.clientWidth;
    document.body.style.overflow = "hidden";
    document.body.style.paddingRight = scrollBarWidth + "px";

    return () => {
      document.body.style.overflow = "";
      document.body.style.paddingRight = "";
    };
  }, []);

  useEffect(() => {
    if (community) {
      setFormData({
        name: community.name || "",
        originalName: community.name || "",
        description: community.description || "",
        rules: community.rules?.join("\n") || "",
        categories: community.categories || [],
        interests: community.interests || [],
        image: community.image || null
      });
    }
  }, [community]);

  function next() {
    setCurrentStep(prev => prev + 1);
  }

  function back() {
    setCurrentStep(prev => prev - 1);
  }

  return createPortal(
    <div className="overlay" onClick={onClose}>
      <div className="modal-container" onClick={(e) => e.stopPropagation()}>
        {currentStep === 1 && (
          <Step1BasicInfo
            formData={formData}
            setFormData={setFormData}
            next={next}
            onClose={onClose}
            isEdit={!!community}
          />
        )}

        {currentStep === 2 && (
          <Step2Categories
            formData={formData}
            setFormData={setFormData}
            onClose={onClose}
            back={back}
            isEdit={!!community}
            communityId={community?.id}
            community={community}
          />
        )}
      </div>
    </div>,
    document.body
  );
}
