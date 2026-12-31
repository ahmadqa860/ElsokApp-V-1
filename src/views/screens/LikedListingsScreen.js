import React, {useState, useCallback} from 'react';
import {
  ActivityIndicator,
  Dimensions,
  FlatList,
  Image,
  SafeAreaView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import {useFocusEffect} from '@react-navigation/native';
import COLORS from '../../consts/colors';
import {
  getListings,
  listingImageUrl,
  listingTypeLabel,
  propertyTypeLabel,
  currencyLabel,
} from '../../services/listingService';
import {getLikedIds, toggleLike} from '../../services/likesService';

const {width} = Dimensions.get('screen');
const cardWidth = width / 2 - 24;

const LikedListingsScreen = ({navigation}) => {
  const [listings, setListings] = useState([]);
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    setLoading(true);
    const ids = await getLikedIds();
    const all = await getListings({});
    const allArr = Array.isArray(all) ? all : [];
    setListings(allArr.filter(item => ids.includes(Number(item.id))));
    setLoading(false);
  }, []);

  useFocusEffect(
    useCallback(() => {
      load();
    }, [load]),
  );

  const onUnlike = async id => {
    await toggleLike(id);
    setListings(prev => prev.filter(item => Number(item.id) !== Number(id)));
  };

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
          <TouchableOpacity
            style={styles.likeBtn}
            onPress={() => onUnlike(item.id)}
            hitSlop={{top: 8, bottom: 8, left: 8, right: 8}}>
            <Text style={styles.likeBtnText}>❤️</Text>
          </TouchableOpacity>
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
      <View style={styles.header}>
        <Text style={styles.headerTitle}>❤️ الإعلانات المعجب بها</Text>
        <Text style={styles.headerSub}>{listings.length} إعلان</Text>
      </View>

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
              <Text style={{fontSize: 48}}>🤍</Text>
              <Text style={styles.emptyTitle}>لا توجد إعلانات معجب بها</Text>
              <Text style={styles.emptyText}>
                اضغط على القلب في أي إعلان لحفظه هنا
              </Text>
            </View>
          }
        />
      )}
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  header: {
    paddingHorizontal: 20,
    paddingTop: 14,
    paddingBottom: 10,
    backgroundColor: COLORS.white,
    borderBottomWidth: 1,
    borderBottomColor: '#eef2f7',
  },
  headerTitle: {fontSize: 20, fontWeight: 'bold', color: COLORS.dark},
  headerSub: {fontSize: 13, color: COLORS.grey, marginTop: 2},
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
  likeBtn: {
    position: 'absolute',
    top: 8,
    left: 8,
    height: 30,
    width: 30,
    borderRadius: 15,
    backgroundColor: 'rgba(255,255,255,0.92)',
    justifyContent: 'center',
    alignItems: 'center',
    elevation: 2,
  },
  likeBtnText: {fontSize: 15},
  cardBody: {padding: 12},
  cardTitle: {fontSize: 15, fontWeight: 'bold', color: COLORS.dark},
  cardSub: {fontSize: 12, color: COLORS.grey, marginTop: 4},
  cardFooter: {marginTop: 8, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center'},
  cardPrice: {fontSize: 15, fontWeight: 'bold', color: COLORS.primary},
  emptyWrap: {alignItems: 'center', marginTop: 80, paddingHorizontal: 30},
  emptyTitle: {fontSize: 17, fontWeight: 'bold', color: COLORS.dark, marginTop: 14},
  emptyText: {fontSize: 14, color: COLORS.grey, marginTop: 8, textAlign: 'center', lineHeight: 22},
});

export default LikedListingsScreen;
