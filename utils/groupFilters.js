// Utility functions for filtering groups

/**
 * Filter groups based on search query
 * Searches in: title, description, tags, location, skillLevel, organizer name
 */
export const filterGroups = (groups, searchQuery) => {
  if (!searchQuery || searchQuery.trim() === '') {
    return groups;
  }

  const query = searchQuery.toLowerCase().trim();

  return groups.filter(group => {
    // Search in title
    if (group.title?.toLowerCase().includes(query)) return true;
    
    // Search in description
    if (group.description?.toLowerCase().includes(query)) return true;
    
    // Search in location
    if (group.location?.toLowerCase().includes(query)) return true;
    
    // Search in skill level
    if (group.skillLevel?.toLowerCase().includes(query)) return true;
    
    // Search in organizer name
    if (group.organizer?.name?.toLowerCase().includes(query)) return true;
    
    // Search in tags
    if (Array.isArray(group.tags)) {
      const tagMatch = group.tags.some(tag => 
        tag.toLowerCase().includes(query)
      );
      if (tagMatch) return true;
    }
    
    // Search in schedule days
    if (Array.isArray(group.schedule?.days)) {
      const dayMatch = group.schedule.days.some(day => 
        day.toLowerCase().includes(query)
      );
      if (dayMatch) return true;
    }
    
    // Search in schedule time
    if (group.schedule?.time?.toLowerCase().includes(query)) return true;

    return false;
  });
};

