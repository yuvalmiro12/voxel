'use client';
import { SafeImage } from '@/components/ui/SafeImage';
import { Badge } from '@/components/ui/Badge';
import { motion, useInView } from 'framer-motion';
import { useRef } from 'react';
import { fadeUp, staggerContainer, staggerItem } from '@/lib/animations';

const galleryItems = [
  {
    id: 1,
    photoSrc: 'https://plus.unsplash.com/premium_photo-1667030474693-6d0632f97029?w=400&h=400&fit=crop',
    printedSrc: 'https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=400&h=400&fit=crop',
    label: 'חתול - Cat',
  },
  {
    id: 2,
    photoSrc: 'https://images.unsplash.com/photo-1555685812-4b943f1cb0eb?w=400&h=400&fit=crop',
    printedSrc: 'https://images.unsplash.com/photo-1606092195730-5d7b9af1efc5?w=400&h=400&fit=crop',
    label: 'מכונית - Car',
  },
  {
    id: 3,
    photoSrc: 'https://images.unsplash.com/photo-1587300003388-59208cc962cb?w=400&h=400&fit=crop',
    printedSrc: 'https://images.unsplash.com/photo-1606107557195-0e29a4b5b4aa?w=400&h=400&fit=crop',
    label: 'כלב - Dog',
  },
  {
    id: 4,
    photoSrc: 'https://images.unsplash.com/photo-1526170375885-4d8ecf77b99f?w=400&h=400&fit=crop',
    printedSrc: 'https://images.unsplash.com/photo-1565193566173-7a0ee3dbe261?w=400&h=400&fit=crop',
    label: 'מצלמה - Camera',
  },
  {
    id: 5,
    photoSrc: 'https://images.unsplash.com/photo-1493663284031-b7e3aefcae8e?w=400&h=400&fit=crop',
    printedSrc: 'https://images.unsplash.com/photo-1606107557195-0e29a4b5b4aa?w=400&h=400&fit=crop',
    label: 'כרית - Pillow',
  },
  {
    id: 6,
    photoSrc: 'https://images.unsplash.com/photo-1542281286-9e0a16bb7366?w=400&h=400&fit=crop',
    printedSrc: 'https://images.unsplash.com/photo-1606092195730-5d7b9af1efc5?w=400&h=400&fit=crop',
    label: 'כוס - Cup',
  },
];

export function GallerySection() {
  const headerRef = useRef(null);
  const gridRef = useRef(null);
  const headerInView = useInView(headerRef, { once: true, margin: '-60px 0px' });
  const gridInView = useInView(gridRef, { once: true, margin: '-60px 0px' });

  return (
    <section id="gallery" className="py-32" style={{ backgroundColor: 'var(--bg-tertiary)' }}>
      <div className="max-w-6xl mx-auto px-6">
        {/* Header */}
        <motion.div
          ref={headerRef}
          className="text-center mb-16"
          initial="hidden"
          animate={headerInView ? 'visible' : 'hidden'}
          variants={fadeUp}
        >
          <Badge className="mb-4">עבודות לדוגמה · Sample work</Badge>
          <h2
            className="text-4xl md:text-5xl font-bold tracking-tight mb-3"
            style={{ color: 'var(--text-primary)', letterSpacing: '-0.02em' }}
          >
            מה אפשר ליצור
          </h2>
          <p className="text-lg" style={{ color: 'var(--text-secondary)' }}>
            What you can create · מדגמים של לקוחות אמיתיים
          </p>
        </motion.div>

        {/* Gallery grid with stagger */}
        <motion.div
          ref={gridRef}
          className="grid grid-cols-2 md:grid-cols-3 gap-4"
          variants={staggerContainer}
          initial="hidden"
          animate={gridInView ? 'visible' : 'hidden'}
        >
          {galleryItems.map((item) => (
            <motion.div key={item.id} variants={staggerItem}>
              <GalleryCard item={item} />
            </motion.div>
          ))}
        </motion.div>

        {/* CTA */}
        <motion.div
          className="text-center mt-12"
          initial={{ opacity: 0, y: 16 }}
          animate={gridInView ? { opacity: 1, y: 0 } : {}}
          transition={{ delay: 0.5, duration: 0.4 }}
        >
          <a
            href="/studio"
            className="inline-flex items-center gap-2 px-8 py-4 rounded-full text-base font-semibold text-white transition-all duration-300 hover:scale-[1.02] hover:shadow-lg"
            style={{ backgroundColor: 'var(--accent)' }}
          >
            צרו את שלכם · Create yours
          </a>
        </motion.div>
      </div>
    </section>
  );
}

function GalleryCard({ item }: { item: typeof galleryItems[0] }) {
  return (
    <motion.div
      className="group relative aspect-square rounded-2xl overflow-hidden cursor-pointer"
      style={{ boxShadow: 'var(--shadow-md)' }}
      whileHover={{ scale: 1.02 }}
      transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
    >
      {/* Photo (shown on hover) */}
      <div className="absolute inset-0 transition-opacity duration-500 opacity-0 group-hover:opacity-100 z-10">
        <SafeImage src={item.photoSrc} alt={`Original - ${item.label}`} fill className="object-cover" placeholderLabel={item.label} />
        <div
          className="absolute inset-0 flex items-end p-4"
          style={{ background: 'linear-gradient(to top, rgba(0,0,0,0.6) 0%, transparent 60%)' }}
        >
          <span className="text-white text-sm font-medium">📸 Original photo</span>
        </div>
      </div>

      {/* Printed result */}
      <div className="absolute inset-0 transition-opacity duration-500 opacity-100 group-hover:opacity-0">
        <SafeImage src={item.printedSrc} alt={`3D printed - ${item.label}`} fill className="object-cover" placeholderLabel={item.label} />
        <div
          className="absolute inset-0 flex items-end p-4"
          style={{ background: 'linear-gradient(to top, rgba(0,0,0,0.5) 0%, transparent 60%)' }}
        >
          <div>
            <span className="text-white text-sm font-semibold block">{item.label}</span>
            <span className="text-white/70 text-xs">🖨️ 3D Printed</span>
          </div>
        </div>
      </div>
    </motion.div>
  );
}
