<?php

namespace App\Services;

use App\Game\MissionChallenges;
use App\Game\StarHunt;
use App\Models\ChristmasGreeting;
use App\Models\GameSession;
use App\Models\LeaderboardEntry;
use App\Models\Mission;
use App\Models\MissionProgress;
use Carbon\CarbonImmutable;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Support\Collection;
use Illuminate\Support\Facades\DB;

class GameAnalytics
{
    public function forDays(int $days): array
    {
        $today = CarbonImmutable::now(config('app.timezone'))->startOfDay();
        $start = $today->subDays($days - 1);
        $end = $today->addDay();

        return DB::transaction(function () use ($days, $start, $end): array {
            $starts = $this->daily($this->within(GameSession::query(), 'created_at', $start, $end), 'created_at');
            $restorations = $this->daily($this->within(GameSession::query(), 'star_restored_at', $start, $end), 'star_restored_at');
            $completions = $this->missionCounts('completed_at', $start, $end);
            $pickups = $this->missionCounts('fragment_collected_at', $start, $end);
            $cohort = $this->within(GameSession::query(), 'created_at', $start, $end);
            $requiredMissions = MissionChallenges::slugs();
            $series = [];

            for ($day = $start; $day->lt($end); $day = $day->addDay()) {
                $date = $day->toDateString();
                $series[] = [
                    'date' => $date,
                    'guest_sessions' => (int) $starts->get($date, 0),
                    'restorations' => (int) $restorations->get($date, 0),
                ];
            }

            return [
                'period' => [
                    'days' => $days,
                    'start_date' => $start->toDateString(),
                    'end_date' => $end->subDay()->toDateString(),
                    'timezone' => $start->getTimezone()->getName(),
                ],
                'totals' => [
                    'guest_sessions' => $starts->sum(),
                    'restorations' => $restorations->sum(),
                    'mission_completions' => $completions->sum(),
                    'fragments_collected' => $pickups->sum(),
                    'leaderboard_publications' => $this->within(LeaderboardEntry::query(), 'created_at', $start, $end)->count(),
                    'greetings_created' => $this->within(ChristmasGreeting::query(), 'created_at', $start, $end)->count(),
                ],
                'cohort' => [
                    'guest_sessions' => $starts->sum(),
                    'completed_a_mission' => (clone $cohort)->whereHas(
                        'missionProgress',
                        fn (Builder $query) => $query->where('completed_at', '<', $end),
                    )->count(),
                    'collected_all_fragments' => (clone $cohort)->where(function (Builder $query) use ($end, $requiredMissions): void {
                        foreach ([$requiredMissions, array_keys(StarHunt::PIECES)] as $catalog) {
                            $query->orWhereHas(
                                'missionProgress',
                                fn (Builder $progress) => $progress->where('fragment_collected_at', '<', $end)
                                    ->whereHas('mission', fn (Builder $mission) => $mission->whereIn('slug', $catalog)),
                                '=',
                                count($catalog),
                            );
                        }
                    })->count(),
                    'restored_star' => (clone $cohort)->where('star_restored_at', '<', $end)->count(),
                ],
                'daily' => $series,
                'missions' => Mission::query()->orderBy('position')->get(['id', 'title', 'slug'])->map(
                    fn (Mission $mission): array => [
                        'slug' => $mission->slug,
                        'title' => $mission->title,
                        'completions' => (int) $completions->get($mission->id, 0),
                        'fragments_collected' => (int) $pickups->get($mission->id, 0),
                    ],
                )->all(),
            ];
        });
    }

    private function within(Builder $query, string $field, CarbonImmutable $start, CarbonImmutable $end): Builder
    {
        return $query->where($field, '>=', $start)->where($field, '<', $end);
    }

    private function daily(Builder $query, string $field): Collection
    {
        return $query->selectRaw("substr({$field}, 1, 10) as day, count(*) as total")
            ->groupBy('day')->pluck('total', 'day');
    }

    private function missionCounts(string $field, CarbonImmutable $start, CarbonImmutable $end): Collection
    {
        return $this->within(MissionProgress::query(), $field, $start, $end)
            ->selectRaw('mission_id, count(*) as total')->groupBy('mission_id')->pluck('total', 'mission_id');
    }
}
