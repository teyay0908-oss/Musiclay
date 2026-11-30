
const JAMENDO_CLIENT_ID = "68628175";

const API_URL = "https://api.jamendo.com/v3.0";

export interface JamendoTrack {
  id: string;
  name: string;
  artist_name: string;
  album_name: string;
  image: string;
  audio: string;
  duration: number;
  audiodownload_allowed: boolean;
  license_ccurl?: string;
}

interface JamendoResponse {
  headers: {
    status: string;
    error_message?: string;
    results_count: number;
  };
  results: JamendoTrack[];
}

// Jamendo API bağlantısı
async function requestJamendo(
  endpoint: string,
  params: Record<string, string> = {}
): Promise<JamendoTrack[]> {
  const query = new URLSearchParams({
    client_id: JAMENDO_CLIENT_ID,
    format: "json",
    limit: "30",
    audioformat: "mp32",
    include: "licenses",
    ...params,
  });

  const response = await fetch(
    `${API_URL}/${endpoint}/?${query.toString()}`
  );

  if (!response.ok) {
    throw new Error(
      `Jamendo API error: ${response.status}`
    );
  }

  const data: JamendoResponse = await response.json();

  if (data.headers.status !== "success") {
    throw new Error(
      data.headers.error_message || "Music catalog error"
    );
  }

  return data.results || [];
}

// Şarkı arama
export async function searchTracks(
  search: string
): Promise<JamendoTrack[]> {
  if (!search.trim()) return [];

  return requestJamendo("tracks", {
    search,
    order: "relevance",
  });
}

// Popüler müzikler
export async function getPopularTracks(): Promise<JamendoTrack[]> {
  return requestJamendo("tracks", {
    order: "popularity_total",
  });
}

// Müzik türüne göre arama
export async function getTracksByGenre(
  genre: string
): Promise<JamendoTrack[]> {
  return requestJamendo("tracks", {
    tags: genre,
  });
}

// Yalnızca indirmeye izin verilen parçaları seç
export async function getDownloadableTracks(
  search: string
): Promise<JamendoTrack[]> {
  const tracks = await searchTracks(search);

  return tracks.filter(
    (track) => track.audiodownload_allowed === true
  );
}
