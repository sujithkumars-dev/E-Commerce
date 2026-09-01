import React from 'react';
import {
  View,
  Text,
  Pressable,
  StyleSheet,
  Image,
  SectionList,
} from 'react-native';
import Feather from '@react-native-vector-icons/feather';
import { SafeAreaView } from 'react-native-safe-area-context';

import { colors } from '../theme/colors';
import { fonts } from '../theme/fonts';
import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';

import type { ProfileStackParamList } from '../navigation/ProfileStack';

type ProfileScreenProps = {
  onLogout: () => void;
};
type AccountItem = {
  name: string;
  icon: string;
  iconColor: string;
  screen?: keyof ProfileStackParamList;
};

const accountSections: {
  title: string;
  data: AccountItem[];
}[] = [
    {
      title: 'Account Information',
      data: [
        {
          name: 'My Account',
          icon: 'user',
          iconColor: '#F4921A',
          screen: 'MyAccount',
        },
        {
          name: 'Subscriptions',
          icon: 'credit-card',
          iconColor: '#00BFA5',
          screen: 'Subscriptions',
        },
      ],
    },

    {
      title: 'Activity',
      data: [
        {
          name: 'My Bookmarks',
          icon: 'bookmark',
          iconColor: '#2196F3',
          screen: 'MyBookmarks',
        },
        {
          name: 'Mega Battle Leader Board',
          icon: 'award',
          iconColor: '#00BFA5',
          screen: 'MegaBattle',
        },
        {
          name: 'My Performance',
          icon: 'pie-chart',
          iconColor: '#9C5CFF',
          screen: 'MyPerformance',
        },
      ],
    },

    {
      title: 'Help Center',
      data: [
        {
          name: 'Contact Us',
          icon: 'phone',
          iconColor: '#2196F3',
          screen: 'ContactUs',
        },
        {
          name: 'Refer a Friend',
          icon: 'share-outline',
          iconColor: '#2979FF',
          screen: 'ReferFriend',
        },
        {
          name: 'FAQ',
          icon: 'help-circle',
          iconColor: '#F4921A',
          screen: 'FAQ',
        },
        {
          name: 'About Us',
          icon: 'file-text',
          iconColor: '#9ACD32',
          screen: 'AboutUs',
        },
        {
          name: 'Privacy Policy',
          icon: 'file-text',
          iconColor: '#00BFA5',
          screen: 'PrivacyPolicy',
        },
        {
          name: 'Terms of Use',
          icon: 'file-text',
          iconColor: '#8B5CF6',
          screen: 'TermsOfUse',
        },
      ],
    },
    {
      title: '',
      data: [
        {
          name: 'Log Out',
          icon: 'log-out',
          iconColor: '#F04438',
        },
      ]
    },
  ];

export default function ProfileScreen({
  onLogout,
}: ProfileScreenProps) {
  const navigation =
    useNavigation<
      NativeStackNavigationProp<ProfileStackParamList>
    >();
  return (
    <SafeAreaView style={styles.safeArea}>
      <View style={styles.container}>

        <View style={styles.profileCard}>

          {/* Profile */}
          <View style={styles.profileContainer}>

            <Image
              source={{
                uri: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=300',
              }}
              style={styles.profileImage}
            />

            <View style={styles.profileInfo}>

              <Text style={styles.name}>
                Kristin Watson
              </Text>

              <Text style={styles.degree}>
                Bachelor of Dental Surgery
              </Text>

              <Pressable style={styles.verifyRow}>

                <Text style={styles.verifyText}>
                  ⚠ Verify Email
                </Text>

                <Feather
                  name="chevron-right"
                  size={18}
                  color="#FF9800"
                />

              </Pressable>

            </View>

          </View>


          <View style={styles.planContainer}>

            <View style={styles.crownContainer}>
              <Text style={styles.crown}>
                ♛
              </Text>
            </View>

            <View style={styles.planInfo}>

              <Text style={styles.planTitle}>
                Monthly Plan
              </Text>

              <Text style={styles.renewalText}>
                Next Renewal on 04 Jun 2024
              </Text>

            </View>

            <Pressable style={styles.viewButton}>

              <Text style={styles.viewText}>
                View
              </Text>

              <Feather
                name="chevron-right"
                size={17}
                color="#1683FF"
              />

            </Pressable>

          </View>

        </View>



        <View style={styles.listContainer}>

          <SectionList
            sections={accountSections}

            keyExtractor={(item, index) =>
              `${item.name}-${index}`
            }

            showsVerticalScrollIndicator={false}
            stickySectionHeadersEnabled={false}

            renderSectionHeader={({ section }) => (
              <Text style={styles.accountTitle}>
                {section.title}
              </Text>
            )}

            renderItem={({ item }) => (

              <Pressable
                style={[
                  styles.accountRow,
                  item.name === 'Log Out' &&
                  styles.logoutRow,
                ]}
                onPress={() => {

                  if (item.name === 'Log Out') {
                    onLogout();

                  } else if (item.screen) {
                    navigation.navigate(item.screen);
                  }

                }}
              >

                <View
                  style={[
                    styles.iconContainer,
                    {
                      backgroundColor:
                        item.name === 'Log Out'
                          ? 'transparent'
                          : `${item.iconColor}15`,
                    },
                  ]}
                >

                  <Feather
                    name={item.icon as any}
                    size={19}
                    color={item.iconColor}
                  />

                </View>


                <Text
                  style={[
                    styles.accountText,
                    item.name === 'Log Out' &&
                    styles.logoutText,
                  ]}
                >
                  {item.name}
                </Text>


                {item.name !== 'Log Out' && (
                  <Feather
                    name="chevron-right"
                    size={18}
                    color="#999999"
                  />
                )}

              </Pressable>

            )}

          />

        </View>

      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({


  safeArea: {
    flex: 1,
    backgroundColor: '#FFFFFF',
  },

  container: {
    flex: 1,
    backgroundColor: '#FFFFFF',
  },


  profileContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  profileImage: {
    width: 80,
    height: 80,
    borderRadius: 40,
  },

  profileInfo: {
    flex: 1,
    marginLeft: 15,
  },

  name: {
    fontSize: 17,
    fontWeight: '600',
    color: '#111111',
  },

  degree: {
    fontSize: 14,
    color: '#999999',
    marginTop: 5,
  },

  verifyRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 7,
  },

  verifyText: {
    fontSize: 13,
    color: '#FF9800',
  },
  profileCard: {
    marginHorizontal: 16,
    marginTop: 15,
    padding: 15,
    backgroundColor: '#FFFFFF',
    borderRadius: 12,

    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.08,
    shadowRadius: 5,
    elevation: 3,
  },


  planContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 18,
    paddingTop: 15,
    borderTopWidth: 1,
    borderTopColor: '#EEEEEE',
  },

  crownContainer: {
    width: 38,
    height: 38,
    borderRadius: 19,

    backgroundColor: '#FFF2D9',

    alignItems: 'center',
    justifyContent: 'center',
  },

  crown: {
    fontSize: 21,
    color: '#FFB000',
  },

  planInfo: {
    flex: 1,
    marginLeft: 10,
  },

  planTitle: {
    fontSize: 15,
    fontWeight: '600',
    color: '#111111',
  },

  renewalText: {
    fontSize: 12,
    color: '#999999',
    marginTop: 4,
  },

  viewButton: {
    flexDirection: 'row',
    alignItems: 'center',

    backgroundColor: '#EEF6FF',

    paddingHorizontal: 10,
    paddingVertical: 6,

    borderRadius: 15,
  },

  viewText: {
    fontSize: 12,
    color: '#1683FF',
    marginRight: 2,
  },


  listContainer: {
    flex: 1,
  },

  accountTitle: {
    backgroundColor: '#F5F6F8',

    paddingHorizontal: 15,
    paddingVertical: 10,

    fontSize: 13,
    color: '#5F6673',

    fontFamily: fonts.medium,
  },

  accountRow: {
    minHeight: 56,

    flexDirection: 'row',
    alignItems: 'center',

    paddingHorizontal: 15,

    borderBottomWidth: 1,
    borderBottomColor: '#EEEEEE',
  },

  iconContainer: {
    width: 34,
    height: 34,
    borderRadius: 17,

    alignItems: 'center',
    justifyContent: 'center',
  },

  accountText: {
    flex: 1,

    marginLeft: 12,

    fontSize: 15,
    color: '#101828',

    fontFamily: fonts.regular,
  },
  logoutRow: {
    height: 58,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 15,

    borderTopWidth: 1,
    borderTopColor: '#EEEEEE',

    marginTop: 4,
  },

  logoutIconContainer: {
    width: 34,
    height: 34,
    borderRadius: 17,

    alignItems: 'center',
    justifyContent: 'center',
  },

  logoutText: {
    flex: 1,

    marginLeft: 12,

    fontSize: 15,
    color: '#F04438',

    fontFamily: fonts.medium,
  },
});