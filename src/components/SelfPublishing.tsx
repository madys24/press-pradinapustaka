import React, { useState } from 'react';
import { motion } from 'motion/react';
import { Check, Info, Calculator, Award, TrendingUp, BookOpen, Layers, Library, ShoppingCart } from 'lucide-react';
import { PUBLISH_PACKAGES } from '../mockData';
import { PublishPackage } from '../types';

interface SelfPublishingProps {
  onSelectPackage: (packageName: string) => void;
  packages?: PublishPackage[];
  royaltyPercentage?: number;
  printBaseCost?: number;
}

export default function SelfPublishing({ 
  onSelectPackage, 
  packages = PUBLISH_PACKAGES,
  royaltyPercentage = 45,
  printBaseCost = 35000
}: SelfPublishingProps) {
  const displayPackages = packages;
  // Calculator States
  const [pages, setPages] = useState<number>(180);
  const [size, setSize] = useState<'A5' | 'UNESCO' | 'B5'>('UNESCO');
  const [paper, setPaper] = useState<'bookpaper' | 'hvs'>('bookpaper');
  const [coverEffect, setCoverEffect] = useState<'standard' | 'doff' | 'emboss'>('doff');
  const [copies, setCopies] = useState<number>(100);
  const [retailPrice, setRetailPrice] = useState<number>(85000);
  const [targetSalesPercent, setTargetSalesPercent] = useState<number>(80);

  // Multi-source sales projection
  const [playbookSales, setPlaybookSales] = useState<number>(120); // Playbook sales (Ebook)
  const [playbookPrice, setPlaybookPrice] = useState<number>(35000);
  
  const [otherStoreSales, setOtherStoreSales] = useState<number>(40); // Bookstore retail sales
  const [otherStorePrice, setOtherStorePrice] = useState<number>(85000);

  // Layout calculations
  const sizeMultiplier = size === 'A5' ? 1.0 : size === 'UNESCO' ? 1.15 : 1.3;
  const paperBaseCost = paper === 'bookpaper' ? 95 : 110; // cost per sheet (usually 2 pages)
  const coverBaseCost = coverEffect === 'standard' ? 12000 : coverEffect === 'doff' ? 15000 : 22000;

  // Let's calculate cost per book
  const basePrintCostFactor = printBaseCost / 35000; // factor to scale based on admin configured printBaseCost
  const printingCostPerBook = Math.ceil(
    ((pages / 2) * paperBaseCost * sizeMultiplier + coverBaseCost) * (1.2 - Math.log10(copies) * 0.1) * basePrintCostFactor
  );

  const baseServiceFee = size === 'A5' ? 450000 : size === 'UNESCO' ? 600000 : 800000;
  const totalPrintingCost = printingCostPerBook * copies;
  const totalInvestment = baseServiceFee + totalPrintingCost;

  // Channel Revenue & Royalty Calculations (using Admin customized royaltyPercentage)
  const pradinaSalesCount = Math.ceil(copies * (targetSalesPercent / 100));
  const pradinaRevenue = retailPrice * pradinaSalesCount;
  const pradinaCostOfSales = printingCostPerBook * pradinaSalesCount;
  const pradinaNetProfit = pradinaRevenue - pradinaCostOfSales; // independent keeps production surplus

  const playbookRevenue = playbookSales * playbookPrice;
  const playbookRoyalty = Math.round(playbookRevenue * (royaltyPercentage / 100));

  const otherStoreRevenue = otherStoreSales * otherStorePrice;
  const otherStoreRoyalty = Math.round(otherStoreRevenue * (royaltyPercentage / 100));

  const totalCalculatedRevenue = pradinaRevenue + playbookRevenue + otherStoreRevenue;
  const totalAuthorEarnings = pradinaNetProfit + playbookRoyalty + otherStoreRoyalty;
  const netEarnings = totalAuthorEarnings - baseServiceFee; // Total surplus minus setup service fee

  const formatPrice = (value: number) => {
    return new Intl.NumberFormat('id-ID', {
      style: 'currency',
      currency: 'IDR',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(value);
  };

  return (
    <div id="self-publishing" className="space-y-16">
      {/* Introduction */}
      <div className="max-w-4xl mx-auto text-center space-y-4">
        <span className="px-3 py-1 bg-emerald-50 text-emerald-800 text-xs font-semibold uppercase tracking-widest rounded-full border border-emerald-200">
          Penerbitan Buku Ajar, Monograf & Referensi
        </span>
        <h2 className="font-serif text-3xl md:text-4xl font-bold tracking-tight text-emerald-950">
          Publikasikan Karya Akademis dengan Standardisasi Dikti
        </h2>
        <p className="text-slate-600 text-base md:text-lg font-light">
          Pradina Pustaka membantu Dosen, Peneliti, dan Mahasiswa menerbitkan buku pendukung BKD & KUM Akademis. Kami menjamin proses penerbitan transparan, cepat, berlisensi resmi ISBN Perpusnas, disertai kelengkapan Peer-Review sejawat, sertifikat Hak Cipta HKI Kemenkumham, dan indeks Google Scholar.
        </p>
      </div>

      {/* Package Options Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {displayPackages.map((pkg) => (
          <motion.div
            key={pkg.id}
            id={`pkg-card-${pkg.id}`}
            whileHover={{ y: -5 }}
            className={`relative flex flex-col justify-between bg-white rounded-2xl border p-6 shadow-sm transition-all ${
              pkg.isPopular
                ? 'border-amber-400 ring-2 ring-amber-400/25 shadow-md'
                : 'border-slate-200/80 hover:border-emerald-300'
            }`}
          >
            {pkg.isPopular && (
              <span className="absolute -top-3 right-6 bg-amber-400 text-emerald-950 text-[10px] font-bold uppercase tracking-wider px-3 py-1 rounded-full shadow-sm">
                Paling Populer
              </span>
            )}

            <div>
              <h3 className="font-serif text-xl font-bold text-emerald-950 leading-tight">
                {pkg.packageName.split(' (')[0]}
              </h3>
              <p className="text-xs text-slate-500 mt-1 mb-4 italic">
                {pkg.packageName.includes('(') ? `(${pkg.packageName.split(' (')[1]}` : ''}
              </p>
              
              <div className="border-b border-dashed border-slate-100 pb-4 mb-4">
                <span className="text-3xl font-extrabold text-emerald-950 font-mono tabular-nums">
                  {formatPrice(pkg.price)}
                </span>
                <span className="text-xs text-slate-500 block mt-1">
                  Est. Selesai: <span className="font-medium text-emerald-800">{pkg.targetDays} Hari Kerja</span>
                </span>
              </div>

              <ul className="space-y-2.5 text-xs text-slate-600 mb-6">
                {pkg.features.map((feature, i) => (
                  <li key={i} className="flex items-start gap-2">
                    <Check className="h-4 w-4 text-emerald-600 shrink-0 mt-0.5" />
                    <span>{feature}</span>
                  </li>
                ))}
              </ul>
            </div>

            <button
              onClick={() => onSelectPackage(pkg.packageName)}
              id={`btn-select-${pkg.id}`}
              className={`w-full py-2.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                pkg.isPopular
                  ? 'bg-emerald-900 text-white hover:bg-emerald-800 shadow-sm'
                  : 'bg-emerald-50/70 text-emerald-900 hover:bg-emerald-100 border border-emerald-200/80'
              }`}
            >
              Pilih Paket Ini
            </button>
          </motion.div>
        ))}
      </div>

      {/* Dynamic Costing & Royalty Calculator Section */}
      <div className="bg-emerald-950 text-emerald-50 rounded-3xl p-6 md:p-10 shadow-xl relative overflow-hidden border border-emerald-900">
        {/* Background Decorative Gradients */}
        <div className="absolute top-0 right-0 w-96 h-96 bg-amber-400/10 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute bottom-0 left-0 w-80 h-80 bg-emerald-500/15 rounded-full blur-3xl pointer-events-none" />

        <div className="relative grid grid-cols-1 lg:grid-cols-12 gap-10">
          {/* Controls Box (7 cols) */}
          <div className="lg:col-span-7 space-y-8">
            <div className="space-y-2">
              <div className="flex items-center gap-2 text-amber-400 font-semibold text-xs tracking-wider uppercase">
                <Calculator className="h-4 w-4" />
                <span>Simulasi Anggaran & Keuntungan</span>
              </div>
              <h3 className="font-serif text-2xl md:text-3xl font-bold tracking-tight text-white">
                Kalkulator Penerbitan & Cetak POD
              </h3>
              <p className="text-emerald-200/80 text-xs">
                Ubah parameter di bawah untuk memproyeksikan modal awal penerbitan naskah mandiri Anda serta potensi laba bersih yang akan Anda dapatkan.
              </p>
            </div>

            <div className="space-y-6">
              {/* Slider Pages */}
              <div className="space-y-2">
                <div className="flex justify-between text-xs font-medium">
                  <span className="text-emerald-100">Jumlah Halaman Buku</span>
                  <span className="text-amber-300 font-mono font-bold bg-amber-400/15 px-2 py-0.5 rounded">{pages} Halaman</span>
                </div>
                <input
                  type="range"
                  min="50"
                  max="500"
                  value={pages}
                  onChange={(e) => setPages(Number(e.target.value))}
                  className="w-full h-1.5 bg-emerald-800 accent-amber-400 rounded-lg cursor-pointer"
                />
                <div className="flex justify-between text-[10px] text-emerald-300/70 font-mono">
                  <span>50 hlm</span>
                  <span>200 hlm (Standar Akademis)</span>
                  <span>500 hlm</span>
                </div>
              </div>

              {/* Grid Options */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {/* Book Size */}
                <div className="space-y-2">
                  <label className="text-xs text-emerald-100 font-semibold block">Ukuran Buku</label>
                  <div className="grid grid-cols-3 gap-1.5 bg-emerald-900/70 p-1 rounded-xl border border-emerald-800">
                    {(['A5', 'UNESCO', 'B5'] as const).map((sz) => (
                      <button
                        key={sz}
                        type="button"
                        onClick={() => setSize(sz)}
                        className={`text-[10px] py-1.5 font-bold rounded-lg transition-all cursor-pointer ${
                          size === sz
                            ? 'bg-amber-400 text-emerald-950 shadow-sm'
                            : 'text-emerald-200 hover:text-white'
                        }`}
                      >
                        {sz}
                        <span className={`block font-normal text-[8px] ${size === sz ? 'text-emerald-900' : 'text-emerald-300/70'}`}>
                          {sz === 'A5' ? '14x20 cm' : sz === 'UNESCO' ? '15.5x23' : '17.6x25'}
                        </span>
                      </button>
                    ))}
                  </div>
                </div>

                {/* Paper Type */}
                <div className="space-y-2">
                  <label className="text-xs text-emerald-100 font-semibold block">Jenis Kertas Isi</label>
                  <div className="grid grid-cols-2 gap-1.5 bg-emerald-900/70 p-1 rounded-xl border border-emerald-800">
                    <button
                      type="button"
                      onClick={() => setPaper('bookpaper')}
                      className={`text-[10px] py-2 font-bold rounded-lg transition-all cursor-pointer ${
                        paper === 'bookpaper'
                          ? 'bg-amber-400 text-emerald-950 shadow-sm'
                          : 'text-emerald-200 hover:text-white'
                      }`}
                    >
                      Bookpaper 57gr
                      <span className={`block font-normal text-[8px] ${paper === 'bookpaper' ? 'text-emerald-900' : 'text-emerald-300/70'}`}>Impor Krem Rapi</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setPaper('hvs')}
                      className={`text-[10px] py-2 font-bold rounded-lg transition-all cursor-pointer ${
                        paper === 'hvs'
                          ? 'bg-amber-400 text-emerald-950 shadow-sm'
                          : 'text-emerald-200 hover:text-white'
                      }`}
                    >
                      HVS Putih 70gr
                      <span className={`block font-normal text-[8px] ${paper === 'hvs' ? 'text-emerald-900' : 'text-emerald-300/70'}`}>Buku Ajar</span>
                    </button>
                  </div>
                </div>

                {/* Cover Finishes */}
                <div className="space-y-2">
                  <label className="text-xs text-emerald-100 font-semibold block">Selesai Kover (Finishing)</label>
                  <div className="grid grid-cols-3 gap-1 bg-emerald-900/70 p-1 rounded-xl border border-emerald-800">
                    {(['standard', 'doff', 'emboss'] as const).map((effect) => (
                      <button
                        key={effect}
                        type="button"
                        onClick={() => setCoverEffect(effect)}
                        className={`text-[9px] py-2.5 font-bold rounded-lg transition-all capitalize leading-tight cursor-pointer ${
                          coverEffect === effect
                            ? 'bg-amber-400 text-emerald-950 shadow-sm'
                            : 'text-emerald-200 hover:text-white'
                        }`}
                      >
                        {effect === 'standard' ? 'Glossy' : effect === 'doff' ? 'Doff Matte' : 'Spot UV'}
                        <span className={`block font-normal text-[7px] capitalize ${coverEffect === effect ? 'text-emerald-900' : 'text-emerald-300/70'}`}>
                          {effect === 'emboss' ? 'Timbul Lux' : 'Pelindung'}
                        </span>
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              {/* Copies Slider */}
              <div className="space-y-2">
                <div className="flex justify-between text-xs font-medium">
                  <span className="text-emerald-100">Jumlah Cetak Buku (Opsi Print on Demand)</span>
                  <span className="text-emerald-300 font-mono font-bold bg-emerald-500/20 px-2 py-0.5 rounded">{copies} Eksemplar</span>
                </div>
                <input
                  type="range"
                  min="10"
                  max="1000"
                  step="10"
                  value={copies}
                  onChange={(e) => setCopies(Number(e.target.value))}
                  className="w-full h-1.5 bg-emerald-800 accent-emerald-400 rounded-lg cursor-pointer"
                />
                <div className="flex justify-between text-[10px] text-emerald-300/70 font-mono">
                  <span>10 eks (Minimal)</span>
                  <span>100 eks (Direkomendasikan)</span>
                  <span>1000 eks</span>
                </div>
              </div>

              {/* Sales simulation sliders */}
              <div className="border-t border-emerald-800/80 pt-6 mt-4">
                <h4 className="text-xs font-semibold text-amber-400 tracking-wider uppercase mb-3 flex items-center gap-1.5">
                  <TrendingUp className="h-3.5 w-3.5" />
                  Kalkulator Potensi Royalti & Hasil Pokok Multi-Saluran
                </h4>
                
                <div className="space-y-5">
                  {/* Channel 1: Pradina Store Website (Mandiri) */}
                  <div className="bg-emerald-900/50 p-4 rounded-2xl border border-emerald-800 space-y-4">
                    <span className="text-[10px] font-bold text-amber-300 uppercase tracking-widest block font-mono">
                      Saluran 1: Toko Web Pradina Store (Penerbit Penjual)
                    </span>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div className="space-y-1">
                        <div className="flex justify-between text-xs">
                          <span className="text-slate-300">Rencana Harga Eceran (Cetak)</span>
                          <span className="font-mono text-slate-200 font-bold">{formatPrice(retailPrice)}</span>
                        </div>
                        <input
                          type="range"
                          min="40000"
                          max="200000"
                          step="5000"
                          value={retailPrice}
                          onChange={(e) => setRetailPrice(Number(e.target.value))}
                          className="w-full h-1 bg-slate-800 accent-amber-500 rounded-lg cursor-pointer"
                        />
                        <span className="text-[9px] text-slate-500 block">
                          Biaya Cetak/buku: <strong className="text-slate-400">{formatPrice(printingCostPerBook)}</strong>
                        </span>
                      </div>

                      <div className="space-y-1">
                        <div className="flex justify-between text-xs">
                          <span className="text-slate-300">Target Penjualan Fisik (% Stok)</span>
                          <span className="font-mono text-slate-200 font-semibold">{targetSalesPercent}% ({pradinaSalesCount} Eks)</span>
                        </div>
                        <input
                          type="range"
                          min="10"
                          max="100"
                          step="5"
                          value={targetSalesPercent}
                          onChange={(e) => setTargetSalesPercent(Number(e.target.value))}
                          className="w-full h-1 bg-slate-800 accent-amber-500 rounded-lg cursor-pointer"
                        />
                        <span className="text-[9px] text-slate-500 block">
                          Estimasi keuntungan: <strong className="text-amber-400">{formatPrice(pradinaNetProfit)}</strong>
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Channel 2: Google Play Books (Ebook) */}
                  <div className="bg-emerald-900/50 p-4 rounded-2xl border border-emerald-800 space-y-4">
                    <div className="flex justify-between items-center">
                      <span className="text-[10px] font-bold text-emerald-200 uppercase tracking-widest block font-mono">
                        Saluran 2: Google Play Books (Playbook E-Book)
                      </span>
                      <span className="text-[9px] font-mono bg-amber-400/15 text-amber-300 px-2 py-0.5 rounded border border-amber-400/30">
                        Royalti {royaltyPercentage}%
                      </span>
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div className="space-y-1">
                        <div className="flex justify-between text-xs">
                          <span className="text-emerald-100 font-medium">Harga E-Book Playbook</span>
                          <span className="font-mono text-white font-bold">{formatPrice(playbookPrice)}</span>
                        </div>
                        <input
                          type="range"
                          min="15000"
                          max="100000"
                          step="2000"
                          value={playbookPrice}
                          onChange={(e) => setPlaybookPrice(Number(e.target.value))}
                          className="w-full h-1 bg-emerald-800 accent-amber-400 rounded-lg cursor-pointer"
                        />
                      </div>

                      <div className="space-y-1">
                        <div className="flex justify-between text-xs">
                          <span className="text-emerald-100 font-medium">Simulasi Terjual (Copy)</span>
                          <span className="font-mono text-white font-semibold">{playbookSales} E-Book</span>
                        </div>
                        <input
                          type="range"
                          min="0"
                          max="500"
                          step="10"
                          value={playbookSales}
                          onChange={(e) => setPlaybookSales(Number(e.target.value))}
                          className="w-full h-1 bg-emerald-800 accent-amber-400 rounded-lg cursor-pointer"
                        />
                        <span className="text-[9px] text-emerald-200/75 block">
                          Hak Royalti ({royaltyPercentage}%): <strong className="text-amber-300">{formatPrice(playbookRoyalty)}</strong>
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Channel 3: Gramedia & Toko Retail Lain */}
                  <div className="bg-emerald-900/50 p-4 rounded-2xl border border-emerald-800 space-y-4">
                    <div className="flex justify-between items-center">
                      <span className="text-[10px] font-bold text-emerald-300 uppercase tracking-widest block font-mono">
                        Saluran 3: Toko Buku Gramedia & Ritel Fisik Lain
                      </span>
                      <span className="text-[9px] font-mono bg-emerald-500/20 text-emerald-200 px-2 py-0.5 rounded border border-emerald-500/30">
                        Royalti {royaltyPercentage}%
                      </span>
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div className="space-y-1">
                        <div className="flex justify-between text-xs">
                          <span className="text-emerald-100 font-medium font-sans">Harga Jual Ritel</span>
                          <span className="font-mono text-white font-bold">{formatPrice(otherStorePrice)}</span>
                        </div>
                        <input
                          type="range"
                          min="45000"
                          max="200000"
                          step="5000"
                          value={otherStorePrice}
                          onChange={(e) => setOtherStorePrice(Number(e.target.value))}
                          className="w-full h-1 bg-emerald-800 accent-emerald-400 rounded-lg cursor-pointer"
                        />
                      </div>

                      <div className="space-y-1">
                        <div className="flex justify-between text-xs">
                          <span className="text-emerald-100 font-medium">Buku Terjual (Konsinyasi)</span>
                          <span className="font-mono text-white font-semibold">{otherStoreSales} Eksemplar</span>
                        </div>
                        <input
                          type="range"
                          min="0"
                          max="300"
                          step="5"
                          value={otherStoreSales}
                          onChange={(e) => setOtherStoreSales(Number(e.target.value))}
                          className="w-full h-1 bg-emerald-800 accent-emerald-400 rounded-lg cursor-pointer"
                        />
                        <span className="text-[9px] text-emerald-200/75 block">
                          Hak Royalti ({royaltyPercentage}%): <strong className="text-emerald-300">{formatPrice(otherStoreRoyalty)}</strong>
                        </span>
                      </div>
                    </div>
                  </div>

                </div>
              </div>
            </div>
          </div>

          {/* Result Box (5 cols) */}
          <div className="lg:col-span-5 bg-emerald-900/65 border border-emerald-800 rounded-2xl p-6 flex flex-col justify-between space-y-6">
            <div className="space-y-6">
              <span className="text-[10px] font-bold tracking-widest text-amber-300 bg-emerald-950 border border-emerald-800 px-3 py-1 rounded-full uppercase block text-center">
                Hasil Kalkulasi Anggaran
              </span>

              {/* Price list */}
              <div className="space-y-4">
                <div className="flex justify-between items-center text-xs pb-3 border-b border-emerald-800/70">
                  <span className="text-emerald-200/80 flex items-center gap-1">
                    <Info className="h-3 w-3 text-emerald-300" />
                    Biaya Penanganan Jasa
                  </span>
                  <span className="font-mono text-white">{formatPrice(baseServiceFee)}</span>
                </div>

                <div className="flex justify-between items-center text-xs pb-3 border-b border-emerald-800/70">
                  <span className="text-emerald-200/80 flex items-center gap-1">
                    <Layers className="h-3.5 w-3.5 text-emerald-300" />
                    Biaya Cetak per Buku ({size})
                  </span>
                  <span className="font-mono text-white">{formatPrice(printingCostPerBook)}</span>
                </div>

                <div className="flex justify-between items-center text-xs pb-3 border-b border-emerald-800/70">
                  <span className="text-emerald-200/80 flex items-center gap-1">
                    <BookOpen className="h-3.5 w-3.5 text-emerald-300" />
                    Total Produksi Cetak ({copies} eks)
                  </span>
                  <span className="font-mono text-white">{formatPrice(totalPrintingCost)}</span>
                </div>

                {/* Investment Total */}
                <div className="bg-amber-400/15 p-3 rounded-xl border border-amber-400/30 flex justify-between items-center">
                  <span className="text-xs text-amber-100 font-bold tracking-wide">Estimasi Total Investasi</span>
                  <span className="font-mono text-xl font-black text-amber-400">{formatPrice(totalInvestment)}</span>
                </div>
              </div>

              {/* Multi-source Profits Breakdown */}
              <div className="bg-emerald-950/75 rounded-xl p-4 border border-emerald-800 space-y-3 text-left">
                <h5 className="text-[10px] font-bold tracking-wide text-amber-400 uppercase">
                  Rincian Royalti & ROI Kolektif
                </h5>
                <div className="space-y-1.5 text-xs text-emerald-100">
                  <div className="flex justify-between">
                    <span>1. Laba Pradina Store:</span>
                    <strong className="text-white font-mono">{formatPrice(pradinaNetProfit)}</strong>
                  </div>
                  <div className="flex justify-between">
                    <span>2. Royalti Playbook ({royaltyPercentage}%):</span>
                    <strong className="text-amber-300 font-mono">+{formatPrice(playbookRoyalty)}</strong>
                  </div>
                  <div className="flex justify-between">
                    <span>3. Royalti Ritel/Gramedia ({royaltyPercentage}%):</span>
                    <strong className="text-emerald-300 font-mono">+{formatPrice(otherStoreRoyalty)}</strong>
                  </div>
                  <div className="border-t border-emerald-800 my-1 pt-1 flex justify-between font-bold text-white">
                    <span>Total Hasil Penulis:</span>
                    <strong className="text-amber-400 font-mono">{formatPrice(totalAuthorEarnings)}</strong>
                  </div>
                </div>

                <div className="border-t border-emerald-800 pt-2 grid grid-cols-2 gap-4">
                  <div>
                    <span className="text-[10px] text-emerald-200/75 block">Omset Kotor Semua Kanal</span>
                    <span className="font-mono text-sm font-semibold text-white">{formatPrice(totalCalculatedRevenue)}</span>
                  </div>
                  <div>
                    <span className="text-[10px] text-emerald-200/75 block">Laba Bersih Setelah Biaya Naskah</span>
                    <span className={`font-mono text-sm font-bold ${netEarnings >= 0 ? 'text-emerald-300' : 'text-rose-300'}`}>
                      {netEarnings >= 0 ? '+' : ''}{formatPrice(netEarnings)}
                    </span>
                  </div>
                </div>
                {netEarnings < 0 ? (
                  <p className="text-[9.5px] text-emerald-200/75 leading-normal italic">
                    *Penulis memerlukan penjualan tambahan senilai <strong className="text-amber-400 font-mono">{formatPrice(Math.abs(netEarnings))}</strong> untuk meng-cover biaya pra-cetak investasi.
                  </p>
                ) : (
                  <p className="text-[9.5px] text-emerald-300 leading-normal flex items-center gap-1 font-semibold">
                    <Award className="h-3 w-3" />
                    Simulasi pendapatan multi-saluran Anda berstatus menguntungkan (surplus net positive)!
                  </p>
                )}
              </div>
            </div>

            <button
              onClick={() => onSelectPackage(`Kustom Multi-Saluran: ${size}, ${pages} hlm, ${copies} eks (Royalti ${royaltyPercentage}%)`)}
              className="w-full bg-amber-400 hover:bg-amber-300 text-emerald-950 rounded-xl py-3 text-xs font-bold transition-all shadow-md active:scale-98 cursor-pointer"
            >
              Simpan Konfigurasi & Kirim Naskah
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
