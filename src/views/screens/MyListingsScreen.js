import React, {useState, useEffect, useCallback} from 'react';
import {
  Alert,
  Dimensions,
  FlatList,
  Image,
  SafeAreaView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
  ActivityIndicator,
} from 'react-native';
import COLORS from '../../consts/colors';
import {
  getMyListings,
  deleteListing,
  listingImageUrl,
  listingTypeLabel,
  propertyTypeLabel,
  currencyLabel,
} from '../../services/listingService';

const {width} = Dimensions.get('screen');
const cardWidth = width - 40;

const MyListingsScreen = ({navigation}) => {
  const [listings, setListings] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchListings = useCallback(async () => {
    setLoading(true);
    const data = await getMyListings();
    setListings(Array.isArray(data) ? data : []);
    setLoading(false);
  }, []);

  useEffect(() => {
    fetchListings();
  }, [fetchListings]);

  useEffect(() => {
    const unsubscribe = navigation.addListener('focus', fetchListings);
    return unsubscribe;
  }, [navigation, fetchListings]);

  const onDelete = listing => {
    Alert.alert('حذف الإعلان', `هل تريد حذف "${listing.title}"؟`, [
      {text: 'إلغاء', style: 'cancel'},
      {
        text: 'حذف',
        style: 'destructive',
        onPress: async () => {
          await deleteListing(listing.id);
          fetchListings();
        },
      },
    ]);
  };

  const ListingRow = ({item}) => {
    const image =
      item.images && item.images.length > 0
        ? listingImageUrl(item.images[0].img_src)
        : null;
    return (
      <View style={styles.card}>
        <TouchableOpacity
          activeOpacity={0.9}
          style={styles.cardMain}
          onPress={() =>
            navigation.navigate('ListingDetailsScreen', {listing: item})
          }>
          {image ? (
            <Image source={{uri: image}} style={styles.thumb} />
          ) : (
            <View style={[styles.thumb, styles.thumbPlaceholder]}>
              <Text style={{fontSize: 24}}>🏠</Text>
            </View>
          )}
          <View style={styles.cardInfo}>
            <Text style={styles.cardTitle} numberOfLines={1}>
              {item.title}
            </Text>
            <Text style={styles.cardSub} numberOfLines={1}>
              <Text
                style={
                  item.listing_type === 'sale'
                    ? styles.typeSale
                    : styles.typeRent
                }>
                {listingTypeLabel(item.listing_type)}
              </Text>
              {' • '}
              {propertyTypeLabel(item.property_type)}
              {item.city ? ` • ${item.city.arb_name || item.city.name || item.city.eng_name}` : ''}
            </Text>
            <Text style={styles.cardPrice}>
              {Number(item.price).toLocaleString('en')} {currencyLabel(item.currency)}
            </Text>
          </View>
        </TouchableOpacity>
        <View style={styles.cardActions}>
          <TouchableOpacity
            style={styles.actionBtn}
            onPress={() => navigation.navigate('ListingFormScreen', {listing: item})}>
            <Image
              source={require('../../assets/core-icons/edit.png')}
              style={styles.actionIcon}
            />
            <Text style={styles.actionText}>تعديل</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.actionBtn} onPress={() => onDelete(item)}>
            <Image
              source={require('../../assets/core-icons/delete.png')}
              style={styles.actionIcon}
            />
            <Text style={[styles.actionText, {color: '#dc2626'}]}>حذف</Text>
          </TouchableOpacity>
        </View>
      </View>
    );
  };

  return (
    <SafeAreaView style={{flex: 1, backgroundColor: COLORS.light}}>
      <View style={styles.header}>
        <Text style={{fontSize: 20, fontWeight: 'bold'}}>إعلاناتي</Text>
        <View style={{flexDirection: 'row', alignItems: 'center'}}>
          <TouchableOpacity
            style={styles.addBtn}
            onPress={() => navigation.navigate('ListingFormScreen', {})}>
            <Text style={styles.addBtnText}>+ إعلان جديد</Text>
          </TouchableOpacity>
          <TouchableOpacity onPress={navigation.goBack} style={styles.backBtn}>
            <Image
              source={require('../../assets/core-icons/back.png')}
              style={{height: 20, width: 20, tintColor: COLORS.dark}}
            />
          </TouchableOpacity>
        </View>
      </View>

      {loading ? (
        <View style={styles.loadingWrap}>
          <ActivityIndicator size="large" color={COLORS.primary} />
        </View>
      ) : (
        <FlatList
          data={listings}
          keyExtractor={item => String(item.id)}
          renderItem={({item}) => <ListingRow item={item} />}
          contentContainerStyle={styles.listContent}
          showsVerticalScrollIndicator={false}
          ListEmptyComponent={
            <View style={styles.emptyWrap}>
              <Text style={{fontSize: 40}}>📋</Text>
              <Text style={styles.emptyText}>لا توجد إعلانات بعد</Text>
              <TouchableOpacity
                style={styles.addBtnBig}
                onPress={() => navigation.navigate('ListingFormScreen', {})}>
                <Text style={styles.addBtnText}>أضف إعلانك الأول</Text>
              </TouchableOpacity>
            </View>
          }
        />
      )}
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  header: {
    marginTop: 16,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
  },
  addBtn: {
    backgroundColor: COLORS.primary,
    paddingHorizontal: 14,
    height: 38,
    borderRadius: 19,
    justifyContent: 'center',
    marginStart: 10,
  },
  addBtnText: {color: COLORS.white, fontWeight: 'bold', fontSize: 13},
  backBtn: {
    height: 38,
    width: 38,
    borderRadius: 19,
    backgroundColor: COLORS.white,
    justifyContent: 'center',
    alignItems: 'center',
    elevation: 2,
  },
  loadingWrap: {flex: 1, justifyContent: 'center', alignItems: 'center'},
  listContent: {padding: 16, paddingBottom: 40},
  card: {
    width: cardWidth,
    backgroundColor: COLORS.white,
    borderRadius: 14,
    marginBottom: 14,
    elevation: 2,
    shadowColor: '#0f172a',
    shadowOpacity: 0.06,
    shadowRadius: 6,
    shadowOffset: {width: 0, height: 2},
    borderWidth: 1,
    borderColor: '#eef2f7',
    overflow: 'hidden',
  },
  cardMain: {flexDirection: 'row', padding: 12, alignItems: 'center'},
  thumb: {height: 70, width: 70, borderRadius: 10},
  thumbPlaceholder: {
    backgroundColor: COLORS.light,
    justifyContent: 'center',
    alignItems: 'center',
  },
  cardInfo: {flex: 1, marginHorizontal: 12},
  cardTitle: {fontSize: 15, fontWeight: 'bold', color: COLORS.dark},
  cardSub: {fontSize: 12, color: COLORS.grey, marginTop: 3},
  typeSale: {color: '#16a34a', fontWeight: 'bold'},
  typeRent: {color: '#2563eb', fontWeight: 'bold'},
  cardPrice: {fontSize: 14, fontWeight: 'bold', color: COLORS.primary, marginTop: 4},
  cardActions: {
    flexDirection: 'row',
    borderTopWidth: 1,
    borderTopColor: COLORS.light,
  },
  actionBtn: {
    flex: 1,
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 10,
  },
  actionIcon: {height: 18, width: 18, tintColor: COLORS.dark},
  actionText: {fontSize: 13, fontWeight: '600', color: COLORS.dark, marginStart: 6},
  emptyWrap: {alignItems: 'center', marginTop: 80},
  emptyText: {fontSize: 16, color: COLORS.grey, marginTop: 12, marginBottom: 20},
  addBtnBig: {
    backgroundColor: COLORS.primary,
    paddingHorizontal: 24,
    height: 46,
    borderRadius: 23,
    justifyContent: 'center',
  },
});

export default MyListingsScreen;
