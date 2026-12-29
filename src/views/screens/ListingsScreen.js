import React, {useState, useEffect, useCallback} from 'react';
import {
  Dimensions,
  Image,
  SafeAreaView,
  StyleSheet,
  Text,
  TextInput,
  View,
  ActivityIndicator,
  TouchableOpacity,
} from 'react-native';
import {FlatList, ScrollView} from 'react-native-gesture-handler';
import LinearGradient from 'react-native-linear-gradient';
import COLORS from '../../consts/colors';
import {
  getListings,
  listingImageUrl,
  listingTypeLabel,
  propertyTypeLabel,
  currencyLabel,
  LISTING_TYPES,
  PROPERTY_TYPES,
} from '../../services/listingService';
import {hasToken} from '../../services/userService';
import {getUserInfo} from '../../services/userService';

const {width} = Dimensions.get('screen');
const cardWidth = width / 2 - 24;

const TYPE_FILTERS = [
  {key: '', label: 'الكل'},
  {key: 'sale', label: 'للبيع'},
  {key: 'rent', label: 'للإيجار'},
];

const PROPERTY_FILTERS = [
  {key: '', label: 'كل العقارات'},
  ...Object.entries(PROPERTY_TYPES).map(([key, label]) => ({key, label})),
];

const ListingsScreen = ({navigation}) => {
  const [listings, setListings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [appliedSearch, setAppliedSearch] = useState('');
  const [listingType, setListingType] = useState('');
  const [propertyType, setPropertyType] = useState('');
  const [userData, setUserData] = useState(null);

  const fetchListings = useCallback(async () => {
    setLoading(true);
    const data = await getListings({
      q: appliedSearch,
      listing_type: listingType,
      property_type: propertyType,
    });
    setListings(Array.isArray(data) ? data : []);
    setLoading(false);
  }, [appliedSearch, listingType, propertyType]);

  useEffect(() => {
    fetchListings();
  }, [fetchListings]);

  useEffect(() => {
    async function fetchUserData() {
      if (await hasToken()) {
        setUserData(await getUserInfo());
      }
    }
    fetchUserData();
  }, []);

  const onSearchSubmit = () => setAppliedSearch(search);

  const ListingCard = ({item}) => {
    const image =
      item.images && item.images.length > 0
        ? listingImageUrl(item.images[0].img_src)
        : null;
    return (
      <TouchableOpacity
        activeOpacity={0.9}
        style={styles.card}
        onPress={() => navigation.navigate('ListingDetailsScreen', {listing: item})}>
        <View style={styles.imageWrap}>
          {image ? (
            <Image source={{uri: image}} style={styles.cardImage} />
          ) : (
            <View style={[styles.cardImage, styles.imagePlaceholder]}>
              <Text style={{fontSize: 28}}>🏠</Text>
            </View>
          )}
          <View
            style={[
              styles.badge,
              item.listing_type === 'sale' ? styles.badgeSale : styles.badgeRent,
            ]}>
            <Text style={styles.badgeText}>{listingTypeLabel(item.listing_type)}</Text>
          </View>
          {item.images && item.images.length > 1 && (
            <View style={styles.photoBadge}>
              <Text style={styles.photoBadgeText}>📷 {item.images.length}</Text>
            </View>
          )}
        </View>
        <View style={styles.cardBody}>
          <Text style={styles.cardTitle} numberOfLines={1}>
            {item.title}
          </Text>
          <Text style={styles.cardSub} numberOfLines={1}>
            {propertyTypeLabel(item.property_type)}
            {item.city ? ` • ${item.city.arb_name || item.city.name || item.city.eng_name}` : ''}
          </Text>
          <View style={styles.cardFooter}>
            <Text style={styles.cardPrice}>
              {Number(item.price).toLocaleString('en')} {currencyLabel(item.currency)}
            </Text>
          </View>
        </View>
      </TouchableOpacity>
    );
  };

  return (
    <SafeAreaView style={{flex: 1, backgroundColor: COLORS.light}}>
      <LinearGradient
        colors={['#1e3a8a', '#2563eb']}
        start={{x: 0, y: 0}}
        end={{x: 1, y: 1}}
        style={styles.hero}>
        <View style={styles.heroTop}>
          <View>
            <Text style={styles.heroTitle}>العقارات</Text>
            <Text style={styles.heroSub}>
              {userData ? `مرحباً ${userData.name}` : 'ابحث عن عقارك المثالي'}
            </Text>
          </View>
          <Image
            source={require('../../assets/person.png')}
            style={styles.heroAvatar}
          />
        </View>
        <View style={styles.searchWrap}>
          <TextInput
            style={styles.searchInput}
            placeholder="ابحث بالعنوان، الحي، المدينة..."
            placeholderTextColor={COLORS.grey}
            value={search}
            onChangeText={setSearch}
            onSubmitEditing={onSearchSubmit}
            returnKeyType="search"
          />
          <TouchableOpacity style={styles.searchBtn} onPress={onSearchSubmit}>
            <Text style={styles.searchBtnText}>بحث</Text>
          </TouchableOpacity>
        </View>
      </LinearGradient>

      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.chipsRow}>
        {TYPE_FILTERS.map(f => (
          <TouchableOpacity
            key={f.key}
            style={[styles.chip, listingType === f.key && styles.chipActive]}
            onPress={() => setListingType(f.key)}>
            <Text style={[styles.chipText, listingType === f.key && styles.chipTextActive]}>
              {f.label}
            </Text>
          </TouchableOpacity>
        ))}
      </ScrollView>

      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.chipsRow}>
        {PROPERTY_FILTERS.map(f => (
          <TouchableOpacity
            key={f.key}
            style={[styles.chip, propertyType === f.key && styles.chipActive]}
            onPress={() => setPropertyType(f.key)}>
            <Text style={[styles.chipText, propertyType === f.key && styles.chipTextActive]}>
              {f.label}
            </Text>
          </TouchableOpacity>
        ))}
      </ScrollView>

      {!loading && (
        <Text style={styles.resultCount}>
          {listings.length === 0 ? 'لا توجد نتائج' : `${listings.length} إعلان`}
        </Text>
      )}

      {loading ? (
        <View style={styles.loadingWrap}>
          <ActivityIndicator size="large" color={COLORS.primary} />
        </View>
      ) : (
        <FlatList
          data={listings}
          numColumns={2}
          keyExtractor={item => String(item.id)}
          renderItem={({item}) => <ListingCard item={item} />}
          contentContainerStyle={styles.listContent}
          showsVerticalScrollIndicator={false}
          ListEmptyComponent={
            <View style={styles.emptyWrap}>
              <Text style={{fontSize: 40}}>🏘️</Text>
              <Text style={styles.emptyText}>لا توجد إعلانات حالياً</Text>
            </View>
          }
        />
      )}
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  hero: {
    marginTop: 12,
    marginHorizontal: 16,
    borderRadius: 20,
    padding: 20,
  },
  heroTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  heroTitle: {fontSize: 24, fontWeight: 'bold', color: COLORS.white},
  heroSub: {fontSize: 13, color: 'rgba(255,255,255,0.8)', marginTop: 4},
  heroAvatar: {
    height: 46,
    width: 46,
    borderRadius: 23,
    borderWidth: 2,
    borderColor: 'rgba(255,255,255,0.5)',
  },
  searchWrap: {
    flexDirection: 'row',
  },
  searchInput: {
    flex: 1,
    height: 48,
    backgroundColor: COLORS.white,
    borderRadius: 14,
    paddingHorizontal: 16,
    fontSize: 15,
    elevation: 2,
  },
  searchBtn: {
    width: 70,
    height: 48,
    marginStart: 10,
    backgroundColor: 'rgba(255,255,255,0.2)',
    borderRadius: 14,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.4)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  searchBtnText: {color: COLORS.white, fontWeight: 'bold', fontSize: 15},
  chipsRow: {
    paddingHorizontal: 16,
    paddingVertical: 10,
    alignItems: 'center',
  },
  chip: {
    paddingHorizontal: 16,
    height: 36,
    borderRadius: 18,
    backgroundColor: COLORS.white,
    justifyContent: 'center',
    marginStart: 8,
    elevation: 1,
  },
  chipActive: {backgroundColor: COLORS.primary},
  chipText: {fontSize: 14, color: COLORS.dark, fontWeight: '600'},
  chipTextActive: {color: COLORS.white},
  resultCount: {
    fontSize: 13,
    color: COLORS.grey,
    fontWeight: '600',
    paddingHorizontal: 24,
    marginTop: 4,
    marginBottom: 2,
  },
  loadingWrap: {flex: 1, justifyContent: 'center', alignItems: 'center'},
  listContent: {paddingHorizontal: 14, paddingBottom: 30},
  card: {
    width: cardWidth,
    backgroundColor: COLORS.white,
    borderRadius: 16,
    margin: 8,
    elevation: 3,
    shadowColor: '#0f172a',
    shadowOpacity: 0.08,
    shadowRadius: 8,
    shadowOffset: {width: 0, height: 3},
    borderWidth: 1,
    borderColor: '#eef2f7',
    overflow: 'hidden',
  },
  imageWrap: {height: 160, backgroundColor: COLORS.light},
  cardImage: {height: 160, width: '100%'},
  imagePlaceholder: {justifyContent: 'center', alignItems: 'center'},
  badge: {
    position: 'absolute',
    top: 10,
    right: 10,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
  },
  badgeSale: {backgroundColor: '#16a34a'},
  badgeRent: {backgroundColor: '#2563eb'},
  badgeText: {color: COLORS.white, fontSize: 12, fontWeight: 'bold'},
  photoBadge: {
    position: 'absolute',
    bottom: 8,
    left: 8,
    backgroundColor: 'rgba(0,0,0,0.65)',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 10,
  },
  photoBadgeText: {color: COLORS.white, fontSize: 11, fontWeight: 'bold'},
  cardBody: {padding: 12},
  cardTitle: {fontSize: 15, fontWeight: 'bold', color: COLORS.dark},
  cardSub: {fontSize: 12, color: COLORS.grey, marginTop: 4},
  cardFooter: {marginTop: 8, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center'},
  cardPrice: {fontSize: 15, fontWeight: 'bold', color: COLORS.primary},
  emptyWrap: {alignItems: 'center', marginTop: 80},
  emptyText: {fontSize: 16, color: COLORS.grey, marginTop: 12},
});

export default ListingsScreen;
