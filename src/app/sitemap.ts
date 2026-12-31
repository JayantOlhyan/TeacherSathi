import type {MetadataRoute} from 'next';
import {publicPages} from '@/lib/publicPages';

export default function sitemap(): MetadataRoute.Sitemap {
  return publicPages.flatMap(({path, hindi, ...fields}) => {
    const paths = hindi ? [path || '/', '/hi' + path] : [path || '/'];
    return paths.map(route => ({url: 'https://teacher-sathi.online' + route, ...fields}));
  });
}
