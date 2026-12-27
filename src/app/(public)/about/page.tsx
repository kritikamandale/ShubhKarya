import Link from 'next/link';
import Image from 'next/image';
export default function About() {
  return (
    <div className="sk-light">
      <article className="sk-wrap story">
        <Image
          src="/images/occasions/diya.webp"
          width={758}
          height={502}
          className="picture"
          alt="Brass diya among fresh roses"
        />
        <div>
          <p className="eyebrow">About ShubhKarya</p>
          <h1>A place for your family’s traditions</h1>
          <p>
            There’s always someone who knows when the priest will arrive, who needs a seat near the
            mandap and which sweets to order. We built ShubhKarya to help that person enjoy the
            celebration too.
          </p>
          <p>
            Plan rituals, invite guests and keep vendor quotes together. Your Event Pass lets family
            follow milestones without opening up the guest list or budget.
          </p>
          <Link href="/host/events/new">Start planning →</Link>
        </div>
      </article>
    </div>
  );
}
