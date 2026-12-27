import Image from 'next/image';
import Link from 'next/link';
import { ArrowRight, CalendarDays, MapPin, Flower2, Store, Search, Ticket } from 'lucide-react';
import { occasions, services } from '@/lib/constants/occasions';
import { Lotus } from '../layout/Brand';
import { Reveal, Rail, Vendors } from './Interactions';
import { HowItWorks } from './HowItWorks';
function Hero() {
  return (
    <section className="sk-hero">
      <Image
        src="/images/hero/vivaah.webp"
        alt="Newlyweds in rose garlands beneath a marigold mandap"
        fill
        priority
        sizes="100vw"
      />
      <div className="hero-copy">
        <Reveal hero>
          <div className="eyebrow">
            <Lotus /> Har Shubh Avsar, Ab Aur Bhi Khaas
          </div>
          <h1>
            Every celebration
            <br />
            has a <em>story.</em>
          </h1>
          <p>
            Plan Indian weddings, family functions and festive gatherings. Find local vendors and
            track plans with your Event Pass.
          </p>
          <div className="flex flex-wrap gap-3">
            <Link className="sk-btn" href="/host/events/new">
              Start Planning <ArrowRight size={18} />
            </Link>
            <Link className="sk-btn outline-btn" href="/track-event">
              <Ticket size={18} /> Track Your Event
            </Link>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
function Discovery() {
  return (
    <form action="/vendors" className="discovery">
      <label>
        <Flower2 />
        Occasion
        <select name="occasion">
          <option value="">All occasions</option>
          {occasions.map((o) => (
            <option key={o.key} value={o.key}>
              {o.name}
            </option>
          ))}
        </select>
      </label>
      <label>
        <MapPin />
        City
        <input name="city" placeholder="Enter city" />
      </label>
      <label>
        <CalendarDays />
        Event date
        <input type="date" name="date" />
      </label>
      <label>
        <Store />
        Service
        <select name="category">
          <option value="">All services</option>
          {Object.entries(services).map(([key, label]) => (
            <option key={key} value={key}>
              {label}
            </option>
          ))}
        </select>
      </label>
      <button className="sk-btn">
        <Search size={19} /> Find Vendors
      </button>
    </form>
  );
}
export default function Home() {
  return (
    <div className="sk-light">
      <Hero />
      <Discovery />
      <section id="occasions" className="sk-wrap text-center">
        <div className="ornament">
          <Lotus />
        </div>
        <p className="eyebrow">Explore occasions</p>
        <h2>Traditions close to the heart</h2>
        <div className="flex gap-2 overflow-x-auto py-5">
          {occasions.map((o) => (
            <a key={o.key} className="chip" href={'#' + o.key}>
              {o.name.split(' ·')[0]}
            </a>
          ))}
        </div>
        {occasions.map((o, i) => (
          <Reveal key={o.key}>
            <article id={o.key} className={'story ' + (i % 2 ? 'reverse' : '')}>
              <div className="picture">
                <Image
                  src={o.photo}
                  alt={o.name + ' ceremony'}
                  width={758}
                  height={502}
                  sizes="(max-width:760px) 95vw, 46vw"
                />
              </div>
              <div>
                <p className="eyebrow">Celebration {String(i + 1).padStart(2, '0')}</p>
                <h2>{o.name}</h2>
                <em>{o.intro}</em>
                <p>{o.story}</p>
                <small>{o.services}</small>
                <Link href={'/host/events/new?occasion=' + o.key}>
                  Plan this occasion <ArrowRight size={17} />
                </Link>
              </div>
            </article>
          </Reveal>
        ))}
      </section>
      {[occasions.slice(0, 7), occasions.slice(7)].map((group, i) => (
        <Rail key={i} title={i ? 'Family favourites' : 'Featured celebrations'}>
          {group.map((o) => (
            <a href={'#' + o.key} key={o.key}>
              <Image src={o.photo} alt={o.name} width={758} height={502} />
              <h3>{o.name}</h3>
              <p>{o.intro}</p>Explore →
            </a>
          ))}
        </Rail>
      ))}
      <section className="sk-wrap">
        <p className="eyebrow">Vendor marketplace</p>
        <h2>Featured vendors</h2>
        <div className="my-7 flex flex-wrap gap-2">
          {Object.entries(services).map(([key, label]) => (
            <Link className="chip" key={key} href={'/vendors?category=' + key}>
              {label}
            </Link>
          ))}
        </div>
        <Vendors />
        <Link className="sk-btn mt-5" href="/vendors">
          Explore all vendors <ArrowRight />
        </Link>
      </section>
      <HowItWorks />
      <section className="sk-band">
        <div>
          <p className="eyebrow">ShubhKarya Event Pass</p>
          <h2>
            Your celebration.
            <br />
            One unique identity.
          </h2>
          <p>
            Every new event receives a permanent ID. Share milestones with family while keeping
            bookings, tasks and guest details in your private workspace.
          </p>
          <Link className="sk-btn" href="/host/events/new">
            Create Your Event
          </Link>{' '}
          <Link className="m-3 inline-block underline" href="/track-event">
            Track Existing Event
          </Link>
        </div>
        <div className="stationery">
          <Lotus />
          <p className="eyebrow">Sample · Event Pass</p>
          <h2>Asha &amp; Karan</h2>Vivaah · Jaipur
          <hr />
          SK-WED-••-••••••••
        </div>
      </section>
      <section className="sk-wrap max-w-3xl">
        <h2>Why choose ShubhKarya?</h2>
        <p className="my-6">
          Keep the guest list, seating, expenses and vendor conversations alongside the rituals that
          matter to your family. Ask the planning assistant for ideas when you need a starting
          point.
        </p>
        <h3>Frequently asked questions</h3>
        {[
          [
            'Can I plan several functions?',
            'Yes. Create a separate event for each date to keep budgets and guest lists independent.',
          ],
          [
            'Does a vendor search confirm availability?',
            'The date excludes confirmed and ongoing bookings. Ask for a quote to confirm availability and rates.',
          ],
          [
            'Can guests use my pass as an invitation?',
            'The pass tracks progress. Send individual invitations from Guests for RSVP and check-in.',
          ],
        ].map(([q, a]) => (
          <details key={q}>
            <summary>{q}</summary>
            {a}
          </details>
        ))}
      </section>
      <section className="sk-final">
        <h2>Let’s plan your next celebration.</h2>
        <Link className="sk-btn" href="/host/events/new">
          Start Planning <ArrowRight />
        </Link>
      </section>
    </div>
  );
}
