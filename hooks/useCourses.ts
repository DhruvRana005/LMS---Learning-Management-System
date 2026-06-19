import { useState, useEffect } from 'react';
import { Course } from '@/types';

export function useCourses(limit?: number) {
  const [courses, setCourses] = useState<Course[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    async function fetchCourses() {
      try {
        const res = await fetch('/api/courses');
        if (!res.ok) throw new Error('Failed to fetch courses');
        const result = await res.json();
        
        if (result.success && Array.isArray(result.data)) {
          setCourses(limit ? result.data.slice(0, limit) : result.data);
        }
      } catch (err: any) {
        console.error('Course fetch error:', err);
        setError(err.message);
      } finally {
        setLoading(false);
      }
    }
    fetchCourses();
  }, [limit]);

  return { courses, loading, error };
}
