export const filterGroups = (groups, query) => {
    if (!query) return groups;

    const lowerQuery = query.toLowerCase().trim();

    return groups.filter(group => {
        const titleMatch = group.title?.toLowerCase().includes(lowerQuery);
        const descMatch = group.description?.toLowerCase().includes(lowerQuery);
        const locationMatch = group.location?.toLowerCase().includes(lowerQuery);

        // Check tags (handle both array and string case for robustness)
        let tagsMatch = false;
        if (Array.isArray(group.tags)) {
            tagsMatch = group.tags.some(tag => tag.toLowerCase().includes(lowerQuery));
        } else if (typeof group.tags === 'string') {
            tagsMatch = group.tags.toLowerCase().includes(lowerQuery);
        }

        return titleMatch || descMatch || locationMatch || tagsMatch;
    });
};
