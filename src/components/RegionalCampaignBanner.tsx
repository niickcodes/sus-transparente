import React from 'react';
import { CalendarDays, MapPin, Megaphone, Users } from 'lucide-react';
import { HEALTH_UNITS, REGIONAL_CAMPAIGNS } from '../data/mockData';

interface RegionalCampaignBannerProps {
  activeRegion: string;
  onChangeRegion?: (region: string) => void;
}

const REGIONS = Array.from(new Set(HEALTH_UNITS.map((u) => u.region)));

export const RegionalCampaignBanner: React.FC<RegionalCampaignBannerProps> = ({
  activeRegion,
  onChangeRegion,
}) => {
  const campaign =
    REGIONAL_CAMPAIGNS.find((c) => c.region === activeRegion) ?? REGIONAL_CAMPAIGNS[0];

  const accentBorder =
    campaign.category === 'dengue' ? 'border-l-amber-500' : 'border-l-teal-700';

  return (
    <section
      aria-label="Avisos de mutirões e campanhas da sua região"
      className={`rounded-lg border border-slate-200 border-l-4 ${accentBorder} bg-white overflow-hidden`}
    >
      <div className="grid grid-cols-1 lg:grid-cols-12 items-stretch">
        {/* Left: Compact Editorial Content */}
        <div className="lg:col-span-8 p-5 sm:p-6 flex flex-col justify-between gap-3 order-2 lg:order-1">
          <div className="space-y-2">
            <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs sm:text-sm text-slate-600">
              <span className="inline-flex items-center gap-1.5 font-bold text-teal-800">
                <Megaphone className="h-4 w-4 text-teal-700" />
                {campaign.badgeLabel}
              </span>
              <span aria-hidden="true" className="text-slate-300">|</span>
              <span className="inline-flex items-center gap-1.5 font-semibold text-slate-800">
                <CalendarDays className="h-4 w-4 text-teal-700" />
                {campaign.dateLabel}
              </span>
              <span aria-hidden="true" className="text-slate-300">|</span>
              <span className="font-semibold text-slate-700">{campaign.region}</span>
            </div>

            <h3 className="text-lg font-bold text-slate-900 leading-snug">
              {campaign.title}
            </h3>

            <p className="text-sm text-slate-700 leading-relaxed">
              {campaign.description}
            </p>

            <div className="pt-1 flex flex-col sm:flex-row sm:flex-wrap gap-x-6 gap-y-1.5 text-xs sm:text-sm text-slate-700">
              <span className="inline-flex items-start gap-1.5">
                <MapPin className="h-4 w-4 text-teal-700 shrink-0 mt-0.5" />
                <span>
                  <strong className="text-slate-900">Onde:</strong> {campaign.location}
                </span>
              </span>
              <span className="inline-flex items-start gap-1.5">
                <Users className="h-4 w-4 text-teal-700 shrink-0 mt-0.5" />
                <span>
                  <strong className="text-slate-900">Público:</strong> {campaign.audience}
                </span>
              </span>
            </div>
          </div>

          {onChangeRegion && (
            <div className="pt-2.5 border-t border-slate-100 flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs sm:text-sm">
              <span className="font-semibold text-slate-600">
                Ver outra região:
              </span>
              {REGIONS.map((region) => {
                const isSelected = region === campaign.region;
                return (
                  <button
                    key={region}
                    type="button"
                    onClick={() => onChangeRegion(region)}
                    className={`cursor-pointer transition-colors ${
                      isSelected
                        ? 'font-bold text-teal-800 underline underline-offset-4'
                        : 'text-slate-600 hover:text-teal-800 hover:underline underline-offset-4'
                    }`}
                  >
                    {region}
                  </button>
                );
              })}
            </div>
          )}
        </div>

        {/* Right: Clean, Sober Photo */}
        <div className="lg:col-span-4 order-1 lg:order-2 min-h-[180px] lg:min-h-[210px] bg-slate-100">
          <img
            src={campaign.imageUrl}
            alt={campaign.imageAlt}
            className="h-full w-full object-cover"
            loading="lazy"
          />
        </div>
      </div>
    </section>
  );
};
