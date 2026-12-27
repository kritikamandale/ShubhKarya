import './account.css';
import Image from 'next/image';
import { Logo } from '@/components/layout/Brand';
export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <main className="auth-screen">
      <aside>
        <div className="relative h-full">
          <Image
            sizes="(max-width:850px) 100vw, 50vw"
            src="/images/occasions/jharokha.webp"
            alt="Marigold garlands at a haveli at sunset"
            fill
            priority
            className="object-cover"
          />
        </div>
      </aside>
      <section className="auth-box">
        <Logo />
        {children}
      </section>
    </main>
  );
}
