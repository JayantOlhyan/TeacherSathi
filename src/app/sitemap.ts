import type {MetadataRoute} from 'next';
import {publicPages} from '@/lib/publicPages';

export default function sitemap(): MetadataRoute.Sitemap {
  return publicPages.map(({path, ...fields}) => ({
    url: 'https://teacher-sathi.online' + (path || '/'),
    ...fields,
  }));
}
