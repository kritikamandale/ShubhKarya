import { notFound } from 'next/navigation';
import { publicVendor } from '@/lib/db/publicVendor';
import { pageMetadata } from '@/lib/seo';
import Content from './Content';

type Props = {params: Promise<{slug:string}>};
export async function generateMetadata({params}:Props) {
  const profile = await publicVendor((await params).slug).catch(()=>undefined);
  if (!profile) return { robots:{index:false,follow:false} };
  const { businessName, city, slug, category, tagline } = profile.vendor;
  return pageMetadata('/vendors/'+encodeURIComponent(slug), businessName+' in '+city,
    tagline || 'Explore '+businessName+' for '+category.replaceAll('_',' ')+' services in '+city+'.');
}

export default async function Page({params}:Props) {
  const {slug} = await params;
  const profile = await publicVendor(slug).catch(()=>undefined);
  if (profile === null) notFound();
  return <Content slug={slug} initial={profile ? JSON.parse(JSON.stringify(profile)) : undefined} />;
}
