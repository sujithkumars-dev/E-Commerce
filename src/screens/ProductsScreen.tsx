import React, {useEffect} from 'react';

import {
  View,
  Text,
  FlatList,
  Image,
  Pressable,
  StyleSheet,
  ActivityIndicator,
} from 'react-native';

import {SafeAreaView} from
  'react-native-safe-area-context';

import {
  useDispatch,
  useSelector,
} from 'react-redux';

import type {
  RootState,
  AppDispatch,
} from '../store/store';

import {
  fetchProducts,
} from '../store/slices/productSlice';

import {
  useNavigation,
} from '@react-navigation/native';

import type {
  NativeStackNavigationProp,
} from '@react-navigation/native-stack';

import type {
  ProductStackParamList,
} from '../Navigation/ProductStack';
import { colors } from '../theme/colors';



export default function ProductsScreen() {

const navigation =
  useNavigation<
    NativeStackNavigationProp<
      ProductStackParamList
    >
  >();

  const dispatch =
    useDispatch<AppDispatch>();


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
      fetchProducts(),
    );

  }, [dispatch]);


  return (
    <SafeAreaView style={styles.container}>

      <Text style={styles.title}>
        Products
      </Text>


      {loading && (
        <ActivityIndicator></ActivityIndicator>
      )}


      {error && (
        <Text style={styles.error}>
          {error}
        </Text>
      )}


      {!loading && !error && (

        <FlatList
          data={products}
          numColumns={2}   
          columnWrapperStyle={{
            justifyContent: 'space-between',
          }}
          keyExtractor={item =>
            item.id.toString()
          }

          renderItem={({item}) => (
         
            <Pressable
              style={styles.card}
                onPress={() => {
                navigation.navigate(
                  'ProductDetail',
                  {
                    id: item.id,
                  },
                );
              }}
            >

              <Image
                source={{
                  uri: item.image,
                }}
                style={styles.image}
              />
              {/* <Text style={styles.badge}> 50%</Text> */}
              <Text style={styles.name} >
                {item.title}
              </Text>

              <Text style={styles.price}>
                ₹{item.price}
              </Text>
                          
                        
               <View style={styles.buynowbutton}>
              <Text style={styles.buynowtext}>
                Buy Now
              </Text>
                </View> 
                        
              

            </Pressable>
            
          
          )}
        />

      )}

    </SafeAreaView>
  );
}
const styles = StyleSheet.create({

  container: {
    flex: 1,
    padding: 10,
    
  },

  title: {
    fontSize: 24,
    fontWeight: '600',
    marginBottom: 15,
  },

  card: {
   flexDirection:'column',
    padding: 12,
    marginBottom: 12,
    borderWidth: 1,
    borderRadius: 8,
    backgroundColor:'white' ,
    width:180, 
    borderColor : "grey",
     justifyContent:'space-between'
  },
  

  image: {
   width:150, 
    height: 180,
    resizeMode: 'contain',
  },

  name: {
    fontSize: 15,
    marginTop: 10,
  },

  price: {
    fontSize: 16,
    fontWeight: '600',
    marginTop: 5,
  },

  error: {
    color: 'red',
  },
  buynowbutton:{
    paddingHorizontal:10,
    paddingVertical:10,
    borderRadius: 10,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'black',
  },
 buynowtext:{
   color:'white',
   fontWeight:'bold'
  },
  badge:{
    position:'absolute',
    fontWeight:'bold'
  }

});