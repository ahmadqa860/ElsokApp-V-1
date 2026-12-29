import React, {useState, useEffect} from 'react';
import {
  Dimensions,
  Image,
  Linking,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import COLORS from '../../consts/colors';
import {
  getListing,
  getListingContact,
  listingImageUrl,
  listingTypeLabel,
  propertyTypeLabel,
  currencyLabel,
} from '../../services/listingService';

const {width} = Dimensions.get('window');

const ListingDetailsScreen = ({route, navigation}) => {
  const {listing: initialListing} = route.params || {};
  const [listing, setListing] = useState(initialListing || null);
  const [contact, setContact] = useState(null);
  const [contactError, setContactError] = useState(false);

  useEffect(() => {
    const id = initialListing && initialListing.id;
    if (!id) return;
    getListing(id).then(data => {
      if (data && data.id) setListing(data);
    });
    getListingContact(id)
      .then(data => {
        if (data && data.name) setContact(data);
        else setContactError(true);
      })
      .catch(() => setContactError(true));
  }, [initialListing]);

  if (!listing) {
    return (
      <SafeAreaView style={styles.container}>
        <Text style={{textAlign: 'center', marginTop: 50}}>جارٍ التحميل...</Text>
      </SafeAreaView>
    );
  }

  const images = (listing.images || []).map(img => listingImageUrl(img.img_src));

  const Spec = ({label, value}) =>
    value != null && value !== '' ? (
      <View style={styles.specItem}>
        <Text style={styles.specLabel}>{label}</Text>
        <Text style={styles.specValue}>{value}</Text>
      </View>
    ) : null;

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={navigation.goBack} style={styles.backBtn}>
          <Image
            source={require('../../assets/core-icons/back.png')}
            style={{height: 22, width: 22, tintColor: COLORS.dark}}
          />
        </TouchableOpacity>
        <Text style={styles.headerTitle} numberOfLines={1}>
          {listing.title}
        </Text>
        <View style={{width: 40}} />
      </View>

      <ScrollView showsVerticalScrollIndicator={false}>
        {images.length > 0 ? (
          <ScrollView
            horizontal
            pagingEnabled
            showsHorizontalScrollIndicator={false}
            style={styles.gallery}>
            {images.map((uri, i) => (
              <Image key={i} source={{uri}} style={styles.galleryImage} />
            ))}
          </ScrollView>
        ) : (
          <View style={[styles.gallery, styles.galleryPlaceholder]}>
            <Text style={{fontSize: 60}}>🏠</Text>
          </View>
        )}
        {images.length > 1 && (
          <Text style={styles.galleryHint}>
            اسحب لعرض {images.length} صور
          </Text>
        )}

        <View style={styles.body}>
          <View style={styles.badgeRow}>
            <View
              style={[
                styles.badge,
                listing.listing_type === 'sale' ? styles.badgeSale : styles.badgeRent,
              ]}>
              <Text style={styles.badgeText}>{listingTypeLabel(listing.listing_type)}</Text>
            </View>
            <View style={styles.badgeType}>
              <Text style={styles.badgeTypeText}>{propertyTypeLabel(listing.property_type)}</Text>
            </View>
          </View>

          <Text style={styles.title}>{listing.title}</Text>
          <Text style={styles.price}>
            {Number(listing.price).toLocaleString('en')} {currencyLabel(listing.currency)}
          </Text>

          <View style={styles.specGrid}>
            <Spec label="غرف النوم" value={listing.bedrooms} />
            <Spec label="الحمامات" value={listing.bathrooms} />
            <Spec label="المساحة" value={listing.area_size ? `${listing.area_size} م²` : null} />
            <Spec
              label="المدينة"
              value={
                listing.city
                  ? listing.city.arb_name || listing.city.eng_name
                  : null
              }
            />
            <Spec label="الحي" value={listing.neighborhood} />
            <Spec label="العنوان" value={listing.address} />
          </View>

          {listing.description ? (
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>وصف العقار</Text>
              <Text style={styles.description}>{listing.description}</Text>
            </View>
          ) : null}

          <View style={[styles.section, styles.contactCard]}>
            <Text style={styles.sectionTitle}>معلومات التواصل</Text>
            {contact ? (
              <>
                <View style={styles.contactRow}>
                  <Text style={styles.contactLabel}>الاسم</Text>
                  <Text style={styles.contactValue}>{contact.name}</Text>
                </View>
                {contact.mobile ? (
                  <TouchableOpacity
                    style={[styles.contactRow, styles.callBtn]}
                    onPress={() => Linking.openURL(`tel:${contact.mobile}`)}>
                    <Text style={styles.contactLabel}>الهاتف</Text>
                    <Text style={[styles.contactValue, {color: COLORS.primary}]}>
                      {contact.mobile} — اتصل الآن
                    </Text>
                  </TouchableOpacity>
                ) : null}
                {contact.city ? (
                  <View style={styles.contactRow}>
                    <Text style={styles.contactLabel}>المدينة</Text>
                    <Text style={styles.contactValue}>{contact.city}</Text>
                  </View>
                ) : null}
              </>
            ) : contactError ? (
              <Text style={styles.contactError}>لا تتوفر معلومات التواصل لهذا الإعلان</Text>
            ) : (
              <Text style={styles.contactError}>جارٍ تحميل بيانات التواصل...</Text>
            )}
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {flex: 1, backgroundColor: COLORS.white},
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 14,
    paddingVertical: 10,
    backgroundColor: COLORS.white,
    elevation: 2,
  },
  backBtn: {
    height: 38,
    width: 38,
    borderRadius: 19,
    backgroundColor: COLORS.light,
    justifyContent: 'center',
    alignItems: 'center',
  },
  headerTitle: {fontSize: 17, fontWeight: 'bold', flex: 1, textAlign: 'center'},
  gallery: {height: width * 0.75, backgroundColor: COLORS.light},
  galleryImage: {width, height: width * 0.75, resizeMode: 'cover'},
  galleryPlaceholder: {justifyContent: 'center', alignItems: 'center'},
  galleryHint: {textAlign: 'center', color: COLORS.grey, fontSize: 12, marginTop: 6},
  body: {padding: 18},
  badgeRow: {flexDirection: 'row', marginBottom: 10},
  badge: {
    paddingHorizontal: 12,
    paddingVertical: 5,
    borderRadius: 14,
    marginStart: 8,
  },
  badgeSale: {backgroundColor: '#16a34a'},
  badgeRent: {backgroundColor: '#2563eb'},
  badgeText: {color: COLORS.white, fontSize: 13, fontWeight: 'bold'},
  badgeType: {
    paddingHorizontal: 12,
    paddingVertical: 5,
    borderRadius: 14,
    backgroundColor: COLORS.secondary,
  },
  badgeTypeText: {color: COLORS.dark, fontSize: 13, fontWeight: 'bold'},
  title: {fontSize: 22, fontWeight: 'bold', color: COLORS.dark},
  price: {fontSize: 24, fontWeight: 'bold', color: COLORS.primary, marginTop: 6},
  specGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginTop: 18,
    backgroundColor: COLORS.light,
    borderRadius: 14,
    padding: 12,
  },
  specItem: {width: '33.33%', paddingVertical: 8, alignItems: 'center'},
  specLabel: {fontSize: 12, color: COLORS.grey},
  specValue: {fontSize: 15, fontWeight: 'bold', color: COLORS.dark, marginTop: 3},
  section: {marginTop: 22},
  sectionTitle: {fontSize: 17, fontWeight: 'bold', color: COLORS.dark, marginBottom: 8},
  description: {fontSize: 15, color: '#444', lineHeight: 24},
  contactCard: {
    backgroundColor: COLORS.light,
    borderRadius: 14,
    padding: 16,
    marginBottom: 30,
  },
  contactRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: '#e5e5e5',
  },
  callBtn: {borderBottomWidth: 0},
  contactLabel: {fontSize: 14, color: COLORS.grey},
  contactValue: {fontSize: 15, fontWeight: 'bold', color: COLORS.dark},
  contactError: {fontSize: 14, color: COLORS.grey, textAlign: 'center', paddingVertical: 10},
});

export default ListingDetailsScreen;
