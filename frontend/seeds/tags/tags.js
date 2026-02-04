
const TAGS_STORAGE_KEY = 'all_tags';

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

export const getAllTags = () => {
  try {
    const stored = localStorage.getItem(TAGS_STORAGE_KEY);
    if (stored) {
      return JSON.parse(stored);
    }
    saveTags(initialTags);
    return initialTags;
  } catch (error) {
    console.error('Error loading tags:', error);
    return initialTags;
  }
};

export const saveTags = (tags) => {
  try {
    localStorage.setItem(TAGS_STORAGE_KEY, JSON.stringify(tags));
  } catch (error) {
    console.error('Error saving tags:', error);
  }
};


export const addTag = (tagName) => {
  const tags = getAllTags();
  const normalizedTag = tagName.trim();
  
  const exists = tags.some(t => t.toLowerCase() === normalizedTag.toLowerCase());
  
  if (!exists && normalizedTag) {
    const newTags = [...tags, normalizedTag];
    saveTags(newTags);
    return normalizedTag;
  }
  
  return tags.find(t => t.toLowerCase() === normalizedTag.toLowerCase()) || normalizedTag;
};

export const searchTags = (query) => {
  const tags = getAllTags();
  if (!query || !query.trim()) {
    return tags;
  }
  
  const lowerQuery = query.toLowerCase().trim();
  return tags.filter(tag => tag.toLowerCase().includes(lowerQuery));
};

export const initializeTags = () => {
  const stored = localStorage.getItem(TAGS_STORAGE_KEY);
  if (!stored) {
    saveTags(initialTags);
  }
};

