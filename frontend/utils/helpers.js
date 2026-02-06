export function getPassedTime(timeStamp, now) {
  let creationTime;
  if (typeof timeStamp === 'string' && !timeStamp.includes('Z') && !timeStamp.includes('+')) {
    // If it's an ISO-like string without timezone, replace space with T and add Z to force UTC
    creationTime = new Date(timeStamp.replace(' ', 'T') + 'Z');
  } else {
    creationTime = new Date(timeStamp);
  }

  // Fallback for invalid date
  if (isNaN(creationTime.getTime())) {
    creationTime = new Date(timeStamp);
  }

  const diffMs = Math.max(0, now - creationTime);

  const seconds = Math.floor(diffMs / 1000);
  const minutes = Math.floor(seconds / 60);
  const hours = Math.floor(minutes / 60);
  const days = Math.floor(hours / 24);
  const months = Math.floor(days / 30);
  const years = Math.floor(days / 365.25);
  if (years > 0) return `${years} year${years > 1 ? "s" : ""} ago`;
  if (months > 0) return `${months} month${months > 1 ? "s" : ""} ago`;
  if (days > 0) return `${days} day${days > 1 ? "s" : ""} ago`;
  if (hours > 0) return `${hours} hour${hours > 1 ? "s" : ""} ago`;
  if (minutes > 0) return `${minutes} minute${minutes > 1 ? "s" : ""} ago`;
  if (seconds > 0) return `${seconds} second${seconds > 1 ? "s" : ""} ago`;
  return "just now";
}

export function getMonthYear(timestamp) {
  const date = new Date(timestamp);
  const month = date.toLocaleString('default', { month: 'long' });
  const year = date.getFullYear();
  return `${month} ${year}`;
}