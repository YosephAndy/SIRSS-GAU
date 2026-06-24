import { FileText, ArrowRight } from 'lucide-react';
import type { Announcement } from '../types/announcement';

interface AnnouncementsListProps {
  announcements: Announcement[];
}

const PRIORITY_STYLES: Record<Announcement['priority'], string> = {
  URGENT: 'bg-red-100 text-red-700',
  HIGH: 'bg-orange-100 text-orange-700',
  NORMAL: 'bg-blue-100 text-blue-700',
  LOW: 'bg-slate-100 text-slate-700',
};

const PRIORITY_LABELS: Record<Announcement['priority'], string> = {
  URGENT: 'Urgente',
  HIGH: 'Importante',
  NORMAL: 'Aviso',
  LOW: 'Informativo',
};

const DATE_FORMATTER = new Intl.DateTimeFormat('es-PE', {
  day: 'numeric',
  month: 'long',
  year: 'numeric',
});

export function AnnouncementsList({ announcements }: AnnouncementsListProps) {
  return (
    <div className="flex flex-col gap-4 max-w-4xl">
      {announcements.map((announcement) => {
        const isImportant =
          announcement.priority === 'URGENT' || announcement.priority === 'HIGH';
        const style = PRIORITY_STYLES[announcement.priority];
        const label = PRIORITY_LABELS[announcement.priority];
        const publishedAt = DATE_FORMATTER.format(new Date(announcement.createdAt));

        return (
          <article
            key={announcement.id}
            className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm flex flex-col gap-3"
          >
            <div className="flex justify-between items-center">
              <span className={`text-xs font-bold px-3 py-1 rounded-full ${style}`}>
                {label}
              </span>
              <time
                dateTime={announcement.createdAt}
                className="text-xs text-slate-400 font-medium"
              >
                {publishedAt}
              </time>
            </div>
            <h4 className="font-bold text-slate-800">{announcement.title}</h4>
            <p className="text-sm text-slate-600 leading-relaxed whitespace-pre-line">
              {announcement.content}
            </p>
            {isImportant && (
              <span className="text-sm font-bold text-[#2563eb] flex items-center gap-1 mt-2">
                Leer más <ArrowRight size={14} />
              </span>
            )}
          </article>
        );
      })}
    </div>
  );
}

export function AnnouncementsEmptyState() {
  return (
    <div className="bg-white p-8 rounded-2xl border border-slate-100 shadow-sm text-center">
      <FileText className="mx-auto text-slate-300 mb-2" size={32} />
      <p className="text-slate-500">No hay comunicados activos en este momento.</p>
    </div>
  );
}
