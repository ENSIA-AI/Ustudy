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

const normalizeValue = (value) => (value || '').toString().toLowerCase().trim();

const convertToMinutes = (hour, minute, amPm) => {
  if (hour === '' || amPm === '' || hour === null || hour === undefined) return null;
  let parsedHour = parseInt(hour, 10);
  if (Number.isNaN(parsedHour)) return null;
  const parsedMinute = minute === '' || minute === null || minute === undefined
    ? 0
    : parseInt(minute, 10) || 0;
  parsedHour = parsedHour % 12;
  const period = (amPm || 'AM').toUpperCase();
  if (period === 'PM') {
    parsedHour += 12;
  }
  if (period === 'AM' && parsedHour === 12) {
    parsedHour = 0;
  }
  return parsedHour * 60 + parsedMinute;
};

const getGroupStartMinutes = (group) => {
  const schedule = group?.schedule || {};
  if (
    schedule.startHour !== undefined &&
    schedule.startAmPm
  ) {
    const hour = typeof schedule.startHour === 'string'
      ? schedule.startHour
      : schedule.startHour?.toString();
    const minute = schedule.startMinute ?? 0;
    return convertToMinutes(hour, minute, schedule.startAmPm);
  }

  if (typeof schedule.time === 'string') {
    const match = schedule.time.match(/(\d{1,2})(?::(\d{2}))?\s*(AM|PM)/i);
    if (match) {
      const hour = match[1];
      const minute = match[2] || 0;
      const amPm = match[3];
      return convertToMinutes(hour, minute, amPm);
    }
  }

  return null;
};

/**
 * Apply structured filters (locations, tags, days, rating, time of day)
 */
export const applyGroupFilters = (groups, filters = {}) => {
  if (!filters || typeof filters !== 'object') {
    return groups;
  }

  const {
    tags = [],
    days = [],
    minRating = '',
    maxRating = '',
    timeRange = {}
  } = filters;

  const normalizedTags = tags.map(normalizeValue).filter(Boolean);
  const normalizedDays = days.map(normalizeValue).filter(Boolean);
  const minRatingValue = minRating !== '' ? parseFloat(minRating) : null;
  const maxRatingValue = maxRating !== '' ? parseFloat(maxRating) : null;
  const hasTimeRange = Boolean(
    timeRange &&
    timeRange.startHour &&
    timeRange.startAmPm &&
    timeRange.endHour &&
    timeRange.endAmPm
  );
  const startMinutes = hasTimeRange
    ? convertToMinutes(timeRange.startHour, timeRange.startMinute, timeRange.startAmPm)
    : null;
  const endMinutes = hasTimeRange
    ? convertToMinutes(timeRange.endHour, timeRange.endMinute, timeRange.endAmPm)
    : null;
  const normalizedStart = hasTimeRange && startMinutes !== null ? startMinutes : null;
  const normalizedEnd = hasTimeRange && endMinutes !== null ? endMinutes : null;

  if (
    !normalizedTags.length &&
    !normalizedDays.length &&
    !minRatingValue &&
    !maxRatingValue &&
    !(normalizedStart !== null && normalizedEnd !== null)
  ) {
    return groups;
  }

  return groups.filter((group) => {
    if (normalizedTags.length) {
      const groupTags = Array.isArray(group.tags)
        ? group.tags.map(normalizeValue)
        : [];
      const hasMatchingTag = normalizedTags.some((tag) =>
        groupTags.includes(tag)
      );
      if (!hasMatchingTag) return false;
    }

    if (normalizedDays.length) {
      const groupDays = Array.isArray(group.schedule?.days)
        ? group.schedule.days.map(normalizeValue)
        : [];
      const hasMatchingDay = normalizedDays.some((day) =>
        groupDays.includes(day)
      );
      if (!hasMatchingDay) return false;
    }

    if (minRatingValue || maxRatingValue) {
      const rating = parseFloat(group.organizer?.rating ?? group.rating ?? 0);
      if (minRatingValue && rating < minRatingValue) return false;
      if (maxRatingValue && rating > maxRatingValue) return false;
    }

    if (normalizedStart !== null && normalizedEnd !== null) {
      const groupMinutes = getGroupStartMinutes(group);
      if (groupMinutes === null) return false;
      let rangeStart = normalizedStart;
      let rangeEnd = normalizedEnd;
      if (rangeEnd < rangeStart) {
        const temp = rangeStart;
        rangeStart = rangeEnd;
        rangeEnd = temp;
      }
      if (groupMinutes < rangeStart || groupMinutes > rangeEnd) {
        return false;
      }
    }

    return true;
  });
};
