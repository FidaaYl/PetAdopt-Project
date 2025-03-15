import { getDoc, updateDoc, doc, setDoc } from "firebase/firestore";
import { db } from "./../config/FirebaseConfig";

const GetFavList = async (user) => {
  try {
    const docRef = doc(db, "UserFavPet", user?.primaryEmailAddress?.emailAddress);
    const docSnap = await getDoc(docRef);

    if (docSnap.exists()) {
      return docSnap.data(); // Return the existing favorites list
    } else {
      // Create a new document with an empty favorites list
      await setDoc(docRef, {
        email: user?.primaryEmailAddress?.emailAddress,
        favorites: [],
      });
      return { favorites: [] }; // Return an empty favorites list
    }
  } catch (error) {
    console.error("Error fetching favorites list:", error);
    throw error; // Re-throw the error for handling in the calling component
  }
};

const UpdateFav = async (user, favorites) => {
  try {
    const docRef = doc(db, "UserFavPet", user?.primaryEmailAddress?.emailAddress);
    await updateDoc(docRef, {
      favorites: favorites,
    });
  } catch (error) {
    console.error("Error updating favorites list:", error);
    throw error; // Re-throw the error for handling in the calling component
  }
};

export default {
  GetFavList,
  UpdateFav,
};