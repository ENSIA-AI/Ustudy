// Tags system for filtering groups, forums, events, etc.

// Storage key for tags in localStorage
const TAGS_STORAGE_KEY = 'all_tags';

// Initial/default tags
const initialTags = [
  'Machine Learning',
  'Python',
  'TensorFlow',
  'React',
  'JavaScript',
  'Node.js',
  'PyTorch',
  'Data Analysis',
  'Web Development',
  'Mobile Development',
  'UI/UX Design',
  'Database',
  'DevOps',
  'Cybersecurity',
  'Blockchain',
  'AI',
  'Cloud Computing',
  'Game Development'
];

/**
 * Get all tags from storage or return initial tags
 */
export const getAllTags = () => {
  try {
    const stored = localStorage.getItem(TAGS_STORAGE_KEY);
    if (stored) {
      return JSON.parse(stored);
    }
    // Initialize with default tags
    saveTags(initialTags);
    return initialTags;
  } catch (error) {
    console.error('Error loading tags:', error);
    return initialTags;
  }
};

/**
 * Save tags to storage
 */
export const saveTags = (tags) => {
  try {
    localStorage.setItem(TAGS_STORAGE_KEY, JSON.stringify(tags));
  } catch (error) {
    console.error('Error saving tags:', error);
  }
};

/**
 * Add a new tag if it doesn't exist
 */
export const addTag = (tagName) => {
  const tags = getAllTags();
  const normalizedTag = tagName.trim();
  
  // Check if tag already exists (case-insensitive)
  const exists = tags.some(t => t.toLowerCase() === normalizedTag.toLowerCase());
  
  if (!exists && normalizedTag) {
    const newTags = [...tags, normalizedTag];
    saveTags(newTags);
    return normalizedTag;
  }
  
  // Return existing tag name (preserving original case)
  return tags.find(t => t.toLowerCase() === normalizedTag.toLowerCase()) || normalizedTag;
};

/**
 * Get tags that match a search query
 */
export const searchTags = (query) => {
  const tags = getAllTags();
  if (!query || !query.trim()) {
    return tags;
  }
  
  const lowerQuery = query.toLowerCase().trim();
  return tags.filter(tag => tag.toLowerCase().includes(lowerQuery));
};

/**
 * Initialize tags if not already initialized
 */
export const initializeTags = () => {
  const stored = localStorage.getItem(TAGS_STORAGE_KEY);
  if (!stored) {
    saveTags(initialTags);
  }
};

