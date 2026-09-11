import React, { useState } from "react";
import { ActivityIndicator, Keyboard, Pressable, StyleSheet, Text, TextInput, TouchableWithoutFeedback, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { colors } from "../theme/colors";
import { useNavigation } from "@react-navigation/native";
import { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { AuthStackParamList } from "../Navigation/AuthStack";
import { fonts } from "../theme/fonts";
import { PhoneAuthProvider,getAuth, multiFactor } from "@react-native-firebase/auth";

export default function MFAScreen() {

    const navigation =
        useNavigation<
            NativeStackNavigationProp<AuthStackParamList>
        >();
    const [mobileNumber, setMobileNumber] = useState('');
    const [loading, setLoding] = useState(false);

    const handleSendOTP = async () => {
        if (!mobileNumber) {
            console.log('Please Enter Mobile Number');
            return;
        }
        if (mobileNumber.length != 10) {
            console.log('Enter a valid mob number');
            return;
        }
        try {
            setLoding(true);
            //give my firebase authentication
            const auth = getAuth();

             //get the registered user
            const user = auth.currentUser;
  
            if(!user){
                console.log("user not avalibale");
                return;
            }

            //MFA for particular user
            const multiFactorUser = multiFactor(user);

            const session = await multiFactorUser.getSession();
            
            //phone number for this MFA
            const phonePovider = new PhoneAuthProvider(auth);

            //convert number into firebase format
            const phoneNumber = `+91${mobileNumber}`;

            const verificationId =
                await phonePovider.verifyPhoneNumber({
                    phoneNumber: phoneNumber,
                    session: session,
                });
                
            navigation.navigate('Otp');
        }
        catch (error: any) {
            console.log("MFA Error", error);

        }
        finally {
            setLoding(false);
        }
    }


    return (
        <SafeAreaView style={styles.container}>
            <TouchableWithoutFeedback onPress={Keyboard.dismiss}>
                <View style={{ flex: 1 }}>
                    <Pressable
                        style={styles.backButton}
                        // onPress={() => navigation.goBack()}
                        >
                       <Text style={styles.backArrow}>‹ </Text>

                    </Pressable>
                    <View style={styles.content}>
                        <Text style={styles.title}>Setup Two FactorAuthentication </Text>
                        <Text style={styles.subtitle}>Add your phone number to secure your account
                            with two-factor authentication.</Text>
                        {/* mob */}
                        <View style={styles.fieldContainer}>
                            <Text style={styles.label}>Phone Number</Text>
                            <Text style={styles.required}>*</Text>
                            <TextInput
                                value={mobileNumber}
                                onChangeText={text => {
                                    setMobileNumber(
                                        text.replace(/[^0-9]/g, ''),
                                    );
                                }}
                                placeholder="9876543210"
                                placeholderTextColor={colors.placeholder}
                                keyboardType="number-pad"
                                maxLength={10}
                                style={styles.input}
                            />
                            <Text style={styles.helperText}>
                                We'll use this number to verify your identity
                                when you log in.
                            </Text>

                        </View>
                    </View>
                    {/* Bottom */}
                    <View style={styles.footer}>
                        <Pressable
                            style={[
                                styles.sendButton,
                                loading && styles.disabledButton,
                            ]}
                            onPress={handleSendOTP}
                            disabled={loading}>

                            {loading ? (
                                <ActivityIndicator color={colors.white} />
                            ) : (
                                <Text style={styles.sendText}>
                                    Send OTP
                                </Text>
                            )}

                        </Pressable>
                    </View>


                </View>

            </TouchableWithoutFeedback>

        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    container: {
      flex:1,
      backgroundColor:'white',
      paddingHorizontal:18
    },
    backButton:{
        height:32,
        width:32,
        alignItems:'flex-start',
        justifyContent:'center'

    },
    backArrow:{
      fontSize:32,
      fontFamily:fonts.regular,
      color:colors.text
    },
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
    marginTop: 6,
    fontFamily: fonts.regular,
    fontSize: 16,
    lineHeight: 22,
    color: colors.textSecondary,
  },
    fieldContainer: {
    marginTop: 34,
  },

  label: {
    fontFamily: fonts.regular,
    fontSize: 16,
    lineHeight: 22,
    color: colors.text,
    marginBottom: 8,
  },

  required: {
    color: colors.error,
  },
    input: {
    height: 58,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 10,
    paddingHorizontal: 20,
    fontFamily: fonts.regular,
    fontSize: 16,
    color: colors.text,
    backgroundColor: colors.white,
  },

     helperText: {
    marginTop: 8,
    fontFamily: fonts.regular,
    fontSize: 13,
    lineHeight: 18,
    color: colors.textSecondary,
  },
  footer:{
   paddingBottom:18
  },
     sendButton: {
    height: 58,
    borderRadius: 12,
    backgroundColor: colors.background,
    alignItems: 'center',
    justifyContent: 'center',
  },

  disabledButton: {
    opacity: 0.6,
  },

  sendText: {
    fontFamily: fonts.medium,
    fontSize: 18,
    color: colors.white,
  },
});