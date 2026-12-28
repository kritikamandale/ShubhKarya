import Home from '@/components/home/Home';
import { origin, pageMetadata } from '@/lib/seo';
export const metadata = pageMetadata('/', 'Smart Event Management', 'Plan Indian weddings and family celebrations, find local vendors and follow your event milestones with ShubhKarya.');
export default function Page() {
  const graph = ['Organization','WebSite'].map(type => ({ '@type':type, name:'ShubhKarya', url:origin }));
  return <>{origin && <script type="application/ld+json" dangerouslySetInnerHTML={{__html: JSON.stringify({'@context':'https://schema.org','@graph':graph})}} />}<Home /></>;
}
