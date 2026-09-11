import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  Pressable,
  ActivityIndicator,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { AuthStackParamList } from '../Navigation/AuthStack';

import { colors } from '../theme/colors';
import { fonts } from '../theme/fonts';

import {

  createUserWithEmailAndPassword
} from '@react-native-firebase/auth';
import { auth,firestore } from '../services/firebase';
import { setDoc,getDoc, doc } from '@react-native-firebase/firestore';
// import launchImageLibrary from '@react-native-image-picker';
import { sendEmailVerification } from '@react-native-firebase/auth';

export default function SignupScreen() {
  const navigation =
    useNavigation<
      NativeStackNavigationProp<AuthStackParamList>
    >();

  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  // const [gender, setGender] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [loading, setLoding] = useState(false);
  // const[profileImage,setProfileImage]



  const handleCreateaccount = async () => {

    if (!fullName || !email || !password || !confirmPassword) {
      console.log('Please fille the fields');
      return true;
    }
    if (password != confirmPassword) {
      console.log('Password should be same');
      return;
    }
    try {
      setLoding(true);

      const userCredential = await createUserWithEmailAndPassword(
        auth,
        email,
        password
      );
      
      const user = userCredential.user;

// Send verification email
     await sendEmailVerification(user);


      //after authentication it create a unique user id 
      const uid = userCredential.user.uid;
      //create a reference using collections(users) using that unique id
      const useRef = doc(
        firestore,
        'users',
        uid,
      );
     
      //create a doc using setdoc()
     await setDoc(useRef,{
       fullName:fullName,
       email:email
     })
      console.log('Account created successfully');
      console.log('User UID:', userCredential.user.uid);

      console.log('User Email:', userCredential.user.email);
      navigation.navigate('Login');

    } catch (error: any) {
      console.log('SIGNUP ERROR:', error);
      console.log('ERROR CODE:', error.code);
      console.log('ERROR MESSAGE:', error.message);
    }
    setLoding(false);
  };

  // const handleselectimage = async ()=>{
  //   const result = await launchImageLibrary({
  //     mediaType :'photo',
  //   });
  // }
  // if(result.didCancel){
  //   console.log("user not select  a image");
  // }
  // if(result.errorCode){
  //   console.log("error",result.errorMessage)
  // }


  return (
    <SafeAreaView style={styles.container}>

      {/* Back */}
      <Pressable
        style={styles.backButton}
        onPress={() => {}}>
        <Text style={styles.backArrow}>‹</Text>
      </Pressable>

      {/* Content */}
      <View style={styles.content}>

        <Text style={styles.title}>
          Signup to your Account
        </Text>

        <Text style={styles.subtitle}>
          Kindly enter the details to create your account.
        </Text>
        

        {/* <View style={styles.profileContainer}>
          <Pressable
            style={styles.profileImageButton}
            onPress={handleselectimage}>
            {profileImage ? (
              <Image
                source={{ uri: profileImage }}
                style={styles.profileImage}
              />
            ) : (
              <Text style={styles.profileImageText}>
                +
              </Text>
            )}
            <Text style={styles.uploadText}> Upload Profile Image</Text>

          </Pressable>

        </View> */}


        {/* Full Name */}
        <View style={styles.fieldContainer}>

          <Text style={styles.label}>
            Full name
          </Text>

          <TextInput
            value={fullName}
            onChangeText={setFullName}
            placeholder="Ex: Robert"
            placeholderTextColor={colors.placeholder}
            style={styles.input}
          />

        </View>

        {/* Email */}
        <View style={styles.fieldContainer}>

          <Text style={styles.label}>
            Email address
          </Text>

          <TextInput
            value={email}
            onChangeText={setEmail}
            placeholder="Ex: robert@gmail.com"
            placeholderTextColor={colors.placeholder}
            keyboardType="email-address"
            autoCapitalize="none"
            style={styles.input}
          />

        </View>

        {/* Gender */}
        {/* <View style={styles.fieldContainer}>

          <Text style={styles.label}>
            Gender
          </Text>

          <Pressable
            style={styles.genderInput}
            onPress={() => { }}>

            <Text
              style={[
                styles.genderText,
                gender && styles.selectedGender,
              ]}>
              {gender || 'Select'}
            </Text>

            <Text style={styles.arrow}>
              ˅
            </Text>

          </Pressable>

        </View> */}

        <View style={styles.fieldContainer}>

          <Text style={styles.label}>
            Password
          </Text>

          <TextInput
            value={password}
            onChangeText={setPassword}
            placeholder="Enter password"
            placeholderTextColor='grey'
            secureTextEntry
            style={styles.input}
          />
        </View>

        <View style={styles.fieldContainer}>

          <Text style={styles.label}>
            Password
          </Text>

          <TextInput
            value={confirmPassword}
            onChangeText={setConfirmPassword}
            placeholder="Enter password"
            placeholderTextColor='grey'
            secureTextEntry
            style={styles.input}
          />
        </View>

      </View>




      {/* Bottom */}
      <View style={styles.footer}>

        <Pressable
          style={styles.createButton}
          onPress={handleCreateaccount}
          disabled={loading}>


          <Text style={styles.createText}>
            {loading ? <ActivityIndicator color={'white'} /> : <Text> Create </Text>}
          </Text>

        </Pressable>

        <Pressable
          style={styles.skipButton}
          onPress={() => { }}>
          <Text style={styles.skipText}>
            Skip
          </Text>
        </Pressable>

      </View>

    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.white,
    paddingHorizontal: 16,
  },

  // Back

  backButton: {
    width: 32,
    height: 32,
    justifyContent: 'center',
    alignItems: 'flex-start',
    marginTop: 4,
  },

  backArrow: {
    fontSize: 34,
    lineHeight: 34,
    fontFamily: fonts.regular,
    color: colors.text,
  },

  // Content

  content: {
    flex: 1,
    paddingTop: 26,
  },

  title: {
    fontFamily: fonts.bold,
    fontSize: 22,
    lineHeight: 30,
    color: colors.text,
  },

  subtitle: {
    marginTop: 2,
    fontFamily: fonts.regular,
    fontSize: 16,
    lineHeight: 22,
    color: colors.textSecondary,
  },

  // Fields

  fieldContainer: {
    marginTop: 20,
  },

  label: {
    fontFamily: fonts.regular,
    fontSize: 16,
    lineHeight: 22,
    color: colors.text,
    marginBottom: 8,
  },

  input: {
    height: 44,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 10,
    paddingHorizontal: 16,
    fontFamily: fonts.regular,
    fontSize: 16,
    color: colors.text,
    backgroundColor: colors.white,
  },

  // Gender

  genderInput: {
    height: 44,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 10,
    paddingHorizontal: 16,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },

  genderText: {
    fontFamily: fonts.regular,
    fontSize: 16,
    color: colors.placeholder,
  },

  selectedGender: {
    color: colors.text,
  },

  arrow: {
    fontSize: 22,
    color: colors.textSecondary,
  },

  // Bottom

  footer: {
    paddingBottom: 18,
  },

  createButton: {
    height: 58,
    borderRadius: 12,
    backgroundColor: colors.background,
    alignItems: 'center',
    justifyContent: 'center',
  },

  createText: {
    fontFamily: fonts.medium,
    fontSize: 18,
    color: colors.white,
  },

  skipButton: {
    alignItems: 'center',
    marginTop: 18,
  },

  skipText: {
    fontFamily: fonts.regular,
    fontSize: 18,
    color: colors.textSecondary,
  },
  profileContainer :{
    alignItems:'center',
    marginTop:20,
  },
  // profileImageButton:{
    
  // },
  // profileImage:{

  // },
  // profileImageText:{

  // },
  // uploadText:{
      
  // }
});

function NaviteStackNavigatorProp<T>() {
  throw new Error('Function not implemented.');
}
