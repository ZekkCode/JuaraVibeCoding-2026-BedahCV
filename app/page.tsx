"use client";

import { useLanguage } from './LanguageProvider';
import { useState, useRef } from 'react';
import { useRouter } from 'next/navigation';
import { useSharedFile } from './SharedFileContext';

export default function Home() {
  const { lang } = useLanguage();
  const router = useRouter();
  const { setSharedFile } = useSharedFile();
  const [isHovering, setIsHovering] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [errorError, setErrorError] = useState<string | null>(null);

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsHovering(false);
    const droppedFile = e.dataTransfer.files[0];
    if (droppedFile && (droppedFile.type === 'application/pdf' || droppedFile.type.startsWith('image/'))) {
      setSharedFile(droppedFile);
      router.push('/roast');
    } else {
      setErrorError(lang === 'en' ? 'Only PDF, PNG, JPG, or JPEG format is supported.' : 'Hanya mendukung format PDF, PNG, JPG, atau JPEG.');
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFile = e.target.files?.[0];
    if (selectedFile && (selectedFile.type === 'application/pdf' || selectedFile.type.startsWith('image/'))) {
      setSharedFile(selectedFile);
      router.push('/roast');
    } else if (selectedFile) {
      setErrorError(lang === 'en' ? 'Only PDF, PNG, JPG, or JPEG format is supported.' : 'Hanya mendukung format PDF, PNG, JPG, atau JPEG.');
    }
  };

  return (
    <div className="flex-grow">
      {/* Hero Section */}
      <section className="px-margin-page py-stack-lg max-w-container-max mx-auto flex flex-col md:flex-row items-center gap-stack-lg overflow-hidden">
        <div className="flex-1 space-y-stack-md" data-aos="fade-right">
          <h1 className="font-display text-display text-primary">
            {lang === 'en' ? 'Make Your CV Stand Out, Not Just a Formality.' : 'Bikin CV Kamu Stand Out, Bukan Cuma Formalitas.'}
          </h1>
          <p className="font-body-lg text-body-lg text-on-surface-variant max-w-xl">
            {lang === 'en' 
              ? 'We help dissect your CV so it catches the HRD\'s eye. Not just giving critique, but we fix it together so your career looks cooler.' 
              : 'Kami bantu bedah CV kamu biar lebih dilirik HRD. Bukan cuma sekadar kasih kritik, tapi kita benerin bareng biar karir kamu makin kece.'}
          </p>
          <div className="pt-stack-sm flex items-center gap-4">
            <button onClick={() => router.push('/roast')} className="bg-primary text-on-primary font-label-caps text-label-caps px-8 py-4 rounded-DEFAULT hover:opacity-80 transition-opacity">
              {lang === 'en' ? 'Try Free Now' : 'Coba Gratis Sekarang'}
            </button>
            <a href="#process" className="font-label-caps text-label-caps text-secondary hover:text-primary transition-colors">
              {lang === 'en' ? 'Or see how it works' : 'Atau lihat cara kerjanya'}
            </a>
          </div>
        </div>
        <div className="flex-1 w-full relative" data-aos="fade-left" data-aos-delay="200">
          <div 
            onDragOver={(e) => { e.preventDefault(); setIsHovering(true); }}
            onDragLeave={() => setIsHovering(false)}
            onDrop={handleDrop}
            className={`bg-surface-container-low border ${isHovering ? 'border-primary scale-[1.02]' : 'border-outline-variant'} rounded-lg p-stack-md ambient-shadow flex flex-col items-center justify-center min-h-[400px] text-center transition-all duration-300`}
          >
            <span className="material-symbols-outlined text-4xl text-primary mb-4" style={{ fontVariationSettings: "'FILL' 0" }}>upload_file</span>
            <h3 className="font-h3 text-h3 text-primary mb-2">
              {lang === 'en' ? 'Drop Your CV Here' : 'Tarik CV Kamu ke Sini'}
            </h3>
            <p className="font-body-md text-body-md text-on-surface-variant mb-6">
              {lang === 'en' ? 'PDF or DOCX allowed, max 5MB.' : 'Bisa PDF atau DOCX ya, maksimal 5MB.'}
            </p>
            {errorError && (
              <p className="text-error font-body-md mb-4">{errorError}</p>
            )}
            <input 
              type="file" 
              accept="application/pdf, image/png, image/jpeg, image/jpg" 
              className="hidden" 
              ref={fileInputRef}
              onChange={handleChange}
            />
            <button onClick={() => fileInputRef.current?.click()} className="border border-primary text-primary font-label-caps text-label-caps px-6 py-3 rounded-DEFAULT hover:bg-primary-container transition-colors cursor-pointer">
              {lang === 'en' ? 'Choose File' : 'Pilih File'}
            </button>
          </div>
        </div>
      </section>

      {/* Personas Section */}
      <section className="px-margin-page py-stack-lg bg-surface-container-low border-y border-outline-variant" id="personas">
        <div className="max-w-container-max mx-auto overflow-hidden">
          <div className="text-center mb-stack-lg" data-aos="fade-up">
            <h2 className="font-display text-display text-primary mb-4">
              {lang === 'en' ? 'Meet Our Curators' : 'Kenalan sama Tim Kurator Kami'}
            </h2>
            <p className="font-body-lg text-body-lg text-on-surface-variant max-w-2xl mx-auto">
              {lang === 'en' ? 'Not just robots, your CV will be read directly by cool people who are experienced in their fields.' : 'Bukan cuma robot, CV kamu bakal dibaca langsung sama orang-orang keren yang udah berpengalaman di bidangnya.'}
            </p>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-gutter">
            {/* Persona 1 */}
            <div className="bg-surface border border-outline-variant rounded-lg p-stack-md ambient-shadow flex flex-col items-center text-center" data-aos="zoom-in" data-aos-delay="100">
              <img alt="Potret profesional wanita eksekutif" className="w-32 h-32 rounded-full mb-6 object-cover grayscale" src="https://lh3.googleusercontent.com/aida-public/AB6AXuAntiWVJRsOT4912Fc44CKz8w56jHm1cGDl3Y54IpJ5ahJmoIo97y6sXFuHwpjapYLWWmFV8EZzCjyWq4i-lPnNujMybzw59WlpsgQQMZa2bf6s6jzJ6Iq3i8cK-csGedf4xS_PwiHh2RDjnfKDQRdTIJHau0cJE8a7lNicDEuW6FcWF4BMlsmgk8cgCkHlQY3IOgJP-CckYOPfxcc-9oaMOIz7ND87Yk-C5UuW8I91bPQN6R3XF-WRaluIirzzvybVazh9-8CGqPg" />
              <h3 className="font-h3 text-h3 text-primary mb-1">{lang === 'en' ? 'Ms. Executive' : 'Kak Eksekutif'}</h3>
              <p className="font-label-caps text-label-caps text-secondary mb-4 uppercase">{lang === 'en' ? 'Focus: Leadership & Managers' : 'Fokus: Pemimpin & Manajer'}</p>
              <p className="font-body-md text-body-md text-on-surface-variant">{lang === 'en' ? 'Will help you strategize so your CV shows huge vision and impact.' : 'Bakal bantu kamu nyusun strategi biar CV kamu kelihatan punya visi dan dampak yang gede.'}</p>
            </div>
            {/* Persona 2 */}
            <div className="bg-surface border border-outline-variant rounded-lg p-stack-md ambient-shadow flex flex-col items-center text-center" data-aos="zoom-in" data-aos-delay="200">
              <img alt="Potret profesional pria direktur" className="w-32 h-32 rounded-full mb-6 object-cover grayscale" src="https://lh3.googleusercontent.com/aida-public/AB6AXuCYMz8tFBvZJFzJvogaTkdIKPovq1WE8vpf_sMTxgAeLAtssB611-L2vIEw27567ByA6r2ekhjg4z1r9QHAoF8tw5jf1ExHs-KOa7d4Tu3gzESRakzB3EdsCwHi5amuEpgvl0TZkpRqHANxE9W4z4xkdSCfqtkDXrLN7d14aHxurJ1h-MQzparENVgOCzjfX3L2cCt2wSfIkUbAj5I-70MJBjCpDvsvEADx_hP9IlB2rFxViRDku-h-eIM6QUmUUCdYQE-fJYdQbcg" />
              <h3 className="font-h3 text-h3 text-primary mb-1">{lang === 'en' ? 'Mr. Innovator' : 'Kak Inovator'}</h3>
              <p className="font-label-caps text-label-caps text-secondary mb-4 uppercase">{lang === 'en' ? 'Focus: Tech & Design' : 'Fokus: Teknologi & Desain'}</p>
              <p className="font-body-md text-body-md text-on-surface-variant">{lang === 'en' ? 'Expert in making your portfolio stand out, especially for creative or tech fields.' : 'Ahlinya bikin portofolio kamu beda dari yang lain, terutama buat kamu yang di bidang kreatif atau tech.'}</p>
            </div>
            {/* Persona 3 */}
            <div className="bg-surface border border-outline-variant rounded-lg p-stack-md ambient-shadow flex flex-col items-center text-center" data-aos="zoom-in" data-aos-delay="300">
              <img alt="Potret profesional konsultan" className="w-32 h-32 rounded-full mb-6 object-cover grayscale" src="https://lh3.googleusercontent.com/aida-public/AB6AXuBzuNbQiJNqfz8tG1jQalORbcFWmQ33Op98eNRtNuMi49nXCw8EJv14ObFAVo9neh-o_yg1JBnCcMTzZy3oPXfLi9F5NjcNgYcbl5CTU52M7coEcfJIvoFM7jgotACHmzQpwA99nZvYcRheKlcrPKd_OL9yFUxSyeTd6A3ly_d-csYMxAfCtpn0zLmpSjZxeogF6BhmaeFUHR7cmKKHxU3FNtVusQ1TIkU-McuUYAqjdSoOzd6LFTPh6Hdpl0o0oHjsVYgm5BnuNAA" />
              <h3 className="font-h3 text-h3 text-primary mb-1">{lang === 'en' ? 'Mr. Analyst' : 'Kak Analis'}</h3>
              <p className="font-label-caps text-label-caps text-secondary mb-4 uppercase">{lang === 'en' ? 'Focus: Finance & Data' : 'Fokus: Keuangan & Data'}</p>
              <p className="font-body-md text-body-md text-on-surface-variant">{lang === 'en' ? 'The most detail-oriented with numbers. He ensures all your CV achievements are proven.' : 'Si paling detail soal angka. Dia bakal mastiin semua pencapaian kamu di CV terbukti nyata.'}</p>
            </div>
            {/* Persona 4 */}
            <div className="bg-surface border border-outline-variant rounded-lg p-stack-md ambient-shadow flex flex-col items-center text-center" data-aos="zoom-in" data-aos-delay="400">
              <img alt="Potret profesional HRD Umum" className="w-32 h-32 rounded-full mb-6 object-cover grayscale" src="https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&q=80&w=256&h=256" />
              <h3 className="font-h3 text-h3 text-primary mb-1">{lang === 'en' ? 'The Generalist' : 'Kak Generalis'}</h3>
              <p className="font-label-caps text-label-caps text-secondary mb-4 uppercase">{lang === 'en' ? 'Focus: General Industry' : 'Fokus: Umum & Lintas Bidang'}</p>
              <p className="font-body-md text-body-md text-on-surface-variant">{lang === 'en' ? 'Evaluates your CV from a standard HR perspective. Ensures it meets general industry standards.' : 'Menilai CV dari sudut pandang HRD umum. Pastiin semuanya rapi dan sesuai standar di industri apa pun.'}</p>
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="px-margin-page py-stack-lg max-w-container-max mx-auto overflow-hidden" id="process">
        <div className="text-center mb-stack-lg" data-aos="fade-up">
          <h2 className="font-display text-display text-primary mb-4">
            {lang === 'en' ? 'Why Use CV Roast & Rescue?' : 'Keunggulan & Output Kami'}
          </h2>
          <p className="font-body-lg text-body-lg text-on-surface-variant max-w-2xl mx-auto">
            {lang === 'en' 
              ? 'Discover the benefits of our AI-powered analysis and see what you will get to improve your career.' 
              : 'Temukan keunggulan analisis AI kami dan lihat apa yang akan kamu dapatkan untuk meningkatkan karirmu.'}
          </p>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-gutter">
          {/* Card 1 */}
          <div className="bg-surface border border-outline-variant rounded-lg p-stack-md ambient-shadow flex flex-col items-center text-center hover:border-primary transition-colors group" data-aos="fade-up" data-aos-delay="100">
            <div className="bg-primary-container p-4 rounded-full mb-4 group-hover:bg-primary transition-colors">
              <span className="material-symbols-outlined text-4xl text-on-primary-container group-hover:text-on-primary transition-colors" style={{ fontVariationSettings: "'FILL' 0" }}>bolt</span>
            </div>
            <h3 className="font-h3 text-h3 text-primary mb-2">
              {lang === 'en' ? 'Fast Analysis' : 'Analisis Cepat'}
            </h3>
            <p className="font-body-md text-body-md text-on-surface-variant">
              {lang === 'en' ? 'Get instant feedback on your CV in seconds.' : 'Dapatkan feedback instan untuk CV kamu dalam hitungan detik.'}
            </p>
          </div>
          {/* Card 2 */}
          <div className="bg-surface border border-outline-variant rounded-lg p-stack-md ambient-shadow flex flex-col items-center text-center hover:border-primary transition-colors group" data-aos="fade-up" data-aos-delay="200">
            <div className="bg-primary-container p-4 rounded-full mb-4 group-hover:bg-primary transition-colors">
              <span className="material-symbols-outlined text-4xl text-on-primary-container group-hover:text-on-primary transition-colors" style={{ fontVariationSettings: "'FILL' 0" }}>auto_awesome</span>
            </div>
            <h3 className="font-h3 text-h3 text-primary mb-2">
              {lang === 'en' ? 'Smart Review' : 'Review Cerdas'}
            </h3>
            <p className="font-body-md text-body-md text-on-surface-variant">
              {lang === 'en' ? 'Automatically identify errors and grammar issues.' : 'Otomatis mendeteksi kesalahan dan masalah tata bahasa.'}
            </p>
          </div>
          {/* Card 3 */}
          <div className="bg-surface border border-outline-variant rounded-lg p-stack-md ambient-shadow flex flex-col items-center text-center hover:border-primary transition-colors group" data-aos="fade-up" data-aos-delay="300">
            <div className="bg-primary-container p-4 rounded-full mb-4 group-hover:bg-primary transition-colors">
              <span className="material-symbols-outlined text-4xl text-on-primary-container group-hover:text-on-primary transition-colors" style={{ fontVariationSettings: "'FILL' 0" }}>psychology</span>
            </div>
            <h3 className="font-h3 text-h3 text-primary mb-2">
              {lang === 'en' ? 'STAR Method Formatting' : 'Format Metode STAR'}
            </h3>
            <p className="font-body-md text-body-md text-on-surface-variant">
              {lang === 'en' ? 'We rewrite your experiences into ready-to-use bullet points using the proven STAR (Situation, Task, Action, Result) method.' : 'Saran perbaikan akan ditulis ulang memakai metode STAR (Situation, Task, Action, Result) yang terbukti ampuh meloloskan kandidat.'}
            </p>
          </div>
          {/* Card 4 */}
          <div className="bg-surface border border-outline-variant rounded-lg p-stack-md ambient-shadow flex flex-col items-center text-center hover:border-primary transition-colors group" data-aos="fade-up" data-aos-delay="400">
            <div className="bg-primary-container p-4 rounded-full mb-4 group-hover:bg-primary transition-colors">
              <span className="material-symbols-outlined text-4xl text-on-primary-container group-hover:text-on-primary transition-colors" style={{ fontVariationSettings: "'FILL' 0" }}>score</span>
            </div>
            <h3 className="font-h3 text-h3 text-primary mb-2">
              {lang === 'en' ? 'ATS Scoring' : 'Skor ATS'}
            </h3>
            <p className="font-body-md text-body-md text-on-surface-variant">
              {lang === 'en' ? 'Know how well your CV matches the job description.' : 'Ketahui seberapa cocok CV kamu menembus filter ATS HRD.'}
            </p>
          </div>
        </div>
      </section>

      {/* Trust & Security Section */}
      <section className="px-margin-page py-stack-lg bg-surface-container-high border-t border-outline-variant text-center overflow-hidden" id="security">
        <div className="max-w-3xl mx-auto space-y-stack-md" data-aos="zoom-in">
          <span className="material-symbols-outlined text-5xl text-primary" style={{ fontVariationSettings: "'FILL' 0" }}>shield_lock</span>
          <h2 className="font-display text-h2 text-primary">{lang === 'en' ? 'Your Privacy is Safe With Us' : 'Privasi Kamu Aman Bareng Kita'}</h2>
          <p className="font-body-lg text-body-lg text-on-surface-variant">{lang === 'en' ? 'Don\'t worry, we won\'t share your CV. All your data is secure and encrypted. You have full control and can delete your roast history directly at any time. Your secrets are safe here.' : 'Tenang aja, CV kamu nggak bakal kita sebarin. Semua data kamu aman dan dienkripsi. Kamu punya kendali penuh dan bisa menghapus riwayat roast kamu secara langsung kapan aja. Rahasia kamu aman di sini.'}</p>
        </div>
      </section>

      {/* CTA Section */}
      <section className="px-margin-page py-stack-lg max-w-container-max mx-auto text-center border-t border-outline-variant overflow-hidden" data-aos="fade-up">
        <h2 className="font-display text-display text-primary mb-6">{lang === 'en' ? 'Ready to Upgrade Your Career?' : 'Siap Upgrade Karir Kamu?'}</h2>
        <p className="font-body-lg text-body-lg text-on-surface-variant mb-stack-md max-w-2xl mx-auto">{lang === 'en' ? 'Come on, don\'t let your CV be mediocre. Join thousands of people who have succeeded with us.' : 'Yuk, jangan biarkan CV kamu biasa-biasa aja. Gabung bareng ribuan orang yang udah sukses bareng kita.'}</p>
        <button onClick={() => window.scrollTo({top: 0, behavior: 'smooth'})} className="bg-primary text-on-primary font-label-caps text-label-caps px-10 py-5 rounded-DEFAULT hover:opacity-80 transition-opacity">{lang === 'en' ? 'Let\'s Start Now' : 'Ayo, Mulai Sekarang'}</button>
      </section>
    </div>
  );
}
