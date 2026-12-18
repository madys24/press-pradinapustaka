import React, { useState } from 'react';
import { 
  Building2, Phone, Mail, Globe, MapPin, Handshake, ShieldCheck, 
  Award, Send, CheckCircle2, ChevronRight, Bookmark, Compass
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

export default function PublisherProfile() {
  const [formData, setFormData] = useState({ name: '', email: '', phone: '', msg: '' });
  const [submitted, setSubmitted] = useState(false);

  const handleSubmitContact = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.name || !formData.msg) return;
    setSubmitted(true);
    setTimeout(() => {
      setSubmitted(false);
      setFormData({ name: '', email: '', phone: '', msg: '' });
    }, 4000);
  };

  return (
    <div className="space-y-16">
      {/* Editorial Profile Banner */}
      <div className="relative rounded-3xl bg-emerald-950 overflow-hidden text-white p-8 md:p-12 shadow-xl border border-emerald-900">
        <div className="absolute -right-16 -top-16 w-80 h-80 bg-amber-400/15 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute -left-16 -bottom-16 w-80 h-80 bg-emerald-500/15 rounded-full blur-3xl pointer-events-none" />
        
        <div className="max-w-3xl space-y-6 relative">
          <span className="bg-amber-400/15 text-amber-300 font-mono text-[10px] font-bold tracking-widest px-3 py-1 rounded-full uppercase border border-amber-400/30 inline-block">
            SIAP MELAYANI SECEPAT 20 HARI
          </span>
          <h2 className="font-serif text-3xl md:text-5xl font-black tracking-tight leading-tight">
            Pradina Pustaka <br/>
            <span className="text-amber-400 font-serif">Penerbitan Akademik</span> Mitra Dosen & Mahasiswa
          </h2>
          <p className="text-emerald-100/85 font-light text-xs md:text-sm leading-relaxed">
            Terdaftar resmi sebagai anggota IKAPI (Ikatan Penerbit Indonesia) Pusat dan IKAPI Jawa Tengah dengan Nomor Anggota 236/JTE/2022. Pradina Pustaka berkomitmen memfasilitasi publikasi ilmiah berkualitas bagi kalangan akademisi, dosen, peneliti, dan mahasiswa ke dalam format Buku Ajar, Monograf, dan Buku Referensi ber-ISBN resmi Perpustakaan Nasional, didukung pengurusan sertifikat HKI Kemenkumham untuk kemudahan kum kenaikan pangkat dan pelaporan BKD.
          </p>
        </div>
      </div>

      {/* Core Values / Features */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-white p-6 rounded-2xl border border-emerald-900/10 shadow-xs space-y-3">
          <div className="h-10 w-10 bg-emerald-50 rounded-xl flex items-center justify-center text-emerald-700">
            <ShieldCheck className="h-5 w-5" />
          </div>
          <h3 className="font-serif font-bold text-emerald-950 text-sm">Akreditasi Legalitas (IKAPI Pusat &amp; Jateng · Perpusnas)</h3>
          <p className="text-slate-500 text-xs leading-relaxed font-light">
            Setiap karya akademis diterbitkan secara legal dengan ISBN resmi, terindeks di katalog Perpustakaan Nasional, serta memenuhi standar KUM penilaian Beban Kerja Dosen (BKD).
          </p>
        </div>

        <div className="bg-white p-6 rounded-2xl border border-emerald-900/10 shadow-xs space-y-3">
          <div className="h-10 w-10 bg-amber-50 rounded-xl flex items-center justify-center text-amber-600">
            <Award className="h-5 w-5" />
          </div>
          <h3 className="font-serif font-bold text-emerald-950 text-sm">Layout Dikti & Peer-Review</h3>
          <p className="text-slate-500 text-xs leading-relaxed font-light">
            Tim kami menyusun tata letak presisi sesuai rubrik operasional Dikti (glosarium, bibliografi) serta menyediakan proses review sejawat (peer-review) eksternal mumpuni.
          </p>
        </div>

        <div className="bg-white p-6 rounded-2xl border border-emerald-900/10 shadow-xs space-y-3">
          <div className="h-10 w-10 bg-emerald-50 rounded-xl flex items-center justify-center text-emerald-700">
            <Handshake className="h-5 w-5" />
          </div>
          <h3 className="font-serif font-bold text-emerald-950 text-sm">Hak Cipta Terlindungi & HKI</h3>
          <p className="text-slate-500 text-xs leading-relaxed font-light">
            Kami menjamin 100% kepemilikan hak cipta atas nama penulis, lengkap dengan registrasi perlindungan Hak Kekayaan Intelektual (HKI) resmi dari Ditjen KI Kemenkumham RI.
          </p>
        </div>
      </div>

      {/* Grid: About Info + Interactive Map Widget */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left Side: Editorial Vision and Contact details */}
        <div className="lg:col-span-7 space-y-8">
          <div className="space-y-4">
            <h3 className="font-serif text-xl font-bold text-emerald-950 flex items-center gap-2">
              <Compass className="h-5 w-5 text-amber-500" />
              <span>Visi, Misi & Dedikasi</span>
            </h3>
            <p className="text-slate-600 text-xs leading-relaxed font-light">
              Misi utama kami bukanlah sekadar mencetak tumpukan kertas, melainkan menyebarluaskan karya ilmiah, hasil riset tepercaya, dan bahan ajar bermutu tinggi yang mendukung kemajuan sistem pendidikan tinggi nasional. Kami menghargai setiap tetes tinta intelektualitas dosen dan mahasiswa. Mulai dari Buku Ajar panduan kuliah, Buku Monograf rangkuman riset skripsi/tesis, hingga Jurnal & Buku Referensi teoretis, kami berikan standar pengeditan ilmiah presisi tinggi sesuai standar Dikti.
            </p>
          </div>

          <div className="bg-emerald-50/50 rounded-2xl p-6 border border-emerald-100 space-y-4">
            <h4 className="text-xs font-bold text-emerald-900 uppercase tracking-widest font-mono">
              Informasi Resmi Kantor Redaksi
            </h4>
            
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="flex items-start gap-2.5">
                <Building2 className="h-4.5 w-4.5 text-emerald-700 shrink-0 mt-0.5" />
                <div>
                  <strong className="text-[10px] text-slate-400 block font-mono uppercase">Lembaga Penerbit</strong>
                  <span className="text-xs font-semibold text-emerald-950">Pradina Pustaka Group</span>
                </div>
              </div>

              <div className="flex items-start gap-2.5">
                <MapPin className="h-4.5 w-4.5 text-emerald-700 shrink-0 mt-0.5" />
                <div>
                  <strong className="text-[10px] text-slate-400 block font-mono uppercase">Alamat Kantor</strong>
                  <span className="text-xs text-slate-700 leading-normal">
                    dk. Tebon RT 3 RW 5 Bakipandeyan, Kec. Baki, Kab. Sukoharjo, Jawa Tengah
                  </span>
                </div>
              </div>

              <div className="flex items-start gap-2.5">
                <Phone className="h-4.5 w-4.5 text-emerald-700 shrink-0 mt-0.5" />
                <div>
                  <strong className="text-[10px] text-slate-400 block font-mono uppercase">Telepon / WhatsApp</strong>
                  <a href="https://wa.me/6281915176800" target="_blank" rel="noopener noreferrer" className="text-xs font-bold text-emerald-800 hover:underline">
                    081915176800
                  </a>
                </div>
              </div>

              <div className="flex items-start gap-2.5">
                <Globe className="h-4.5 w-4.5 text-emerald-700 shrink-0 mt-0.5" />
                <div>
                  <strong className="text-[10px] text-slate-400 block font-mono uppercase">Portal Website Resmi</strong>
                  <a href="https://www.pradinapustaka.com" target="_blank" rel="noopener noreferrer" className="text-xs font-semibold text-emerald-950 hover:text-emerald-700 line-clamp-1">
                    www.pradinapustaka.com
                  </a>
                </div>
              </div>
            </div>
          </div>

          <div className="bg-amber-50/70 p-5 rounded-2xl border border-amber-200/80 space-y-2">
            <span className="text-[10px] font-bold text-amber-900 bg-amber-200/60 px-2 py-0.5 rounded uppercase font-mono tracking-wider inline-block">
              Keanggotaan IKAPI Pusat &amp; Jawa Tengah · No. 236/JTE/2022
            </span>
            <p className="text-slate-700 text-xs leading-normal font-light">
              Penerbit Pradina Pustaka terdaftar resmi sebagai Anggota IKAPI Pusat dan IKAPI Jawa Tengah dengan Nomor Anggota <strong>236/JTE/2022</strong> yang diakui secara sah oleh Perpustakaan Nasional Republik Indonesia. Seluruh naskah berizin ISBN di bawah nama registrasi resmi kami dijamin autentik dan terindeks di Online Public Access Catalog (OPAC) Perpusnas.
            </p>
          </div>
        </div>

        {/* Right Side: Contact Us form & Mock Map Location */}
        <div className="lg:col-span-5 space-y-6">
          <div className="bg-white p-6 rounded-2xl border border-slate-100 shadow-xs space-y-4">
            <h3 className="font-serif text-base font-bold text-slate-800">Hubungi Redaksi</h3>
            <p className="text-[11px] text-slate-500 font-light">
              Punya ide naskah? Atau konsultasi cetak mandiri? Silakan kirim pesan instan langsung ke hotline internal keredaksian kami.
            </p>

            <form onSubmit={handleSubmitContact} className="space-y-3.5">
              <div>
                <label className="block text-[10px] uppercase font-bold text-slate-400 font-mono mb-1">
                  Nama Lengkap
                </label>
                <input 
                  type="text" 
                  required
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  placeholder="Contoh: Prof. Dr. Handoko"
                  className="w-full text-xs px-3 py-2 border rounded-xl bg-slate-50 focus:bg-white focus:ring-2 focus:ring-orange-500/10 focus:border-orange-500 outline-none transition-all placeholder:text-slate-300"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[10px] uppercase font-bold text-slate-400 font-mono mb-1">
                    Email Kontak
                  </label>
                  <input 
                    type="email" 
                    value={formData.email}
                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                    placeholder="email@penulis.com"
                    className="w-full text-xs px-3 py-2 border rounded-xl bg-slate-50 focus:bg-white focus:ring-2 focus:ring-orange-500/10 focus:border-orange-500 outline-none transition-all placeholder:text-slate-300"
                  />
                </div>
                <div>
                  <label className="block text-[10px] uppercase font-bold text-slate-400 font-mono mb-1">
                    No. Handphone
                  </label>
                  <input 
                    type="tel" 
                    value={formData.phone}
                    onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                    placeholder="0812xxxxx"
                    className="w-full text-xs px-3 py-2 border rounded-xl bg-slate-50 focus:bg-white focus:ring-2 focus:ring-orange-500/10 focus:border-orange-500 outline-none transition-all placeholder:text-slate-300"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[10px] uppercase font-bold text-slate-400 font-mono mb-1">
                  Uraian Naskah / Pertanyaan
                </label>
                <textarea 
                  required
                  rows={3}
                  value={formData.msg}
                  onChange={(e) => setFormData({ ...formData, msg: e.target.value })}
                  placeholder="Tulis ringkasan genre buku dan jumlah halaman Anda di sini..."
                  className="w-full text-xs px-3 py-2 border rounded-xl bg-slate-50 focus:bg-white focus:ring-2 focus:ring-orange-500/10 focus:border-orange-500 outline-none transition-all placeholder:text-slate-300"
                />
              </div>

              <button 
                type="submit" 
                className="w-full bg-emerald-900 hover:bg-emerald-800 text-white font-bold text-xs py-2.5 rounded-xl transition-all shadow-sm flex items-center justify-center gap-1.5 cursor-pointer active:scale-98"
              >
                <Send className="h-3.5 w-3.5 text-amber-400" />
                <span>Kirim Konsultasi</span>
              </button>
            </form>

            <AnimatePresence>
              {submitted && (
                <motion.div 
                  initial={{ opacity: 0, y: 5 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0 }}
                  className="p-3 bg-emerald-50 border border-emerald-200 rounded-xl text-emerald-800 text-xs flex items-start gap-2"
                >
                  <CheckCircle2 className="h-4.5 w-4.5 text-emerald-600 shrink-0 mt-0.5" />
                  <div>
                    <strong className="block font-bold">Pesan Terkirim Terhubung!</strong>
                    <span>Tim Pradina-Care akan menghubungi Anda dalam waktu 1x24 jam via kontak yang dilampirkan.</span>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* Interactive Geographic Mock Map */}
          <div className="bg-white p-5 rounded-2xl border border-emerald-900/10 shadow-xs space-y-3">
            <div className="flex items-center justify-between">
              <strong className="text-xs text-emerald-950 block">Peta Lokasi Kantor Sukoharjo</strong>
              <span className="text-[10px] font-mono text-slate-400">Jawa Tengah, ID</span>
            </div>
            
            {/* Visual simulation of map with real roads of Baki, Sukoharjo */}
            <div className="relative h-44 rounded-xl bg-slate-100 overflow-hidden border border-slate-200/60 flex flex-col items-center justify-center text-center">
              {/* Abs grid pattern represent coordinates */}
              <div className="absolute inset-0 bg-radial-at-t from-amber-100/30 to-emerald-50/30 pointer-events-none" />
              <div className="absolute inset-0 opacity-15" style={{ 
                backgroundImage: 'radial-gradient(#064e3b 0.5px, transparent 0.5px), radial-gradient(#064e3b 0.5px, #f8fafc 0.5px)',
                backgroundSize: '15px 15px',
                backgroundPosition: '0 0, 7.5px 7.5px'
              }} />

              {/* Vector Mock Roads */}
              <div className="absolute h-0.5 w-full bg-slate-200 top-1/2 left-0 rotate-12" />
              <div className="absolute h-0.5 w-full bg-slate-200 top-1/3 left-0 -rotate-6" />
              <div className="absolute w-0.5 h-full bg-slate-200 left-1/3 top-0 rotate-45" />
              <div className="absolute w-0.5 h-full bg-amber-400 left-1/2 top-0" title="Jalan Raya Baki" />

              <div className="relative bg-white/95 px-3 py-2.5 rounded-xl border border-emerald-700/30 shadow-md max-w-xs space-y-1">
                <div className="flex items-center gap-1 justify-center">
                  <span className="h-2 w-2 rounded-full bg-emerald-600 animate-ping" />
                  <span className="h-2 w-2 rounded-full bg-emerald-700 absolute" />
                  <span className="text-[10px] font-bold text-emerald-950">Pradina Pustaka</span>
                </div>
                <p className="text-[9px] text-slate-500 font-light leading-normal leading-tight">
                  dk. Tebon, Bakipandeyan, Kec. Baki, Sukoharjo, Jawa Tengah
                </p>
              </div>

              <div className="absolute bottom-1 right-2 bg-emerald-950/85 text-[8px] text-white/90 px-1.5 py-0.5 rounded font-mono">
                Lat: -7.6186, Long: 110.7963
              </div>
            </div>
            
            <a 
              href="https://maps.google.com/?q=Penerbit+Pradina+Pustaka+Sukoharjo" 
              target="_blank" 
              rel="noopener noreferrer"
              className="text-[11px] font-bold text-emerald-800 hover:text-emerald-900 flex items-center justify-center gap-1 hover:underline transition-all"
            >
              <span>Buka di Google Maps</span>
              <ChevronRight className="h-3 w-3" />
            </a>
          </div>
        </div>
      </div>
    </div>
  );
}
