const UCI_IFRAME = "https://dataride.uci.ch/iframe";

type UciSeason = {
  Id: number;
  Name: string;
  StartDate: string;
  EndDate: string;
};

type UciRanking = {
  Id: number;
  GroupId: number;
  MomentId: number;
  DisciplineSeasonId: number;
  RankingTypeId: number;
  RankingName: string;
  ObjectRankings: UciRider[];
};

type UciRider = {
  Rank: number;
  PrecedingRank: number;
  DisplayName: string;
  TeamName: string;
  NationName: string;
  NationFullName: string;
  Ages: number | null;
  Points: number;
  ComputationDate: string;
};

function parseUciDate(value: string) {
  const milliseconds = Number(value?.match(/\d+/)?.[0]);
  return Number.isFinite(milliseconds) ? new Date(milliseconds) : null;
}

function rankingFilters(values: { raceType: number; category: number; season: number; moment?: number }) {
  const filters: Array<[string, string]> = [
    ["RaceTypeId", String(values.raceType)],
    ["CategoryId", String(values.category)],
    ["SeasonId", String(values.season)],
  ];
  if (values.moment) filters.push(["MomentId", String(values.moment)]);
  const params = new URLSearchParams({ "filter[logic]": "and" });
  filters.forEach(([field, value], index) => {
    params.set(`filter[filters][${index}][field]`, field);
    params.set(`filter[filters][${index}][operator]`, "eq");
    params.set(`filter[filters][${index}][value]`, value);
  });
  return params;
}

async function getJson<T>(url: string, init?: RequestInit): Promise<T> {
  const response = await fetch(url, {
    ...init,
    headers: {
      accept: "application/json",
      "user-agent": "MaillotProCycling/1.0 (+https://www.mailloteljuego.es)",
      ...(init?.headers ?? {}),
    },
  });
  if (!response.ok) throw new Error(`UCI respondió ${response.status}`);
  return response.json() as Promise<T>;
}

export async function GET() {
  try {
    const seasons = await getJson<UciSeason[]>(`${UCI_IFRAME}/GetDisciplineSeasons/?disciplineId=10`);
    const today = Date.now();
    const season = seasons.find(item => {
      const start = parseUciDate(item.StartDate)?.getTime() ?? 0;
      const end = parseUciDate(item.EndDate)?.getTime() ?? 0;
      return start <= today && today <= end;
    }) ?? seasons[0];
    if (!season) throw new Error("No hay una temporada UCI disponible");

    const rankingRequest = rankingFilters({ raceType: 0, category: 22, season: season.Id });
    rankingRequest.set("disciplineId", "10");
    rankingRequest.set("page", "1");
    rankingRequest.set("pageSize", "40");
    const rankingGroups = await getJson<Array<{ GroupName: string; Rankings: UciRanking[] }>>(
      `${UCI_IFRAME}/RankingsDiscipline/`,
      {
        method: "POST",
        headers: { "content-type": "application/x-www-form-urlencoded; charset=UTF-8" },
        body: rankingRequest,
      },
    );
    const worldGroup = rankingGroups.find(group => group.GroupName === "World Ranking") ?? rankingGroups[0];
    const ranking = worldGroup?.Rankings.find(item =>
      item.RankingTypeId === 1 && item.RankingName === "UCI World Ranking",
    );
    if (!ranking) throw new Error("No se encontró el ranking mundial individual");

    const objectsRequest = rankingFilters({
      raceType: 0,
      category: 22,
      season: season.Id,
      moment: ranking.MomentId,
    });
    objectsRequest.set("rankingId", String(ranking.Id));
    objectsRequest.set("disciplineId", "10");
    objectsRequest.set("rankingTypeId", String(ranking.RankingTypeId));
    objectsRequest.set("page", "1");
    objectsRequest.set("pageSize", "40");
    objectsRequest.set("skip", "0");
    objectsRequest.set("take", "40");
    const objects = await getJson<{ data: UciRider[]; total: number }>(
      `${UCI_IFRAME}/ObjectRankings/`,
      {
        method: "POST",
        headers: { "content-type": "application/x-www-form-urlencoded; charset=UTF-8" },
        body: objectsRequest,
      },
    );
    if (!objects.data.length) throw new Error("La clasificación UCI está vacía");

    const computationDate = parseUciDate(objects.data[0].ComputationDate);
    const riders = objects.data.slice(0, 40).map(rider => ({
      rank: rider.Rank,
      previousRank: rider.PrecedingRank,
      name: rider.DisplayName,
      team: rider.TeamName,
      nation: rider.NationName.trim(),
      nationName: rider.NationFullName,
      age: rider.Ages,
      points: rider.Points,
    }));

    return Response.json(
      {
        riders,
        season: Number(season.Name),
        total: objects.total,
        publishedAt: computationDate?.toISOString() ?? null,
        checkedAt: new Date().toISOString(),
        source: "UCI DataRide",
      },
      {
        headers: {
          "cache-control": "public, max-age=300, s-maxage=900, stale-while-revalidate=3600",
        },
      },
    );
  } catch (error) {
    console.error("No se pudo actualizar el ranking UCI", error);
    return Response.json(
      { error: "No se ha podido consultar la clasificación oficial de la UCI." },
      { status: 502, headers: { "cache-control": "no-store" } },
    );
  }
}
