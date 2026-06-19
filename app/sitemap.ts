import { MetadataRoute } from 'next';
import dbConnect from '@/lib/mongodb';
import Course from '@/models/Course';

/**
 * DYNAMIC SITEMAP GENERATION
 * Automatically indexes all public courses for Google/Bing indexing.
 */

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const baseUrl = 'https://archhub.ebaaka.com';

  try {
    await dbConnect();
    const courses = await Course.find({}, '_id updatedAt').lean();

    const courseEntries = courses.map((course: any) => ({
      url: `${baseUrl}/courses/${course._id}`,
      lastModified: course.updatedAt || new Date(),
      changeFrequency: 'weekly' as const,
      priority: 0.8,
    }));

    return [
      {
        url: baseUrl,
        lastModified: new Date(),
        changeFrequency: 'daily',
        priority: 1,
      },
      ...courseEntries,
    ];
  } catch (error) {
    return [
      {
        url: baseUrl,
        lastModified: new Date(),
        changeFrequency: 'daily',
        priority: 1,
      },
    ];
  }
}
