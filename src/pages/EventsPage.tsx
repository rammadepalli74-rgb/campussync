import { useMemo, useState } from 'react';
import { CalendarDays, RotateCcw, Search } from 'lucide-react';
import { CampusEvent, EventCategory, EventGroup } from '../types';
import { useApp } from '../services/AppContext';
import { Badge } from '../components/ui/Badge';
import { Button } from '../components/ui/Button';
import { EventCard } from '../components/events/EventCard';
import { EventDetailModal } from '../components/events/EventDetailModal';
import { EventRegistrationModal } from '../components/events/EventRegistrationModal';

const EVENT_CATEGORIES: Array<'All' | EventCategory> = [
  'All',
  'Hackathon',
  'Workshop',
  'Seminar',
  'Cultural Fest',
  'Competition',
  'Networking',
  'Sports Meet',
];

export function EventsPage() {
  const { registeredEventIds, cancelEventRegistration, approvedEvents } = useApp();
  const [searchQuery, setSearchQuery] = useState('');
  const [activeCategory, setActiveCategory] = useState<'All' | EventCategory>('All');
  const [activeGroup, setActiveGroup] = useState<'all' | EventGroup>('all');
  const [onlyRegistered, setOnlyRegistered] = useState(false);
  const [sortBy, setSortBy] = useState<'soonest' | 'popular'>('soonest');
  const [selectedEvent, setSelectedEvent] = useState<CampusEvent | null>(null);
  const [registeringEvent, setRegisteringEvent] = useState<CampusEvent | null>(null);

  const handleEventAction = (event: CampusEvent) => {
    if (registeredEventIds.includes(event.id)) {
      cancelEventRegistration(event.id, event.title);
    } else {
      setRegisteringEvent(event);
    }
  };

  const filteredEvents = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const list = approvedEvents.filter((event) => {
      if (activeGroup !== 'all' && event.eventGroup !== activeGroup) return false;
      if (activeCategory !== 'All' && event.category !== activeCategory) return false;
      if (onlyRegistered && !registeredEventIds.includes(event.id)) return false;
      if (!q) return true;
      return (
        event.title.toLowerCase().includes(q) ||
        event.clubName.toLowerCase().includes(q) ||
        event.venue.toLowerCase().includes(q) ||
        event.category.toLowerCase().includes(q) ||
        event.tags.some((t) => t.toLowerCase().includes(q))
      );
    });

    return [...list].sort((a, b) => {
      if (sortBy === 'popular') return b.registeredCount - a.registeredCount;
      return a.date.localeCompare(b.date);
    });
  }, [searchQuery, activeCategory, activeGroup, onlyRegistered, sortBy, registeredEventIds, approvedEvents]);

  const resetFilters = () => {
    setSearchQuery('');
    setActiveCategory('All');
    setActiveGroup('all');
    setOnlyRegistered(false);
    setSortBy('soonest');
  };

  return (
    <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-12 space-y-8">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div className="space-y-2 max-w-2xl">
          <Badge tone="primary">Campus Events</Badge>
          <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-[#0F172A]">
            Upcoming Events & Activities
          </h1>
          <p className="text-sm sm:text-base text-[#64748B]">
            Browse verified workshops, hackathons, competitions, and cultural showcases. Review
            full agendas and confirm your RSVP immediately.
          </p>
        </div>

        <div className="flex items-center gap-3 self-start md:self-auto px-4 py-2.5 rounded-2xl bg-white border border-[#E2E8F0] card-shadow">
          <CalendarDays className="h-5 w-5 text-[#1D4ED8]" />
          <div className="text-sm">
            <span className="font-extrabold text-[#0F172A]">{registeredEventIds.length}</span>{' '}
            <span className="text-[#64748B]">
              {registeredEventIds.length === 1 ? 'RSVP confirmed' : 'RSVPs confirmed'}
            </span>
          </div>
        </div>
      </div>

      {/* Filters */}
      <div className="bg-white rounded-2xl border border-[#E2E8F0] p-5 card-shadow space-y-4">
        <div className="flex flex-col lg:flex-row gap-3">
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 h-4.5 w-4.5 text-[#64748B]" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search events by title, host club, venue, or tag..."
              className="w-full rounded-xl border border-[#E2E8F0] bg-[#F4F6FA] pl-10 pr-4 py-2.5 text-sm text-[#0F172A] placeholder:text-slate-400 focus:bg-white focus:border-[#1D4ED8] focus:outline-none focus:ring-2 focus:ring-[#1D4ED8]/15 transition-colors"
            />
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as 'soonest' | 'popular')}
              aria-label="Sort events"
              className="rounded-xl border border-[#E2E8F0] bg-white px-3.5 py-2.5 text-xs font-semibold text-[#0F172A] focus:border-[#1D4ED8] focus:outline-none focus:ring-2 focus:ring-[#1D4ED8]/15 cursor-pointer"
            >
              <option value="soonest">Sort: Soonest First</option>
              <option value="popular">Sort: Most Registered</option>
            </select>

            <button
              type="button"
              onClick={() => setOnlyRegistered((prev) => !prev)}
              className={`inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl text-xs font-semibold border transition-colors cursor-pointer ${
                onlyRegistered
                  ? 'bg-[#1D4ED8] text-white border-[#1D4ED8]'
                  : 'bg-white text-[#64748B] border-[#E2E8F0] hover:border-[#1D4ED8] hover:text-[#1D4ED8]'
              }`}
            >
              My RSVPs ({registeredEventIds.length})
            </button>

            {(searchQuery || activeCategory !== 'All' || onlyRegistered || sortBy !== 'soonest') && (
              <Button variant="ghost" size="sm" onClick={resetFilters}>
                <RotateCcw className="h-3.5 w-3.5" />
                Reset
              </Button>
            )}
          </div>
        </div>

        {/* Event Group pills (Group 2/3 Non-CGPA & Hackathons) */}
        <div className="flex flex-wrap gap-2 pt-1 pb-2 border-b border-[#F1F5F9]">
          {(
            [
              { id: 'all', label: 'All Groups' },
              { id: 'group_2', label: 'Group 2 · Non-CGPA (0 cr)' },
              { id: 'group_3', label: 'Group 3 · Non-CGPA (0 cr)' },
              { id: 'hackathon', label: 'Hackathons (Credit-Eligible)' },
            ] as const
          ).map((g) => (
            <button
              key={g.id}
              type="button"
              onClick={() => setActiveGroup(g.id)}
              className={`px-3.5 py-1.5 rounded-full text-xs font-semibold transition-colors cursor-pointer border ${
                activeGroup === g.id
                  ? 'bg-[#0F1F3D] text-white border-[#0F1F3D]'
                  : 'bg-[#F4F6FA] text-[#64748B] border-transparent hover:text-[#0F1F3D]'
              }`}
            >
              {g.label}
            </button>
          ))}
        </div>

        {/* Category pills */}
        <div className="flex flex-wrap gap-2 pt-1">
          {EVENT_CATEGORIES.map((category) => {
            const active = activeCategory === category;
            return (
              <button
                key={category}
                type="button"
                onClick={() => setActiveCategory(category)}
                className={`px-3.5 py-1.5 rounded-full text-xs font-semibold transition-colors cursor-pointer border ${
                  active
                    ? 'bg-[#EFF6FF] text-[#1D4ED8] border-[#1D4ED8]/40'
                    : 'bg-[#F4F6FA] text-[#64748B] border-transparent hover:bg-[#EFF6FF]/60 hover:text-[#1D4ED8]'
                }`}
              >
                {category}
              </button>
            );
          })}
        </div>
      </div>

      {/* Results count */}
      <p className="text-sm text-[#64748B]">
        Showing <span className="font-bold text-[#0F172A]">{filteredEvents.length}</span> of{' '}
        {approvedEvents.length} approved events
      </p>

      {/* Events grid */}
      {filteredEvents.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredEvents.map((event) => (
            <EventCard
              key={event.id}
              event={event}
              isRegistered={registeredEventIds.includes(event.id)}
              onViewDetails={setSelectedEvent}
              onToggleRsvp={(e) => handleEventAction(e)}
            />
          ))}
        </div>
      ) : (
        <div className="rounded-2xl bg-white border border-[#E2E8F0] p-12 text-center card-shadow space-y-4">
          <div className="mx-auto h-14 w-14 rounded-2xl bg-[#EFF6FF] flex items-center justify-center">
            <CalendarDays className="h-6 w-6 text-[#1D4ED8]" />
          </div>
          <div className="space-y-1">
            <h2 className="text-lg font-bold text-[#0F172A]">No events match your filters</h2>
            <p className="text-sm text-[#64748B]">
              Try clearing the search query or selecting a different event category.
            </p>
          </div>
          <Button variant="primary" size="sm" onClick={resetFilters}>
            Show All Events
          </Button>
        </div>
      )}

      <EventDetailModal
        event={selectedEvent}
        isRegistered={selectedEvent ? registeredEventIds.includes(selectedEvent.id) : false}
        onClose={() => setSelectedEvent(null)}
        onToggleRsvp={(e) => {
          setSelectedEvent(null);
          handleEventAction(e);
        }}
      />
      <EventRegistrationModal
        event={registeringEvent}
        onClose={() => setRegisteringEvent(null)}
      />
    </div>
  );
}
