import type { TemplateId } from '../shared/config.js';
import type { PublicPharmacySiteData } from '../shared/types.js';
import { BUSINESS_LABELS } from '../shared/healthcare.js';

export function ClinicalProfilePage({ data, templateId }: { data: PublicPharmacySiteData; templateId: TemplateId }) {
  const { pharmacy: p, website } = data;
  const details = p.clinical;
  const type = details?.diagnosticType === 'IMAGING' ? 'Imaging Centre'
    : details?.diagnosticType === 'PATHOLOGY' ? 'Pathology Lab' : BUSINESS_LABELS[p.businessType ?? 'CLINIC'];
  const rates = p.rates?.filter(r => r.status === 'ACTIVE') ?? [];
  const address = [p.address.street, p.address.landmark, p.address.city, p.address.state, p.address.pincode].filter(Boolean).join(', ');
  const dark = templateId === 'dark-modern';
  const centered = ['classic-professional', 'premium-pharmacy', 'ayurveda-wellness'].includes(templateId);
  const split = ['corporate-healthcare', 'modern-clinical', 'green-healthcare'].includes(templateId);
  const panel = dark ? 'rounded-2xl border border-slate-700 bg-slate-900 p-6' : 'rounded-2xl border border-slate-200 bg-white p-6';
  return <div className={dark ? 'min-h-screen bg-slate-950 text-white' : 'min-h-screen bg-slate-50 text-slate-900'}>
    <div className="h-1.5" style={{ backgroundColor: website.primaryColor }} />
    <main className="mx-auto max-w-5xl px-4 py-8 space-y-6 break-words">
      <header className="flex flex-wrap items-center gap-4">
        {p.logoUrl && <img alt="" className="size-14 rounded-lg object-contain" src={p.logoUrl} />}
        <div className="flex-1"><p className="font-bold">{p.name}</p><p className="text-sm">{type}</p></div>
        {p.contact.phone && <a className="rounded-lg px-4 py-2 font-semibold text-white" style={{ backgroundColor: website.primaryColor }}
          href={'tel:' + p.contact.phone}>{p.contact.phone}</a>}
      </header>
      <div className={split ? 'grid gap-5 md:grid-cols-[2fr_1fr]' : 'space-y-5'}>
        <section className={panel + (centered ? ' text-center' : '')}>
          <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">{website.heroTitle || p.name || type}</h1>
          {website.heroSubtitle && <p className="mt-3 text-lg">{website.heroSubtitle}</p>}
          <p className="mt-5 text-xl font-semibold">{details?.practitioner || details?.modalities || details?.departments}</p>
          {details?.specialty && <p>{details.specialty}</p>}
          {details?.registrationNumber && <p className="mt-3 text-sm">Registration · {details.registrationNumber}</p>}
          {(website.aboutText || p.description) && <p className="mt-4">{website.aboutText || p.description}</p>}
        </section>
        <section className={panel}>
          <h2 className="text-lg font-bold">Contact</h2>
          <address className="mt-2 not-italic">{address}</address>
          {p.contact.email && <a className="mt-2 block underline" href={'mailto:' + p.contact.email}>{p.contact.email}</a>}
          {p.contact.whatsapp && <a className="mt-2 block underline" href={'https://wa.me/' + p.contact.whatsapp.replace(/\D/g, '').replace(/^(\d{10})$/, '91$1')}>WhatsApp</a>}
        </section>
      </div>
      {rates.length > 0 && <section className={panel}>
        <h2 className="text-xl font-bold">Service rates</h2>
        <ul className="mt-3 divide-y divide-slate-200">{rates.map((r, index) => (
          <li key={index} className="flex flex-wrap justify-between gap-3 py-3">
            <div><strong>{r.label}</strong>{r.localLabel && <p>{r.localLabel}</p>}</div>
            <div><strong>₹{r.price?.toLocaleString('en-IN')} / {r.unit}</strong><p className="text-sm">From {r.effectiveDate}</p></div>
          </li>
        ))}</ul>
      </section>}
    </main>
  </div>;
}
