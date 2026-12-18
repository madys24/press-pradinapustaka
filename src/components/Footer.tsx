import React from 'react';
import { BookOpen, Mail, Phone, MapPin, Award, CheckCircle2, Globe } from 'lucide-react';
import Logo from './Logo';

export default function Footer() {
  return (
    <footer className="bg-emerald-950 border-t border-emerald-900 text-emerald-100/90 mt-20">
      <div className="max-w-7xl mx-auto px-6 py-12 md:py-16 grid grid-cols-1 md:grid-cols-4 gap-8">
        {/* Col 1: Branding block */}
        <div className="space-y-4 md:col-span-1">
          <div className="flex items-center gap-3 text-white">
            <Logo variant="dark" className="h-11 w-auto" />
            <div>
              <span className="font-serif text-base font-bold tracking-tight block">Pradina Pustaka</span>
              <span className="text-[10px] text-amber-400 font-bold uppercase tracking-wider block -mt-1 font-mono">Penerbit Buku Bermutu</span>
            </div>
          </div>
          <p className="text-xs text-emerald-200/75 leading-relaxed font-light">
            Solusi penerbitan buku transparan mandiri (self-publishing) dan kolaborasi (antologi) bermutu tinggi berkover eksklusif dengan nomor ISBN resmi Perpustakaan Nasional Republik Indonesia.
          </p>
          <div className="flex items-center gap-2 text-[10px] bg-emerald-900/70 p-2.5 rounded-lg border border-emerald-800 w-fit">
            <span className="h-2 w-2 rounded-full bg-amber-400" />
            <span className="text-emerald-100/90">Perpusnas RI · IKAPI Pusat &amp; Jateng (236/JTE/2022)</span>
          </div>
        </div>

        {/* Col 2: Services Quick info */}
        <div className="space-y-3">
          <h4 className="font-serif text-sm font-bold text-white tracking-wide uppercase">Alur Kerja SIPTA</h4>
          <ul className="space-y-2 text-xs text-emerald-200/80 font-light">
            <li className="flex items-center gap-1.5 pointer-events-none">
              <CheckCircle2 className="h-3.5 w-3.5 text-amber-400" />
              <span>Penerimaan & Kurasi</span>
            </li>
            <li className="flex items-center gap-1.5 pointer-events-none">
              <CheckCircle2 className="h-3.5 w-3.5 text-amber-400" />
              <span>Editing & Proofreading</span>
            </li>
            <li className="flex items-center gap-1.5 pointer-events-none">
              <CheckCircle2 className="h-3.5 w-3.5 text-amber-400" />
              <span>Tataletak (Layout) Interior</span>
            </li>
            <li className="flex items-center gap-1.5 pointer-events-none">
              <CheckCircle2 className="h-3.5 w-3.5 text-amber-400" />
              <span>Ilustrasi Kover Buku</span>
            </li>
            <li className="flex items-center gap-1.5 pointer-events-none">
              <CheckCircle2 className="h-3.5 w-3.5 text-amber-400" />
              <span>Pendaftaran ISBN Resmi</span>
            </li>
          </ul>
        </div>

        {/* Col 3: Contact */}
        <div className="space-y-4">
          <h4 className="font-serif text-sm font-bold text-white tracking-wide uppercase">Kontak & Redaksi</h4>
          <ul className="space-y-3 text-xs text-emerald-200/80 font-light">
            <li className="flex items-start gap-2">
              <Mail className="h-4 w-4 text-amber-400 shrink-0 mt-0.5" />
              <div>
                <span className="block text-emerald-300/80 font-bold text-[9px] uppercase">Email Redaksi:</span>
                <a href="mailto:redaksi@pradinapustaka.com" className="hover:text-amber-300 transition-all text-white">redaksi@pradinapustaka.com</a>
              </div>
            </li>
            <li className="flex items-start gap-2">
              <Phone className="h-4 w-4 text-amber-400 shrink-0 mt-0.5" />
              <div>
                <span className="block text-emerald-300/80 font-bold text-[9px] uppercase">WA Editorial Hotline:</span>
                <a href="https://wa.me/6281915176800" target="_blank" rel="noopener noreferrer" className="hover:text-amber-300 transition-all font-mono font-semibold text-white">081915176800</a>
              </div>
            </li>
            <li className="flex items-start gap-2">
              <Globe className="h-4 w-4 text-amber-400 shrink-0 mt-0.5" />
              <div>
                <span className="block text-emerald-300/80 font-bold text-[9px] uppercase">Website Resmi:</span>
                <a href="https://www.pradinapustaka.com" target="_blank" rel="noopener noreferrer" className="hover:text-amber-300 transition-all text-white">www.pradinapustaka.com</a>
              </div>
            </li>
            <li className="flex items-start gap-2">
              <MapPin className="h-4 w-4 text-amber-400 shrink-0 mt-0.5" />
              <div className="leading-relaxed">
                <span className="block text-emerald-300/80 font-bold text-[9px] uppercase">Alamat Redaksi:</span>
                <span className="text-emerald-100/90 block leading-normal">
                  dk. Tebon RT 3 RW 5 Bakipandeyan, Kec. Baki, Kab. Sukoharjo, Jawa Tengah
                </span>
              </div>
            </li>
          </ul>
        </div>

        {/* Col 4: Badges */}
        <div className="space-y-4">
          <h4 className="font-serif text-sm font-bold text-white tracking-wide uppercase">Sponsor & Afiliasi</h4>
          <p className="text-xs text-emerald-200/75 leading-relaxed font-light">
            Terhubung aktif dengan katalog Perpustakaan Nasional serta terintegrasi sistem barcode digital nasional e-ISBN untuk perlindungan hak cipta naskah Anda.
          </p>
          <div className="bg-emerald-900/60 p-4 rounded-xl border border-emerald-800 space-y-2.5">
            <div className="flex gap-2 items-center">
              <Award className="h-4 w-4 text-amber-400 shrink-0" />
              <span className="text-[10px] text-white font-bold uppercase tracking-wider">Garansi Layanan</span>
            </div>
            <p className="text-[9px] text-emerald-100/80 leading-normal">
              Garansi cetakan fisik (lem punggung rapi, tinta tebal) dan penerbitan selesai sesuai tenggat kontrak Paket Terbit Anda.
            </p>
          </div>
        </div>
      </div>

      <div className="border-t border-emerald-900 bg-emerald-950 py-6 text-center">
        <p className="text-[10px] text-emerald-300/70">
          © 2026 Penerbit Pradina Pustaka. SIPTA System v1.5.0. Semua Hak Cipta Dilindungi Undang-Undang.
        </p>
      </div>
    </footer>
  );
}
