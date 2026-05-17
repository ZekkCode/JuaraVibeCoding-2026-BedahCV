"use client";

import { useLanguage } from '../LanguageProvider';

export default function TermsPage() {
  const { lang } = useLanguage();

  return (
    <div className="flex-grow px-margin-page py-stack-lg max-w-container-max mx-auto">
      <h1 className="font-display text-display text-primary mb-6">
        {lang === 'en' ? 'Terms & Conditions' : 'Syarat & Ketentuan'}
      </h1>
      <div className="prose dark:prose-invert max-w-none font-body-md text-on-surface-variant space-y-6">
        <p>
          {lang === 'en' 
            ? 'Welcome to CV Roast & Rescue. By using our website, you agree to these Terms and Conditions. Please read them carefully.' 
            : 'Selamat datang di Bedah & Solusi CV. Dengan menggunakan situs web kami, Anda menyetujui Syarat dan Ketentuan ini. Mohon baca dengan saksama.'}
        </p>
        <div>
          <h2 className="font-h3 text-h3 text-primary mb-2">
            {lang === 'en' ? 'Use of Service' : 'Penggunaan Layanan'}
          </h2>
          <p>
            {lang === 'en' 
              ? 'Our service is designed to provide constructive feedback on your CV. You agree to use the service only for lawful purposes and in a way that does not infringe the rights of others.' 
              : 'Layanan kami dirancang untuk memberikan masukan konstruktif pada CV Anda. Anda setuju untuk menggunakan layanan ini hanya untuk tujuan yang sah dan dengan cara yang tidak melanggar hak orang lain.'}
          </p>
        </div>
        <div>
          <h2 className="font-h3 text-h3 text-primary mb-2">
            {lang === 'en' ? 'Disclaimer' : 'Penafian'}
          </h2>
          <p>
            {lang === 'en' 
              ? 'The feedback provided by our AI is for informational purposes only. We do not guarantee employment or specific results from using our service. You are solely responsible for how you use the feedback.' 
              : 'Masukan yang diberikan oleh AI kami hanya untuk tujuan informasi. Kami tidak menjamin pekerjaan atau hasil spesifik apa pun dari penggunaan layanan kami. Anda sepenuhnya bertanggung jawab atas bagaimana Anda menggunakan masukan tersebut.'}
          </p>
        </div>
        <div>
          <h2 className="font-h3 text-h3 text-primary mb-2">
            {lang === 'en' ? 'Changes to Terms' : 'Perubahan Syarat'}
          </h2>
          <p>
            {lang === 'en' 
              ? 'We reserve the right to modify these terms at any time. Your continued use of the service constitutes acceptance of those changes.' 
              : 'Kami berhak untuk mengubah syarat-syarat ini kapan saja. Penggunaan layanan yang berkelanjutan oleh Anda merupakan penerimaan atas perubahan tersebut.'}
          </p>
        </div>
      </div>
    </div>
  );
}
