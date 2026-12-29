import React, {useState, useEffect} from 'react';
import {
  ActivityIndicator,
  Alert,
  Dimensions,
  Image,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import SelectDropdown from 'react-native-select-dropdown';
import {launchImageLibrary} from 'react-native-image-picker';
import COLORS from '../../consts/colors';
import {
  getCities,
  getMyListing,
  createListing,
  updateListing,
  listingImageUrl,
  LISTING_TYPES,
  PROPERTY_TYPES,
  CURRENCIES,
} from '../../services/listingService';
import {hasToken} from '../../services/userService';

const {width} = Dimensions.get('screen');

const EMPTY_DATA = {
  title: '',
  listing_type: '',
  property_type: '',
  price: '',
  currency: 'ILS',
  city_id: '',
  neighborhood: '',
  address: '',
  bedrooms: '',
  bathrooms: '',
  area_size: '',
  description: '',
};

const toOptions = obj =>
  Object.entries(obj).map(([key, label]) => ({key, label}));

const ListingFormScreen = ({route, navigation}) => {
  const existing = route.params && route.params.listing;
  const isEdit = !!(existing && existing.id);

  const [data, setData] = useState(EMPTY_DATA);
  const [cities, setCities] = useState([]);
  const [newImages, setNewImages] = useState([]);
  const [existingImages, setExistingImages] = useState([]);
  const [loading, setLoading] = useState(false);
  const [fetching, setFetching] = useState(true);
  const [errors, setErrors] = useState({});

  const set = (field, value) => {
    setData(prev => ({...prev, [field]: value}));
    setErrors(prev => ({...prev, [field]: undefined}));
  };

  useEffect(() => {
    async function init() {
      const citiesData = await getCities();
      setCities(Array.isArray(citiesData) ? citiesData : []);
      if (isEdit) {
        const listing = existing.id
          ? await getMyListing(existing.id)
          : existing;
        if (listing && listing.id) {
          const filled = {...EMPTY_DATA};
          Object.keys(EMPTY_DATA).forEach(f => {
            if (listing[f] != null) filled[f] = listing[f];
          });
          if (listing.city && listing.city.name != null) {
            filled.city_id = listing.city.name;
          }
          setData(filled);
          setExistingImages(listing.images || []);
        }
      }
      setFetching(false);
    }
    init();
  }, []);

  const pickImages = async () => {
    const options = {
      selectionLimit: 6,
      maxWidth: 1024,
      maxHeight: 768,
      quality: 0.5,
      mediaType: 'photo',
    };
    try {
      const result = await launchImageLibrary(options);
      if (result.assets && result.assets.length > 0) {
        const remaining = 6 - newImages.length;
        if (result.assets.length > remaining) {
          Alert.alert('تنبيه', 'الحد الأقصى 6 صور');
        }
        setNewImages(prev => [...prev, ...result.assets.slice(0, Math.max(remaining, 0))]);
      }
    } catch (e) {
      console.log(e);
    }
  };

  const removeNewImage = index => {
    setNewImages(prev => prev.filter((_, i) => i !== index));
  };

  const validate = () => {
    const errs = {};
    if (!data.title || data.title.trim().length < 3) errs.title = 'أدخل عنوان الإعلان';
    if (!data.listing_type) errs.listing_type = 'اختر نوع الإعلان';
    if (!data.property_type) errs.property_type = 'اختر نوع العقار';
    if (!data.price || Number(data.price) <= 0) errs.price = 'أدخل السعر';
    if (data.price && Number(data.price) > 999999) {
      errs.price = 'السعر يجب أن يكون أقل من 1,000,000';
    }
    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const submit = async () => {
    if (!(await hasToken())) {
      Alert.alert('تنبيه', 'يجب تسجيل الدخول أولاً لنشر إعلان');
      return;
    }
    if (!validate()) return;
    setLoading(true);
    try {
      const payload = {...data, city_id: data.city_id || null};
      if (isEdit) {
        await updateListing(existing.id, payload);
      } else {
        await createListing(payload, newImages);
      }
      navigation.navigate('MyListingsScreen');
    } catch (e) {
      Alert.alert('خطأ', 'حدث خطأ في حفظ الإعلان، تحقق من البيانات وحاول مجدداً');
    }
    setLoading(false);
  };

  const renderError = field =>
    errors[field] ? <Text style={styles.errorMsg}>{errors[field]}</Text> : null;

  const renderDropdown = (field, label, options, displayKey) => (
    <View style={styles.field}>
      <Text style={styles.label}>{label}</Text>
      <SelectDropdown
        key={String(data[field] ?? '')}
        data={options}
        defaultButtonText="اختر"
        defaultValue={
          options.find(o => String(o.key) === String(data[field])) || null
        }
        onSelect={item => set(field, item.key)}
        buttonTextAfterSelection={item => item.label}
        rowTextForSelection={item => item.label}
        buttonStyle={styles.dropdownButton}
        buttonTextStyle={styles.dropdownButtonText}
        dropdownStyle={styles.dropdownBorder}
        rowStyle={styles.dropdownRow}
        rowTextStyle={styles.dropdownRowText}
      />
      {renderError(field)}
    </View>
  );

  const renderInput = (field, label, props = {}) => (
    <View style={styles.field}>
      <Text style={styles.label}>{label}</Text>
      <TextInput
        style={styles.input}
        value={data[field] != null ? String(data[field]) : ''}
        onChangeText={val => set(field, val)}
        placeholderTextColor={COLORS.grey}
        {...props}
      />
      {renderError(field)}
    </View>
  );

  if (fetching) {
    return (
      <SafeAreaView style={[styles.container, {justifyContent: 'center'}]}>
        <ActivityIndicator size="large" color={COLORS.primary} />
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={navigation.goBack} style={styles.backBtn}>
          <Image
            source={require('../../assets/core-icons/back.png')}
            style={{height: 20, width: 20, tintColor: COLORS.dark}}
          />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>{isEdit ? 'تعديل الإعلان' : 'أضف إعلان جديد'}</Text>
        <View style={{width: 40}} />
      </View>

      <ScrollView contentContainerStyle={styles.form} showsVerticalScrollIndicator={false}>
        {renderInput('title', 'عنوان الإعلان')}

        <View style={styles.row}>
          <View style={styles.half}>
            {renderDropdown('listing_type', 'نوع الإعلان', toOptions(LISTING_TYPES))}
          </View>
          <View style={styles.half}>
            {renderDropdown('property_type', 'نوع العقار', toOptions(PROPERTY_TYPES))}
          </View>
        </View>

        <View style={styles.row}>
          <View style={styles.half}>{renderInput('price', 'السعر', {keyboardType: 'numeric'})}</View>
          <View style={styles.half}>
            {renderDropdown('currency', 'العملة', toOptions(CURRENCIES))}
          </View>
        </View>

        <View style={styles.field}>
          <Text style={styles.label}>المدينة</Text>
          <SelectDropdown
            key={String(data.city_id ?? '')}
            data={cities}
            defaultButtonText="اختر"
            defaultValue={
              cities.find(
                c => String(c.arb_name || c.eng_name) === String(data.city_id),
              ) || null
            }
            onSelect={city => set('city_id', city.arb_name || city.eng_name)}
            buttonTextAfterSelection={city => city.arb_name || city.eng_name}
            rowTextForSelection={city => city.arb_name || city.eng_name}
            buttonStyle={styles.dropdownButton}
            buttonTextStyle={styles.dropdownButtonText}
            dropdownStyle={styles.dropdownBorder}
            rowStyle={styles.dropdownRow}
            rowTextStyle={styles.dropdownRowText}
          />
        </View>

        <View style={styles.row}>
          <View style={styles.half}>{renderInput('neighborhood', 'الحي')}</View>
          <View style={styles.half}>{renderInput('address', 'العنوان')}</View>
        </View>

        <View style={styles.row}>
          <View style={styles.third}>{renderInput('bedrooms', 'غرف النوم', {keyboardType: 'numeric'})}</View>
          <View style={styles.third}>{renderInput('bathrooms', 'الحمامات', {keyboardType: 'numeric'})}</View>
          <View style={styles.third}>{renderInput('area_size', 'المساحة م²', {keyboardType: 'numeric'})}</View>
        </View>

        <View style={styles.field}>
          <Text style={styles.label}>وصف العقار</Text>
          <TextInput
            style={[styles.input, styles.textArea]}
            value={data.description}
            onChangeText={val => set('description', val)}
            placeholderTextColor={COLORS.grey}
            multiline
            numberOfLines={6}
            textAlignVertical="top"
          />
        </View>

        {!isEdit && (
        <View style={styles.field}>
          <Text style={styles.label}>صور العقار</Text>
          {existingImages.length > 0 && (
            <Text style={styles.hint}>الصور الحالية ستبقى، يمكنك إضافة صور جديدة</Text>
          )}
          <View style={styles.imagesRow}>
            {existingImages.map((img, i) => (
              <Image
                key={`old-${i}`}
                source={{uri: listingImageUrl(img.img_src)}}
                style={styles.imageThumb}
              />
            ))}
            {newImages.map((img, i) => (
              <View key={`new-${i}`} style={styles.imageThumbWrap}>
                <Image source={{uri: img.uri}} style={styles.imageThumb} />
                <TouchableOpacity onPress={() => removeNewImage(i)} style={styles.removeBadge}>
                  <Text style={styles.removeText}>✕</Text>
                </TouchableOpacity>
              </View>
            ))}
            {newImages.length + existingImages.length < 6 && (
              <TouchableOpacity style={styles.addImageBtn} onPress={pickImages}>
                <Text style={{fontSize: 28, color: COLORS.primary}}>+</Text>
                <Text style={styles.addImageText}>أضف صورة</Text>
              </TouchableOpacity>
            )}
          </View>
        </View>
        )}

        <TouchableOpacity
          style={[styles.submitBtn, loading && {opacity: 0.7}]}
          onPress={submit}
          disabled={loading}>
          {loading ? (
            <ActivityIndicator color={COLORS.white} />
          ) : (
            <Text style={styles.submitText}>{isEdit ? 'حفظ التعديلات' : 'نشر الإعلان'}</Text>
          )}
        </TouchableOpacity>

        <TouchableOpacity style={styles.cancelBtn} onPress={navigation.goBack}>
          <Text style={styles.cancelText}>إلغاء</Text>
        </TouchableOpacity>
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
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.light,
  },
  backBtn: {
    height: 38,
    width: 38,
    borderRadius: 19,
    backgroundColor: COLORS.light,
    justifyContent: 'center',
    alignItems: 'center',
  },
  headerTitle: {fontSize: 18, fontWeight: 'bold', color: COLORS.dark},
  form: {padding: 18, paddingBottom: 50},
  field: {marginBottom: 14},
  label: {fontSize: 14, fontWeight: '600', color: COLORS.dark, marginBottom: 6},
  input: {
    borderWidth: 1,
    borderColor: '#e2e8f0',
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 12,
    minHeight: 50,
    fontSize: 15,
    color: COLORS.dark,
    backgroundColor: '#fafafa',
  },
  textArea: {minHeight: 110},
  row: {flexDirection: 'row'},
  half: {flex: 1, marginStart: 8},
  third: {flex: 1, marginStart: 8},
  dropdownButton: {
    width: '100%',
    height: 50,
    borderRadius: 12,
    backgroundColor: '#fafafa',
    borderWidth: 1,
    borderColor: '#e2e8f0',
  },
  dropdownButtonText: {fontSize: 14, color: COLORS.dark, textAlign: 'right'},
  dropdownBorder: {borderRadius: 12},
  dropdownRow: {paddingHorizontal: 14},
  dropdownRowText: {fontSize: 14, color: COLORS.dark, textAlign: 'right'},
  errorMsg: {color: '#dc2626', fontSize: 12, marginTop: 4},
  imagesRow: {flexDirection: 'row', flexWrap: 'wrap'},
  imageThumbWrap: {position: 'relative'},
  imageThumb: {height: 72, width: 72, borderRadius: 10, marginStart: 8, marginBottom: 8},
  removeBadge: {
    position: 'absolute',
    top: -4,
    left: 2,
    backgroundColor: '#dc2626',
    borderRadius: 9,
    height: 18,
    width: 18,
    justifyContent: 'center',
    alignItems: 'center',
  },
  removeText: {color: COLORS.white, fontSize: 11, fontWeight: 'bold'},
  addImageBtn: {
    height: 72,
    width: 72,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: COLORS.primary,
    borderStyle: 'dashed',
    justifyContent: 'center',
    alignItems: 'center',
    marginStart: 8,
    marginBottom: 8,
  },
  addImageText: {fontSize: 11, color: COLORS.primary, fontWeight: '600'},
  hint: {fontSize: 12, color: COLORS.grey, marginBottom: 6},
  submitBtn: {
    backgroundColor: COLORS.primary,
    height: 54,
    borderRadius: 14,
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 16,
    elevation: 3,
    shadowColor: COLORS.primary,
    shadowOpacity: 0.3,
    shadowRadius: 6,
    shadowOffset: {width: 0, height: 3},
  },
  submitText: {color: COLORS.white, fontSize: 17, fontWeight: 'bold'},
  cancelBtn: {
    borderWidth: 1.5,
    borderColor: COLORS.primary,
    height: 54,
    borderRadius: 14,
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 12,
  },
  cancelText: {color: COLORS.primary, fontSize: 17, fontWeight: 'bold'},
});

export default ListingFormScreen;
