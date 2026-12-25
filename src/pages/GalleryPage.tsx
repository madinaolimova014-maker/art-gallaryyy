import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { museumApi } from '../lib/api.ts';
import { ArtworkCarousel3D } from '../components/ArtworkCarousel3D.tsx';
import type { Artwork } from '../types.ts';

export function GalleryPage() {
  const [params] = useSearchParams();
  const [artworks, setArtworks] = useState<Artwork[]>([]);

  useEffect(() => {
    museumApi.listArtworks({ limit: 50 }).then((res) => {
      const slug = params.get('artwork');
      if (slug) {
        const idx = res.items.findIndex((a) => a.slug === slug || a.id === slug);
        if (idx > 0) {
          const ordered = [...res.items.slice(idx), ...res.items.slice(0, idx)];
          setArtworks(ordered);
          return;
        }
      }
      setArtworks(res.items);
    });
  }, [params]);

  return <ArtworkCarousel3D embedded initialArtworks={artworks} />;
}
