import React, { useEffect, useState } from "react";
import {
  View, Text, ScrollView, TextInput, Pressable, StyleSheet,
  StatusBar, Image, ActivityIndicator, Alert,
} from "react-native";
import { SafeAreaView } from "react-native";
import { useAudioPlayer } from "expo-audio";
import {
  getPopularTracks, getTracksByGenre, searchTracks, JamendoTrack,
} from "./src/services/jamendo";

const GREEN = "#B7FF00";
const BACKGROUND = "#080D09";
const CARD = "#151D16";
const categories = ["All", "Electronic", "Chill", "Indie"];

export default function App() {
  const [tab, setTab] = useState("Home");
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("All");
  const [favorites, setFavorites] = useState<string[]>([]);
  const [tracks, setTracks] = useState<JamendoTrack[]>([]);
  const [playing, setPlaying] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const player = useAudioPlayer(null);

  const loadTracks = async (term = "", genre = "All") => {
    setLoading(true);
    setError("");
    try {
      let result: JamendoTrack[];
      if (term.trim()) result = await searchTracks(term.trim());
      else if (genre !== "All") result = await getTracksByGenre(genre.toLowerCase());
      else result = await getPopularTracks();
      setTracks(result);
    } catch (e) {
      setError("Musiqiləri yükləmək alınmadı. İnternet bağlantısını yoxla.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadTracks();
  }, []);

  useEffect(() => {
    const timer = setTimeout(() => loadTracks(search, category), 450);
    return () => clearTimeout(timer);
  }, [search, category]);

  const toggleFavorite = (id: string) => {
    setFavorites(old => old.includes(id) ? old.filter(x => x !== id) : [...old, id]);
  };

  const playSong = async (song: JamendoTrack) => {
    try {
      if (playing === song.id) {
        player.pause();
        setPlaying(null);
      } else {
        player.replace({ uri: song.audio });
        player.play();
        setPlaying(song.id);
      }
    } catch {
      Alert.alert("Xəta", "Bu mahnını səsləndirmək mümkün olmadı.");
    }
  };

  const visibleTracks = tab === "Favorites"
    ? tracks.filter(song => favorites.includes(song.id))
    : tracks;
  const currentSong = tracks.find(song => song.id === playing);

  return (
    <SafeAreaView style={styles.safe}>
      <StatusBar barStyle="light-content" backgroundColor={BACKGROUND} />
      <View style={styles.container}>
        <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scroll}>
          <View style={styles.header}>
            <View style={styles.brand}>
              <View style={styles.logo}><Text style={styles.logoIcon}>♫</Text></View>
              <Text style={styles.brandName}>Musiclay</Text>
            </View>
            <View style={styles.profile}><Text style={styles.profileText}>M</Text></View>
          </View>

          <Text style={styles.welcome}>YOUR MUSIC. YOUR WORLD.</Text>
          <Text style={styles.heading}>Feel the{"\n"}<Text style={styles.green}>music.</Text></Text>

          <View style={styles.searchBox}>
            <Text style={styles.searchIcon}>⌕</Text>
            <TextInput
              value={search}
              onChangeText={setSearch}
              placeholder="Mahnı və ya ifaçı axtar..."
              placeholderTextColor="#778077"
              style={styles.searchInput}
            />
          </View>

          <View style={styles.sectionHeader}><Text style={styles.sectionTitle}>Explore genres</Text></View>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.categories}>
            {categories.map(item => (
              <Pressable key={item} onPress={() => setCategory(item)}
                style={[styles.category, category === item && styles.categoryActive]}>
                <Text style={[styles.categoryText, category === item && styles.categoryTextActive]}>{item}</Text>
              </Pressable>
            ))}
          </ScrollView>

          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>{tab === "Favorites" ? "Your favorites" : "Discover music"}</Text>
            <Text style={styles.sectionHint}>{visibleTracks.length} tracks</Text>
          </View>

          {loading ? <ActivityIndicator color={GREEN} size="large" style={{ margin: 35 }} /> : (
            <View style={styles.songGrid}>
              {visibleTracks.map(song => (
                <View key={song.id} style={styles.songCard}>
                  <Pressable onPress={() => playSong(song)} style={styles.cover}>
                    <Image source={{ uri: song.image }} style={styles.coverImage} />
                    <View style={styles.coverPlay}>
                      <Text style={styles.coverPlayText}>{playing === song.id ? "Ⅱ" : "▶"}</Text>
                    </View>
                  </Pressable>
                  <View style={styles.songInfo}>
                    <View style={{ flex: 1 }}>
                      <Text numberOfLines={1} style={styles.songTitle}>{song.name}</Text>
                      <Text numberOfLines={1} style={styles.artist}>{song.artist_name}</Text>
                    </View>
                    <Pressable onPress={() => toggleFavorite(song.id)}>
                      <Text style={styles.heart}>{favorites.includes(song.id) ? "♥" : "♡"}</Text>
                    </Pressable>
                  </View>
                </View>
              ))}
            </View>
          )}

          {!!error && <Text style={styles.empty}>{error}</Text>}
          {!loading && !error && visibleTracks.length === 0 && (
            <Text style={styles.empty}>Mahnı tapılmadı. Başqa söz axtar.</Text>
          )}
          <View style={styles.footer}>
            <Text style={styles.footerTitle}>MUSICLAY</Text>
            <Text style={styles.footerText}>Discover your next favorite song.</Text>
            <Text style={styles.license}>Music provided by Jamendo</Text>
          </View>
        </ScrollView>

        {currentSong && (
          <View style={styles.player}>
            <Image source={{ uri: currentSong.image }} style={styles.playerCover} />
            <View style={{ flex: 1 }}>
              <Text numberOfLines={1} style={styles.playerTitle}>{currentSong.name}</Text>
              <Text numberOfLines={1} style={styles.playerArtist}>{currentSong.artist_name}</Text>
            </View>
            <Pressable onPress={() => playSong(currentSong)}>
              <Text style={styles.playerButton}>Ⅱ</Text>
            </Pressable>
          </View>
        )}

        <View style={styles.navigation}>
          {[
            { name: "Home", icon: "⌂" }, { name: "Search", icon: "⌕" },
            { name: "Favorites", icon: "♡" }, { name: "Library", icon: "▤" },
          ].map(item => (
            <Pressable key={item.name} onPress={() => {
              setTab(item.name);
              if (item.name === "Search") setSearch("");
              if (item.name === "Home") { setCategory("All"); setSearch(""); }
            }} style={styles.navItem}>
              <Text style={[styles.navIcon, tab === item.name && styles.navActive]}>{item.icon}</Text>
              <Text style={[styles.navText, tab === item.name && styles.navActive]}>{item.name}</Text>
            </Pressable>
          ))}
        </View>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: BACKGROUND },
  container: { flex: 1, backgroundColor: BACKGROUND },
  scroll: { paddingHorizontal: 22, paddingTop: 14, paddingBottom: 25 },
  header: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginBottom: 30 },
  brand: { flexDirection: "row", alignItems: "center", gap: 10 },
  logo: { width: 42, height: 42, borderRadius: 13, backgroundColor: GREEN, justifyContent: "center", alignItems: "center" },
  logoIcon: { color: BACKGROUND, fontSize: 29, fontWeight: "900" },
  brandName: { color: GREEN, fontSize: 25, fontWeight: "900", letterSpacing: -1 },
  profile: { width: 40, height: 40, borderRadius: 20, backgroundColor: CARD, borderWidth: 1, borderColor: "#34432D", alignItems: "center", justifyContent: "center" },
  profileText: { color: GREEN, fontWeight: "bold", fontSize: 17 },
  welcome: { color: GREEN, fontSize: 10, fontWeight: "bold", letterSpacing: 3, marginBottom: 10 },
  heading: { color: "#FFFFFF", fontSize: 43, fontWeight: "900", lineHeight: 48, marginBottom: 24 },
  green: { color: GREEN },
  searchBox: { height: 53, borderRadius: 15, backgroundColor: CARD, borderWidth: 1, borderColor: "#273329", flexDirection: "row", alignItems: "center", paddingHorizontal: 15, marginBottom: 30 },
  searchIcon: { fontSize: 27, color: GREEN, marginRight: 10 },
  searchInput: { flex: 1, color: "#FFFFFF", fontSize: 14 },
  sectionHeader: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", marginBottom: 15 },
  sectionTitle: { color: "#FFFFFF", fontSize: 19, fontWeight: "800" },
  sectionHint: { color: GREEN, fontSize: 12 },
  categories: { gap: 9, paddingBottom: 28 },
  category: { borderRadius: 20, borderWidth: 1, borderColor: "#354136", paddingVertical: 9, paddingHorizontal: 17, backgroundColor: CARD },
  categoryActive: { backgroundColor: GREEN, borderColor: GREEN },
  categoryText: { color: "#C2C9C0", fontSize: 12, fontWeight: "600" },
  categoryTextActive: { color: BACKGROUND, fontWeight: "900" },
  songGrid: { flexDirection: "row", flexWrap: "wrap", justifyContent: "space-between", rowGap: 20 },
  songCard: { width: "48%" },
  cover: { width: "100%", aspectRatio: 1, borderRadius: 17, marginBottom: 10, overflow: "hidden", backgroundColor: CARD },
  coverImage: { width: "100%", height: "100%" },
  coverPlay: { position: "absolute", bottom: 10, right: 10, width: 35, height: 35, borderRadius: 18, backgroundColor: GREEN, alignItems: "center", justifyContent: "center" },
  coverPlayText: { color: BACKGROUND, fontSize: 15, fontWeight: "900" },
  songInfo: { flexDirection: "row", alignItems: "center", gap: 7 },
  songTitle: { color: "#FFFFFF", fontSize: 13, fontWeight: "bold" },
  artist: { color: "#929B91", fontSize: 11, marginTop: 4 },
  heart: { color: GREEN, fontSize: 23 },
  empty: { color: "#A5ADA3", textAlign: "center", padding: 25 },
  footer: { marginTop: 38, paddingVertical: 25, borderTopWidth: 1, borderColor: "#273329", alignItems: "center" },
  footerTitle: { color: GREEN, fontSize: 17, fontWeight: "900", letterSpacing: 3 },
  footerText: { color: "#929B91", fontSize: 11, marginTop: 7 },
  license: { color: "#687367", fontSize: 10, marginTop: 8 },
  player: { flexDirection: "row", alignItems: "center", backgroundColor: "#1B2819", marginHorizontal: 12, marginBottom: 8, padding: 10, borderRadius: 14, borderWidth: 1, borderColor: "#43562C", gap: 11 },
  playerCover: { width: 43, height: 43, backgroundColor: "#304329", borderRadius: 9 },
  playerTitle: { color: "#FFFFFF", fontSize: 13, fontWeight: "bold" },
  playerArtist: { color: "#A5ADA3", fontSize: 11, marginTop: 3 },
  playerButton: { color: GREEN, fontSize: 25, paddingHorizontal: 9 },
  navigation: { height: 67, backgroundColor: "#101710", borderTopWidth: 1, borderTopColor: "#273329", flexDirection: "row", justifyContent: "space-around", alignItems: "center" },
  navItem: { alignItems: "center", justifyContent: "center", gap: 3, minWidth: 65 },
  navIcon: { color: "#879084", fontSize: 23 },
  navText: { color: "#879084", fontSize: 10 },
  navActive: { color: GREEN },
});
