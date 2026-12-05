/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect, useMemo, useState } from 'react';
import { Languages, Pause, Repeat, Search, Volume2, X } from 'lucide-react';
import { PlaybackState, soundEngine } from './audio/soundEngine';
import { AdminDashboard } from './components/AdminDashboard';
import { AnimalCardItem } from './components/AnimalCardItem';
import { AnimalDetailModal } from './components/AnimalDetailModal';
import { ProductionGuide } from './components/ProductionGuide';
import { CategoryIcon, GoldSoundwaveDivider } from './components/SavannaArtwork';
import { TopBar } from './components/TopBar';
import { atlasRepository } from './services/storageRepository';
import { AnimalCard, AppLanguage, CategoryItem } from './types/animal';

export default function App() {
  const [language, setLanguage] = useState<AppLanguage>('ar');
  const [activeView, setActiveView] = useState<'showcase' | 'admin'>('showcase');

  const [animals, setAnimals] = useState<AnimalCard[]>(() => atlasRepository.loadAnimals());
  const [categories, setCategories] = useState<CategoryItem[]>(() =>
    atlasRepository.loadCategories()
  );
  const [adminPin, setAdminPin] = useState<string>(() => atlasRepository.getAdminPin());

  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [selectedDetailAnimal, setSelectedDetailAnimal] = useState<AnimalCard | null>(null);

  const [playback, setPlayback] = useState<PlaybackState>(() => soundEngine.getSnapshot());
  const [volume, setVolume] = useState<number>(() => soundEngine.getVolume());
  const [loopEnabled, setLoopEnabled] = useState<boolean>(() => soundEngine.getLoop());

  const isAr = language === 'ar';

  useEffect(() => {
    document.documentElement.lang = language;
    document.documentElement.dir = isAr ? 'rtl' : 'ltr';
  }, [language, isAr]);

  useEffect(() => {
    const unsubscribe = soundEngine.subscribe(setPlayback);
    return () => {
      unsubscribe();
      soundEngine.stop();
    };
  }, []);

  const handleSaveAnimals = (next: AnimalCard[]) => {
    setAnimals(next);
    atlasRepository.saveAnimals(next);
  };

  const handleSaveCategories = (next: CategoryItem[]) => {
    setCategories(next);
    atlasRepository.saveCategories(next);
    if (selectedCategory !== 'all' && !next.some((c) => c.id === selectedCategory)) {
      setSelectedCategory('all');
    }
  };

  const handleResetDefaults = () => {
    const defaults = atlasRepository.resetDefaults();
    setAnimals(defaults.animals);
    setCategories(defaults.categories);
    setSelectedCategory('all');
  };

  const handleSaveAdminPin = (pin: string) => {
    atlasRepository.setAdminPin(pin);
    setAdminPin(pin.trim());
  };

  const handleTogglePlay = (animal: AnimalCard) => {
    void soundEngine.play({
      id: animal.id,
      preset: animal.synthPreset,
      durationSec: animal.durationSec,
      audioUrl: animal.audioUrl,
    });
  };

  const handleChangeVolume = (val: number) => {
    setVolume(val);
    soundEngine.setVolume(val);
  };

  const handleToggleLoop = () => {
    const next = !loopEnabled;
    setLoopEnabled(next);
    soundEngine.setLoop(next);
  };

  const handleNavigateSection = (sectionId: string) => {
    window.setTimeout(() => {
      if (sectionId === 'top') {
        window.scrollTo({ top: 0, behavior: 'smooth' });
        return;
      }
      const el = document.getElementById(sectionId);
      if (el) {
        el.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    }, 60);
  };

  const publishedAnimals = useMemo(
    () => [...animals].filter((a) => a.published).sort((a, b) => a.order - b.order),
    [animals]
  );

  const filteredAnimals = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return publishedAnimals.filter((animal) => {
      const matchesCategory =
        selectedCategory === 'all' || animal.categoryIds.includes(selectedCategory);
      if (!matchesCategory) return false;
      if (!q) return true;

      const animalCategoryNames = animal.categoryIds
        .map((cid) => categories.find((c) => c.id === cid))
        .filter((c): c is CategoryItem => Boolean(c))
        .map((c) => `${c.nameAr} ${c.nameEn}`)
        .join(' ');

      const haystack = [
        animal.nameAr,
        animal.nameEn,
        animal.soundAr,
        animal.soundEn,
        animal.scientificName,
        animal.habitatAr,
        animal.habitatEn,
        animalCategoryNames,
      ]
        .join(' ')
        .toLowerCase();

      return haystack.includes(q);
    });
  }, [publishedAnimals, selectedCategory, searchQuery, categories]);

  const activePlayingAnimal = useMemo(
    () => animals.find((a) => a.id === playback.activeId) || null,
    [animals, playback.activeId]
  );

  return (
    <div id="top" className="min-h-screen flex flex-col bg-[#0B0B0D] text-[#F5EFE0]">
      <TopBar
        activeView={activeView}
        onToggleView={(v) => setActiveView(v)}
        language={language}
        onNavigateSection={handleNavigateSection}
      />

      <main className="flex-1">
        {activeView === 'admin' ? (
          <AdminDashboard
            animals={animals}
            categories={categories}
            language={language}
            activePlayingId={playback.isPlaying ? playback.activeId : null}
            adminPin={adminPin}
            onSaveAnimals={handleSaveAnimals}
            onSaveCategories={handleSaveCategories}
            onResetDefaults={handleResetDefaults}
            onSaveAdminPin={handleSaveAdminPin}
            onTogglePreviewAudio={handleTogglePlay}
          />
        ) : (
          <>
            {/* Editorial Hero Section */}
            <section className="relative overflow-hidden border-b border-[#D4AF37]/20">
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0"
                style={{
                  background:
                    'radial-gradient(ellipse 70% 55% at 50% 0%, rgba(212,175,55,0.13) 0%, rgba(11,11,13,0) 75%)',
                }}
              />

              <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-10 pb-8 space-y-7">
                {/* Language Switch & Curatorial Heading */}
                <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
                  <div className="max-w-3xl space-y-3">
                    <p className="text-xs tracking-widest text-[#D4AF37] uppercase font-display-en">
                      {isAr
                        ? 'الموسوعة الصوتية الثنائية اللغة · Bilingual Acoustic Atlas'
                        : 'Bilingual Acoustic Atlas · الموسوعة الصوتية'}
                    </p>
                    <h1
                      className="text-3xl sm:text-5xl font-bold leading-tight text-[#F5EFE0]"
                      style={{ textWrap: 'balance' }}
                    >
                      <span className="gold-shimmer-text">
                        {isAr ? 'أصوات الحيوانات' : 'Animal Sounds'}
                      </span>{' '}
                      <span className="text-[#D4AF37]/60 font-light" aria-hidden="true">
                        |
                      </span>{' '}
                      <span className="font-display-en text-2xl sm:text-4xl tracking-wider uppercase text-[#F5EFE0]">
                        {isAr ? 'Animal Sounds' : 'أصوات الحيوانات'}
                      </span>
                    </h1>
                    <p className="text-sm sm:text-base text-[#B8AE97] leading-relaxed max-w-2xl">
                      {isAr
                        ? 'استكشف أصوات الكائنات البرية والأليفة والمفترسة والطيور والبرمائيات والحشرات باللغتين العربية والإنجليزية مع موجات صوتية تفاعلية وحقائق علمية موثقة.'
                        : 'Explore the vocalizations of wild mammals, domestic companions, predators, birds, amphibians, and insects in Arabic and English with live acoustic waveforms and field notes.'}
                    </p>
                  </div>

                  {/* Workspace Language Switcher */}
                  <div className="flex items-center gap-2 self-start lg:self-end shrink-0">
                    <div
                      role="group"
                      aria-label={isAr ? 'لغة الواجهة' : 'Interface Language'}
                      className="inline-flex items-center p-1 rounded-xl bg-[#121216] border border-[#D4AF37]/30"
                    >
                      <button
                        type="button"
                        onClick={() => setLanguage('ar')}
                        className={`px-3.5 py-2 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-colors whitespace-nowrap min-h-[38px] ${
                          isAr
                            ? 'bg-[#D4AF37] text-[#0B0B0D]'
                            : 'text-[#B8AE97] hover:text-[#F5EFE0]'
                        }`}
                      >
                        <Languages className="w-3.5 h-3.5" />
                        <span>العربية (RTL)</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => setLanguage('en')}
                        className={`px-3.5 py-2 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap min-h-[38px] ${
                          !isAr
                            ? 'bg-[#D4AF37] text-[#0B0B0D]'
                            : 'text-[#B8AE97] hover:text-[#F5EFE0]'
                        }`}
                      >
                        English (LTR)
                      </button>
                    </div>
                  </div>
                </div>

                <GoldSoundwaveDivider active={playback.isPlaying} />

                {/* Instant Search + Global Audio Controls */}
                <div
                  id="sound-controls"
                  className="grid lg:grid-cols-12 gap-4 items-center"
                >
                  {/* Real-time Bilingual Search */}
                  <div className="lg:col-span-7 relative">
                    <Search className="w-4 h-4 text-[#D4AF37] absolute top-1/2 -translate-y-1/2 start-4 pointer-events-none" />
                    <input
                      type="search"
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      placeholder={
                        isAr
                          ? 'ابحث باسم الحيوان أو الصوت (مثال: زئير، Roar، مواء، صهيل، تغريد، Frog...)'
                          : 'Search by animal or sound (e.g. Roar, زئير, Meow, Neigh, Trumpet, Warble...)'
                      }
                      aria-label={isAr ? 'بحث في أصوات الحيوانات' : 'Search animal sounds'}
                      className="w-full ps-11 pe-10 py-3 rounded-xl bg-[#121216] border border-[#D4AF37]/35 text-sm text-[#F5EFE0] placeholder:text-[#B8AE97]/65 focus:outline-none focus:border-[#F5D061] transition-colors min-h-[48px]"
                    />
                    {searchQuery && (
                      <button
                        type="button"
                        onClick={() => setSearchQuery('')}
                        aria-label={isAr ? 'مسح البحث' : 'Clear search'}
                        className="absolute top-1/2 -translate-y-1/2 end-3 w-7 h-7 rounded-md flex items-center justify-center text-[#B8AE97] hover:text-[#F5D061]"
                      >
                        <X className="w-4 h-4" />
                      </button>
                    )}
                  </div>

                  {/* Global Sound Lab Deck */}
                  <div className="lg:col-span-5 flex flex-wrap sm:flex-nowrap items-center justify-between gap-3 px-4 py-2.5 rounded-xl bg-[#121216] border border-[#D4AF37]/25 min-h-[48px]">
                    <label className="flex items-center gap-2.5 flex-1 min-w-[140px] text-xs text-[#B8AE97]">
                      <Volume2 className="w-4 h-4 text-[#D4AF37] shrink-0" />
                      <input
                        type="range"
                        min={0}
                        max={1}
                        step={0.05}
                        value={volume}
                        onChange={(e) => handleChangeVolume(parseFloat(e.target.value))}
                        aria-label={isAr ? 'مستوى الصوت العام' : 'Master Volume'}
                        className="w-full accent-[#D4AF37] cursor-pointer"
                      />
                      <span className="font-mono-tabular w-9 text-end text-[#F5EFE0]">
                        {Math.round(volume * 100)}%
                      </span>
                    </label>

                    <div className="flex items-center gap-2 shrink-0">
                      <button
                        type="button"
                        onClick={handleToggleLoop}
                        aria-pressed={loopEnabled}
                        className={`px-3 py-1.5 rounded-lg border text-xs font-medium flex items-center gap-1.5 transition-colors whitespace-nowrap min-h-[36px] ${
                          loopEnabled
                            ? 'bg-[#D4AF37]/20 border-[#F5D061] text-[#F5D061]'
                            : 'bg-[#0B0B0D] border-[#D4AF37]/25 text-[#B8AE97] hover:text-[#F5EFE0]'
                        }`}
                      >
                        <Repeat className="w-3.5 h-3.5" />
                        <span>{isAr ? 'تكرار' : 'Loop'}</span>
                      </button>

                      {playback.isPlaying && activePlayingAnimal && (
                        <button
                          type="button"
                          onClick={() => soundEngine.stop()}
                          className="px-3 py-1.5 rounded-lg bg-[#D4AF37] text-[#0B0B0D] text-xs font-semibold flex items-center gap-1.5 hover:bg-[#F5D061] whitespace-nowrap min-h-[36px]"
                        >
                          <Pause className="w-3.5 h-3.5 fill-current" />
                          <span>
                            {isAr ? activePlayingAnimal.nameAr : activePlayingAnimal.nameEn}
                          </span>
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            </section>

            {/* Category Filter Tabs */}
            <section
              id="categories-bar"
              className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-7 pb-4"
            >
              <div className="flex items-center justify-between gap-4 mb-3">
                <h2 className="text-sm font-semibold text-[#B8AE97]">
                  {isAr ? 'تصفح حسب الفئة' : 'Filter by Taxonomy'}
                </h2>
                <span className="text-xs font-mono-tabular text-[#D4AF37]">
                  {filteredAnimals.length} / {publishedAnimals.length}{' '}
                  {isAr ? 'بطاقة' : 'specimens'}
                </span>
              </div>

              <div
                role="tablist"
                aria-label={isAr ? 'أقسام الحيوانات' : 'Animal Categories'}
                className="flex flex-wrap items-center gap-2"
              >
                <button
                  type="button"
                  role="tab"
                  aria-selected={selectedCategory === 'all'}
                  onClick={() => setSelectedCategory('all')}
                  className={`px-4 py-2 rounded-lg border text-xs sm:text-sm font-medium flex items-center gap-2 transition-colors whitespace-nowrap shrink-0 min-h-[42px] ${
                    selectedCategory === 'all'
                      ? 'bg-[#D4AF37] text-[#0B0B0D] border-[#F5D061] font-semibold'
                      : 'bg-[#121216] text-[#B8AE97] border-[#D4AF37]/25 hover:border-[#D4AF37]/60 hover:text-[#F5EFE0]'
                  }`}
                >
                  <span>{isAr ? 'كل الأنواع' : 'All'}</span>
                  <span className="font-mono-tabular text-[11px] opacity-80">
                    {publishedAnimals.length}
                  </span>
                </button>

                {categories.map((cat) => {
                  const count = publishedAnimals.filter((a) =>
                    a.categoryIds.includes(cat.id)
                  ).length;
                  const active = selectedCategory === cat.id;

                  return (
                    <button
                      key={cat.id}
                      type="button"
                      role="tab"
                      aria-selected={active}
                      onClick={() => setSelectedCategory(cat.id)}
                      className={`px-4 py-2 rounded-lg border text-xs sm:text-sm font-medium flex items-center gap-2 transition-colors whitespace-nowrap shrink-0 min-h-[42px] ${
                        active
                          ? 'bg-[#D4AF37] text-[#0B0B0D] border-[#F5D061] font-semibold'
                          : 'bg-[#121216] text-[#B8AE97] border-[#D4AF37]/25 hover:border-[#D4AF37]/60 hover:text-[#F5EFE0]'
                      }`}
                    >
                      <CategoryIcon icon={cat.icon} className="w-4 h-4 shrink-0" />
                      <span>{isAr ? cat.nameAr : cat.nameEn}</span>
                      <span className="font-mono-tabular text-[11px] opacity-80">
                        {count}
                      </span>
                    </button>
                  );
                })}
              </div>
            </section>

            {/* Interactive Animal Sound Cards Grid */}
            <section
              id="showcase-grid"
              className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6"
            >
              {filteredAnimals.length === 0 ? (
                <div className="p-12 rounded-2xl bg-[#121216] border border-[#D4AF37]/25 text-center space-y-4">
                  <p className="text-lg font-semibold text-[#F5EFE0]">
                    {isAr
                      ? 'لم يتم العثور على حيوانات مطابقة لبحثك'
                      : 'No matching animal cards found'}
                  </p>
                  <p className="text-sm text-[#B8AE97]">
                    {isAr
                      ? 'جرّب البحث بكلمة أخرى أو إعادة ضبط الأقسام لعرض كل الأنواع.'
                      : 'Try another keyword in Arabic or English, or reset your category filter.'}
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      setSearchQuery('');
                      setSelectedCategory('all');
                    }}
                    className="px-5 py-2.5 rounded-lg bg-[#D4AF37] text-[#0B0B0D] text-sm font-semibold hover:bg-[#F5D061] transition-colors"
                  >
                    {isAr ? 'عرض كل الأنواع' : 'Show All Species'}
                  </button>
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                  {filteredAnimals.map((animal) => {
                    const isPlaying = playback.isPlaying && playback.activeId === animal.id;
                    return (
                      <AnimalCardItem
                        key={animal.id}
                        animal={animal}
                        categories={categories}
                        language={language}
                        isPlaying={isPlaying}
                        levels={isPlaying ? playback.levels : new Array(12).fill(0.2)}
                        loopEnabled={loopEnabled}
                        onTogglePlay={handleTogglePlay}
                        onToggleLoop={handleToggleLoop}
                        onOpenDetails={(item) => setSelectedDetailAnimal(item)}
                      />
                    );
                  })}
                </div>
              )}
            </section>

            <ProductionGuide language={language} />
          </>
        )}
      </main>

      {/* Clean Minimal Footer */}
      <footer className="border-t border-[#D4AF37]/20 bg-[#0B0B0D]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-[#B8AE97]">
          <p>
            {isAr
              ? 'أصوات الحيوانات | Animal Sounds — موسوعة تعليمية ثنائية اللغة'
              : 'Animal Sounds | أصوات الحيوانات — Bilingual Wildlife Audio Atlas'}
          </p>
          <div className="flex items-center gap-4">
            <button
              type="button"
              onClick={() => setActiveView(activeView === 'admin' ? 'showcase' : 'admin')}
              className="text-[#D4AF37] hover:text-[#F5D061] transition-colors"
            >
              {activeView === 'admin'
                ? isAr
                  ? 'المعرض الرئيسي'
                  : 'Showcase'
                : isAr
                  ? 'لوحة التحكم'
                  : 'Admin CMS'}
            </button>
          </div>
        </div>
      </footer>

      {/* Educational Details Modal */}
      <AnimalDetailModal
        animal={selectedDetailAnimal}
        categories={categories}
        language={language}
        isPlaying={
          Boolean(selectedDetailAnimal) &&
          playback.isPlaying &&
          playback.activeId === selectedDetailAnimal?.id
        }
        levels={
          selectedDetailAnimal &&
          playback.isPlaying &&
          playback.activeId === selectedDetailAnimal.id
            ? playback.levels
            : new Array(12).fill(0.2)
        }
        volume={volume}
        loopEnabled={loopEnabled}
        onClose={() => setSelectedDetailAnimal(null)}
        onTogglePlay={handleTogglePlay}
        onChangeVolume={handleChangeVolume}
        onToggleLoop={handleToggleLoop}
      />
    </div>
  );
}
