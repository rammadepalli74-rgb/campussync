import { useMemo, useState } from 'react';
import { RotateCcw, Search, SlidersHorizontal, Users } from 'lucide-react';
import { Club, ClubCategory } from '../types';
import { useApp } from '../services/AppContext';
import { Badge } from '../components/ui/Badge';
import { Button } from '../components/ui/Button';
import { ClubCard } from '../components/clubs/ClubCard';
import { ClubDetailModal } from '../components/clubs/ClubDetailModal';

const CATEGORIES: Array<'All' | ClubCategory> = [
  'All',
  'Technology',
  'Robotics & AI',
  'Cultural',
  'Photography & Media',
  'Literary',
  'Community Service',
  'Sports',
];

export function ExploreClubsPage() {
  const { joinedClubIds, toggleJoinClub, approvedClubs } = useApp();
  const [searchQuery, setSearchQuery] = useState('');
  const [activeCategory, setActiveCategory] = useState<'All' | ClubCategory>('All');
  const [onlyRecruiting, setOnlyRecruiting] = useState(false);
  const [onlyJoined, setOnlyJoined] = useState(false);
  const [selectedClub, setSelectedClub] = useState<Club | null>(null);

  const filteredClubs = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return approvedClubs.filter((club) => {
      if (activeCategory !== 'All' && club.category !== activeCategory) return false;
      if (onlyRecruiting && !club.openForRecruitment) return false;
      if (onlyJoined && !joinedClubIds.includes(club.id)) return false;
      if (!q) return true;
      return (
        club.name.toLowerCase().includes(q) ||
        club.tagline.toLowerCase().includes(q) ||
        club.category.toLowerCase().includes(q) ||
        club.coordinator.toLowerCase().includes(q) ||
        club.tags.some((t) => t.toLowerCase().includes(q))
      );
    });
  }, [searchQuery, activeCategory, onlyRecruiting, onlyJoined, joinedClubIds, approvedClubs]);

  const resetFilters = () => {
    setSearchQuery('');
    setActiveCategory('All');
    setOnlyRecruiting(false);
    setOnlyJoined(false);
  };

  return (
    <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-12 space-y-8">
      {/* Page header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div className="space-y-2 max-w-2xl">
          <Badge tone="primary">Club Directory</Badge>
          <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-[#0F172A]">
            Explore Student Clubs
          </h1>
          <p className="text-sm sm:text-base text-[#64748B]">
            Discover recognized clubs across engineering, arts, literature, sports, and social
            impact. Inspect schedules and request to join in one click.
          </p>
        </div>

        <div className="flex items-center gap-3 self-start md:self-auto px-4 py-2.5 rounded-2xl bg-white border border-[#E2E8F0] card-shadow">
          <Users className="h-5 w-5 text-[#1D4ED8]" />
          <div className="text-sm">
            <span className="font-extrabold text-[#0F172A]">{joinedClubIds.length}</span>{' '}
            <span className="text-[#64748B]">
              {joinedClubIds.length === 1 ? 'club joined' : 'clubs joined'}
            </span>
          </div>
        </div>
      </div>

      {/* Filter bar */}
      <div className="bg-white rounded-2xl border border-[#E2E8F0] p-5 card-shadow space-y-4">
        <div className="flex flex-col lg:flex-row gap-3">
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 h-4.5 w-4.5 text-[#64748B]" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search clubs by name, interest, coordinator, or tag..."
              className="w-full rounded-xl border border-[#E2E8F0] bg-[#F4F6FA] pl-10 pr-4 py-2.5 text-sm text-[#0F172A] placeholder:text-slate-400 focus:bg-white focus:border-[#1D4ED8] focus:outline-none focus:ring-2 focus:ring-[#1D4ED8]/15 transition-colors"
            />
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setOnlyRecruiting((prev) => !prev)}
              className={`inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl text-xs font-semibold border transition-colors cursor-pointer ${
                onlyRecruiting
                  ? 'bg-[#1D4ED8] text-white border-[#1D4ED8]'
                  : 'bg-white text-[#64748B] border-[#E2E8F0] hover:border-[#1D4ED8] hover:text-[#1D4ED8]'
              }`}
            >
              <SlidersHorizontal className="h-3.5 w-3.5" />
              Recruiting Only
            </button>
            <button
              type="button"
              onClick={() => setOnlyJoined((prev) => !prev)}
              className={`inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl text-xs font-semibold border transition-colors cursor-pointer ${
                onlyJoined
                  ? 'bg-[#1D4ED8] text-white border-[#1D4ED8]'
                  : 'bg-white text-[#64748B] border-[#E2E8F0] hover:border-[#1D4ED8] hover:text-[#1D4ED8]'
              }`}
            >
              My Clubs ({joinedClubIds.length})
            </button>
            {(searchQuery || activeCategory !== 'All' || onlyRecruiting || onlyJoined) && (
              <Button variant="ghost" size="sm" onClick={resetFilters}>
                <RotateCcw className="h-3.5 w-3.5" />
                Reset
              </Button>
            )}
          </div>
        </div>

        {/* Category pills */}
        <div className="flex flex-wrap gap-2 pt-1">
          {CATEGORIES.map((category) => {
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
      <div className="flex items-center justify-between text-sm text-[#64748B]">
        <p>
          Showing <span className="font-bold text-[#0F172A]">{filteredClubs.length}</span> of{' '}
          {approvedClubs.length} approved student clubs
        </p>
      </div>

      {/* Clubs grid or empty state */}
      {filteredClubs.length > 0 ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {filteredClubs.map((club) => (
            <ClubCard
              key={club.id}
              club={club}
              isJoined={joinedClubIds.includes(club.id)}
              onViewDetails={setSelectedClub}
              onToggleJoin={(c) => toggleJoinClub(c.id, c.name)}
            />
          ))}
        </div>
      ) : (
        <div className="rounded-2xl bg-white border border-[#E2E8F0] p-12 text-center card-shadow space-y-4">
          <div className="mx-auto h-14 w-14 rounded-2xl bg-[#EFF6FF] flex items-center justify-center">
            <Search className="h-6 w-6 text-[#1D4ED8]" />
          </div>
          <div className="space-y-1">
            <h2 className="text-lg font-bold text-[#0F172A]">No matching clubs found</h2>
            <p className="text-sm text-[#64748B]">
              Try adjusting your search keywords or clearing active category filters.
            </p>
          </div>
          <Button variant="primary" size="sm" onClick={resetFilters}>
            Clear All Filters
          </Button>
        </div>
      )}

      <ClubDetailModal
        club={selectedClub}
        isJoined={selectedClub ? joinedClubIds.includes(selectedClub.id) : false}
        onClose={() => setSelectedClub(null)}
        onToggleJoin={(c) => toggleJoinClub(c.id, c.name)}
      />
    </div>
  );
}
