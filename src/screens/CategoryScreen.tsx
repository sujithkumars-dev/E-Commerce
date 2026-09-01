import Feather from '@react-native-vector-icons/feather';
import React, {useEffect, useState} from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  SectionList,
  Image,
  Pressable,
} from 'react-native';
import { colors } from '../theme/colors';
import { fonts } from '../theme/fonts';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useDispatch,useSelector } from 'react-redux';
import type { RootState,AppDispatch } from '../store/store';

import { fetchProductsByCategory} from '../store/slices/productSlice';

const categories = [
  'Men',
  'Women',
  'Boys',
  'Girls',
];

// const sections = [
//   {
//     title: 'Traditional',
//     data: [
//       [
//         {
//           name: 'Turban',
//           image:
//             'https://images.unsplash.com/photo-1610652492500-ded49ceeb378?w=300',
//         },
//         {
//           name: 'Dhoti',
//           image:
//             'https://images.unsplash.com/photo-1594938298603-c8148c4dae35?w=300',
//         },
//         {
//           name: 'Kurtha',
//           image:
//             'https://images.unsplash.com/photo-1598808503746-f34c53b9323e?w=300',
//         },
//       ],
//       [
//         {
//           name: 'Sherwani suit',
//           image:
//             'https://images.unsplash.com/photo-1593032465175-481ac7f401a0?w=300',
//         },
//       ],
//     ],
//   },

//   {
//     title: 'Shirts',
//     data: [
//       [
//         {
//           name: 'Polo Shirt',
//           image:
//             'https://images.unsplash.com/photo-1627225924765-552d49cf47ad?w=300',
//         },
//         {
//           name: 'Denim shirt',
//           image:
//             'https://images.unsplash.com/photo-1602810318383-e386cc2a3ccf?w=300',
//         },
//         {
//           name: 'Party wear',
//           image:
//             'https://images.unsplash.com/photo-1596755094514-f87e34085b2c?w=300',
//         },
//       ],
//     ],
//   },

//   {
//     title: 'T-Shirts',
//     data: [
//       [
//         {
//           name: 'Off Sleeve',
//           image:
//             'https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?w=300',
//         },
//         {
//           name: 'Full Sleeve',
//           image:
//             'https://images.unsplash.com/photo-1556821840-3a63f95609a7?w=300',
//         },
//         {
//           name: 'Oversized',
//           image:
//             'https://images.unsplash.com/photo-1551488831-00ddcb6c6bd3?w=300',
//         },
//       ],
//     ],
//   },
// ];

const categoryMap: {
  [key: string]: string;
} = {
  Men: "men's clothing",
  Women: "women's clothing",
  Boys: "men's clothing",
  Girls: "women's clothing",
};

export default function CategoriesScreen() {
  const [selectedCategory, setSelectedCategory] = useState('Men');

  const dispatch = useDispatch<AppDispatch>();

    const {
    products,
    loading,
    error,
  } = useSelector(
    (state: RootState) =>
      state.products,
  );
 useEffect(() => {

    dispatch(
      fetchProductsByCategory(
        categoryMap['Men'],
      ),
    );

  }, [dispatch]);

  return (
    <SafeAreaView style={{flex:1}}>
      
    <View style={styles.container}>


      <View style={styles.header}>
        <Text style={styles.title}>
          Categories
        </Text>

        <Feather name="shopping-bag" color="grey" size={20} />
      </View>


      <View style={styles.mainContainer}>


        <View style={styles.leftContainer}>

          <FlatList
            data={categories}
            keyExtractor={item => item}
            showsVerticalScrollIndicator={false}
            renderItem={({item}) => {

              const isSelected =
                selectedCategory === item;

              return (
                // <Pressable
                //   onPress={() =>
                //     setSelectedCategory(item)


                //   }
                  
                //   style={[
                //     styles.categoryItem,
                //     isSelected &&
                //       styles.selectedCategoryItem,
                //   ]}
                // >
                  <Pressable

                    onPress={() => {

                      // Change selected category
                      setSelectedCategory(item);


                      // Convert UI category
                      // to API category
                      const apiCategory =
                        categoryMap[item];


                      // Call API
                      dispatch(
                        fetchProductsByCategory(
                          apiCategory,
                        ),
                      );

                    }}


                    style={[
                      styles.categoryItem,

                      isSelected &&
                        styles.selectedCategoryItem,
                    ]}

                  >
                  <Text
                    style={[
                      styles.categoryText,
                      isSelected &&
                        styles.selectedCategoryText,
                    ]}
                  >
                    {item}
                  </Text>
                </Pressable>
              );
            }}
          />

        </View>


        {/* <View style={styles.rightContainer}>

          <SectionList
            sections={sections}
              keyExtractor={(item, index) =>
                `${item.map(category => category.name).join('-')}-${index}`
              }
            showsVerticalScrollIndicator={false}
            stickySectionHeadersEnabled={false}
            // numColumns={3}

            renderSectionHeader={({section}) => (
              <Text style={styles.sectionTitle}>
                {section.title}
              </Text>
            )}

              renderItem={({ item }) => (
                <View style={styles.row}>
                  {item.map(category => (
                    <View style={styles.item} key={category.name}>
                      <Image
                        source={{ uri: category.image }}
                        style={styles.image}
                      />

                      <Text style={styles.itemName}>
                        {category.name}
                      </Text>
                    </View>
                  ))}
                </View>
              )} />

        </View> */}
        <View style={styles.rightContainer}>

  {loading && (
    <Text style={styles.loadingText}>
      Loading...
    </Text>
  )}

  {error && (
    <Text style={styles.errorText}>
      {error}
    </Text>
  )}

  {!loading && !error && (
    <FlatList
      data={products}
      keyExtractor={item =>
        item.id.toString()
      }
      showsVerticalScrollIndicator={false}
      renderItem={({item}) => (
        <View style={styles.productItem}>

          <Image
            source={{
              uri: item.image,
            }}
            style={styles.image}
          />

          <Text
            style={styles.itemName}
            numberOfLines={2}
          >
            {item.title}
          </Text>

          {/* <Text>
            ₹{item.price}
          </Text> */}

        </View>
      )}
    />
  )}

</View>

      </View>

    </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({


  container: {
    flex: 1,
    backgroundColor: '#FFFFFF',
  },

  header: {
    height: 50,
    paddingHorizontal: 14,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },

  title: {
    fontSize: 21,
    fontWeight: '600',
    color: '#111111',
  },

  bagIcon: {
    fontSize: 25,
    color: '#111111',
  },

  mainContainer: {
    flex: 1,
    flexDirection: 'row',
  },

  leftContainer: {
    width: '31%',
    backgroundColor: '#F4F4F4',
  },

  categoryItem: {
    height: 56,
    justifyContent: 'center',
    paddingLeft: 13,
  },

  selectedCategoryItem: {
    backgroundColor: '#FFFFFF',
    borderRightWidth: 2,
    borderRightColor: '#2839C7',
  },

  categoryText: {
    fontSize: 16,
    color: '#666666',
  },

  selectedCategoryText: {
    color: '#2839C7',
    fontWeight: '500',
  },


  rightContainer: {
    flex: 1,
    paddingHorizontal: 14,
  },

  sectionTitle: {
    fontSize: 17,
    fontWeight: '600',
    color: '#111111',
    marginTop: 0,
    marginBottom: 14,
  },

  columnWrapper: {
    justifyContent: 'space-between',
  },

  productItem: {
    width: '31%',
    alignItems: 'center',
    marginBottom: 20,
  },

  productImage: {
    width: 58,
    height: 58,
    borderRadius: 29,
    resizeMode: 'cover',
  },

  productName: {
    marginTop: 7,
    fontSize: 12,
    lineHeight: 16,
    color: '#777777',
    textAlign: 'center',
  },
  row: {
  flexDirection: 'row',
  justifyContent: 'space-between',
  marginBottom: 18,
},
 itemRow: {
  flexDirection: 'row',
  justifyContent: 'space-between',
  marginBottom: 18,
},


item: {
  width: '30%',
  alignItems: 'center',
},

image: {
  width: 58,
  height: 58,
  borderRadius: 29,
},

itemName: {
  marginTop: 6,
  fontSize: 12,
  textAlign: 'center',
  color: colors.textSecondary,
  fontFamily: fonts.regular,
},
loadingText: {
  textAlign: 'center',
  marginTop: 20,
  fontSize: 14,
  color: '#666666',
},

errorText: {
  textAlign: 'center',
  marginTop: 20,
  fontSize: 14,
  color: 'red',
},
});