import Link from 'next/link';
import { VoxelLogo } from '@/components/ui/VoxelLogo';

export function Footer() {
  return (
    <footer
      className="border-t py-12"
      style={{ borderColor: 'var(--border-subtle)', backgroundColor: 'var(--bg-secondary)' }}
    >
      <div className="max-w-7xl mx-auto px-6">
        <div className="flex flex-col md:flex-row items-center justify-between gap-4">
          <div>
            <VoxelLogo variant="gradient" size={22} />
            <p className="text-sm mt-1" style={{ color: 'var(--text-tertiary)' }}>
              מהדמיה לממשות · From imagination to reality
            </p>
          </div>
          <div className="flex items-center gap-6 text-sm" style={{ color: 'var(--text-tertiary)' }}>
            <Link href="#" className="hover:text-[var(--text-primary)] transition-colors">
              פרטיות · Privacy
            </Link>
            <Link href="#" className="hover:text-[var(--text-primary)] transition-colors">
              תנאי שימוש · Terms
            </Link>
            <span>© 2024 VOXEL</span>
          </div>
        </div>
      </div>
    </footer>
  );
}
