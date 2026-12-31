import React from 'react';
import {
  Linking,
  SafeAreaView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import {ScrollView} from 'react-native-gesture-handler';
import LinearGradient from 'react-native-linear-gradient';
import COLORS from '../../consts/colors';

const FEATURES = [
  {icon: '🎁', title: 'إعلان مجاني 100%', text: 'انشر إعلاناتك العقارية بدون أي رسوم نشر أو اشتراكات.'},
  {icon: '📞', title: 'تواصل مباشر', text: 'رقم الجوال يظهر للمعلن مباشرة — بدون وسيط.'},
  {icon: '🏙️', title: 'كل المدن', text: 'من حيفا والناصرة إلى عكا وباقي المدن والقرى.'},
  {icon: '🔍', title: 'بحث وتصفية', text: 'صفِّ الإعلانات حسب النوع، المدينة، السعر، وغرف النوم.'},
];

const STEPS = [
  {num: '١', title: 'أنشئ حسابك', text: 'سجّل مجاناً في أقل من دقيقة — بالإيميل وكلمة مرور فقط.'},
  {num: '٢', title: 'انشر إعلانك', text: 'أضف صور العقار والسعر والموقع ونوع الإعلان (بيع أو إيجار).'},
  {num: '٣', title: 'تواصل وابدأ', text: 'تواصل مع المهتمين مباشرة عبر الجوال — بدون وسيط وبدون عمولة.'},
];

const AboutScreen = () => {
  return (
    <SafeAreaView style={styles.container}>
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{paddingBottom: 110}}>
        <LinearGradient
          colors={['#1e3a8a', '#2563eb']}
          start={{x: 0, y: 0}}
          end={{x: 1, y: 1}}
          style={styles.hero}>
          <Text style={styles.heroBadge}>السوق — منصة الإعلانات العقارية</Text>
          <Text style={styles.heroTitle}>بيع، شراء أو إيجار{'\n'}كل عقاراتك في مكان واحد</Text>
          <Text style={styles.heroSub}>
            شقق، فلل، أراضي، محلات تجارية ومكاتب في كل المدن — انشر إعلانك
            في دقائق وتواصل مع المهتمين مباشرة بدون وسيط.
          </Text>
        </LinearGradient>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>لماذا تختار السوق؟</Text>
          <View style={styles.grid}>
            {FEATURES.map((f, i) => (
              <View key={i} style={styles.featureCard}>
                <Text style={styles.featureIcon}>{f.icon}</Text>
                <Text style={styles.featureTitle}>{f.title}</Text>
                <Text style={styles.featureText}>{f.text}</Text>
              </View>
            ))}
          </View>
        </View>

        <View style={[styles.section, {backgroundColor: COLORS.white}]}>
          <Text style={styles.sectionTitle}>كيف يعمل؟</Text>
          {STEPS.map((s, i) => (
            <View key={i} style={styles.stepRow}>
              <View style={styles.stepNum}>
                <Text style={styles.stepNumText}>{s.num}</Text>
              </View>
              <View style={{flex: 1}}>
                <Text style={styles.stepTitle}>{s.title}</Text>
                <Text style={styles.stepText}>{s.text}</Text>
              </View>
            </View>
          ))}
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>تواصل معنا</Text>
          <TouchableOpacity
            style={styles.contactCard}
            onPress={() => Linking.openURL('mailto:elsok.group@gmail.com')}>
            <Text style={styles.contactIcon}>✉️</Text>
            <View style={{flex: 1}}>
              <Text style={styles.contactLabel}>البريد الإلكتروني</Text>
              <Text style={styles.contactValue}>
                elsok.group@gmail.com
              </Text>
            </View>
          </TouchableOpacity>
          <TouchableOpacity
            style={styles.contactCard}
            onPress={() =>
              Linking.openURL(
                'https://www.facebook.com/Elsok-105165524642234',
              )
            }>
            <Text style={styles.contactIcon}>📘</Text>
            <View style={{flex: 1}}>
              <Text style={styles.contactLabel}>صفحة فيسبوك</Text>
              <Text style={styles.contactValue}>السوق — Elsok</Text>
            </View>
          </TouchableOpacity>
          <Text style={styles.footerText}>
            © {new Date().getFullYear()} السوق — جميع الحقوق محفوظة
          </Text>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {flex: 1, backgroundColor: COLORS.light},
  hero: {
    margin: 16,
    borderRadius: 20,
    padding: 24,
  },
  heroBadge: {
    color: 'rgba(255,255,255,0.85)',
    fontSize: 13,
    fontWeight: '600',
    marginBottom: 10,
  },
  heroTitle: {
    color: COLORS.white,
    fontSize: 24,
    fontWeight: 'bold',
    lineHeight: 34,
  },
  heroSub: {
    color: 'rgba(255,255,255,0.85)',
    fontSize: 14,
    lineHeight: 22,
    marginTop: 12,
  },
  section: {paddingHorizontal: 16, paddingVertical: 8, marginBottom: 8},
  sectionTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: COLORS.dark,
    marginBottom: 14,
    textAlign: 'center',
  },
  grid: {flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between'},
  featureCard: {
    width: '48%',
    backgroundColor: COLORS.white,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: '#eef2f7',
    padding: 14,
    marginBottom: 12,
    elevation: 2,
    shadowColor: '#0f172a',
    shadowOpacity: 0.06,
    shadowRadius: 6,
    shadowOffset: {width: 0, height: 2},
  },
  featureIcon: {fontSize: 26, marginBottom: 6},
  featureTitle: {fontSize: 15, fontWeight: 'bold', color: COLORS.dark},
  featureText: {fontSize: 12, color: COLORS.grey, marginTop: 4, lineHeight: 18},
  stepRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginBottom: 18,
  },
  stepNum: {
    height: 38,
    width: 38,
    borderRadius: 19,
    backgroundColor: COLORS.primary,
    justifyContent: 'center',
    alignItems: 'center',
    marginEnd: 14,
    marginTop: 2,
  },
  stepNumText: {color: COLORS.white, fontSize: 18, fontWeight: 'bold'},
  stepTitle: {fontSize: 16, fontWeight: 'bold', color: COLORS.dark},
  stepText: {fontSize: 13, color: COLORS.grey, marginTop: 4, lineHeight: 20},
  contactCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.white,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: '#eef2f7',
    padding: 14,
    marginBottom: 10,
    elevation: 2,
    shadowColor: '#0f172a',
    shadowOpacity: 0.06,
    shadowRadius: 6,
    shadowOffset: {width: 0, height: 2},
  },
  contactIcon: {fontSize: 24, marginEnd: 14},
  contactLabel: {fontSize: 12, color: COLORS.grey},
  contactValue: {fontSize: 15, fontWeight: 'bold', color: COLORS.dark, marginTop: 2},
  footerText: {
    textAlign: 'center',
    color: COLORS.grey,
    fontSize: 12,
    marginTop: 20,
  },
});

export default AboutScreen;
