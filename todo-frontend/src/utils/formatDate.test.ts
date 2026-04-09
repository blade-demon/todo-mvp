import { describe, it, expect } from 'vitest';
import { formatRelativeTime } from './formatDate';

describe('formatRelativeTime', () => {
  it('should return "刚刚" for dates less than 1 minute ago', () => {
    const now = new Date();
    const result = formatRelativeTime(now.toISOString());
    expect(result).toBe('刚刚');
  });

  it('should return minutes for dates less than 1 hour ago', () => {
    const date = new Date(Date.now() - 5 * 60 * 1000);
    const result = formatRelativeTime(date.toISOString());
    expect(result).toBe('5 分钟前');
  });

  it('should return hours for dates less than 24 hours ago', () => {
    const date = new Date(Date.now() - 3 * 60 * 60 * 1000);
    const result = formatRelativeTime(date.toISOString());
    expect(result).toBe('3 小时前');
  });

  it('should return days for dates less than 7 days ago', () => {
    const date = new Date(Date.now() - 2 * 24 * 60 * 60 * 1000);
    const result = formatRelativeTime(date.toISOString());
    expect(result).toBe('2 天前');
  });

  it('should return ISO date for dates more than 7 days ago', () => {
    const date = new Date(Date.now() - 10 * 24 * 60 * 60 * 1000);
    const result = formatRelativeTime(date.toISOString());
    expect(result).toMatch(/^\d{4}-\d{2}-\d{2}$/);
  });
});
