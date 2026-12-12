import { useState } from 'react';
import { ArrowRight } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { ABOUT_TEAM_IMAGE_URL } from '../data/defaults';

export function AboutPage() {
  const { settings, navigate } = useApp();
  const [imgFailed, setImgFailed] = useState(false);

  return (
    <div className="bg-slate-50">
      {/* Header & Corporate Background */}
      <section className="bg-white border-b border-slate-200 py-16 lg:py-20">
        <div className="max-w-7xl mx-auto px-6 space-y-10">
          <div className="max-w-3xl space-y-4">
            <div className="text-xs font-medium text-blue-700">About {settings.companyName}</div>
            <h1 className="font-display text-3xl sm:text-5xl font-bold text-slate-900 tracking-tight text-balance">
              Institutional Capability Built on Accountability
            </h1>
            <p className="text-base sm:text-lg text-slate-600 leading-relaxed">
              {settings.aboutBackground}
            </p>
          </div>

          {!imgFailed && (
            <div className="rounded-xl overflow-hidden border border-slate-200 bg-slate-100">
              <img
                src={ABOUT_TEAM_IMAGE_URL}
                alt={`${settings.companyName} Executive Leadership`}
                referrerPolicy="no-referrer"
                onError={() => setImgFailed(true)}
                className="w-full aspect-[16/9] max-h-[460px] object-cover"
              />
            </div>
          )}
        </div>
      </section>

      {/* Mission & Vision */}
      <section className="py-16 border-b border-slate-200 bg-slate-50">
        <div className="max-w-7xl mx-auto px-6 grid grid-cols-1 md:grid-cols-2 gap-8">
          <div className="bg-white border border-slate-200 rounded-xl p-8 space-y-3">
            <div className="text-xs font-medium text-blue-700">Our Mission</div>
            <h2 className="font-display text-2xl font-bold text-slate-900">
              Honest Pricing for Buyers &amp; Sellers
            </h2>
            <p className="text-sm sm:text-base text-slate-600 leading-relaxed">
              {settings.mission}
            </p>
          </div>
          <div className="bg-white border border-slate-200 rounded-xl p-8 space-y-3">
            <div className="text-xs font-medium text-blue-700">Our Vision</div>
            <h2 className="font-display text-2xl font-bold text-slate-900">
              Preserving Physical Gaming Across Generations
            </h2>
            <p className="text-sm sm:text-base text-slate-600 leading-relaxed">
              {settings.vision}
            </p>
          </div>
        </div>
      </section>

      {/* Goals & Objectives + Core Values */}
      <section className="py-16 border-b border-slate-200 bg-white">
        <div className="max-w-7xl mx-auto px-6 grid grid-cols-1 lg:grid-cols-12 gap-12">
          <div className="lg:col-span-5 space-y-6">
            <div className="space-y-2">
              <div className="text-xs font-medium text-blue-700">Store Commitments</div>
              <h2 className="font-display text-2xl font-bold text-slate-900">
                Goals &amp; Objectives
              </h2>
            </div>
            <ol className="space-y-4">
              {settings.goals.map((goal, idx) => (
                <li
                  key={goal}
                  className="flex items-start gap-4 pb-4 border-b border-slate-100 last:border-b-0"
                >
                  <span className="font-mono text-sm font-semibold text-blue-700 tabular-nums mt-0.5">
                    {String(idx + 1).padStart(2, '0')}
                  </span>
                  <span className="text-sm text-slate-700 leading-relaxed">{goal}</span>
                </li>
              ))}
            </ol>
          </div>

          <div className="lg:col-span-7 space-y-6">
            <div className="space-y-2">
              <div className="text-xs font-medium text-blue-700">Exchange Standards</div>
              <h2 className="font-display text-2xl font-bold text-slate-900">Our Core Values</h2>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
              {settings.coreValues.map((val) => (
                <div
                  key={val.title}
                  className="bg-slate-50 border border-slate-200 rounded-xl p-6 space-y-2"
                >
                  <h3 className="font-display text-base font-semibold text-slate-900">
                    {val.title}
                  </h3>
                  <p className="text-sm text-slate-600 leading-relaxed">{val.description}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Management Team */}
      <section className="py-16 border-b border-slate-200 bg-slate-50">
        <div className="max-w-7xl mx-auto px-6 space-y-10">
          <div className="max-w-2xl space-y-2">
            <div className="text-xs font-medium text-blue-700">In-Store Buyers &amp; Techs</div>
            <h2 className="font-display text-2xl sm:text-3xl font-bold text-slate-900">
              Meet Our Store Team
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {settings.teamMembers.map((member) => {
              const initials = member.name
                .split(' ')
                .map((n) => n[0])
                .slice(0, 2)
                .join('')
                .toUpperCase();
              return (
                <div
                  key={member.name}
                  className="bg-white border border-slate-200 rounded-xl p-6 space-y-4"
                >
                  <div className="w-12 h-12 rounded-lg bg-slate-900 text-white font-display font-bold flex items-center justify-center text-sm">
                    {initials}
                  </div>
                  <div className="space-y-1">
                    <h3 className="font-display text-base font-semibold text-slate-900">
                      {member.name}
                    </h3>
                    <div className="text-xs font-medium text-blue-700">{member.role}</div>
                    <div className="text-xs text-slate-500">{member.division}</div>
                  </div>
                  <p className="text-sm text-slate-600 leading-relaxed">{member.bio}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Company Achievements */}
      <section className="py-16 bg-white">
        <div className="max-w-7xl mx-auto px-6 space-y-10">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div className="space-y-2">
              <div className="text-xs font-medium text-blue-700">Track Record</div>
              <h2 className="font-display text-2xl sm:text-3xl font-bold text-slate-900">
                Store Milestones
              </h2>
            </div>
            <button
              type="button"
              onClick={() => navigate('enquiry')}
              className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold text-white bg-slate-900 rounded-lg hover:bg-blue-700 transition-colors cursor-pointer"
            >
              <span>Buy or Sell With Us</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {settings.achievements.map((ach) => (
              <div
                key={ach.title}
                className="border border-slate-200 rounded-xl p-6 space-y-3 bg-slate-50"
              >
                <div className="flex items-center justify-between text-xs text-slate-500">
                  <span className="font-mono tabular-nums">{ach.year}</span>
                  <span className="font-mono font-semibold text-slate-900 tabular-nums">
                    {ach.metric}
                  </span>
                </div>
                <h3 className="font-display text-base font-semibold text-slate-900">
                  {ach.title}
                </h3>
                <p className="text-sm text-slate-600 leading-relaxed">{ach.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
