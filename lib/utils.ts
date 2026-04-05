import { clsx, type ClassValue } from 'clsx';

export function cn(...inputs: ClassValue[]) {
  return clsx(inputs);
}

export function htmlToText(html: string): string {
  return html
    .replace(/<h[1-6][^>]*>/gi, '\n### ')
    .replace(/<\/h[1-6]>/gi, '\n')
    .replace(/<li[^>]*>/gi, '\n• ')
    .replace(/<\/li>/gi, '')
    .replace(/<p[^>]*>/gi, '\n')
    .replace(/<\/p>/gi, '\n')
    .replace(/<br\s*\/?>/gi, '\n')
    .replace(/<[^>]+>/g, '')
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&nbsp;/g, ' ')
    .replace(/&mdash;/g, '—')
    .replace(/&quot;/g, '"')
    .replace(/\n{3,}/g, '\n\n')
    .trim();
}

export function getScoreColor(score: number): string {
  if (score >= 80) return '#43e97b';
  if (score >= 65) return '#6c63ff';
  if (score >= 50) return '#f7971e';
  return '#ff6584';
}

export function getScoreLabel(score: number): string {
  if (score >= 80) return 'Excellent';
  if (score >= 65) return 'Good';
  if (score >= 50) return 'Fair';
  return 'Low';
}

export function getCompanyColor(name: string): string {
  const colors = ['#6c63ff', '#ff6584', '#43e97b', '#f7971e', '#26c9e0', '#ff9f43'];
  return colors[name.charCodeAt(0) % colors.length];
}

export function timeAgo(dateStr: string): string {
  const diff = Date.now() - new Date(dateStr).getTime();
  const days = Math.floor(diff / 86400000);
  if (days === 0) return 'Today';
  if (days === 1) return 'Yesterday';
  if (days < 7) return `${days}d ago`;
  if (days < 30) return `${Math.floor(days / 7)}w ago`;
  return `${Math.floor(days / 30)}mo ago`;
}

export function formatNumber(n: number): string {
  if (n >= 1000) return `${(n / 1000).toFixed(1)}k`;
  return String(n);
}

export function sanitizeHtml(html: string): string {
  // First decode HTML entities
  const textarea = document.createElement('textarea');
  textarea.innerHTML = html;
  const decodedHtml = textarea.value;
  
  const allowedTags = ['p', 'h1', 'h2', 'h3', 'h4', 'h5', 'h6', 'li', 'ul', 'ol', 'strong', 'em', 'a', 'br', 'b', 'i', 'div', 'span', 'u'];
  const allowedAttrs = ['href', 'target', 'rel', 'data-target-href', 'class'];
  
  // Create a temporary element to parse HTML
  const div = document.createElement('div');
  div.innerHTML = decodedHtml;
  
  // Function to check if tag is allowed
  const isAllowed = (tag: string) => allowedTags.includes(tag.toLowerCase());
  
  // Recursively clean elements
  const clean = (element: Element): void => {
    for (let i = element.children.length - 1; i >= 0; i--) {
      const child = element.children[i];
      const tagName = child.tagName.toLowerCase();
      
      if (!isAllowed(tagName)) {
        // Replace disallowed element with its content
        while (child.firstChild) {
          element.insertBefore(child.firstChild, child);
        }
        element.removeChild(child);
      } else {
        // Keep only allowed attributes
        const attrs = Array.from(child.attributes);
        attrs.forEach(attr => {
          if (!allowedAttrs.includes(attr.name) || attr.name.startsWith('on')) {
            child.removeAttribute(attr.name);
          }
        });
        
        // For links, ensure safe target
        if (tagName === 'a') {
          child.setAttribute('rel', 'noopener noreferrer');
        }
        
        clean(child);
      }
    }
  };
  
  clean(div);
  return div.innerHTML;
}
