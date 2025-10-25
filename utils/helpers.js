export function getPassedTime(timeStamp, now){
    const creationTime = new Date(timeStamp);
    const diffMs = now - creationTime;  // result in milliseconds
    
    const seconds = Math.floor(diffMs / 1000);
    const minutes = Math.floor(seconds / 60);
    const hours = Math.floor(minutes / 60);
    const days = Math.floor(hours / 24);
    const months = Math.floor(days / 30);
    const years = Math.floor(days / 365.25);
    if (years > 0) return `${years} year${years > 1 ? "s": ""} ago`;
    if (months > 0) return `${months} month${months > 1 ? "s": ""} ago`;
    if (days > 0) return `${days} day${days > 1 ? "s" : ""} ago`;
    if (hours > 0) return `${hours} hour${hours > 1 ? "s" : ""} ago`;
    if (minutes > 0) return `${minutes} minute${minutes > 1 ? "s" : ""} ago`;
    return `${seconds} second${seconds > 1 ? "s" : ""} ago`;
}

export function getMonthYear(timestamp) {
  const date = new Date(timestamp);
  const month = date.toLocaleString('default', { month: 'long' }); //full form
  const year = date.getFullYear();
  return `${month} ${year}`;
}