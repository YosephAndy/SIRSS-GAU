import { FileText } from 'lucide-react';
import { getActiveAnnouncements } from '@/features/announcements/services/get-active-announcements';
import {
  AnnouncementsList,
  AnnouncementsEmptyState,
} from '@/features/announcements/components/announcements-list';

export const dynamic = 'force-dynamic';

export const metadata = {
  title: 'Comunicados Municipales | SIRSS',
  description:
    'Avisos oficiales de la municipalidad para mantener informada a la ciudadanía.',
};

export default async function AnnouncementsPage() {
  const announcements = await getActiveAnnouncements();

  return (
    <div className="py-16 px-4 bg-slate-50 min-h-screen">
      <div className="w-full max-w-[1600px] xl:px-12 mx-auto">
        <h3 className="text-2xl font-bold text-slate-800 flex items-center gap-3 mb-6">
          <FileText className="text-[#3b82f6]" size={28} />
          Comunicados Municipales
        </h3>

        {announcements.length === 0 ? (
          <AnnouncementsEmptyState />
        ) : (
          <AnnouncementsList announcements={announcements} />
        )}
      </div>
    </div>
  );
}
