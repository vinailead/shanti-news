/**
 * Date and relative time formatting utilities for Shanti News
 * Guarantees clear display of today's 24-hour fresh news feeds.
 */

export function formatStoryDate(dateStr: string): string {
  try {
    const d = new Date(dateStr);
    if (isNaN(d.getTime())) return 'Today';
    
    // Check if it's today
    const now = new Date();
    const isSameDay = d.getDate() === now.getDate() && 
                      d.getMonth() === now.getMonth() && 
                      d.getFullYear() === now.getFullYear();

    const formattedDate = new Intl.DateTimeFormat('en-IN', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    }).format(d);

    return isSameDay ? `Today · ${formattedDate}` : formattedDate;
  } catch {
    return 'Today';
  }
}

export function formatStoryTimeAgo(dateStr: string): string {
  try {
    const d = new Date(dateStr);
    const now = new Date();
    const diffMs = now.getTime() - d.getTime();
    const diffMins = Math.max(1, Math.floor(diffMs / (1000 * 60)));
    const diffHours = Math.floor(diffMins / 60);

    if (diffMins < 60) {
      return `${diffMins}m ago`;
    } else if (diffHours < 24) {
      return `${diffHours}h ago`;
    } else {
      return '1d ago';
    }
  } catch {
    return 'Recently';
  }
}

export function formatStoryFullTimestamp(dateStr: string): string {
  try {
    const d = new Date(dateStr);
    const dateFormatted = new Intl.DateTimeFormat('en-IN', {
      weekday: 'short',
      day: 'numeric',
      month: 'short',
      year: 'numeric',
    }).format(d);

    const timeFormatted = new Intl.DateTimeFormat('en-IN', {
      hour: '2-digit',
      minute: '2-digit',
      hour12: true,
      timeZone: 'Asia/Kolkata',
    }).format(d);

    return `${dateFormatted} · ${timeFormatted} IST`;
  } catch {
    return 'Fresh 24h Feed';
  }
}

export function isWithin24Hours(dateStr: string): boolean {
  try {
    const d = new Date(dateStr);
    const diffMs = Date.now() - d.getTime();
    return diffMs <= 24 * 60 * 60 * 1000 && diffMs >= -60000;
  } catch {
    return true;
  }
}
