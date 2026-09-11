import { getApp } from "@react-native-firebase/app";
import { getAuth } from "@react-native-firebase/auth";
import {getFirestore} from '@react-native-firebase/firestore';

// import {getCrashlytics} from '@react-native-firebase/crashlytics';

const firebaseApp = getApp();

const auth =getAuth(firebaseApp);
const firestore = getFirestore(firebaseApp);
// const analytics = getAnalytics(firebaseApp);
// const crashlytics = getCrashlytics(firebaseApp);

export {firebaseApp,auth,firestore

};
