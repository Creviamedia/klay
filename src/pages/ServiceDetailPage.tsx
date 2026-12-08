import { useParams } from 'react-router-dom';
import { Clock3, CheckCircle2, BookOpen, ExternalLink } from 'lucide-react';
import { SERVICES } from '@/lib/data';
import { SERVICE_GUIDES } from '@/lib/service-guides';
import { getBlogPost } from '@/content/blog';
import { getBlogArticleRoute } from '@/lib/routes';
import { getOfficialSourcesForCategory } from '@/lib/blog-engine';
import { PageCTA, PageHero, FeatureList } from '@/components/sections/MarketingPages';
import { CornerCrosshairs } from '@/components/ui/CornerCrosshairs';
import { NumberedAccordion } from '@/components/ui/NumberedAccordion';
import { Link } from '@/components/ui/link';
import { NotFoundPage } from '@/pages/NotFoundPage';

export default function ServiceDetailPage() {
  const { slug = '' } = useParams<{ slug: string }>();
  const service = SERVICES.find((item) => item.slug === slug);
  if (!service) return <NotFoundPage />;

  const guide = SERVICE_GUIDES[service.slug];
  const relatedArticles = (guide?.relatedPostSlugs ?? [])
    .map((postSlug) => getBlogPost(postSlug))
    .filter((post): post is NonNullable<typeof post> => Boolean(post));
  const officialSources = getOfficialSourcesForCategory(service.title, service.slug, service.slug);

  return (
    <div className="bg-[#FBFBFB] text-[#0C2D48]">
      <PageHero eyebrow="UAE Business Services" title={service.title} description={service.short} />

      {guide && (
        <section className="border-b border-[#0C2D48]/10 bg-white py-6">
          <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 px-6 text-xs font-mono">
            <div className="flex items-center gap-2 text-[#0C2D48]">
              <Clock3 className="h-4 w-4 text-[#16A34A]" />
              <span>Typical Turnaround:</span>
              <strong className="font-semibold">{guide.turnaround}</strong>
            </div>
            <div className="text-[#0C2D48]/80">
              <span>Indicative Starting Cost:</span>{' '}
              <strong className="font-semibold text-[#0C2D48]">{guide.startingCostLabel}</strong>
            </div>
          </div>
        </section>
      )}

      <section className="py-16 sm:py-20 lg:py-24">
        <div className="mx-auto grid max-w-6xl gap-8 px-6 lg:grid-cols-[1.2fr_0.8fr]">
          <div className="relative border border-[#0C2D48]/10 bg-white p-7 sm:p-10 shadow-sm">
            <CornerCrosshairs />
            <h2 className="font-heading text-2xl font-semibold text-[#0C2D48]">
              About this service
            </h2>
            <p className="mt-4 leading-relaxed text-[#0C2D48]/80">{service.description}</p>
            {guide?.regulatoryOverview.map((paragraph) => (
              <p key={paragraph.slice(0, 32)} className="mt-4 leading-relaxed text-[#0C2D48]/80">
                {paragraph}
              </p>
            ))}

            <h3 className="mt-8 font-heading text-lg font-semibold text-[#0C2D48]">Key benefits</h3>
            <div className="mt-4">
              <FeatureList items={service.benefits} />
            </div>

            {guide && (
              <>
                <h3 className="mt-8 font-heading text-lg font-semibold text-[#0C2D48]">
                  Who this structure suits
                </h3>
                <ul className="mt-4 space-y-2.5 text-sm leading-relaxed text-[#0C2D48]/80">
                  {guide.idealFor.map((item) => (
                    <li key={item} className="flex items-start gap-2.5">
                      <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#16A34A]" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </>
            )}
          </div>

          <div className="relative border border-[#0C2D48]/10 bg-white p-7 sm:p-10 shadow-sm">
            <CornerCrosshairs />
            <h2 className="font-heading text-2xl font-semibold text-[#0C2D48]">
              Step-by-step execution &amp; timeline
            </h2>
            {guide ? (
              <ol className="mt-5 space-y-5">
                {guide.timeline.map((stage) => (
                  <li
                    key={stage.phase}
                    className="border-b border-[#0C2D48]/10 pb-4 last:border-b-0 last:pb-0"
                  >
                    <div className="flex items-center justify-between gap-2 font-mono text-xs">
                      <span className="font-semibold text-[#16A34A]">{stage.phase}</span>
                      <span className="rounded bg-[#0C2D48]/5 px-2 py-0.5 text-[#0C2D48]/75">
                        {stage.duration}
                      </span>
                    </div>
                    <p className="mt-2 text-sm leading-relaxed text-[#0C2D48]/80">
                      {stage.summary}
                    </p>
                  </li>
                ))}
              </ol>
            ) : (
              <ol className="mt-5 space-y-4">
                {service.process.map((step, index) => (
                  <li
                    key={step}
                    className="flex items-start gap-3 text-sm leading-relaxed text-[#0C2D48]/80"
                  >
                    <span className="flex h-6 w-6 flex-shrink-0 items-center justify-center bg-[#0C2D48] text-xs font-bold text-white">
                      {index + 1}
                    </span>
                    <span>{step}</span>
                  </li>
                ))}
              </ol>
            )}
          </div>
        </div>
      </section>

      {guide && (
        <section className="border-t border-[#0C2D48]/10 bg-white py-16 sm:py-20">
          <div className="mx-auto max-w-6xl px-6">
            <div className="relative border border-[#0C2D48]/10 bg-[#FAFBFD] p-7 sm:p-10 shadow-sm">
              <CornerCrosshairs />
              <h2 className="font-heading text-2xl font-semibold text-[#0C2D48]">
                Indicative Fee Breakdown (AED)
              </h2>
              <p className="mt-2 text-sm text-[#0C2D48]/70">
                Government fees, licence tiers, and visa costs vary by exact business activity and
                premises choice. Request an itemized written quotation prior to filing.
              </p>

              <div className="mt-6 overflow-x-auto">
                <table className="w-full border-collapse text-left text-sm">
                  <thead>
                    <tr className="border-b border-[#0C2D48]/15 font-mono text-xs uppercase tracking-wider text-[#0C2D48]/70">
                      <th className="py-3 pr-4">Cost Component</th>
                      <th className="py-3 pr-4">Indicative Range (AED)</th>
                      <th className="py-3">Scope &amp; Notes</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#0C2D48]/10">
                    {guide.feeBreakdown.map((row) => (
                      <tr key={row.item} className="align-top">
                        <td className="py-3.5 pr-4 font-semibold text-[#0C2D48]">{row.item}</td>
                        <td className="py-3.5 pr-4 whitespace-nowrap font-mono text-xs font-semibold text-[#16A34A]">
                          {row.indicativeAed}
                        </td>
                        <td className="py-3.5 text-[#0C2D48]/75">{row.notes}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </section>
      )}

      <section className="border-t border-[#0C2D48]/10 py-16 sm:py-20">
        <div className="mx-auto max-w-6xl px-6 space-y-8">
          <div className="relative border border-[#0C2D48]/10 bg-white p-7 sm:p-10 shadow-sm">
            <CornerCrosshairs />
            <h2 className="font-heading text-2xl font-semibold text-[#0C2D48]">
              Information to prepare
            </h2>
            <p className="mb-6 mt-2 text-sm text-[#0C2D48]/70">
              Requirements can vary by authority and application. These are common items to discuss
              during your consultation.
            </p>
            <FeatureList items={service.requirements} />
          </div>

          <div className="grid gap-8 lg:grid-cols-2">
            {relatedArticles.length > 0 && (
              <div className="border border-[#0C2D48]/10 bg-white p-7 shadow-sm">
                <h2 className="flex items-center gap-2 font-heading text-xl font-semibold text-[#0C2D48]">
                  <BookOpen className="h-5 w-5 text-[#16A34A]" />
                  Related Advisory Briefings
                </h2>
                <ul className="mt-4 space-y-3 text-sm">
                  {relatedArticles.map((article) => (
                    <li key={article.slug}>
                      <Link
                        href={getBlogArticleRoute(article.slug)}
                        className="font-medium text-[#0C2D48] underline decoration-[#16A34A]/50 underline-offset-4 hover:text-[#16A34A]"
                      >
                        {article.title}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            <div className="border border-[#0C2D48]/10 bg-white p-7 shadow-sm">
              <h2 className="flex items-center gap-2 font-heading text-xl font-semibold text-[#0C2D48]">
                <ExternalLink className="h-5 w-5 text-[#16A34A]" />
                Official UAE Authority Portals
              </h2>
              <p className="mt-1 text-xs text-[#0C2D48]/65">
                Verify current UAE federal laws, tax rules, and immigration criteria directly:
              </p>
              <ul className="mt-4 space-y-2.5 text-sm">
                {officialSources.map((src) => (
                  <li key={src.href}>
                    <a
                      href={src.href}
                      target="_blank"
                      rel="noreferrer"
                      className="text-[#0C2D48] underline decoration-[#0C2D48]/30 underline-offset-4 hover:text-[#16A34A]"
                    >
                      {src.label}
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </section>

      {guide && guide.faqs.length > 0 && (
        <section className="bg-[#05131F] py-16 text-white sm:py-20">
          <div className="mx-auto max-w-6xl px-6">
            <NumberedAccordion
              eyebrow="SERVICE FAQ"
              heading={`Frequently Asked Questions: ${service.title}`}
              subheading="Direct operational, cost, and compliance answers before you incorporate or file."
              items={guide.faqs.map((faq, idx) => ({
                number: String(idx + 1).padStart(2, '0'),
                question: faq.question,
                answer: faq.answer,
              }))}
            />
          </div>
        </section>
      )}

      <PageCTA title={`Discuss ${service.title}`} />
    </div>
  );
}
