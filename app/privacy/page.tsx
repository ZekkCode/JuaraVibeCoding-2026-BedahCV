"use client";

import { useLanguage } from '../LanguageProvider';

export default function PrivacyPage() {
  const { lang } = useLanguage();

  return (
    <div className="flex-grow px-margin-page py-stack-lg max-w-container-max mx-auto">
      <h1 className="font-display text-display text-primary mb-6">
        {lang === 'en' ? 'Privacy Policy' : 'Kebijakan Privasi'}
      </h1>
      <div className="prose dark:prose-invert max-w-none font-body-md text-on-surface-variant space-y-6">
        <p>
          {lang === 'en' 
            ? 'At CV Roast & Rescue, we take your privacy seriously. This Privacy Policy outlines how we collect, use, and protect your personal information.' 
            : 'Di Bedah & Solusi CV, kami sangat menjaga privasi Anda. Kebijakan Privasi ini menguraikan bagaimana kami mengumpulkan, menggunakan, dan melindungi informasi pribadi Anda.'}
        </p>
        <div>
          <h2 className="font-h3 text-h3 text-primary mb-2">
            {lang === 'en' ? 'Information We Collect' : 'Informasi yang Kami Kumpulkan'}
          </h2>
          <p>
            {lang === 'en' 
              ? 'When you use our service, you upload your CV/resume. We process this document to provide feedback. We do not use your personal data for any other purposes or sell it to third parties.' 
              : 'Saat Anda menggunakan layanan kami, Anda mengunggah CV/resume Anda. Kami memproses dokumen ini untuk memberikan masukan. Kami tidak menggunakan data pribadi Anda untuk tujuan lain apa pun atau menjualnya ke pihak ketiga.'}
          </p>
        </div>
        <div>
          <h2 className="font-h3 text-h3 text-primary mb-2">
            {lang === 'en' ? 'Data Security and Deletion' : 'Keamanan dan Penghapusan Data'}
          </h2>
          <p>
            {lang === 'en' 
              ? 'Your data is encrypted and securely stored. You have full control over your data and can directly delete your roast history at any time from your dashboard.' 
              : 'Data Anda dienkripsi dan disimpan dengan aman. Anda memiliki kendali penuh atas data Anda dan dapat menghapus riwayat roast Anda secara langsung kapan saja melalui dasbor Anda.'}
          </p>
        </div>
        <div>
          <h2 className="font-h3 text-h3 text-primary mb-2">
            {lang === 'en' ? 'Contact Us' : 'Hubungi Kami'}
          </h2>
          <p>
            {lang === 'en' 
              ? 'If you have any questions about this Privacy Policy, please contact us at zakariamujur6@gmail.com.' 
              : 'Jika Anda memiliki pertanyaan tentang Kebijakan Privasi ini, silakan hubungi kami di zakariamujur6@gmail.com.'}
          </p>
        </div>
      </div>
    </div>
  );
}
