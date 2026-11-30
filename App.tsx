
import React, { useMemo, useState } from "react";
import {
  View,
  Text,
  ScrollView,
  TextInput,
  Pressable,
  StyleSheet,
  StatusBar,
} from "react-native";
import { SafeAreaView } from "react-native";

const GREEN = "#B7FF00";
const BACKGROUND = "#080D09";
const CARD = "#151D16";

const songs = [
  { id: "1", title: "Midnight Dreams", artist: "Musiclay Radio", color: "#263D20", emoji: "🌙", category: "Electronic" },
  { id: "2", title: "Lost in Space", artist: "Neon Waves", color: "#26324B", emoji: "🌌", category: "Electronic" },
  { id: "3", title: "Summer Vibes", artist: "Ocean Sounds", color: "#34452C", emoji: "🌴", category: "Chill" },
  { id: "4", title: "Golden Hour", artist: "Indie Soul", color: "#51412A", emoji: "☀️", category: "Indie" },
  { id: "5", title: "Deep Feelings", artist: "Luna", color: "#392B4D", emoji: "💜", category: "Chill" },
  { id: "6", title: "Electric Heart", artist: "Neon Waves", color: "#45302E", emoji: "⚡", category: "Electronic" },
];

export default function App() {
  const [tab, setTab] = useState("Home");
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("All");
  const [favorites, setFavorites] = useState<string[]>([]);
  const [playing, setPlaying] = useState<string | null>(null);

  const filteredSongs = useMemo(() => {
    return songs.filter((song) => {
      const matchesSearch =
        song.title.toLowerCase().includes(search.toLowerCase()) ||
        song.artist.toLowerCase().includes(search.toLowerCase());

      const matchesCategory =
        category === "All" || song.category === category;

      const matchesTab =
        tab !== "Favorites" || favorites.includes(song.id);

      return matchesSearch && matchesCategory && matchesTab;
    });
  }, [search, category, tab, favorites]);

  const toggleFavorite = (id: string) => {
    setFavorites((old) =>
      old.includes(id)
        ? old.filter((item) => item !== id)
        : [...old, id]
    );
  };

  const playSong = (id: string) => {
    setPlaying((old) => old === id ? null : id);
  };

  const currentSong = songs.find((song) => song.id === playing);

  const categories = ["All", "Electronic", "Chill", "Indie"];

  return (
    <SafeAreaView style={styles.safe}>
      <StatusBar barStyle="light-content" backgroundColor={BACKGROUND} />

      <View style={styles.container}>
        <ScrollView
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.scroll}
        >
          <View style={styles.header}>
            <View style={styles.brand}>
              <View style={styles.logo}>
                <Text style={styles.logoIcon}>♫</Text>
              </View>
              <Text style={styles.brandName}>Musiclay</Text>
            </View>
            <Pressable style={styles.profile}>
              <Text style={styles.profileText}>M</Text>
            </Pressable>
          </View>

          <Text style={styles.welcome}>YOUR MUSIC. YOUR WORLD.</Text>
          <Text style={styles.heading}>
            Feel the{"\n"}
            <Text style={styles.green}>music.</Text>
          </Text>

          <View style={styles.searchBox}>
            <Text style={styles.searchIcon}>⌕</Text>
            <TextInput
              value={search}
              onChangeText={setSearch}
              placeholder="Search songs, artists..."
              placeholderTextColor="#778077"
              style={styles.searchInput}
            />
          </View>

          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Explore genres</Text>
          </View>

          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.categories}
          >
            {categories.map((item) => (
              <Pressable
                key={item}
                onPress={() => setCategory(item)}
                style={[
                  styles.category,
                  category === item && styles.categoryActive,
                ]}
              >
                <Text
                  style={[
                    styles.categoryText,
                    category === item && styles.categoryTextActive,
                  ]}
                >
                  {item}
                </Text>
              </Pressable>
            ))}
          </ScrollView>

          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>
              {tab === "Favorites" ? "Your favorites" : "Discover music"}
            </Text>
            <Text style={styles.sectionHint}>
              {filteredSongs.length} tracks
            </Text>
          </View>

          <View style={styles.songGrid}>
            {filteredSongs.map((song) => (
              <View key={song.id} style={styles.songCard}>
                <Pressable
                  onPress={() => playSong(song.id)}
                  style={[styles.cover, { backgroundColor: song.color }]}
                >
                  <Text style={styles.coverEmoji}>{song.emoji}</Text>
                  <View style={styles.coverPlay}>
                    <Text style={styles.coverPlayText}>
                      {playing === song.id ? "Ⅱ" : "▶"}
                    </Text>
                  </View>
                </Pressable>

                <View style={styles.songInfo}>
                  <View style={{ flex: 1 }}>
                    <Text numberOfLines={1} style={styles.songTitle}>
                      {song.title}
                    </Text>
                    <Text numberOfLines={1} style={styles.artist}>
                      {song.artist}
                    </Text>
                  </View>
                  <Pressable onPress={() => toggleFavorite(song.id)}>
                    <Text style={styles.heart}>
                      {favorites.includes(song.id) ? "♥" : "♡"}
                    </Text>
                  </Pressable>
                </View>
              </View>
            ))}
          </View>

          {filteredSongs.length === 0 && (
            <Text style={styles.empty}>
              No music found. Try another search.
            </Text>
          )}

          <View style={styles.footer}>
            <Text style={styles.footerTitle}>MUSICLAY</Text>
            <Text style={styles.footerText}>
              Discover your next favorite song.
            </Text>
          </View>
        </ScrollView>

        {currentSong && (
          <View style={styles.player}>
            <View style={styles.playerCover}>
              <Text style={{ fontSize: 23 }}>{currentSong.emoji}</Text>
            </View>
            <View style={{ flex: 1 }}>
              <Text style={styles.playerTitle}>{currentSong.title}</Text>
              <Text style={styles.playerArtist}>{currentSong.artist}</Text>
            </View>
            <Pressable onPress={() => playSong(currentSong.id)}>
              <Text style={styles.playerButton}>Ⅱ</Text>
            </Pressable>
          </View>
        )}

        <View style={styles.navigation}>
          {[
            { name: "Home", icon: "⌂" },
            { name: "Search", icon: "⌕" },
            { name: "Favorites", icon: "♡" },
            { name: "Library", icon: "▤" },
          ].map((item) => (
            <Pressable
              key={item.name}
              onPress={() => {
                setTab(item.name);
                if (item.name === "Search") setSearch("");
                if (item.name === "Home") setCategory("All");
              }}
              style={styles.navItem}
            >
              <Text
                style={[
                  styles.navIcon,
                  tab === item.name && styles.navActive,
                ]}
              >
                {item.icon}
              </Text>
              <Text
                style={[
                  styles.navText,
                  tab === item.name && styles.navActive,
                ]}
              >
                {item.name}
              </Text>
            </Pressable>
          ))}
        </View>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: BACKGROUND,
  },
  container: {
    flex: 1,
    backgroundColor: BACKGROUND,
  },
  scroll: {
    paddingHorizontal: 22,
    paddingTop: 14,
    paddingBottom: 25,
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 30,
  },
  brand: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },
  logo: {
    width: 42,
    height: 42,
    borderRadius: 13,
    backgroundColor: GREEN,
    justifyContent: "center",
    alignItems: "center",
  },
  logoIcon: {
    color: BACKGROUND,
    fontSize: 29,
    fontWeight: "900",
  },
  brandName: {
    color: GREEN,
    fontSize: 25,
    fontWeight: "900",
    letterSpacing: -1,
  },
  profile: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: CARD,
    borderWidth: 1,
    borderColor: "#34432D",
    alignItems: "center",
    justifyContent: "center",
  },
  profileText: {
    color: GREEN,
    fontWeight: "bold",
    fontSize: 17,
  },
  welcome: {
    color: GREEN,
    fontSize: 10,
    fontWeight: "bold",
    letterSpacing: 3,
    marginBottom: 10,
  },
  heading: {
    color: "#FFFFFF",
    fontSize: 43,
    fontWeight: "900",
    lineHeight: 48,
    marginBottom: 24,
  },
  green: {
    color: GREEN,
  },
  searchBox: {
    height: 53,
    borderRadius: 15,
    backgroundColor: CARD,
    borderWidth: 1,
    borderColor: "#273329",
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 15,
    marginBottom: 30,
  },
  searchIcon: {
    fontSize: 27,
    color: GREEN,
    marginRight: 10,
  },
  searchInput: {
    flex: 1,
    color: "#FFFFFF",
    fontSize: 14,
  },
  sectionHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 15,
  },
  sectionTitle: {
    color: "#FFFFFF",
    fontSize: 19,
    fontWeight: "800",
  },
  sectionHint: {
    color: GREEN,
    fontSize: 12,
  },
  categories: {
    gap: 9,
    paddingBottom: 28,
  },
  category: {
    borderRadius: 20,
    borderWidth: 1,
    borderColor: "#354136",
    paddingVertical: 9,
    paddingHorizontal: 17,
    backgroundColor: CARD,
  },
  categoryActive: {
    backgroundColor: GREEN,
    borderColor: GREEN,
  },
  categoryText: {
    color: "#C2C9C0",
    fontSize: 12,
    fontWeight: "600",
  },
  categoryTextActive: {
    color: BACKGROUND,
    fontWeight: "900",
  },
  songGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "space-between",
    rowGap: 20,
  },
  songCard: {
    width: "48%",
  },
  cover: {
    width: "100%",
    aspectRatio: 1,
    borderRadius: 17,
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 10,
    overflow: "hidden",
  },
  coverEmoji: {
    fontSize: 53,
  },
  coverPlay: {
    position: "absolute",
    bottom: 10,
    right: 10,
    width: 35,
    height: 35,
    borderRadius: 18,
    backgroundColor: GREEN,
    alignItems: "center",
    justifyContent: "center",
  },
  coverPlayText: {
    color: BACKGROUND,
    fontSize: 15,
    fontWeight: "900",
  },
  songInfo: {
    flexDirection: "row",
    alignItems: "center",
    gap: 7,
  },
  songTitle: {
    color: "#FFFFFF",
    fontSize: 13,
    fontWeight: "bold",
  },
  artist: {
    color: "#929B91",
    fontSize: 11,
    marginTop: 4,
  },
  heart: {
    color: GREEN,
    fontSize: 23,
  },
  empty: {
    color: "#A5ADA3",
    textAlign: "center",
    padding: 25,
  },
  footer: {
    marginTop: 38,
    paddingVertical: 25,
    borderTopWidth: 1,
    borderColor: "#273329",
    alignItems: "center",
  },
  footerTitle: {
    color: GREEN,
    fontSize: 17,
    fontWeight: "900",
    letterSpacing: 3,
  },
  footerText: {
    color: "#929B91",
    fontSize: 11,
    marginTop: 7,
  },
  player: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#1B2819",
    marginHorizontal: 12,
    marginBottom: 8,
    padding: 10,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: "#43562C",
    gap: 11,
  },
  playerCover: {
    width: 43,
    height: 43,
    backgroundColor: "#304329",
    borderRadius: 9,
    alignItems: "center",
    justifyContent: "center",
  },
  playerTitle: {
    color: "#FFFFFF",
    fontSize: 13,
    fontWeight: "bold",
  },
  playerArtist: {
    color: "#A5ADA3",
    fontSize: 11,
    marginTop: 3,
  },
  playerButton: {
    color: GREEN,
    fontSize: 25,
    paddingHorizontal: 9,
  },
  navigation: {
    height: 67,
    backgroundColor: "#101710",
    borderTopWidth: 1,
    borderTopColor: "#273329",
    flexDirection: "row",
    justifyContent: "space-around",
    alignItems: "center",
  },
  navItem: {
    alignItems: "center",
    justifyContent: "center",
    gap: 3,
    minWidth: 65,
  },
  navIcon: {
    color: "#879084",
    fontSize: 23,
  },
  navText: {
    color: "#879084",
    fontSize: 10,
  },
  navActive: {
    color: GREEN,
  },
});
