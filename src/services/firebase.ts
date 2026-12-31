import {getApp} from '@react-native-firebase/app';
import {getAuth} from '@react-native-firebase/auth';
import {getFirestore} from '@react-native-firebase/firestore';

const firebaseApp = getApp();
const auth = getAuth(firebaseApp);
const firestore = getFirestore(firebaseApp);

export {firebaseApp, auth, firestore};
