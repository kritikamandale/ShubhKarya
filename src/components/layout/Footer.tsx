import { SiteLink as Link } from './SiteLink';
import { ArrowRight } from 'lucide-react';
import { Logo, Lotus } from './Brand';
import { footerGroups } from './navigation';
import { Reveal } from '../home/Interactions';
import { FooterGroup } from './FooterGroup';
import './footer.css';

export function Footer() {
  return (
    <div className="site-ending">
      <section className="sk-final">
        <Reveal>
          <div className="ornament">
            <Lotus />
          </div>
          <h2>
            Every Beautiful Celebration Begins with a <em>Thoughtful Plan.</em>
          </h2>
          <p>Bring your people, plans and celebration together with ShubhKarya.</p>
          <div className="flex flex-wrap justify-center gap-3">
            <Link className="sk-btn" href="/host/events/new">
              Start Planning <ArrowRight size={18} />
            </Link>
            <Link className="sk-btn outline-btn" href="/#occasions">
              Explore Celebrations
            </Link>
          </div>
        </Reveal>
      </section>
      <footer className="sk-footer">
        <div className="footer-columns">
          <div>
            <Logo />
            <p>
              Bringing India’s celebrations, traditions and people together. Discover, plan and
              manage every special occasion with ShubhKarya.
            </p>
          </div>
          {Object.entries(footerGroups).map(([title, items]) => (
            <FooterGroup key={title} title={title}>
              {items.map(([label, url]) => (
                <Link key={url} href={url}>
                  {label}
                </Link>
              ))}
            </FooterGroup>
          ))}
        </div>
        <div className="ornament">
          <Lotus />
        </div>
        <small>© {new Date().getFullYear()} ShubhKarya. All rights reserved.</small>
      </footer>
    </div>
  );
}
