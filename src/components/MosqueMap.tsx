import { useEffect, useState } from 'react';
import {
  APIProvider,
  APILoadingStatus,
  AdvancedMarker,
  InfoWindow,
  Map as GoogleMapView,
  Pin,
  useAdvancedMarkerRef,
  useApiLoadingStatus,
  useMapsLibrary,
} from '@vis.gl/react-google-maps';
import { ExternalLink, MapPin } from 'lucide-react';
import { useLanguage } from '../i18n/LanguageContext.tsx';
import type { OrganizationInfo } from '../types.ts';

interface ResolvedPlace {
  name: string;
  address: string;
  location: { lat: number; lng: number };
  mapsUri?: string;
}

function MosqueMapCanvas({ organization }: { organization: OrganizationInfo }) {
  const { t } = useLanguage();
  const placesLib = useMapsLibrary('places');
  const loadingStatus = useApiLoadingStatus();
  const [markerRef, marker] = useAdvancedMarkerRef();
  const [infoOpen, setInfoOpen] = useState(true);
  const [resolved, setResolved] = useState<ResolvedPlace | null>(null);
  const [lookupState, setLookupState] = useState<'loading' | 'ready' | 'error'>('loading');

  useEffect(() => {
    if (!placesLib) return;
    let cancelled = false;

    async function lookupLocation() {
      setLookupState('loading');
      try {
        const queries = [
          "Mu'aath Ibnu Jabal (Rali) Jumma Pallivasal, Indhra Nagar, Ponnamaravathy, Tamil Nadu, India",
          'Ponnamaravathy, Tamil Nadu, India',
        ];

        for (const textQuery of queries) {
          const { places } = await placesLib!.Place.searchByText({
            textQuery,
            fields: ['displayName', 'formattedAddress', 'location', 'googleMapsURI'],
            maxResultCount: 1,
            region: 'in',
            language: 'en',
          });

          const first = places?.[0];
          if (first && first.location) {
            if (!cancelled) {
              setResolved({
                name: first.displayName || organization.mosqueName,
                address: first.formattedAddress || organization.location.fullAddress,
                location: {
                  lat: first.location.lat(),
                  lng: first.location.lng(),
                },
                mapsUri: first.googleMapsURI ?? undefined,
              });
              setLookupState('ready');
            }
            return;
          }
        }

        if (!cancelled) {
          setLookupState('error');
        }
      } catch (err: unknown) {
        const msg = err instanceof Error ? err.message : String(err);
        if (
          msg.includes('RESOURCE_EXHAUSTED') ||
          msg.includes('OVER_QUERY_LIMIT') ||
          msg.includes('429')
        ) {
          window.dispatchEvent(new CustomEvent('gmp-quota-exceeded'));
        }
        if (!cancelled) {
          setLookupState('error');
        }
      }
    }

    void lookupLocation();
    return () => {
      cancelled = true;
    };
  }, [placesLib, organization]);

  if (loadingStatus === APILoadingStatus.FAILED || loadingStatus === APILoadingStatus.AUTH_FAILURE) {
    return (
      <div className="h-[380px] rounded-xl border border-[#E7E2D8] bg-[#F7F4EE] flex flex-col items-center justify-center p-6 text-center">
        <MapPin className="w-8 h-8 text-[#14532D] mb-3" />
        <p className="font-serif text-lg font-medium text-[#1C1917]">{organization.mosqueName}</p>
        <p className="text-sm text-[#57534E] mt-1 max-w-md">{organization.location.fullAddress}</p>
        <a
          href="https://www.google.com/maps/search/?api=1&query=Mu%27aath+Ibnu+Jabal+Jumma+Pallivasal+Ponnamaravathy+Tamil+Nadu"
          target="_blank"
          rel="noopener noreferrer"
          className="mt-4 inline-flex items-center gap-2 px-4 py-2 text-sm font-medium text-white bg-[#14532D] rounded-lg hover:bg-[#166534] transition-colors"
        >
          {t.prayers.openInMaps}
          <ExternalLink className="w-4 h-4" />
        </a>
      </div>
    );
  }

  if (lookupState === 'loading' || !resolved) {
    return (
      <div className="h-[380px] rounded-xl border border-[#E7E2D8] bg-[#F7F4EE] flex flex-col items-center justify-center p-6 text-center">
        <p className="text-sm font-medium text-[#57534E]">
          {lookupState === 'error' ? t.prayers.mapUnavailable : t.prayers.locatingMap}
        </p>
        <a
          href="https://www.google.com/maps/search/?api=1&query=Indhra+Nagar+Ponnamaravathy+Tamil+Nadu+India"
          target="_blank"
          rel="noopener noreferrer"
          className="mt-3 inline-flex items-center gap-2 text-sm font-medium text-[#14532D] underline"
        >
          {t.prayers.openInMaps}
          <ExternalLink className="w-4 h-4" />
        </a>
      </div>
    );
  }

  const directionsHref =
    resolved.mapsUri ||
    `https://www.google.com/maps/dir/?api=1&destination=${resolved.location.lat},${resolved.location.lng}`;

  return (
    <div className="space-y-3">
      <div className="h-[380px] w-full rounded-xl overflow-hidden border border-[#E7E2D8] bg-[#EBE6DF]">
        <GoogleMapView
          mapId="DEMO_MAP_ID"
          defaultCenter={resolved.location}
          defaultZoom={15}
          gestureHandling="cooperative"
          internalUsageAttributionIds={['gmp_mcp_codeassist_v1_aistudio']}
          style={{ width: '100%', height: '100%' }}
        >
          <AdvancedMarker
            ref={markerRef}
            position={resolved.location}
            title={organization.mosqueName}
            onClick={() => setInfoOpen((prev) => !prev)}
          >
            <Pin background="#14532D" borderColor="#052E16" glyphColor="#FBF9F5" scale={1.15} />
          </AdvancedMarker>

          {infoOpen && marker && (
            <InfoWindow anchor={marker} maxWidth={260} onCloseClick={() => setInfoOpen(false)}>
              <div className="p-1 text-[#1C1917]">
                <p className="font-semibold text-sm leading-snug">{organization.mosqueName}</p>
                <p className="text-xs text-[#57534E] mt-1">
                  {organization.location.area}, {organization.location.city},{' '}
                  {organization.location.state}
                </p>
                <a
                  href={directionsHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 text-xs font-semibold text-[#14532D] underline mt-2"
                >
                  {t.prayers.getDirections}
                  <ExternalLink className="w-3 h-3" />
                </a>
              </div>
            </InfoWindow>
          )}
        </GoogleMapView>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3 text-xs text-[#57534E]">
        <span>
          {t.prayers.resolvedVia} · {resolved.address}
        </span>
        <a
          href={directionsHref}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1.5 font-medium text-[#14532D] hover:underline whitespace-nowrap shrink-0"
        >
          {t.prayers.openDirections}
          <ExternalLink className="w-3.5 h-3.5" />
        </a>
      </div>
    </div>
  );
}

export function MosqueMap({
  apiKey,
  organization,
}: {
  apiKey: string;
  organization: OrganizationInfo;
}) {
  const { t } = useLanguage();

  if (!apiKey) {
    return (
      <div className="h-[380px] rounded-xl border border-[#E7E2D8] bg-[#F7F4EE] flex flex-col items-center justify-center p-6 text-center">
        <MapPin className="w-8 h-8 text-[#14532D] mb-3" />
        <p className="font-serif text-lg font-medium text-[#1C1917]">{organization.mosqueName}</p>
        <p className="text-sm text-[#57534E] mt-1 max-w-md">{organization.location.fullAddress}</p>
        <a
          href="https://www.google.com/maps/search/?api=1&query=Mu%27aath+Ibnu+Jabal+Jumma+Pallivasal+Ponnamaravathy+Tamil+Nadu"
          target="_blank"
          rel="noopener noreferrer"
          className="mt-4 inline-flex items-center gap-2 px-4 py-2 text-sm font-medium text-white bg-[#14532D] rounded-lg hover:bg-[#166534] transition-colors"
        >
          {t.prayers.openInMaps}
          <ExternalLink className="w-4 h-4" />
        </a>
      </div>
    );
  }

  return (
    <APIProvider apiKey={apiKey} libraries={['marker', 'places']} language="en" region="IN">
      <MosqueMapCanvas organization={organization} />
    </APIProvider>
  );
}
